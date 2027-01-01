/**
 * Données de démonstration : npm run seed
 * Peut être relancé sans risque : seul ce qui manque est ajouté, rien n'est modifié ni supprimé.
 * Membres reconnus à leur e-mail, catégories à leur libellé, publications à leur titre.
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { connectDb, disconnectDb } from '../src/db.js';
import { Answer, Category, Comment, Notification, Problem, Reaction, Salon, SalonMessage, User } from '../src/models/index.js';
import { DUREE_NOTIFICATION } from '../src/models/Notification.js';
import { creerNotifications } from '../src/utils/notifications.js';
import { MEMBRES, PUBLICATIONS_COMMUNAUTE, SALONS_OUVERTS } from './exemples/communaute.js';
import { PUBLICATIONS } from './exemples/publications.js';

const CATEGORIES = [
  { libelle: 'Réseau', description: 'Problèmes de connexion et de réseau' },
  { libelle: 'Windows', description: 'Problèmes liés au système Windows' },
  { libelle: 'Linux', description: 'Problèmes liés aux distributions Linux' },
  { libelle: 'Matériel', description: 'Problèmes matériels et périphériques' },
  { libelle: 'Logiciels', description: 'Problèmes liés aux applications' },
  { libelle: 'Sécurité', description: 'Problèmes de sécurité informatique' },
  { libelle: 'Développement web', description: 'Front-end, API et déploiement' },
  { libelle: 'Bases de données', description: 'SQL, MongoDB et modélisation' },
];
// Un salon ferme après 24 h sans activité ; ceux de la démonstration restent ouverts un mois
const SALON_DEMO = 30 * 24 * 3_600_000;
const FICHIERS = path.join(import.meta.dirname, 'exemples', 'fichiers');
const avant = (heures) => new Date(Date.now() - heures * 3_600_000);

await connectDb();
await Promise.all([Reaction.init(), Salon.init(), Notification.init()]);

/* ---- Catégories ---- */
for (const categorie of CATEGORIES) {
  const { upsertedCount } = await Category.updateOne({ libelle: categorie.libelle }, { $setOnInsert: categorie }, { upsert: true });
  if (upsertedCount) console.log(`+ Catégorie ${categorie.libelle}`);
}
const categories = new Map((await Category.find()).map((c) => [c.libelle, c._id]));

/* ---- Membres ---- */
const membres = new Map();
for (const { password, vu_il_y_a, communautes = [], ...data } of MEMBRES) {
  let user = await User.findOne({ email: data.email });
  if (!user) {
    user = new User({ email: data.email, prenom: data.prenom, nom: data.nom, role: data.role, createdAt: avant(24 * 200 + vu_il_y_a * 24) });
    await user.setPassword(password);
    console.log(`+ ${data.email} (${data.role}) / ${password}`);
  }
  // Compte déjà là : on ne remplit que ce qui est vide
  if (!user.bio) user.bio = data.bio;
  if (!user.specialites.length) user.specialites = data.specialites ?? [];
  if (!user.interets.length) user.interets = data.interets ?? [];
  if (!user.communautes.length) user.communautes = communautes.map((c) => categories.get(c));
  user.vuLe ??= avant(vu_il_y_a);
  await user.save();
  membres.set(data.prenom, user._id);
}
const auteurs = [...membres].filter(([prenom]) => prenom !== 'Admin').map(([, id]) => id);

/* ---- Fichiers joints ---- */
function copier(nom, dossier) {
  const destination = path.resolve('uploads', dossier);
  fs.mkdirSync(destination, { recursive: true });
  const fichier = `${crypto.randomUUID()}${path.extname(nom)}`;
  fs.copyFileSync(path.join(FICHIERS, nom), path.join(destination, fichier));
  return `/uploads/${dossier}/${fichier}`;
}

/** `total` membres réagissent, jamais l'auteur. Le décalage évite que ce soient toujours les mêmes. */
async function reagir(cible, cibleId, auteur, reactions, decalage) {
  const candidats = auteurs.filter((id) => !id.equals(auteur));
  const lignes = Object.entries(reactions).flatMap(([type, total], n) =>
    Array.from({ length: Math.min(total, candidats.length) }, (_, i) => ({ cible, cibleId, type, auteur: candidats[(decalage + n * 5 + i) % candidats.length] })));
  if (lignes.length) await Reaction.insertMany(lignes);
}

