/** Publication d'une réponse (BF05), depuis le formulaire ou depuis un salon d'aide. */
import { Answer, Problem, User } from '../models/index.js';
import { conflict, notFound } from './httpError.js';

export const AUTEURS = [
  { path: 'auteur', select: 'prenom nom role avatar' },
  { path: 'contributeurs', select: 'prenom nom role avatar' },
];

export async function ajouterReponse(problemeId, auteur, champs) {
  const cible = await Problem.findById(problemeId);
  if (!cible) throw notFound('Problème introuvable');
  if (cible.type !== 'PROBLEME') throw conflict('Seul un problème reçoit des réponses : utilisez les commentaires');
  const reponse = new Answer({ ...champs, probleme: cible._id, auteur: auteur._id });
  await reponse.validate();

  // Statut et compteur changent en une seule opération, et jamais sur un problème déjà résolu
  const probleme = await Problem.findOneAndUpdate(
    { _id: cible._id, statut: { $ne: 'RESOLU' } },
    { $set: { statut: 'EN_COURS' }, $inc: { nbReponses: 1 } },
    { returnDocument: 'after' },
  );
  if (!probleme) throw conflict('Ce problème est résolu : il ne reçoit plus de réponses');

  await reponse.save();
  await User.updateOne({ _id: auteur._id }, { $inc: { nbreReponses: 1 } });
  await reponse.populate(AUTEURS);
  return { reponse, probleme };
}
