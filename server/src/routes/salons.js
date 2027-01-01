/**
 * Salons d'aide (Help Rooms). Un salon ouvert par problème ; il se ferme après 24 h sans activité.
 *   GET   /api/salons                       salons ouverts
 *   POST  /api/salons                       { probleme }  (auteur du problème, Helper ou Admin)
 *   GET   /api/salons/:id?apres=<message>   le salon et ses nouveaux messages
 *   POST  /api/salons/:id/rejoindre | /quitter | /fermer | /publier
 *   POST  /api/salons/:id/messages          { type: 'TEXTE' | 'CODE', contenu, langage? }
 *   PATCH /api/salons/:id/document          { contenu, version }  409 si quelqu'un a enregistré entre-temps
 */
import { Router } from 'express';
import { isValidObjectId } from 'mongoose';
import { Problem, Salon, SalonMessage } from '../models/index.js';
import { DUREE_INACTIVITE } from '../models/Salon.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { badRequest, conflict, forbidden, HttpError, notFound } from '../utils/httpError.js';
import { notifier } from '../utils/notifications.js';
import { ajouterReponse } from '../utils/reponses.js';
import { fermerInactifs, fermerSalon } from '../utils/salons.js';
import { requireFields } from '../utils/validate.js';

const MEMBRE = 'prenom nom role avatar';
const PRESENT = 20_000;
const MESSAGES_MAX = 200;
const router = Router();

const estAideur = (user) => user.role === 'Helper' || user.role === 'Admin';
const prolonger = () => ({ expireLe: new Date(Date.now() + DUREE_INACTIVITE) });
const participe = (salon, user) => salon.participants.some((p) => user._id.equals(p.user?._id ?? p.user));

const complet = (requete) => requete.populate([
  { path: 'probleme', select: 'titre description statut auteur tags systeme', populate: { path: 'auteur', select: MEMBRE } },
  { path: 'participants.user', select: MEMBRE },
  { path: 'document.modifiePar document.contributeurs hote', select: MEMBRE },
]);

function presenter(salon) {
  const s = salon.toJSON();
  s.participants = s.participants.filter((p) => p.user).map((p) => ({ ...p, present: Date.now() - new Date(p.vuLe) < PRESENT }));
  return s;
}

const systeme = (salon, user, contenu) => SalonMessage.create({ salon, auteur: user._id, type: 'SYSTEME', contenu });

/** Un salon ouvert où `req.user` participe : nécessaire pour écrire. */
async function salonOuEcrire(req) {
  await fermerInactifs();
  const salon = await Salon.findById(req.params.id);
  if (!salon) throw notFound('Salon introuvable');
  if (salon.statut !== 'OUVERT') throw conflict('Ce salon est fermé');
  if (!participe(salon, req.user)) throw forbidden('Rejoignez le salon pour y participer');
  return salon;
}

router.get('/', async (req, res) => {
  await fermerInactifs();
  const salons = await complet(Salon.find({ statut: 'OUVERT' }).sort({ updatedAt: -1 }).limit(50));
  res.json({ salons: salons.filter((s) => s.probleme).map(presenter) });
});

router.post('/', requireAuth, async (req, res) => {
  requireFields(req.body, ['probleme']);
  await fermerInactifs();
  const probleme = await Problem.findById(req.body.probleme);
  if (!probleme) throw notFound('Problème introuvable');
  if (probleme.type !== 'PROBLEME') throw conflict("Un salon d'aide s'ouvre sur un problème");
  if (probleme.statut === 'RESOLU') throw conflict('Ce problème est déjà résolu');
  if (!probleme.auteur.equals(req.user._id) && !estAideur(req.user)) throw forbidden("Seuls l'auteur du problème et les Helpers peuvent ouvrir un salon");

  try {
    const salon = await Salon.create({ probleme: probleme._id, hote: req.user._id, participants: [{ user: req.user._id }] });
    await systeme(salon._id, req.user, 'a ouvert le salon');
    await notifier([probleme.auteur], { type: 'SALON_OUVERT', acteur: req.user._id, probleme: probleme._id, salon: salon._id });
    res.status(201).json({ salon: { _id: salon._id } });
  } catch (err) {
    if (err?.code !== 11000) throw err;
    // Un autre membre vient de l'ouvrir : on y envoie l'utilisateur
    const existant = await Salon.findOne({ probleme: probleme._id, statut: 'OUVERT' });
    res.json({ salon: { _id: existant._id } });
  }
});

router.get('/:id', requireAuth, async (req, res) => {
  await fermerInactifs();
  const { apres } = req.query;
  if (apres && !isValidObjectId(apres)) throw badRequest('Message invalide');
  await Salon.updateOne(
    { _id: req.params.id, statut: 'OUVERT', 'participants.user': req.user._id },
    { 'participants.$.vuLe': new Date() },
    { timestamps: false },
  );
  const salon = await complet(Salon.findById(req.params.id));
  if (!salon?.probleme) throw notFound('Salon introuvable');
  const messages = await SalonMessage.find({ salon: salon._id, ...(apres && { _id: { $gt: apres } }) })
    .sort({ _id: -1 }).limit(MESSAGES_MAX).populate('auteur', MEMBRE);
  res.json({ salon: presenter(salon), messages: messages.reverse() });
});

