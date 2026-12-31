/**
 * BF02 — Consultation et modification du profil (Partie 1).
 *   GET   /api/utilisateurs/moi                 mon profil
 *   PATCH /api/utilisateurs/moi                 { nom?, prenom?, bio?, specialites? }
 *   PATCH /api/utilisateurs/moi/mot-de-passe    { ancien, nouveau }
 *   GET   /api/utilisateurs/:id                 profil public d'un membre
 *   GET   /api/utilisateurs/:id/contributions   ce qu'il a publié, répondu et commenté depuis un an
 */
import { Router } from 'express';
import { DELAI_EN_LIGNE, User } from '../models/User.js';
import { requireAuth } from '../middleware/auth.js';
import { recevoirAvatar, supprimerAvatar } from '../middleware/upload.js';
import { badRequest, notFound } from '../utils/httpError.js';
import { contributions } from '../utils/publications.js';
import { passwordProblem, pick, requireFields } from '../utils/validate.js';

const router = Router();

router.get('/moi', requireAuth, (req, res) => {
  res.json({ user: req.user.toPublic() });
});

router.patch('/moi', requireAuth, async (req, res) => {
  const changes = pick(req.body, ['nom', 'prenom', 'bio', 'specialites', 'interets']);
  for (const [champ, max] of [['specialites', 10], ['interets', 50]]) {
    if (changes[champ] === undefined) continue;
    if (!Array.isArray(changes[champ])) throw badRequest(`${champ} doit être une liste`);
    changes[champ] = [...new Set(changes[champ].map((s) => String(s).trim()).filter(Boolean))].slice(0, max);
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

router.post('/moi/avatar', requireAuth, recevoirAvatar, async (req, res) => {
  if (!req.file) throw badRequest('Choisissez une photo');
  const ancien = req.user.avatar;
  req.user.avatar = `/uploads/avatars/${req.file.filename}`;
  await req.user.save();
  await supprimerAvatar(ancien);
  res.json({ user: req.user.toPublic() });
});

router.delete('/moi/avatar', requireAuth, async (req, res) => {
  const ancien = req.user.avatar;
  req.user.avatar = '';
  await req.user.save();
  await supprimerAvatar(ancien);
  res.json({ user: req.user.toPublic() });
});

// Les membres vus depuis cinq minutes, puis les derniers passés
router.get('/presence', requireAuth, async (req, res) => {
  const enLigne = { statut: 'ACTIF', vuLe: { $gte: new Date(Date.now() - DELAI_EN_LIGNE) } };
  const [total, membres] = await Promise.all([
    User.countDocuments(enLigne),
    User.find({ statut: 'ACTIF', vuLe: { $ne: null } }).sort({ vuLe: -1 }).limit(8),
  ]);
  res.json({
    total,
    membres: membres.map((u) => ({ _id: u._id, prenom: u.prenom, nom: u.nom, role: u.role, avatar: u.avatar, enLigne: u.toPublic().enLigne, vuLe: u.vuLe })),
  });
});

router.get('/:id', requireAuth, async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw notFound('Utilisateur introuvable');
  const { email, ...publicProfile } = user.toPublic(); // l'e-mail reste privé
  void email;
  res.json({ user: publicProfile });
});

router.get('/:id/contributions', requireAuth, async (req, res) => {
  if (!(await User.exists({ _id: req.params.id }))) throw notFound('Utilisateur introuvable');
  res.json({ contributions: await contributions(req.params.id) });
});

export default router;
