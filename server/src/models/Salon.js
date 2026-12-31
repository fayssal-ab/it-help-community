/**
 * Collections `salons` et `salonmessages` : les salons d'aide (Help Rooms).
 * Un salon est temporaire et attaché à un problème. On y discute, on échange du code
 * et on rédige à plusieurs la solution, publiée ensuite comme une réponse.
 */
import mongoose from 'mongoose';

const { ObjectId } = mongoose.Schema.Types;
export const DUREE_INACTIVITE = 24 * 60 * 60 * 1000;
export const LANGAGES = ['texte', 'bash', 'powershell', 'javascript', 'typescript', 'python', 'java', 'c', 'php', 'sql', 'json', 'yaml', 'html', 'css'];

const salonSchema = new mongoose.Schema(
  {
    probleme: { type: ObjectId, ref: 'Problem', required: true },
    hote: { type: ObjectId, ref: 'User', required: true },
    statut: { type: String, enum: ['OUVERT', 'FERME'], default: 'OUVERT' },
    /** Pourquoi le salon a fermé : solution publiée, problème résolu, fermé à la main, 24 h sans activité */
    motifFermeture: { type: String, enum: ['PUBLIE', 'RESOLU', 'MANUEL', 'INACTIF', null], default: null },
    fermeLe: { type: Date, default: null },
    expireLe: { type: Date, default: () => new Date(Date.now() + DUREE_INACTIVITE) },
    participants: [{ _id: false, user: { type: ObjectId, ref: 'User' }, rejointLe: { type: Date, default: Date.now }, vuLe: { type: Date, default: Date.now } }],
    // `version` augmente à chaque enregistrement : deux membres ne peuvent pas s'écraser sans le savoir
    document: {
      contenu: { type: String, default: '', maxlength: 10000 },
      version: { type: Number, default: 0 },
      modifiePar: { type: ObjectId, ref: 'User', default: null },
      contributeurs: [{ type: ObjectId, ref: 'User' }],
    },
    reponse: { type: ObjectId, ref: 'Answer', default: null },
  },
  { timestamps: true, collection: 'salons' },
);
// Un seul salon ouvert par problème
salonSchema.index({ probleme: 1 }, { unique: true, partialFilterExpression: { statut: 'OUVERT' } });
salonSchema.index({ statut: 1, expireLe: 1 });

const messageSchema = new mongoose.Schema(
  {
    salon: { type: ObjectId, ref: 'Salon', required: true },
    auteur: { type: ObjectId, ref: 'User', required: true },
    type: { type: String, enum: ['TEXTE', 'CODE', 'SYSTEME'], default: 'TEXTE' },
    contenu: { type: String, required: true, maxlength: 10000 },
    langage: { type: String, enum: LANGAGES, default: 'texte' },
  },
  { timestamps: true, collection: 'salonmessages' },
);
messageSchema.index({ salon: 1, _id: 1 });

export const Salon = mongoose.model('Salon', salonSchema);
export const SalonMessage = mongoose.model('SalonMessage', messageSchema);
