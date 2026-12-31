/** Lectures transversales : problème du jour, index des technologies, contributions d'un membre. */
import crypto from 'node:crypto';
import { Answer, Comment, Problem, Salon, User } from '../models/index.js';
import { avecReactions } from './reactions.js';

const LONGUEUR_EXTRAIT = 320;
const UN_AN = 365 * 24 * 60 * 60 * 1000;
const PROBLEME = { $in: ['PROBLEME', null] }; // null : documents créés avant le champ `type`

const echapper = (texte) => String(texte).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** Un tag, sans tenir compte des majuscules : « DNS » = « dns ». */
export const exact = (tag) => new RegExp(`^${echapper(tag)}$`, 'i');
export const commencantPar = (texte) => new RegExp(`(^|[^\\p{L}\\p{N}])${echapper(texte)}`, 'iu');

/** Complète des publications pour l'affichage : solution, compteurs, salon ouvert, et ce que `user` en a fait. */
export async function avecSuivi(problemes, user) {
  const ids = problemes.map((p) => p._id);
  const resolus = problemes.filter((p) => p.statut === 'RESOLU').map((p) => p._id);
  const [solutions, comptes, salons, signets, publics] = await Promise.all([
    Answer.find({ probleme: { $in: resolus }, estAcceptee: true }).populate('auteur', 'prenom nom role avatar'),
    Comment.aggregate([
      { $match: { cible: 'Probleme', cibleId: { $in: ids } } },
      { $group: { _id: '$cibleId', total: { $sum: 1 } } },
    ]),
    Salon.find({ probleme: { $in: ids }, statut: 'OUVERT', expireLe: { $gt: new Date() } }).select('probleme participants'),
    user ? User.findById(user._id).select('+signets').then((u) => new Set(u?.signets.map(String))) : new Set(),
    avecReactions(problemes, user),
  ]);
  const solutionDe = new Map(solutions.map((s) => [String(s.probleme), s]));
  const commentairesDe = new Map(comptes.map((c) => [String(c._id), c.total]));
  const salonDe = new Map(salons.map((s) => [String(s.probleme), { _id: s._id, participants: s.participants.length }]));

  return publics.map((p) => {
    const id = String(p._id);
    const s = solutionDe.get(id);
    return {
      ...p,
      nbCommentaires: commentairesDe.get(id) ?? 0,
      solution: s ? { _id: s._id, auteur: s.auteur, extrait: s.contenu.slice(0, LONGUEUR_EXTRAIT), collective: Boolean(s.salon) } : null,
      salon: salonDe.get(id) ?? null,
      signet: signets.has(id),
    };
  });
}

/** Publications proches : d'abord celles qui partagent le plus de tags, puis la même catégorie. */
export async function similaires(probleme) {
  return Problem.aggregate([
    { $match: { _id: { $ne: probleme._id }, $or: [{ tags: { $in: probleme.tags } }, ...(probleme.categorie ? [{ categorie: probleme.categorie }] : [])] } },
    { $addFields: { communs: { $size: { $setIntersection: ['$tags', probleme.tags] } }, resolu: { $eq: ['$statut', 'RESOLU'] } } },
    { $sort: { communs: -1, resolu: -1, createdAt: -1 } },
    { $limit: 5 },
    { $project: { titre: 1, type: { $ifNull: ['$type', 'PROBLEME'] }, statut: 1, nbReponses: 1 } },
  ]);
}

/**
 * Un problème non résolu, le même pour tout le monde pendant toute la journée.
 * Chaque candidat reçoit un rang tiré de son identifiant et de la date : aucune tâche planifiée,
 * et une publication ajoutée ou résolue en cours de journée ne change pas le choix.
 */
