/**
 * Crée les comptes de démonstration (à lancer une fois : npm run seed).
 * Les parties 2 et 3 peuvent ajouter ici leurs catégories, problèmes et réponses d'exemple.
 */
import { connectDb, disconnectDb } from '../src/db.js';
import { User } from '../src/models/User.js';
import { Category } from '../src/models/Category.js';
const COMPTES = [
  { prenom: 'Admin', nom: 'IHC', email: 'admin@ithelp.ma', role: 'Admin', password: 'Admin1234' },
  { prenom: 'Yassine', nom: 'Benali', email: 'helper@ithelp.ma', role: 'Helper', password: 'Helper1234', specialites: ['Réseau', 'Windows', 'Linux'] },
  { prenom: 'Salma', nom: 'Idrissi', email: 'user@ithelp.ma', role: 'User', password: 'User12345' },
];
const CATEGORIES = [
  { libelle: 'Réseau', description: 'Problèmes de connexion et de réseau' },
  { libelle: 'Windows', description: 'Problèmes liés au système Windows' },
  { libelle: 'Linux', description: 'Problèmes liés aux distributions Linux' },
  { libelle: 'Matériel', description: 'Problèmes matériels et périphériques' },
  { libelle: 'Logiciels', description: 'Problèmes liés aux applications' },
  { libelle: 'Sécurité', description: 'Problèmes de sécurité informatique' },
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
for (const categorie of CATEGORIES) {
  const result = await Category.updateOne(
    { libelle: categorie.libelle },
    { $setOnInsert: categorie },
    { upsert: true }
  );

  if (result.upsertedCount > 0) {
    console.log(`+ Catégorie ${categorie.libelle} créée`);
  } else {
    console.log(`= Catégorie ${categorie.libelle} existe déjà`);
  }
}

await disconnectDb();
