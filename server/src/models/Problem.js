/**
 * Collection `problems` — utilisée par la Partie 2 (Ilyass) et la Partie 3 (Aymane).
 * L'auteur et la catégorie sont des références : populate('auteur', 'prenom nom role').
 */
import mongoose from 'mongoose';

export const STATUTS_PROBLEME = ['OUVERT', 'EN_COURS', 'RESOLU'];
/** Nature de la publication. Seul un PROBLEME reçoit des réponses et se résout ; les autres se commentent. */
export const TYPES_PUBLICATION = ['PROBLEME', 'DISCUSSION', 'ARTICLE', 'PROJET'];
const { ObjectId } = mongoose.Schema.Types;

const problemSchema = new mongoose.Schema(
  {
    type: { type: String, enum: TYPES_PUBLICATION, default: 'PROBLEME' },
    titre: { type: String, required: [true, 'Le titre est obligatoire'], trim: true, maxlength: 150 },
    description: { type: String, required: [true, 'La description est obligatoire'], trim: true, maxlength: 10000 },
    images: {type: [String],default: [],validate: {validator: (images) => images.length <= 3,message: 'Un problème ne peut pas contenir plus de 3 images',},},    
    // Journaux, configurations… : téléchargés, jamais affichés par le navigateur
    pieces: {
      type: [{ _id: false, nom: String, chemin: String, taille: Number }],
      default: [],
      validate: { validator: (pieces) => pieces.length <= 3, message: 'Pas plus de 3 pièces jointes' },
    },
    categorie: { type: ObjectId, ref: 'Category', default: null },
    tags: { type: [String], default: [] },
    systeme: { type: String, trim: true, maxlength: 100, default: '' },
    urgent: { type: Boolean, default: false },
    auteur: { type: ObjectId, ref: 'User', required: [true, "L'auteur est obligatoire"] },
    statut: { type: String, enum: STATUTS_PROBLEME, default: 'OUVERT' },
    // Date de résolution (réponse acceptée ou clôture) ; vide sur les problèmes résolus avant l'ajout du champ
    resoluLe: { type: Date, default: null },
    vues: { type: Number, default: 0, min: 0 },
    nbReponses: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true, collection: 'problems' },
);

// BF07 : recherche par mots-clés avec Problem.find({ $text: { $search: 'wifi' } })
problemSchema.index({ titre: 'text', description: 'text', tags: 'text' }, { default_language: 'french' });
// BF04 : fil du plus récent au plus ancien, et « mes demandes »
problemSchema.index({ createdAt: -1 });
problemSchema.index({ auteur: 1, createdAt: -1 });

export const Problem = mongoose.model('Problem', problemSchema);
