/**
 * Images des problèmes — Partie 2 : 3 images maximum, JPG / PNG / WEBP, 5 Mo chacune.
 *   router.post('/', requireAuth, recevoirImages, handler)   → req.files
 */
import multer from 'multer';
import path from 'node:path';
import crypto from 'node:crypto';
import fs from 'node:fs';
import { badRequest } from '../utils/httpError.js';

const MAX_IMAGES = 3;
const MAX_MO = 5;
// L'extension vient du type vérifié, jamais du nom envoyé par le client
const EXTENSIONS = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' };

// Pièces jointes : des documents que l'on télécharge. Rien qui puisse s'exécuter dans le navigateur (html, svg…).
const PIECES = ['.txt', '.log', '.md', '.json', '.csv', '.yml', '.yaml', '.conf', '.ini', '.pdf', '.zip'];
const MAX_AVATAR_MO = 2;

const dossier = (nom) => {
  const chemin = path.resolve('uploads', nom);
  fs.mkdirSync(chemin, { recursive: true });
  return chemin;
};
const uploadDir = dossier('problems');
const piecesDir = dossier('pieces');
const avatarsDir = dossier('avatars');
const extension = (file) => path.extname(file.originalname).toLowerCase();

const verifierImage = (file, cb) => (EXTENSIONS[file.mimetype] ? cb(null, true) : cb(badRequest('Format invalide. Utilisez JPG, PNG ou WEBP.')));

const upload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => cb(null, file.fieldname === 'pieces' ? piecesDir : uploadDir),
    filename: (req, file, cb) => cb(null, `${crypto.randomUUID()}${file.fieldname === 'pieces' ? extension(file) : EXTENSIONS[file.mimetype]}`),
  }),
  fileFilter: (req, file, cb) => {
    if (file.fieldname !== 'pieces') return verifierImage(file, cb);
    if (PIECES.includes(extension(file))) cb(null, true);
    else cb(badRequest(`Pièce jointe refusée. Formats acceptés : ${PIECES.join(', ')}`));
  },
  limits: { fileSize: MAX_MO * 1024 * 1024 },
}).fields([{ name: 'images', maxCount: MAX_IMAGES }, { name: 'pieces', maxCount: 3 }]);

const uploadAvatar = multer({
  storage: multer.diskStorage({ destination: avatarsDir, filename: (req, file, cb) => cb(null, `${crypto.randomUUID()}${EXTENSIONS[file.mimetype]}`) }),
  fileFilter: (req, file, cb) => verifierImage(file, cb),
  limits: { fileSize: MAX_AVATAR_MO * 1024 * 1024, files: 1 },
}).single('avatar');

const MESSAGES = {
  LIMIT_FILE_SIZE: `Chaque fichier doit faire ${MAX_MO} Mo maximum`,
  LIMIT_FILE_COUNT: `${MAX_IMAGES} images maximum`,
  LIMIT_UNEXPECTED_FILE: `${MAX_IMAGES} images maximum et 3 pièces jointes maximum`,
};

/** Multer, avec ses erreurs transformées en réponses 400 lisibles. */
const lisible = (recevoir, messages = MESSAGES) => (req, res, next) => recevoir(req, res, (err) => {
  if (err instanceof multer.MulterError) return next(badRequest(messages[err.code] ?? 'Envoi des fichiers impossible'));
  next(err);
});

/** → req.files.images et req.files.pieces */
export const recevoirImages = lisible(upload);
/** → req.file */
export const recevoirAvatar = lisible(uploadAvatar, { LIMIT_FILE_SIZE: `La photo doit faire ${MAX_AVATAR_MO} Mo maximum` });

async function supprimerFichiers(racine, chemins) {
  await Promise.all(chemins.map((c) => fs.promises.unlink(path.join(racine, path.basename(c))).catch((err) => {
    // Le document est déjà à jour : un fichier absent ou verrouillé ne doit pas faire échouer la requête
    if (err.code !== 'ENOENT') console.error(`Fichier non supprimé : ${c}`, err);
  })));
}

/** Supprime du disque les images (chemins « /uploads/problems/… »). */
export const supprimerImages = (images) => supprimerFichiers(uploadDir, images);
export const supprimerPieces = (pieces) => supprimerFichiers(piecesDir, pieces.map((p) => p.chemin));
export const supprimerAvatar = (avatar) => (avatar ? supprimerFichiers(avatarsDir, [avatar]) : null);
