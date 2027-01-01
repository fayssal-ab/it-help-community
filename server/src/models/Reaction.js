/**
 * Collection `reactions` : ce qu'un membre exprime sur une publication ou une réponse.
 * L'index unique garantit une seule réaction de chaque type par membre.
 */
import mongoose from 'mongoose';
import { CIBLES } from './Comment.js';

export const TYPES_REACTION = ['UTILE', 'MEME_PROBLEME', 'MERCI'];
const { ObjectId } = mongoose.Schema.Types;

const reactionSchema = new mongoose.Schema(
  {
    cible: { type: String, enum: CIBLES, required: true },
    cibleId: { type: ObjectId, required: true },
    auteur: { type: ObjectId, ref: 'User', required: true },
    type: { type: String, enum: TYPES_REACTION, required: true },
  },
  { timestamps: true, collection: 'reactions' },
);
reactionSchema.index({ cibleId: 1, auteur: 1, type: 1 }, { unique: true });

export const Reaction = mongoose.model('Reaction', reactionSchema);
