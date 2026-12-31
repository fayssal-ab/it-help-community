/**
 * PARTIE 3 — Réponses des Helpers et clôture (BF05, BF08).
 *
 *   GET   /api/problemes/:id/reponses            réponses d'un problème (acceptée en premier)
 *   POST  /api/problemes/:id/reponses            proposer une réponse (Helper, Admin) → problème EN_COURS
 *   PATCH /api/reponses/:id                      modifier sa réponse
 *   POST  /api/reponses/:id/accepter             l'auteur du problème accepte → problème RESOLU (BF08)
 *   POST  /api/problemes/:id/cloturer            l'auteur clôture sa demande (BF08)
 */
import { Router } from 'express';
import { Answer, Problem } from '../models/index.js';
import { optionalAuth, requireAuth, requireRole } from '../middleware/auth.js';
import { conflict, forbidden, notFound } from '../utils/httpError.js';
import { requireFields } from '../utils/validate.js';
import { avecReactions } from '../utils/reactions.js';
import { notifier } from '../utils/notifications.js';
import { ajouterReponse, AUTEURS } from '../utils/reponses.js';
import { fermerSalon } from '../utils/salons.js';

async function trouverProbleme(id) {
  const probleme = await Problem.findById(id);
  if (!probleme) throw notFound('Problème introuvable');
  return probleme;
}

function verifierAuteurDuProbleme(probleme, user) {
  if (!probleme.auteur.equals(user._id)) throw forbidden("Réservé à l'auteur du problème");
}

// monté sur /api/problemes/:id
export const reponsesDuProbleme = Router({ mergeParams: true });

reponsesDuProbleme.get('/reponses', optionalAuth, async (req, res) => {
  const probleme = await trouverProbleme(req.params.id);
  const reponses = await Answer.find({ probleme: probleme._id })
    .sort({ estAcceptee: -1, createdAt: -1 })
    .populate(AUTEURS);
  res.json({ reponses: await avecReactions(reponses, req.user) });
});

reponsesDuProbleme.post('/reponses', requireAuth, requireRole('Helper', 'Admin'), async (req, res) => {
  requireFields(req.body, ['contenu']);
  const { reponse, probleme } = await ajouterReponse(req.params.id, req.user, { contenu: req.body.contenu });
  await notifier([probleme.auteur], { type: 'REPONSE', acteur: req.user._id, probleme: probleme._id, reponse: reponse._id });
  res.status(201).json({ reponse, probleme });
});

reponsesDuProbleme.post('/cloturer', requireAuth, async (req, res) => {
  const probleme = await trouverProbleme(req.params.id);
  verifierAuteurDuProbleme(probleme, req.user);
  if (probleme.type !== 'PROBLEME') throw conflict('Seul un problème peut être clôturé');
  if (probleme.statut === 'RESOLU') throw conflict('Ce problème est déjà résolu');
  probleme.statut = 'RESOLU';
  probleme.resoluLe = new Date();
  await probleme.save();
  await fermerSalon({ probleme: probleme._id }, 'RESOLU');
  res.json({ probleme });
});

// monté sur /api/reponses
const router = Router();

async function trouverReponse(id) {
  const reponse = await Answer.findById(id);
  if (!reponse) throw notFound('Réponse introuvable');
  return reponse;
}

router.patch('/:id', requireAuth, async (req, res) => {
  requireFields(req.body, ['contenu']);
  const reponse = await trouverReponse(req.params.id);
  if (!reponse.auteur.equals(req.user._id)) throw forbidden('Vous ne pouvez modifier que vos réponses');
  reponse.contenu = req.body.contenu;
  await reponse.save();
  await reponse.populate(AUTEURS);
  res.json({ reponse });
});

router.post('/:id/accepter', requireAuth, async (req, res) => {
  const reponse = await trouverReponse(req.params.id);
  const probleme = await trouverProbleme(reponse.probleme);
  verifierAuteurDuProbleme(probleme, req.user);

  // Une seule réponse acceptée par problème : l'auteur peut changer d'avis
  await Answer.updateMany({ probleme: probleme._id, _id: { $ne: reponse._id } }, { estAcceptee: false });
  reponse.estAcceptee = true;
  await reponse.save();
  // Changer de solution ne change pas la date à laquelle le problème a été résolu
  if (probleme.statut !== 'RESOLU') probleme.resoluLe = new Date();
  probleme.statut = 'RESOLU';
  await probleme.save();
  await fermerSalon({ probleme: probleme._id }, 'RESOLU');
  await notifier([reponse.auteur, ...reponse.contributeurs], { type: 'REPONSE_ACCEPTEE', acteur: req.user._id, probleme: probleme._id, reponse: reponse._id });
  await reponse.populate(AUTEURS);
  res.json({ reponse, probleme });
});

export default router;
