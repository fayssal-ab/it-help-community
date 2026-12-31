/**
 * Middlewares d'authentification — Partie 1.
 * À utiliser dans les routes des parties 2 et 3 :
 *   router.post('/', requireAuth, handler)                     → membre connecté
 *   router.post('/', requireAuth, requireRole('Helper', 'Admin'), handler)
 * Dans le handler, `req.user` est le document Mongoose de l'utilisateur connecté.
 */
import { User } from '../models/User.js';
import { verifyToken } from '../utils/token.js';
import { forbidden, unauthorized } from '../utils/httpError.js';

/** Présence « en ligne » : une écriture par minute au plus, sans toucher à updatedAt. */
async function marquerPresence(user) {
  if (user.vuLe && Date.now() - user.vuLe < 60_000) return;
  user.vuLe = new Date();
  await User.updateOne({ _id: user._id }, { vuLe: user.vuLe }, { timestamps: false });
}

/** Route publique qui s'enrichit pour un membre connecté : un jeton absent ou invalide n'est pas une erreur. */
export async function optionalAuth(req, res, next) {
  const [scheme, token] = (req.get('authorization') ?? '').split(' ');
  if (scheme === 'Bearer' && token) {
    try {
      const user = await User.findById(verifyToken(token).sub);
      if (user?.statut === 'ACTIF') req.user = user;
    } catch { /* visiteur */ }
  }
  next();
}

export async function requireAuth(req, res, next) {
  const header = req.get('authorization') ?? '';
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) throw unauthorized();

  let payload;
  try {
    payload = verifyToken(token);
  } catch {
    throw unauthorized('Session expirée ou jeton invalide, reconnectez-vous');
  }

  const user = await User.findById(payload.sub);
  if (!user) throw unauthorized('Compte introuvable');
  if (user.statut === 'SUSPENDU') throw forbidden('Ce compte est suspendu');
  req.user = user;
  await marquerPresence(user);
  next();
}

export const requireRole = (...roles) => (req, res, next) => {
  if (!req.user) throw unauthorized();
  if (!roles.includes(req.user.role)) throw forbidden(`Réservé aux rôles : ${roles.join(', ')}`);
  next();
};
