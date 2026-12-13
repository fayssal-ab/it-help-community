import { badRequest } from './httpError.js';

/** Mot de passe solide : 8 caractères minimum, au moins une lettre et un chiffre (BNF01). */
export function passwordProblem(password) {
  if (typeof password !== 'string' || password.length < 8) return 'Le mot de passe doit contenir au moins 8 caractères';
  if (password.length > 72) return 'Le mot de passe ne doit pas dépasser 72 caractères';
  if (!/[a-zA-Z]/.test(password) || !/\d/.test(password)) return 'Le mot de passe doit contenir au moins une lettre et un chiffre';
  return null;
}

/** Garde seulement les champs autorisés d'un body (évite qu'un client envoie role, statut, etc.). */
export function pick(body, keys) {
  const out = {};
  for (const k of keys) if (body?.[k] !== undefined) out[k] = body[k];
  return out;
}

export function requireFields(body, fields) {
  const details = {};
  for (const f of fields) {
    if (body?.[f] === undefined || body[f] === null || String(body[f]).trim() === '') details[f] = 'Champ obligatoire';
  }
  if (Object.keys(details).length) throw badRequest('Champs obligatoires manquants', details);
}
