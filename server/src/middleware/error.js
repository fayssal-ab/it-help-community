import mongoose from 'mongoose';
import { HttpError } from '../utils/httpError.js';

export function notFoundRoute(req, res) {
  res.status(404).json({ message: `Route introuvable : ${req.method} ${req.originalUrl}` });
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  if (err instanceof HttpError) {
    return res.status(err.status).json({ message: err.message, ...(err.details && { details: err.details }) });
  }
  if (err instanceof mongoose.Error.ValidationError) {
    const details = Object.fromEntries(Object.entries(err.errors).map(([k, e]) => [k, e.message]));
    return res.status(400).json({ message: 'Données invalides', details });
  }
  if (err instanceof mongoose.Error.CastError) {
    return res.status(400).json({ message: `Identifiant invalide : ${err.value}` });
  }
  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'JSON invalide' });
  }
  console.error(err);
  res.status(500).json({ message: 'Erreur interne du serveur' });
}
