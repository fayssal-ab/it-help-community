/**
 * PARTIE 3 — Réponses des Helpers et clôture (BF05, BF08).  ⚠ À CODER
 * Voir docs/TACHES.md (Partie 3) et docs/API.md.
 *
 * Collection `answers` (src/models/Answer.js, à créer) — champs prévus :
 *   probleme (ObjectId → problems, obligatoire), auteur (ObjectId → users, obligatoire),
 *   contenu (String, obligatoire), estAcceptee (Boolean, défaut false), votes (Number), timestamps.
 *
 *   GET   /api/problemes/:id/reponses            réponses d'un problème (acceptée en premier)
 *   POST  /api/problemes/:id/reponses            proposer une réponse (requireRole('Helper','Admin')) → problème EN_COURS
 *   PATCH /api/reponses/:id                      modifier sa réponse
 *   POST  /api/reponses/:id/accepter             l'auteur du problème accepte → problème RESOLU (BF08)
 *   POST  /api/problemes/:id/cloturer            l'auteur clôture sa demande (BF08)
 */
import { Router } from 'express';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { todo } from '../utils/todo.js';

const p3 = todo('Partie 3');

// monté sur /api/problemes/:id
export const reponsesDuProbleme = Router({ mergeParams: true });
reponsesDuProbleme.get('/reponses', p3);
reponsesDuProbleme.post('/reponses', requireAuth, requireRole('Helper', 'Admin'), p3);
reponsesDuProbleme.post('/cloturer', requireAuth, p3);

// monté sur /api/reponses
const router = Router();
router.patch('/:id', requireAuth, p3);
router.post('/:id/accepter', requireAuth, p3);
export default router;
