/**
 * Collection `answers` — utilisée par la Partie 3 (Aymane).
 * Réponse d'un Helper à un problème (BF05), acceptée ou non par l'auteur du problème (BF08).
 */
import mongoose from 'mongoose';

const { ObjectId } = mongoose.Schema.Types;

const answerSchema = new mongoose.Schema(
  {
    probleme: { type: ObjectId, ref: 'Problem', required: [true, 'Le problème est obligatoire'] },
    auteur: { type: ObjectId, ref: 'User', required: [true, "L'auteur est obligatoire"] },
    contenu: { type: String, required: [true, 'Le contenu est obligatoire'], trim: true, maxlength: 10000 },
    estAcceptee: { type: Boolean, default: false },
    // Réponse rédigée à plusieurs dans un salon d'aide
    salon: { type: ObjectId, ref: 'Salon', default: null },
    contributeurs: [{ type: ObjectId, ref: 'User' }],
    votes: { type: Number, default: 0 },
  },
  { timestamps: true, collection: 'answers' },
);

// Réponses d'un problème : l'acceptée en premier, puis les plus récentes
answerSchema.index({ probleme: 1, estAcceptee: -1, createdAt: -1 });

export const Answer = mongoose.model('Answer', answerSchema);
