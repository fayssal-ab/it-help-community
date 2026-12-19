/**
 * Collection `comments` — utilisée par la Partie 3 (Aymane).
 * Un commentaire porte soit sur un problème, soit sur une réponse (BF06) :
 * `cible` dit lequel des deux, `cibleId` contient son identifiant.
 */
import mongoose from 'mongoose';

export const CIBLES = ['Probleme', 'Reponse'];
const { ObjectId } = mongoose.Schema.Types;

const commentSchema = new mongoose.Schema(
  {
    cible: { type: String, enum: CIBLES, required: [true, 'La cible est obligatoire'] },
    cibleId: {
      type: ObjectId,
      required: [true, "L'identifiant de la cible est obligatoire"],
      // `cible` est en français (API), les modèles s'appellent Problem et Answer
      ref() {
        return this.cible === 'Reponse' ? 'Answer' : 'Problem';
      },
    },
    auteur: { type: ObjectId, ref: 'User', required: [true, "L'auteur est obligatoire"] },
    contenu: { type: String, required: [true, 'Le contenu est obligatoire'], trim: true, maxlength: 2000 },
  },
  { timestamps: true, collection: 'comments' },
);

commentSchema.index({ cible: 1, cibleId: 1, createdAt: 1 });

export const Comment = mongoose.model('Comment', commentSchema);
