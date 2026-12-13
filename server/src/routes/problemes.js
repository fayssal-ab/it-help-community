/**
 * PARTIE 2 — Problèmes et catégories (BF03, BF04, BF07).  ⚠ À CODER
 * Voir docs/TACHES.md (Partie 2) et docs/API.md.
 *
 * Collection `problems` (src/models/Problem.js, à créer) — champs prévus :
 *   titre (String, obligatoire), description (String, obligatoire), categorie (ObjectId → categories),
 *   tags ([String]), systeme (String), urgent (Boolean), auteur (ObjectId → users, obligatoire),
 *   statut ('OUVERT' | 'EN_COURS' | 'RESOLU', défaut OUVERT), vues (Number), nbReponses (Number), timestamps.
 *   Index texte sur { titre, description, tags } pour la recherche (BF07).
 *
 *   GET    /api/problemes?statut=&categorie=&tag=&q=&page=   fil + recherche (BF04, BF07)
 *   GET    /api/problemes/mes-demandes                         mes problèmes (requireAuth)
 *   GET    /api/problemes/:id                                  détail (+1 vue)
 *   POST   /api/problemes                                      publier (requireAuth) → statut OUVERT (BF03)
 *   PATCH  /api/problemes/:id                                  modifier (auteur seulement)
 *   DELETE /api/problemes/:id                                  supprimer (auteur ou Admin)
 */
import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { todo } from '../utils/todo.js';

const router = Router();
const p2 = todo('Partie 2');

router.get('/', p2);
router.get('/mes-demandes', requireAuth, p2);
router.get('/:id', p2);
router.post('/', requireAuth, p2);
router.patch('/:id', requireAuth, p2);
router.delete('/:id', requireAuth, p2);

export default router;
