/**
 * Toutes les collections de la base. Importé par db.js : Mongoose crée les collections
 * et leurs index à la connexion, et populate() connaît tous les modèles.
 */
export { User } from './User.js';
export { Category } from './Category.js';
export { Problem } from './Problem.js';
export { Answer } from './Answer.js';
export { Comment } from './Comment.js';
export { Reaction } from './Reaction.js';
export { Salon, SalonMessage } from './Salon.js';
export { Notification } from './Notification.js';
