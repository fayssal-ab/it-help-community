/**
 * BF02 — Consultation et modification du profil (Partie 1).
 *   GET   /api/utilisateurs/moi                 mon profil
 *   PATCH /api/utilisateurs/moi                 { nom?, prenom?, bio?, specialites? }
 *   PATCH /api/utilisateurs/moi/mot-de-passe    { ancien, nouveau }
 *   GET   /api/utilisateurs/:id                 profil public d'un membre
 */
import { Router } from 'express';
import { User } from '../models/User.js';
import { requireAuth } from '../middleware/auth.js';
import { badRequest, notFound } from '../utils/httpError.js';
import { passwordProblem, pick, requireFields } from '../utils/validate.js';

const router = Router();

router.get('/moi', requireAuth, (req, res) => {
  res.json({ user: req.user.toPublic() });
});

router.patch('/moi', requireAuth, async (req, res) => {
  const changes = pick(req.body, ['nom', 'prenom', 'bio', 'specialites']);
  if (changes.specialites !== undefined) {
    if (!Array.isArray(changes.specialites)) throw badRequest('specialites doit être une liste');
    changes.specialites = [...new Set(changes.specialites.map((s) => String(s).trim()).filter(Boolean))].slice(0, 10);
  }
  req.user.set(changes);
  await req.user.save();
  res.json({ user: req.user.toPublic() });
});

router.patch('/moi/mot-de-passe', requireAuth, async (req, res) => {
  requireFields(req.body, ['ancien', 'nouveau']);
  const user = await User.findById(req.user._id).select('+passwordHash');
  if (!(await user.checkPassword(String(req.body.ancien)))) {
    throw badRequest('Ancien mot de passe incorrect', { ancien: 'Incorrect' });
  }
  const problem = passwordProblem(req.body.nouveau);
  if (problem) throw badRequest(problem, { nouveau: problem });
  await user.setPassword(req.body.nouveau);
  await user.save();
  res.json({ message: 'Mot de passe modifié' });
});

router.get('/:id', requireAuth, async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw notFound('Utilisateur introuvable');
  const { email, ...publicProfile } = user.toPublic(); // l'e-mail reste privé
  void email;
  res.json({ user: publicProfile });
});

export default router;
