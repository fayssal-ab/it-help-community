import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import { useTestDb } from './helpers.js';
import { Answer, Category, Comment, Problem, User } from '../src/models/index.js';

useTestDb();

async function donnees() {
  const auteur = await User.create({ prenom: 'Salma', nom: 'Idrissi', email: 'salma@example.com', passwordHash: 'x' });
  const categorie = await Category.create({ libelle: 'Réseau' });
  const probleme = await Problem.create({
    titre: 'Wifi lent', description: 'La connexion coupe le soir', tags: ['box'], categorie: categorie._id, auteur: auteur._id,
  });
  const reponse = await Answer.create({ probleme: probleme._id, auteur: auteur._id, contenu: 'Changez de canal' });
  return { auteur, categorie, probleme, reponse };
}

describe('Modèles', () => {
  it('crée les cinq collections', async () => {
    const noms = (await mongoose.connection.db.listCollections().toArray()).map((c) => c.name);
    for (const nom of ['users', 'categories', 'problems', 'answers', 'comments']) assert.ok(noms.includes(nom), nom);
  });

  it('applique les valeurs par défaut et les références', async () => {
    const { probleme, reponse } = await donnees();
    assert.equal(probleme.statut, 'OUVERT');
    assert.equal(probleme.vues, 0);
    assert.equal(reponse.estAcceptee, false);
    const lu = await Problem.findById(probleme._id).populate('auteur', 'prenom nom role').populate('categorie', 'libelle');
    assert.equal(lu.auteur.prenom, 'Salma');
    assert.equal(lu.categorie.libelle, 'Réseau');
  });

  it('retrouve un problème par mot-clé', async () => {
    const { probleme } = await donnees();
    for (const mot of ['wifi', 'connexion', 'box']) {
      const [trouve] = await Problem.find({ $text: { $search: mot } });
      assert.equal(trouve?.id, probleme.id, mot);
    }
    assert.equal(await Problem.countDocuments({ $text: { $search: 'imprimante' } }), 0);
  });

  it('relie un commentaire à un problème ou à une réponse', async () => {
    const { auteur, probleme, reponse } = await donnees();
    await Comment.create({ cible: 'Probleme', cibleId: probleme._id, auteur: auteur._id, contenu: 'Pareil' });
    await Comment.create({ cible: 'Reponse', cibleId: reponse._id, auteur: auteur._id, contenu: 'Merci' });
    const [surProbleme, surReponse] = await Comment.find().sort({ cible: 1 }).populate('cibleId');
    assert.equal(surProbleme.cibleId.titre, 'Wifi lent');
    assert.equal(surReponse.cibleId.contenu, 'Changez de canal');
  });

  it('refuse les champs obligatoires vides, un statut inconnu et une catégorie en double', async () => {
    const { auteur } = await donnees();
    await assert.rejects(Problem.create({ auteur: auteur._id }), (e) => Boolean(e.errors.titre && e.errors.description));
    await assert.rejects(Problem.create({ titre: 'a', description: 'b', auteur: auteur._id, statut: 'FERME' }), /statut/);
    await assert.rejects(Answer.create({ contenu: 'seul' }), (e) => Boolean(e.errors.probleme && e.errors.auteur));
    await assert.rejects(Comment.create({ cible: 'Autre', contenu: 'x' }), (e) => Boolean(e.errors.cible && e.errors.cibleId));
    await assert.rejects(Category.create({ libelle: 'Réseau' }), { code: 11000 });
  });
});
