/**
 * Notifications du membre connecté. Personne d'autre ne peut les lire ni les marquer.
 *   GET  /api/notifications?page=&nonLues=1   les plus récentes d'abord, 20 par page
 *   GET  /api/notifications/compte            { nonLues } : pour la pastille, relue souvent
 *   POST /api/notifications/lues              tout marquer comme lu
 *   POST /api/notifications/:id/lue           en marquer une
 */
import { Router } from 'express';
import { Notification } from '../models/index.js';
import { requireAuth } from '../middleware/auth.js';
import { notFound } from '../utils/httpError.js';

const router = Router();
router.use(requireAuth);

const compterNonLues = (user) => Notification.countDocuments({ destinataire: user._id, lue: false });

router.get('/', async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = 20;
  const filtre = { destinataire: req.user._id, ...(req.query.nonLues === '1' && { lue: false }) };
  const [notifications, total, nonLues] = await Promise.all([
    Notification.find(filtre)
      .sort({ createdAt: -1, _id: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('acteur', 'prenom nom role avatar')
      .populate('probleme', 'titre type'),
    Notification.countDocuments(filtre),
    compterNonLues(req.user),
  ]);
  res.json({
    notifications: notifications.filter((n) => n.probleme),
    nonLues,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  });
});

router.get('/compte', async (req, res) => {
  res.json({ nonLues: await compterNonLues(req.user) });
});

router.post('/lues', async (req, res) => {
  await Notification.updateMany({ destinataire: req.user._id, lue: false }, { lue: true });
  res.json({ nonLues: 0 });
});

router.post('/:id/lue', async (req, res) => {
  const { matchedCount } = await Notification.updateOne({ _id: req.params.id, destinataire: req.user._id }, { lue: true });
  if (!matchedCount) throw notFound('Notification introuvable');
  res.json({ nonLues: await compterNonLues(req.user) });
});

export default router;
