/**
 * Collection `notifications` : ce qui concerne un membre et qu'un autre membre vient de faire.
 * `cle` identifie l'événement : le même ne prévient jamais deux fois la même personne,
 * par exemple quand quelqu'un retire puis remet sa réaction.
 */
import mongoose from 'mongoose';
import { TYPES_REACTION } from './Reaction.js';

export const TYPES_NOTIFICATION = ['REPONSE', 'COMMENTAIRE', 'REPONSE_ACCEPTEE', 'REACTION', 'SALON_OUVERT', 'SOLUTION_PUBLIEE'];
export const DUREE_NOTIFICATION = 90 * 24 * 60 * 60 * 1000;
const { ObjectId } = mongoose.Schema.Types;

const notificationSchema = new mongoose.Schema(
  {
    destinataire: { type: ObjectId, ref: 'User', required: true },
    acteur: { type: ObjectId, ref: 'User', required: true },
    type: { type: String, enum: TYPES_NOTIFICATION, required: true },
    cle: { type: String, required: true, select: false },
    probleme: { type: ObjectId, ref: 'Problem', required: true },
    /** Présents selon le type : la réponse, le commentaire ou le salon concerné, la réaction reçue */
    reponse: { type: ObjectId, ref: 'Answer', default: null },
    commentaire: { type: ObjectId, ref: 'Comment', default: null },
    salon: { type: ObjectId, ref: 'Salon', default: null },
    reaction: { type: String, enum: [...TYPES_REACTION, null], default: null },
    lue: { type: Boolean, default: false },
  },
  { timestamps: true, collection: 'notifications' },
);
notificationSchema.index({ destinataire: 1, createdAt: -1 });
notificationSchema.index({ destinataire: 1, cle: 1 }, { unique: true });
// Suppression d'une publication ou d'un commentaire
notificationSchema.index({ probleme: 1 });
notificationSchema.index({ commentaire: 1 }, { partialFilterExpression: { commentaire: { $type: 'objectId' } } });
// MongoDB supprime lui-même les notifications de plus de 90 jours
notificationSchema.index({ createdAt: 1 }, { expireAfterSeconds: DUREE_NOTIFICATION / 1000 });

export const Notification = mongoose.model('Notification', notificationSchema);
