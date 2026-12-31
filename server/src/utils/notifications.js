/** Prévenir les membres concernés par une action. */
import { Notification } from '../models/index.js';

/** Ce qui rend un événement unique pour son destinataire. */
const CLES = {
  REPONSE: (n) => n.reponse,
  COMMENTAIRE: (n) => n.commentaire,
  REPONSE_ACCEPTEE: (n) => n.reponse,
  REACTION: (n) => [n.reponse ?? n.probleme, n.acteur, n.reaction].join(':'),
  SALON_OUVERT: (n) => n.salon,
  SOLUTION_PUBLIEE: (n) => n.reponse,
};

/** Crée les notifications qui n'existent pas encore, jamais pour l'auteur de l'action. Renvoie leur nombre. */
export async function creerNotifications(destinataires, { lue = false, createdAt = new Date(), ...champs }) {
  const uniques = [...new Set(destinataires.filter(Boolean).map(String))].filter((id) => id !== String(champs.acteur));
  if (!uniques.length) return 0;
  const cle = `${champs.type}:${CLES[champs.type](champs)}`;
  const { upsertedCount } = await Notification.bulkWrite(uniques.map((destinataire) => ({
    updateOne: {
      filter: { destinataire, cle },
      update: { $setOnInsert: { ...champs, lue, createdAt, updatedAt: createdAt } },
      upsert: true,
      timestamps: false,
    },
  })), { ordered: false });
  return upsertedCount;
}

/** À appeler une fois l'action enregistrée : une notification perdue ne la fait jamais échouer. */
export async function notifier(destinataires, champs) {
  try {
    await creerNotifications(destinataires, champs);
  } catch (err) {
    // 11000 : le même événement vient d'être enregistré par une requête simultanée
    if (err?.code !== 11000) console.error('Notification non envoyée :', err);
  }
}