export async function problemeDuJour(maintenant = new Date()) {
  const minuit = new Date(maintenant);
  minuit.setHours(0, 0, 0, 0);
  const nonResolu = { type: PROBLEME, $or: [{ statut: { $ne: 'RESOLU' } }, { resoluLe: { $gte: minuit } }] };

  let candidats = await Problem.find({ ...nonResolu, createdAt: { $lt: minuit } }).select('_id');
  if (!candidats.length) candidats = await Problem.find(nonResolu).select('_id');
  if (!candidats.length) return null;

  const rang = (id) => crypto.createHash('sha1').update(`${minuit.toDateString()}:${id}`).digest('hex');
  const [choisi] = candidats.map((c) => ({ id: c._id, rang: rang(c._id) })).sort((a, b) => a.rang.localeCompare(b.rang));
  return Problem.findById(choisi.id).populate('auteur', 'prenom nom role avatar').populate('categorie', 'libelle');
}

/** Chaque tag, avec ses volumes et ses trois dernières connaissances : problèmes résolus et articles. */
export async function indexTechnologies() {
  const connaissance = { $or: [{ $eq: ['$statut', 'RESOLU'] }, { $eq: ['$type', 'ARTICLE'] }] };
  const lignes = await Problem.aggregate([
    { $sort: { createdAt: -1 } },
    { $unwind: '$tags' },
    {
      $group: {
        _id: '$tags',
        total: { $sum: 1 },
        documentes: { $sum: { $cond: [connaissance, 1, 0] } },
        entrees: { $push: { $cond: [connaissance, { _id: '$_id', titre: '$titre', type: { $ifNull: ['$type', 'PROBLEME'] } }, '$$REMOVE'] } },
      },
    },
    { $project: { _id: 0, nom: '$_id', total: 1, documentes: 1, entrees: { $slice: ['$entrees', 3] } } },
  ]);
  return lignes.sort((a, b) => a.nom.localeCompare(b.nom, 'fr', { sensitivity: 'base' }));
}

/** Les contributions publiques d'un membre depuis un an, de la plus récente à la plus ancienne. */
export async function contributions(userId) {
  const filtre = { auteur: userId, createdAt: { $gte: new Date(Date.now() - UN_AN) } };
  const [publications, reponses, commentaires] = await Promise.all([
    Problem.find(filtre).select('titre type createdAt'),
    Answer.find(filtre).select('probleme estAcceptee createdAt'),
    Comment.find(filtre).select('cible cibleId createdAt'),
  ]);

  // Un commentaire sur une réponse renvoie au problème de cette réponse
  const reponsesCitees = await Answer.find({
    _id: { $in: commentaires.filter((c) => c.cible === 'Reponse').map((c) => c.cibleId) },
  }).select('probleme');
  const problemeDeLaReponse = new Map(reponsesCitees.map((r) => [String(r._id), r.probleme]));
  const problemeDuCommentaire = (c) => (c.cible === 'Reponse' ? problemeDeLaReponse.get(String(c.cibleId)) : c.cibleId);

  const cites = await Problem.find({
    _id: { $in: [...reponses.map((r) => r.probleme), ...commentaires.map(problemeDuCommentaire).filter(Boolean)] },
  }).select('titre');
  const titres = new Map(cites.map((p) => [String(p._id), p.titre]));

  return [
    ...publications.map((p) => ({ _id: p._id, nature: 'PUBLICATION', type: p.type, date: p.createdAt, probleme: p._id, titre: p.titre })),
    ...reponses.map((r) => ({ _id: r._id, nature: 'REPONSE', acceptee: r.estAcceptee, date: r.createdAt, probleme: r.probleme, titre: titres.get(String(r.probleme)) })),
    ...commentaires.map((c) => {
      const probleme = problemeDuCommentaire(c);
      return { _id: c._id, nature: 'COMMENTAIRE', date: c.createdAt, probleme, titre: titres.get(String(probleme)) };
    }),
  ]
    .filter((c) => c.titre) // la publication d'origine a pu être supprimée
    .sort((a, b) => b.date - a.date);
}
