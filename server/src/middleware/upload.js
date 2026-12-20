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

const uploadDir = path.resolve('uploads/problems');
fs.mkdirSync(uploadDir, { recursive: true });

const upload = multer({
  storage: multer.diskStorage({
    destination: uploadDir,
    filename: (req, file, cb) => cb(null, `${crypto.randomUUID()}${EXTENSIONS[file.mimetype]}`),
  }),
  fileFilter: (req, file, cb) => {
    if (EXTENSIONS[file.mimetype]) cb(null, true);
    else cb(badRequest('Format invalide. Utilisez JPG, PNG ou WEBP.'));
  },
  limits: { fileSize: MAX_MO * 1024 * 1024, files: MAX_IMAGES },
}).array('images', MAX_IMAGES);

const MESSAGES = {
  LIMIT_FILE_SIZE: `Chaque image doit faire ${MAX_MO} Mo maximum`,
  LIMIT_FILE_COUNT: `${MAX_IMAGES} images maximum`,
  LIMIT_UNEXPECTED_FILE: `${MAX_IMAGES} images maximum, dans le champ « images »`,
};

/** Multer, avec ses erreurs transformées en réponses 400 lisibles. */
export function recevoirImages(req, res, next) {
  upload(req, res, (err) => {
    if (err instanceof multer.MulterError) return next(badRequest(MESSAGES[err.code] ?? 'Envoi des images impossible'));
    next(err);
  });
}

/** Supprime du disque les images d'un problème (chemins « /uploads/problems/… »). */
export async function supprimerImages(images) {
  await Promise.all(images.map(async (image) => {
    try {
      await fs.promises.unlink(path.join(uploadDir, path.basename(image)));
    } catch (err) {
      // Le problème est déjà supprimé : un fichier absent ou verrouillé ne doit pas faire échouer la requête
      if (err.code !== 'ENOENT') console.error(`Image non supprimée : ${image}`, err);
    }
  }));
}
