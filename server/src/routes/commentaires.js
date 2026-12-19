/**
 * PARTIE 3 — Commentaires (BF06).  ⚠ À CODER
 * Collection `comments` (src/models/Comment.js, déjà créé) — champs :
 *   cible ('Probleme' | 'Reponse'), cibleId (ObjectId → problems ou answers), auteur (ObjectId → users),
 *   contenu (String, obligatoire), dateCreation via timestamps.
 *
 *   GET    /api/commentaires?cible=Probleme&cibleId=...   commentaires d'un problème ou d'une réponse
 *   POST   /api/commentaires                              { cible, cibleId, contenu } (requireAuth)
 *   DELETE /api/commentaires/:id                          auteur ou Admin
 */
import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { todo } from '../utils/todo.js';

const router = Router();
const p3 = todo('Partie 3');
router.get('/', p3);
router.post('/', requireAuth, p3);
router.delete('/:id', requireAuth, p3);
export default router;
