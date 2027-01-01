import { Reaction } from '../models/index.js';

/** Ajoute `reactions` ({ UTILE: 3 }) et `mesReactions` (['UTILE']) à des publications ou à des réponses. */
export async function avecReactions(documents, user) {
  const lignes = await Reaction.aggregate([
    { $match: { cibleId: { $in: documents.map((d) => d._id) } } },
    { $group: { _id: { cible: '$cibleId', type: '$type' }, total: { $sum: 1 }, moi: { $max: { $eq: ['$auteur', user?._id ?? null] } } } },
  ]);
  const parCible = new Map();
  for (const { _id, total, moi } of lignes) {
    const cible = parCible.get(String(_id.cible)) ?? { reactions: {}, mesReactions: [] };
    cible.reactions[_id.type] = total;
    if (moi) cible.mesReactions.push(_id.type);
    parCible.set(String(_id.cible), cible);
  }
  return documents.map((d) => ({ ...d.toJSON(), ...(parCible.get(String(d._id)) ?? { reactions: {}, mesReactions: [] }) }));
}
