/**
 * BF01 — Inscription et connexion (Partie 1).
 *   POST /api/auth/inscription   { nom, prenom, email, password, role?: 'User' | 'Helper' }
 *   POST /api/auth/connexion     { email, password }
 *   GET  /api/auth/moi           (jeton requis)
 */
import { Router } from 'express';
import { User } from '../models/User.js';
import { config } from '../config.js';
import { requireAuth } from '../middleware/auth.js';
import { signToken } from '../utils/token.js';
import { badRequest, conflict, forbidden, HttpError, unauthorized } from '../utils/httpError.js';
import { passwordProblem, requireFields } from '../utils/validate.js';

const router = Router();

router.post('/inscription', async (req, res) => {
  requireFields(req.body, ['nom', 'prenom', 'email', 'password']);
  const { nom, prenom, email, password } = req.body;
  const problem = passwordProblem(password);
  if (problem) throw badRequest(problem, { password: problem });

  // On choisit à l'inscription « demander de l'aide » (User) ou « aider » (Helper). Jamais Admin.
  const role = req.body.role === 'Helper' ? 'Helper' : 'User';

  if (await User.exists({ email: String(email).toLowerCase().trim() })) {
    throw conflict('Un compte existe déjà avec cet e-mail');
  }
  const user = new User({ nom, prenom, email, role });
  await user.setPassword(password);
  try {
    await user.save();
  } catch (err) {
    if (err?.code === 11000) throw conflict('Un compte existe déjà avec cet e-mail');
    throw err;
  }
  res.status(201).json({ token: signToken(user), user: user.toPublic() });
});

router.post('/connexion', async (req, res) => {
  requireFields(req.body, ['email', 'password']);
  const email = String(req.body.email).toLowerCase().trim();
  const user = await User.findOne({ email }).select('+passwordHash +failedLogins +lockUntil');
  // Même message si l'e-mail n'existe pas : on ne révèle pas quels comptes existent.
  if (!user) throw unauthorized('E-mail ou mot de passe incorrect');

  if (user.isLocked()) {
    const minutes = Math.ceil((user.lockUntil - Date.now()) / 60000);
    throw new HttpError(423, `Trop de tentatives. Réessayez dans ${minutes} min.`, { retryInMinutes: minutes });
  }

  if (!(await user.checkPassword(String(req.body.password)))) {
    user.failedLogins += 1;
    if (user.failedLogins >= config.maxLoginAttempts) {
      user.failedLogins = 0;
      user.lockUntil = new Date(Date.now() + config.lockMinutes * 60000);
      await user.save();
      throw new HttpError(423, `Trop de tentatives. Compte bloqué ${config.lockMinutes} min.`, { retryInMinutes: config.lockMinutes });
    }
    await user.save();
    const remainingAttempts = config.maxLoginAttempts - user.failedLogins;
    throw new HttpError(401, 'E-mail ou mot de passe incorrect', { remainingAttempts });
  }

  if (user.statut === 'SUSPENDU') throw forbidden('Ce compte est suspendu. Contactez un administrateur.');

  user.failedLogins = 0;
  user.lockUntil = null;
  user.lastLoginAt = new Date();
  await user.save();
  res.json({ token: signToken(user), user: user.toPublic() });
});

router.get('/moi', requireAuth, (req, res) => {
  res.json({ user: req.user.toPublic() });
});

export default router;
