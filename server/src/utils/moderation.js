/**
 * Suppressions « en cascade » (Partie 3) : MongoDB ne supprime pas lui-même les documents liés,
 * il faut donc retirer aussi les réponses, les commentaires et mettre à jour les compteurs.
 */
import { Answer, Comment, Notification, Problem, Reaction, Salon, SalonMessage, User } from '../models/index.js';
import { supprimerImages, supprimerPieces } from '../middleware/upload.js';

export async function supprimerProblemeEtSuite(probleme) {
  await probleme.deleteOne();
  await nettoyerSuite(probleme);
}

/** Tout ce qui dépend d'un problème déjà supprimé. */
export async function nettoyerSuite(probleme) {
  const [reponses, salons] = await Promise.all([
    Answer.find({ probleme: probleme._id }).select('auteur'),
    Salon.find({ probleme: probleme._id }).select('_id'),
  ]);
  const cibles = [probleme._id, ...reponses.map((r) => r._id)];
  await Promise.all([
    Comment.deleteMany({ cibleId: { $in: cibles } }),
    Reaction.deleteMany({ cibleId: { $in: cibles } }),
    Answer.deleteMany({ probleme: probleme._id }),
    SalonMessage.deleteMany({ salon: { $in: salons.map((s) => s._id) } }),
    Salon.deleteMany({ probleme: probleme._id }),
    Notification.deleteMany({ probleme: probleme._id }),
    User.updateMany({ signets: probleme._id }, { $pull: { signets: probleme._id } }),
  ]);
  if (reponses.length) {
    await User.bulkWrite(reponses.map((r) => ({
      updateOne: { filter: { _id: r.auteur, nbreReponses: { $gt: 0 } }, update: { $inc: { nbreReponses: -1 } } },
    })));
  }
  await supprimerImages(probleme.images);
  await supprimerPieces(probleme.pieces ?? []);
}

/** Renvoie le problème à jour, ou null s'il n'existe plus. */
export async function supprimerReponseEtSuite(reponse) {
  await reponse.deleteOne();
  await Comment.deleteMany({ cible: 'Reponse', cibleId: reponse._id });
  await Reaction.deleteMany({ cibleId: reponse._id });
  await Notification.deleteMany({ probleme: reponse.probleme, reponse: reponse._id });
  await User.updateOne({ _id: reponse.auteur, nbreReponses: { $gt: 0 } }, { $inc: { nbreReponses: -1 } });

  const probleme = await Problem.findById(reponse.probleme);
  if (!probleme) return null;
  probleme.nbReponses = await Answer.countDocuments({ probleme: probleme._id });
  // Sans sa solution acceptée, le problème n'est plus résolu ; une clôture faite par l'auteur est gardée
  if (reponse.estAcceptee || probleme.statut === 'EN_COURS') {
    probleme.statut = probleme.nbReponses > 0 ? 'EN_COURS' : 'OUVERT';
    probleme.resoluLe = null;
  }
  return probleme.save();
}