async function creerSalon(probleme, { hote, participants, redacteurs, messages, document, statut = 'OUVERT', publiePar }) {
  const derniere = avant(messages.at(-1).il_y_a);
  const salon = await Salon.create({
    probleme: probleme._id,
    hote: membres.get(hote),
    participants: participants.map((p) => ({ user: membres.get(p), rejointLe: avant(messages[0].il_y_a), vuLe: derniere })),
    document: { contenu: document, version: document ? 1 : 0, modifiePar: membres.get(redacteurs.at(-1)) ?? null, contributeurs: redacteurs.map((r) => membres.get(r)) },
    createdAt: avant(messages[0].il_y_a),
    updatedAt: derniere,
    ...(statut === 'FERME' ? { statut, motifFermeture: 'PUBLIE', fermeLe: derniere, expireLe: derniere } : { expireLe: new Date(Date.now() + SALON_DEMO) }),
  });
  // Un par un : l'ordre des identifiants est l'ordre de la conversation
  for (const { de, il_y_a, ...m } of messages) await SalonMessage.create({ ...m, salon: salon._id, auteur: membres.get(de), createdAt: avant(il_y_a) });
  if (statut !== 'FERME') return;

  const auteur = membres.get(publiePar);
  const reponse = await Answer.create({
    probleme: probleme._id, auteur, contenu: document, estAcceptee: true, salon: salon._id,
    contributeurs: redacteurs.filter((r) => r !== publiePar).map((r) => membres.get(r)), createdAt: derniere,
  });
  await Salon.updateOne({ _id: salon._id }, { reponse: reponse._id }, { timestamps: false });
  await Problem.updateOne({ _id: probleme._id }, { $inc: { nbReponses: 1 } });
  await User.updateOne({ _id: auteur }, { $inc: { nbreReponses: 1 } });
  await reagir('Reponse', reponse._id, auteur, { UTILE: 6, MERCI: 3 }, 2);
}

/* ---- Publications ---- */
let ajoutees = 0;
for (const [i, exemple] of [...PUBLICATIONS, ...PUBLICATIONS_COMMUNAUTE].entries()) {
  const { il_y_a, resolu_il_y_a, auteur, categorie, reponses = [], commentaires = [], images = [], pieces = [], salon, reactions = { UTILE: 2 + (i % 5) }, ...champs } = exemple;
  const existante = await Problem.findOne({ titre: champs.titre });
  if (existante) {
    // Exemple ajouté par une version précédente de ce script, avant les réactions
    if (!(await Reaction.exists({ cibleId: existante._id }))) await reagir('Probleme', existante._id, existante.auteur, reactions, i);
    continue;
  }

  const probleme = await Problem.create({
    ...champs,
    auteur: membres.get(auteur),
    categorie: categories.get(categorie),
    images: images.map((nom) => copier(nom, 'problems')),
    pieces: pieces.map((nom) => ({ nom, chemin: copier(nom, 'pieces'), taille: fs.statSync(path.join(FICHIERS, nom)).size })),
    createdAt: avant(il_y_a),
    nbReponses: reponses.length,
    statut: resolu_il_y_a ? 'RESOLU' : reponses.length ? 'EN_COURS' : 'OUVERT',
    resoluLe: resolu_il_y_a ? avant(resolu_il_y_a) : null,
  });
  await reagir('Probleme', probleme._id, probleme.auteur, reactions, i);
  for (const r of reponses) {
    const reponse = await Answer.create({ probleme, auteur: membres.get(r.de), contenu: r.contenu, estAcceptee: Boolean(r.acceptee), createdAt: avant(r.il_y_a) });
    await User.updateOne({ _id: membres.get(r.de) }, { $inc: { nbreReponses: 1 } });
    await reagir('Reponse', reponse._id, reponse.auteur, r.acceptee ? { UTILE: 3 + (i % 4), MERCI: 1 } : { UTILE: 1 }, i);
  }
  for (const c of commentaires) {
    await Comment.create({ cible: 'Probleme', cibleId: probleme._id, auteur: membres.get(c.de), contenu: c.contenu, createdAt: avant(c.il_y_a) });
  }
  if (salon) await creerSalon(probleme, salon);
  ajoutees += 1;
}
console.log(ajoutees ? `+ ${ajoutees} publications` : '= Publications déjà présentes');

