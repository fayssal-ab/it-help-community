/**
 * Crée les comptes de démonstration (à lancer une fois : npm run seed).
 * Les parties 2 et 3 peuvent ajouter ici leurs catégories, problèmes et réponses d'exemple.
 */
import { connectDb, disconnectDb } from '../src/db.js';
import { User } from '../src/models/User.js';

const COMPTES = [
  { prenom: 'Admin', nom: 'IHC', email: 'admin@ithelp.ma', role: 'Admin', password: 'Admin1234' },
  { prenom: 'Yassine', nom: 'Benali', email: 'helper@ithelp.ma', role: 'Helper', password: 'Helper1234', specialites: ['Réseau', 'Windows', 'Linux'] },
  { prenom: 'Salma', nom: 'Idrissi', email: 'user@ithelp.ma', role: 'User', password: 'User12345' },
];

await connectDb();
for (const { password, ...data } of COMPTES) {
  const existing = await User.findOne({ email: data.email });
  if (existing) {
    console.log(`= ${data.email} existe déjà`);
    continue;
  }
  const user = new User(data);
  await user.setPassword(password);
  await user.save();
  console.log(`+ ${data.email} (${data.role}) / ${password}`);
}
await disconnectDb();
