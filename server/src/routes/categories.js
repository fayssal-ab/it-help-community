/**
 * PARTIE 2 — Catégories.  ⚠ À CODER
 * Collection `categories` (src/models/Category.js, déjà créé) : libelle (String, obligatoire, unique), description (String).
 *   GET  /api/categories        liste
 *   POST /api/categories        créer (requireRole('Admin'))
 */
import { Router } from 'express';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { todo } from '../utils/todo.js';

const router = Router();
router.get('/', todo('Partie 2'));
router.post('/', requireAuth, requireRole('Admin'), todo('Partie 2'));
export default router;
