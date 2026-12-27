/**
 * Suppressions « en cascade » (Partie 3) : MongoDB ne supprime pas lui-même les documents liés,
 * il faut donc retirer aussi les réponses, les commentaires et mettre à jour les compteurs.
 */
import { Answer, Comment, Problem, User } from '../models/index.js';
import { supprimerImages } from '../middleware/upload.js';

export async function supprimerProblemeEtSuite(probleme) {
  const reponses = await Answer.find({ probleme: probleme._id }).select('auteur');
  await probleme.deleteOne();
  await Comment.deleteMany({
    $or: [
      { cible: 'Probleme', cibleId: probleme._id },
      { cible: 'Reponse', cibleId: { $in: reponses.map((r) => r._id) } },
    ],
  });
  await Answer.deleteMany({ probleme: probleme._id });
  if (reponses.length) {
    await User.bulkWrite(reponses.map((r) => ({
      updateOne: { filter: { _id: r.auteur, nbreReponses: { $gt: 0 } }, update: { $inc: { nbreReponses: -1 } } },
    })));
  }
  await supprimerImages(probleme.images);
}

/** Renvoie le problème à jour, ou null s'il n'existe plus. */
export async function supprimerReponseEtSuite(reponse) {
  await reponse.deleteOne();
  await Comment.deleteMany({ cible: 'Reponse', cibleId: reponse._id });
  await User.updateOne({ _id: reponse.auteur, nbreReponses: { $gt: 0 } }, { $inc: { nbreReponses: -1 } });

  const probleme = await Problem.findById(reponse.probleme);
  if (!probleme) return null;
  probleme.nbReponses = await Answer.countDocuments({ probleme: probleme._id });
  // Sans sa solution acceptée, le problème n'est plus résolu ; une clôture faite par l'auteur est gardée
  if (reponse.estAcceptee || probleme.statut === 'EN_COURS') {
    probleme.statut = probleme.nbReponses > 0 ? 'EN_COURS' : 'OUVERT';
  }
  return probleme.save();
}
