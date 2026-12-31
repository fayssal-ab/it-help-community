/**
 * PARTIE 3 — Commentaires sur les problèmes et les réponses (BF06).
 *
 *   GET    /api/commentaires?cible=Probleme&cibleId=...   commentaires d'un problème ou d'une réponse
 *   POST   /api/commentaires                              { cible, cibleId, contenu } (membre)
 *   DELETE /api/commentaires/:id                          auteur ou Admin
 */
import { Router } from 'express';
import { Answer, Comment, Notification, Problem } from '../models/index.js';
import { CIBLES } from '../models/Comment.js';
import { requireAuth } from '../middleware/auth.js';
import { badRequest, forbidden, notFound } from '../utils/httpError.js';
import { notifier } from '../utils/notifications.js';
import { requireFields } from '../utils/validate.js';

const router = Router();
const AUTEUR = ['auteur', 'prenom nom role avatar'];

function lireCible({ cible, cibleId }) {
  if (!CIBLES.includes(cible)) throw badRequest(`Cible invalide : ${CIBLES.join(' ou ')}`);
  return { cible, cibleId: String(cibleId) };
}

router.get('/', async (req, res) => {
  const commentaires = await Comment.find(lireCible(req.query)).sort({ createdAt: 1 }).populate(...AUTEUR);
  res.json({ commentaires });
});

router.post('/', requireAuth, async (req, res) => {
  requireFields(req.body, ['cible', 'cibleId', 'contenu']);
  const { cible, cibleId } = lireCible(req.body);
  const Modele = cible === 'Reponse' ? Answer : Problem;
  const document = await Modele.findById(cibleId);
  if (!document) {
    throw notFound(cible === 'Reponse' ? 'Réponse introuvable' : 'Problème introuvable');
  }
  const commentaire = await Comment.create({ cible, cibleId, auteur: req.user._id, contenu: req.body.contenu });
  await notifier([document.auteur], {
    type: 'COMMENTAIRE', acteur: req.user._id, commentaire: commentaire._id,
    ...(cible === 'Reponse' ? { probleme: document.probleme, reponse: document._id } : { probleme: document._id }),
  });
  await commentaire.populate(...AUTEUR);
  res.status(201).json({ commentaire });
});

router.delete('/:id', requireAuth, async (req, res) => {
  const commentaire = await Comment.findById(req.params.id);
  if (!commentaire) throw notFound('Commentaire introuvable');
  if (!commentaire.auteur.equals(req.user._id) && req.user.role !== 'Admin') {
    throw forbidden('Vous ne pouvez pas supprimer ce commentaire');
  }
  await commentaire.deleteOne();
  await Notification.deleteMany({ commentaire: commentaire._id });
  res.json({ message: 'Commentaire supprimé' });
});

export default router;
