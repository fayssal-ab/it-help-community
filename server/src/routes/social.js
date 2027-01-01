/**
 * Réactions, signets, communautés et recherche globale.
 *   POST   /api/reactions                         { cible, cibleId, type }
 *   DELETE /api/reactions/:cible/:cibleId/:type
 *   GET    /api/signets            POST | DELETE /api/signets/:problemeId
 *   GET    /api/communautes        POST | DELETE /api/communautes/:id/adhesion
 *   GET    /api/recherche?q=
 */
import { Router } from 'express';
import { Answer, Category, Problem, Reaction, User } from '../models/index.js';
import { CIBLES } from '../models/Comment.js';
import { TYPES_REACTION } from '../models/Reaction.js';
import { optionalAuth, requireAuth } from '../middleware/auth.js';
import { badRequest, notFound } from '../utils/httpError.js';
import { avecSuivi, commencantPar } from '../utils/publications.js';
import { notifier } from '../utils/notifications.js';
import { avecReactions } from '../utils/reactions.js';

const MEMBRE = 'prenom nom role avatar';
const MODELES = { Probleme: Problem, Reponse: Answer };

/* ---- Réactions ---- */
export const reactions = Router();
reactions.use(requireAuth);

async function lireCible({ cible, cibleId, type }) {
  if (!CIBLES.includes(cible)) throw badRequest(`Cible invalide : ${CIBLES.join(' ou ')}`);
  if (!TYPES_REACTION.includes(type)) throw badRequest('Réaction inconnue');
  const document = await MODELES[cible].findById(String(cibleId));
  if (!document) throw notFound('Publication introuvable');
  return document;
}
async function etat(document, user) {
  const [{ reactions: total, mesReactions }] = await avecReactions([document], user);
  return { reactions: total, mesReactions };
}

reactions.post('/', async (req, res) => {
  const document = await lireCible(req.body ?? {});
  const cle = { cible: req.body.cible, cibleId: document._id, auteur: req.user._id, type: req.body.type };
  await Reaction.updateOne(cle, { $setOnInsert: cle }, { upsert: true });
  await notifier([document.auteur], {
    type: 'REACTION', acteur: req.user._id, reaction: cle.type,
    ...(cle.cible === 'Reponse' ? { probleme: document.probleme, reponse: document._id } : { probleme: document._id }),
  });
  res.status(201).json(await etat(document, req.user));
});

reactions.delete('/:cible/:cibleId/:type', async (req, res) => {
  const document = await lireCible(req.params);
  await Reaction.deleteOne({ cibleId: document._id, auteur: req.user._id, type: req.params.type });
  res.json(await etat(document, req.user));
});

/* ---- Signets ---- */
export const signets = Router();
signets.use(requireAuth);

signets.get('/', async (req, res) => {
  const { signets: ids } = await User.findById(req.user._id).select('+signets');
  const trouves = await Problem.find({ _id: { $in: ids } }).populate('auteur', MEMBRE).populate('categorie', 'libelle');
  // Le dernier signet ajouté en premier
  const ordre = new Map(ids.map((id, i) => [String(id), i]));
  trouves.sort((a, b) => ordre.get(String(b._id)) - ordre.get(String(a._id)));
  res.json({ problemes: await avecSuivi(trouves, req.user) });
});

signets.post('/:id', async (req, res) => {
  if (!(await Problem.exists({ _id: req.params.id }))) throw notFound('Publication introuvable');
  await User.updateOne({ _id: req.user._id }, { $addToSet: { signets: req.params.id } });
  res.status(201).json({ signet: true });
});

signets.delete('/:id', async (req, res) => {
  await User.updateOne({ _id: req.user._id }, { $pull: { signets: req.params.id } });
  res.json({ signet: false });
});

/* ---- Communautés : les catégories, vues par leurs membres ---- */
export const communautes = Router();
const SEMAINE = 7 * 24 * 60 * 60 * 1000;

communautes.get('/', async (req, res) => {
  const [categories, membres, publications] = await Promise.all([
    Category.find().sort({ libelle: 1 }),
    User.aggregate([{ $match: { statut: 'ACTIF' } }, { $unwind: '$communautes' }, { $group: { _id: '$communautes', n: { $sum: 1 } } }]),
    Problem.aggregate([{
      $group: {
        _id: '$categorie',
        n: { $sum: 1 },
        semaine: { $sum: { $cond: [{ $gte: ['$createdAt', new Date(Date.now() - SEMAINE)] }, 1, 0] } },
      },
    }]),
  ]);
  const membresDe = new Map(membres.map((m) => [String(m._id), m.n]));
  const publicationsDe = new Map(publications.map((p) => [String(p._id), p]));
  res.json({
    communautes: categories.map((c) => ({
      _id: c._id,
      libelle: c.libelle,
      description: c.description,
      membres: membresDe.get(String(c._id)) ?? 0,
      publications: publicationsDe.get(String(c._id))?.n ?? 0,
      cetteSemaine: publicationsDe.get(String(c._id))?.semaine ?? 0,
    })),
  });
});

const adhesion = (operateur) => async (req, res) => {
  if (!(await Category.exists({ _id: req.params.id }))) throw notFound('Communauté introuvable');
  const user = await User.findByIdAndUpdate(req.user._id, { [operateur]: { communautes: req.params.id } }, { returnDocument: 'after' });
  res.json({ user: user.toPublic() });
};
communautes.post('/:id/adhesion', requireAuth, adhesion('$addToSet'));
communautes.delete('/:id/adhesion', requireAuth, adhesion('$pull'));

/* ---- Recherche globale ---- */
export const recherche = Router();

recherche.get('/', optionalAuth, async (req, res) => {
  const mots = String(req.query.q ?? '').trim().slice(0, 100).split(/\s+/).filter(Boolean).slice(0, 6);
  if (!mots.length) return res.json({ publications: [], solutions: [], technologies: [], membres: [] });
  const motifs = mots.map(commencantPar);
  // Chaque mot doit commencer un mot d'au moins un des champs : « mong dup » trouve « MongoDB duplicate key »
  const partout = (...champs) => ({ $and: motifs.map((m) => ({ $or: champs.map((c) => ({ [c]: m })) })) });

  const [publications, reponses, technologies, membres] = await Promise.all([
    Problem.find(partout('titre', 'description', 'tags')).sort({ createdAt: -1 }).limit(10).select('titre type statut nbReponses createdAt'),
    Answer.find({ estAcceptee: true, ...partout('contenu') }).sort({ createdAt: -1 }).limit(6).populate('auteur', MEMBRE).populate('probleme', 'titre'),
    Problem.aggregate([{ $unwind: '$tags' }, { $match: { $or: motifs.map((m) => ({ tags: m })) } }, { $group: { _id: '$tags', total: { $sum: 1 } } }, { $sort: { total: -1, _id: 1 } }, { $limit: 8 }]),
    // Les profils sont réservés aux membres connectés
    req.user ? User.find({ statut: 'ACTIF', ...partout('prenom', 'nom', 'specialites') }).limit(8).select(`${MEMBRE} specialites nbreReponses`) : [],
  ]);
  res.json({
    publications,
    solutions: reponses.filter((r) => r.probleme).map((r) => ({ _id: r._id, auteur: r.auteur, probleme: r.probleme, extrait: r.contenu.slice(0, 240) })),
    technologies: technologies.map((t) => ({ nom: t._id, total: t.total })),
    membres,
  });
});
