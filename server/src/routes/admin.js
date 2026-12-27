/**
 * PARTIE 3 — Administration et modération (BF09). Toutes les routes sont réservées à l'Admin.
 *
 *   GET    /api/admin/stats                       chiffres clés
 *   GET    /api/admin/utilisateurs?q=&statut=     liste des comptes (100 au maximum, les plus récents)
 *   PATCH  /api/admin/utilisateurs/:id            { statut?: 'ACTIF' | 'SUSPENDU', role? }
 *   DELETE /api/admin/problemes/:id               supprimer un problème, ses réponses et ses commentaires
 *   DELETE /api/admin/reponses/:id                supprimer une réponse et ses commentaires
 */
import { Router } from 'express';
import { Answer, Comment, Problem, User } from '../models/index.js';
import { STATUTS_COMPTE } from '../models/User.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { badRequest, notFound } from '../utils/httpError.js';
import { supprimerProblemeEtSuite, supprimerReponseEtSuite } from '../utils/moderation.js';
import { pick } from '../utils/validate.js';

const LIMITE_COMPTES = 100;

const router = Router();
router.use(requireAuth, requireRole('Admin'));

router.get('/stats', async (req, res) => {
  const [utilisateurs, helpers, suspendus, problemes, resolus, reponses, commentaires] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ role: 'Helper' }),
    User.countDocuments({ statut: 'SUSPENDU' }),
    Problem.countDocuments(),
    Problem.countDocuments({ statut: 'RESOLU' }),
    Answer.countDocuments(),
    Comment.countDocuments(),
  ]);
  res.json({ stats: { utilisateurs, helpers, suspendus, problemes, resolus, reponses, commentaires } });
});

router.get('/utilisateurs', async (req, res) => {
  const { statut } = req.query;
  const filtre = {};
  if (statut) {
    if (!STATUTS_COMPTE.includes(statut)) throw badRequest('Statut invalide');
    filtre.statut = statut;
  }
  // Chaque mot doit se trouver dans le prénom, le nom ou l'e-mail : « salma idr » trouve Salma Idrissi
  const mots = String(req.query.q ?? '').trim().split(/\s+/).filter(Boolean);
  if (mots.length) {
    filtre.$and = mots.map((mot) => {
      const motif = { $regex: mot.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
      return { $or: [{ prenom: motif }, { nom: motif }, { email: motif }] };
    });
  }
  const [comptes, total] = await Promise.all([
    User.find(filtre).sort({ createdAt: -1 }).limit(LIMITE_COMPTES),
    User.countDocuments(filtre),
  ]);
  res.json({ utilisateurs: comptes.map((u) => u.toPublic()), total });
});

router.patch('/utilisateurs/:id', async (req, res) => {
  const changements = pick(req.body, ['statut', 'role']);
  if (!Object.keys(changements).length) throw badRequest('Indiquez un statut ou un rôle');
  const user = await User.findById(req.params.id);
  if (!user) throw notFound('Compte introuvable');
  // Un Admin ne peut pas se bloquer lui-même : il resterait peut-être sans aucun administrateur
  if (user._id.equals(req.user._id)) throw badRequest('Vous ne pouvez pas modifier votre propre compte ici');
  user.set(changements);
  await user.save();
  res.json({ user: user.toPublic() });
});

router.delete('/problemes/:id', async (req, res) => {
  const probleme = await Problem.findById(req.params.id);
  if (!probleme) throw notFound('Problème introuvable');
  await supprimerProblemeEtSuite(probleme);
  res.json({ message: 'Problème supprimé' });
});

router.delete('/reponses/:id', async (req, res) => {
  const reponse = await Answer.findById(req.params.id);
  if (!reponse) throw notFound('Réponse introuvable');
  const probleme = await supprimerReponseEtSuite(reponse);
  res.json({ message: 'Réponse supprimée', probleme });
});

export default router;
