/**
 * Collection `users` — Partie 1 (Fayssal).
 * Un seul modèle pour les trois acteurs : le champ `role` distingue User, Helper et Admin
 * (le Helper « hérite » de l'utilisateur, comme dans le diagramme de classes).
 */
import mongoose from 'mongoose';
import bcrypt from 'bcrypt';

export const ROLES = ['User', 'Helper', 'Admin'];
export const STATUTS_COMPTE = ['ACTIF', 'SUSPENDU'];
const BCRYPT_ROUNDS = 12;

const userSchema = new mongoose.Schema(
  {
    nom: { type: String, required: [true, 'Le nom est obligatoire'], trim: true, maxlength: 60 },
    prenom: { type: String, required: [true, 'Le prénom est obligatoire'], trim: true, maxlength: 60 },
    email: {
      type: String,
      required: [true, "L'e-mail est obligatoire"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'E-mail invalide'],
    },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ROLES, default: 'User' },
    statut: { type: String, enum: STATUTS_COMPTE, default: 'ACTIF' },
    bio: { type: String, trim: true, maxlength: 500, default: '' },
    avatar: { type: String, default: '' },
    // Fil « Pour vous » : technologies et communautés suivies
    interets: { type: [String], default: [] },
    communautes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Category' }],
    signets: { type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Problem' }], select: false },
    vuLe: { type: Date, default: null },
    // Champs du Helper (dictionnaire des données)
    specialites: { type: [String], default: [] },
    nbreReponses: { type: Number, default: 0, min: 0 },
    // BNF01 : protection contre les essais répétés de mot de passe
    failedLogins: { type: Number, default: 0, select: false },
    lockUntil: { type: Date, default: null, select: false },
    lastLoginAt: { type: Date, default: null },
  },
  { timestamps: true, collection: 'users' },
);

export const DELAI_EN_LIGNE = 5 * 60 * 1000;

userSchema.virtual('nomComplet').get(function () {
  return `${this.prenom} ${this.nom}`;
});

userSchema.methods.setPassword = async function (password) {
  this.passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
};

userSchema.methods.checkPassword = function (password) {
  return bcrypt.compare(password, this.passwordHash);
};

userSchema.methods.isLocked = function () {
  return Boolean(this.lockUntil && this.lockUntil > new Date());
};

/** Ce que l'API renvoie : jamais le hash ni les compteurs de sécurité. */
userSchema.methods.toPublic = function () {
  return {
    id: this._id.toString(),
    nom: this.nom,
    prenom: this.prenom,
    email: this.email,
    role: this.role,
    statut: this.statut,
    bio: this.bio,
    avatar: this.avatar,
    interets: this.interets,
    communautes: this.communautes,
    enLigne: Boolean(this.vuLe && Date.now() - this.vuLe < DELAI_EN_LIGNE),
    specialites: this.specialites,
    nbreReponses: this.nbreReponses,
    createdAt: this.createdAt,
  };
};

export const User = mongoose.model('User', userSchema);
