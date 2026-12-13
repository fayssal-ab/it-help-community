/**
 * PARTIE 3 — Administration et modération (BF09).  ⚠ À CODER
 * Toutes les routes : requireAuth + requireRole('Admin') (déjà branchés ci-dessous).
 *
 *   GET   /api/admin/stats                       nombres d'utilisateurs, problèmes, réponses
 *   GET   /api/admin/utilisateurs?q=&statut=      liste des comptes
 *   PATCH /api/admin/utilisateurs/:id            { statut: 'ACTIF' | 'SUSPENDU', role? }
 *   DELETE /api/admin/problemes/:id              supprimer une publication
 *   DELETE /api/admin/reponses/:id
 */
import { Router } from 'express';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { todo } from '../utils/todo.js';

const router = Router();
router.use(requireAuth, requireRole('Admin'));
const p3 = todo('Partie 3');
router.get('/stats', p3);
router.get('/utilisateurs', p3);
router.patch('/utilisateurs/:id', p3);
router.delete('/problemes/:id', p3);
router.delete('/reponses/:id', p3);
export default router;