router.post('/:id/rejoindre', requireAuth, async (req, res) => {
  await fermerInactifs();
  const { modifiedCount } = await Salon.updateOne(
    { _id: req.params.id, statut: 'OUVERT', 'participants.user': { $ne: req.user._id } },
    { $push: { participants: { user: req.user._id } }, $set: prolonger() },
  );
  if (modifiedCount) await systeme(req.params.id, req.user, 'a rejoint le salon');
  else {
    const salon = await Salon.findById(req.params.id);
    if (!salon) throw notFound('Salon introuvable');
    if (salon.statut !== 'OUVERT') throw conflict('Ce salon est fermé');
  }
  res.json({ message: 'Vous participez au salon' });
});

router.post('/:id/quitter', requireAuth, async (req, res) => {
  const salon = await salonOuEcrire(req);
  await Salon.updateOne({ _id: salon._id }, { $pull: { participants: { user: req.user._id } } });
  await systeme(salon._id, req.user, 'a quitté le salon');
  res.json({ message: 'Vous avez quitté le salon' });
});

router.post('/:id/messages', requireAuth, async (req, res) => {
  requireFields(req.body, ['contenu']);
  const salon = await salonOuEcrire(req);
  const type = req.body.type === 'CODE' ? 'CODE' : 'TEXTE';
  const message = await SalonMessage.create({ salon: salon._id, auteur: req.user._id, type, contenu: String(req.body.contenu).trimEnd(), ...(type === 'CODE' && { langage: req.body.langage }) });
  await Salon.updateOne({ _id: salon._id }, prolonger());
  await message.populate('auteur', MEMBRE);
  res.status(201).json({ message });
});

router.patch('/:id/document', requireAuth, async (req, res) => {
  const { contenu, version } = req.body ?? {};
  if (typeof contenu !== 'string' || !Number.isInteger(version)) throw badRequest('Contenu et version obligatoires');
  if (contenu.length > 10000) throw badRequest('La solution ne doit pas dépasser 10 000 caractères');
  const salon = await salonOuEcrire(req);
  // La version fait partie du filtre : l'enregistrement est refusé si le document a changé entre-temps
  const modifie = await complet(Salon.findOneAndUpdate(
    { _id: salon._id, statut: 'OUVERT', 'document.version': version },
    {
      $set: { 'document.contenu': contenu, 'document.modifiePar': req.user._id, ...prolonger() },
      $inc: { 'document.version': 1 },
      $addToSet: { 'document.contributeurs': req.user._id },
    },
    { returnDocument: 'after' },
  ));
  if (!modifie) {
    const { document } = await complet(Salon.findById(salon._id));
    throw new HttpError(409, 'Un autre membre a modifié la solution entre-temps', { document });
  }
  res.json({ document: modifie.document });
});

// Publier la solution commune comme réponse : même règle que BF05, un Helper ou un Admin
router.post('/:id/publier', requireAuth, requireRole('Helper', 'Admin'), async (req, res) => {
  const salon = await salonOuEcrire(req);
  const { contenu, contributeurs } = salon.document;
  if (!contenu.trim()) throw badRequest('La solution est encore vide');
  // Fermer d'abord : deux publications simultanées ne créent pas deux réponses
  const { modifiedCount } = await fermerSalon({ _id: salon._id }, 'PUBLIE');
  if (!modifiedCount) throw conflict('Ce salon est fermé');
  let resultat;
  try {
    resultat = await ajouterReponse(salon.probleme, req.user, { contenu, salon: salon._id, contributeurs: contributeurs.filter((c) => !c.equals(req.user._id)) });
  } catch (err) {
    await Salon.updateOne({ _id: salon._id }, { statut: 'OUVERT', fermeLe: null, motifFermeture: null });
    throw err;
  }
  await Salon.updateOne({ _id: salon._id }, { reponse: resultat.reponse._id });
  await systeme(salon._id, req.user, 'a publié la solution');
  await notifier([resultat.probleme.auteur, ...contributeurs, ...salon.participants.map((p) => p.user)], {
    type: 'SOLUTION_PUBLIEE', acteur: req.user._id, probleme: salon.probleme, reponse: resultat.reponse._id, salon: salon._id,
  });
  res.status(201).json({ reponse: resultat.reponse });
});

router.post('/:id/fermer', requireAuth, async (req, res) => {
  const salon = await Salon.findById(req.params.id).populate('probleme', 'auteur');
  if (!salon) throw notFound('Salon introuvable');
  const autorise = salon.hote.equals(req.user._id) || salon.probleme?.auteur.equals(req.user._id) || req.user.role === 'Admin';
  if (!autorise) throw forbidden("Seuls l'hôte et l'auteur du problème peuvent fermer le salon");
  await fermerSalon({ _id: salon._id }, 'MANUEL');
  res.json({ message: 'Salon fermé' });
});

export default router;
