import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import mongoose from 'mongoose';
import { config } from './config.js';
import authRoutes from './routes/auth.js';
import userRoutes from './routes/users.js';
import problemeRoutes from './routes/problemes.js';
import categorieRoutes from './routes/categories.js';
import reponseRoutes, { reponsesDuProbleme } from './routes/reponses.js';
import commentaireRoutes from './routes/commentaires.js';
import adminRoutes from './routes/admin.js';
import { communautes, reactions, recherche, signets } from './routes/social.js';
import salonRoutes from './routes/salons.js';
import notificationRoutes from './routes/notifications.js';
import { errorHandler, notFoundRoute } from './middleware/error.js';
import path from 'node:path';

export function createApp() {
  const app = express();
  app.use(helmet());
  app.use(cors({ origin: config.clientUrl }));
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/sante', (req, res) => {
    res.json({ ok: true, mongo: mongoose.connection.readyState === 1 ? 'connecté' : 'déconnecté' });
  });

  // Partie 1
  app.use('/api/auth', authRoutes);
  app.use('/api/utilisateurs', userRoutes);
  // Partie 2
  app.use('/api/problemes', problemeRoutes);
  app.use('/api/categories', categorieRoutes);
  // Partie 3
  app.use('/api/problemes/:id', reponsesDuProbleme);
  app.use('/api/reponses', reponseRoutes);
  app.use('/api/commentaires', commentaireRoutes);
  app.use('/api/admin', adminRoutes);

  // Réseau social
  app.use('/api/reactions', reactions);
  app.use('/api/signets', signets);
  app.use('/api/communautes', communautes);
  app.use('/api/recherche', recherche);
  app.use('/api/salons', salonRoutes);
  app.use('/api/notifications', notificationRoutes);

  app.use('/api', notFoundRoute);
  // Un journal ou un PDF envoyé par un membre se télécharge, il ne s'ouvre pas dans le site
  app.use('/uploads/pieces', express.static(path.resolve('uploads/pieces'), { setHeaders: (res) => res.setHeader('Content-Disposition', 'attachment') }));
  app.use('/uploads', express.static(path.resolve('uploads')));
  app.use(errorHandler);
  return app;
}
