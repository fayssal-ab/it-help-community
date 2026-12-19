/**
 * Collection `categories` — utilisée par la Partie 2 (Ilyass).
 * Classe les problèmes : Réseau, Windows, Linux…
 */
import mongoose from 'mongoose';

const categorySchema = new mongoose.Schema(
  {
    libelle: { type: String, required: [true, 'Le libellé est obligatoire'], unique: true, trim: true, maxlength: 60 },
    description: { type: String, trim: true, maxlength: 300, default: '' },
  },
  { timestamps: true, collection: 'categories' },
);

export const Category = mongoose.model('Category', categorySchema);
