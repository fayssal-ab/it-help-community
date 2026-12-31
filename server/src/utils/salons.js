import { Salon } from '../models/index.js';

export const fermerSalon = (filtre, motifFermeture, extra = {}) =>
  Salon.updateMany({ ...filtre, statut: 'OUVERT' }, { statut: 'FERME', fermeLe: new Date(), motifFermeture, ...extra });

/** Pas de tâche planifiée : les salons inactifs sont fermés à la lecture suivante. */
export const fermerInactifs = () => fermerSalon({ expireLe: { $lt: new Date() } }, 'INACTIF');