/* ---- Salons ouverts ---- */
for (const exemple of SALONS_OUVERTS) {
  const probleme = await Problem.findOne({ titre: exemple.probleme, statut: { $ne: 'RESOLU' } });
  if (!probleme || (await Salon.exists({ probleme: probleme._id }))) continue;
  await creerSalon(probleme, exemple);
  console.log(`+ Salon d'aide : ${probleme.titre}`);
}

/* ---- Signets des deux comptes les plus utilisés en démonstration ---- */
const aGarder = await Problem.find({ type: 'ARTICLE' }).sort({ createdAt: -1 }).limit(3).select('_id');
for (const prenom of ['Salma', 'Yassine']) {
  await User.updateOne({ _id: membres.get(prenom), 'signets.0': { $exists: false } }, { $set: { signets: aGarder.map((p) => p._id) } });
}

/* ---- Notifications : elles racontent les échanges ci-dessus, entre membres de la démonstration ---- */
const deLaDemo = { $in: [...membres.values()] };
let notifications = 0;
/** Au-delà de 24 h, déjà lue ; au-delà de 90 jours, MongoDB l'effacerait. Une notification existante n'est pas touchée. */
async function prevenir(destinataires, { createdAt, ...champs }) {
  const age = Date.now() - createdAt;
  if (age < DUREE_NOTIFICATION) notifications += await creerNotifications(destinataires, { ...champs, createdAt, lue: age > 24 * 3_600_000 });
}

const problemes = new Map((await Problem.find({ auteur: deLaDemo })).map((p) => [String(p._id), p]));
const reponses = new Map((await Answer.find({ auteur: deLaDemo })).map((r) => [String(r._id), r]));
/** La publication ou la réponse visée par un commentaire ou une réaction. */
const cibleDe = ({ cible, cibleId }) => {
  const document = (cible === 'Reponse' ? reponses : problemes).get(String(cibleId));
  return document && { document, champs: cible === 'Reponse' ? { probleme: document.probleme, reponse: document._id } : { probleme: document._id } };
};

for (const r of reponses.values()) {
  const probleme = problemes.get(String(r.probleme));
  if (!probleme) continue;
  const champs = { probleme: probleme._id, reponse: r._id };
  await prevenir([probleme.auteur, ...(r.salon ? r.contributeurs : [])], { ...champs, type: r.salon ? 'SOLUTION_PUBLIEE' : 'REPONSE', salon: r.salon, acteur: r.auteur, createdAt: r.createdAt });
  if (r.estAcceptee && probleme.resoluLe) await prevenir([r.auteur, ...r.contributeurs], { ...champs, type: 'REPONSE_ACCEPTEE', acteur: probleme.auteur, createdAt: probleme.resoluLe });
}
for (const c of await Comment.find({ auteur: deLaDemo })) {
  const cible = cibleDe(c);
  if (cible) await prevenir([cible.document.auteur], { ...cible.champs, type: 'COMMENTAIRE', commentaire: c._id, acteur: c.auteur, createdAt: c.createdAt });
}
for (const s of await Salon.find({ hote: deLaDemo })) {
  const probleme = problemes.get(String(s.probleme));
  if (probleme) await prevenir([probleme.auteur], { type: 'SALON_OUVERT', probleme: probleme._id, salon: s._id, acteur: s.hote, createdAt: s.createdAt });
}
// Deux réactions par publication suffisent. Le script les crée toutes au même instant : on les date peu après leur cible.
const vues = new Map();
for (const r of await Reaction.find({ auteur: deLaDemo }).sort({ _id: 1 })) {
  const cible = cibleDe(r);
  const rang = vues.get(String(r.cibleId)) ?? 0;
  if (!cible || rang >= 2) continue;
  vues.set(String(r.cibleId), rang + 1);
  const createdAt = new Date(Math.min(r.createdAt, cible.document.createdAt.getTime() + (rang + 1) * 40 * 60_000));
  await prevenir([cible.document.auteur], { ...cible.champs, type: 'REACTION', reaction: r.type, acteur: r.auteur, createdAt });
}
console.log(notifications ? `+ ${notifications} notifications` : '= Notifications déjà présentes');

await disconnectDb();
