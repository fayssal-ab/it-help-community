/** Réactions, signets, communautés, fil personnel, recherche, pièces jointes, avatars et présence. */
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import request from 'supertest';
import { app, useTestDb } from './helpers.js';
import { Category, Reaction, User } from '../src/models/index.js';

useTestDb();

async function membre(prenom, role) {
  const res = await request(app).post('/api/auth/inscription')
    .send({ prenom, nom: 'Test', email: `${prenom}@test.ma`, password: 'Motdepasse1', role }).expect(201);
  return { ...res.body.user, auth: { Authorization: `Bearer ${res.body.token}` } };
}
const publier = async (m, corps) => (await request(app).post('/api/problemes').set(m.auth).send({ titre: 'T', description: 'D', ...corps }).expect(201)).body.probleme;

describe('Réactions et signets', () => {
  test('une seule réaction de chaque type, visible dans le fil et retirable', async () => {
    const salma = await membre('salma');
    const omar = await membre('omar');
    const p = await publier(salma);
    const corps = { cible: 'Probleme', cibleId: p._id, type: 'MEME_PROBLEME' };
    await request(app).post('/api/reactions').send(corps).expect(401);
    await request(app).post('/api/reactions').set(omar.auth).send({ ...corps, type: 'COLERE' }).expect(400);
    await request(app).post('/api/reactions').set(omar.auth).send(corps).expect(201);
    const deux = await request(app).post('/api/reactions').set(omar.auth).send(corps).expect(201);
    assert.deepEqual(deux.body, { reactions: { MEME_PROBLEME: 1 }, mesReactions: ['MEME_PROBLEME'] });

    const visiteur = (await request(app).get('/api/problemes')).body.problemes[0];
    assert.deepEqual([visiteur.reactions, visiteur.mesReactions], [{ MEME_PROBLEME: 1 }, []]);
    const retrait = await request(app).delete(`/api/reactions/Probleme/${p._id}/MEME_PROBLEME`).set(omar.auth).expect(200);
    assert.deepEqual(retrait.body, { reactions: {}, mesReactions: [] });
  });

  test('signets privés, du plus récent au plus ancien, nettoyés à la suppression', async () => {
    const salma = await membre('salma');
    const [a, b] = [await publier(salma, { titre: 'A' }), await publier(salma, { titre: 'B' })];
    await request(app).post(`/api/signets/${b._id}`).set(salma.auth).expect(201);
    await request(app).post(`/api/signets/${a._id}`).set(salma.auth).expect(201);
    await request(app).post('/api/reactions').set(salma.auth).send({ cible: 'Probleme', cibleId: a._id, type: 'UTILE' });
    const liste = (await request(app).get('/api/signets').set(salma.auth).expect(200)).body.problemes;
    assert.deepEqual(liste.map((p) => [p.titre, p.signet]), [['A', true], ['B', true]]);
    assert.equal((await request(app).get('/api/auth/moi').set(salma.auth)).body.user.signets, undefined);

    await request(app).delete(`/api/problemes/${a._id}`).set(salma.auth).expect(200);
    assert.equal((await User.findById(salma.id).select('+signets')).signets.length, 1);
    assert.equal(await Reaction.countDocuments(), 0);
  });
});

describe('Communautés et fil personnel', () => {
  test('« pour vous » : technologies suivies (sans casse) et communautés rejointes', async () => {
    const salma = await membre('salma');
    const omar = await membre('omar');
    const reseau = await Category.create({ libelle: 'Réseau' });
    await publier(omar, { titre: 'Par tag', tags: ['Docker'] });
    await publier(omar, { titre: 'Par communauté', categorie: String(reseau._id) });
    await publier(omar, { titre: 'Hors sujet', tags: ['excel'] });

    await request(app).get('/api/problemes?fil=pour-vous').expect(401);
    const fil = async () => (await request(app).get('/api/problemes?fil=pour-vous').set(salma.auth).expect(200)).body.problemes.map((p) => p.titre);
    assert.deepEqual(await fil(), []);
    await request(app).patch('/api/utilisateurs/moi').set(salma.auth).send({ interets: ['docker'] }).expect(200);
    await request(app).post(`/api/communautes/${reseau._id}/adhesion`).set(salma.auth).expect(200);
    assert.deepEqual(await fil(), ['Par communauté', 'Par tag']);

    const [c] = (await request(app).get('/api/communautes').expect(200)).body.communautes;
    assert.deepEqual([c.membres, c.publications, c.cetteSemaine], [1, 1, 1]);
    const { body } = await request(app).delete(`/api/communautes/${reseau._id}/adhesion`).set(salma.auth).expect(200);
    assert.deepEqual(body.user.communautes, []);
  });

  test('similaires : le plus de tags en commun d’abord', async () => {
    const salma = await membre('salma');
    const p = await publier(salma, { titre: 'Source', tags: ['wifi', 'dns'] });
    await publier(salma, { titre: 'Deux', tags: ['wifi', 'dns'] });
    await publier(salma, { titre: 'Un', tags: ['wifi'] });
    await publier(salma, { titre: 'Zéro', tags: ['ssd'] });
    const { body } = await request(app).get(`/api/problemes/${p._id}/similaires`).expect(200);
    assert.deepEqual(body.problemes.map((x) => x.titre), ['Deux', 'Un']);
  });
});

describe('Recherche globale', () => {
  test('publications, solutions, technologies ; membres seulement si connecté', async () => {
    const salma = await membre('salma');
    const yassine = await membre('yassine', 'Helper');
    const p = await publier(salma, { titre: 'MongoDB duplicate key', tags: ['mongodb'] });
    const r = (await request(app).post(`/api/problemes/${p._id}/reponses`).set(yassine.auth).send({ contenu: 'Supprimez l’index mongo obsolète' })).body.reponse;
    await request(app).post(`/api/reponses/${r._id}/accepter`).set(salma.auth).expect(200);

    const { body } = await request(app).get('/api/recherche?q=mong').expect(200);
    assert.deepEqual([body.publications.length, body.solutions[0].probleme.titre, body.technologies], [1, 'MongoDB duplicate key', [{ nom: 'mongodb', total: 1 }]]);
    assert.equal((await request(app).get('/api/recherche?q=dup%20mong')).body.publications.length, 1);
    assert.equal((await request(app).get('/api/recherche?q=ongo')).body.publications.length, 0);
    await request(app).get('/api/recherche?q=(%5B').expect(200);
    assert.equal((await request(app).get('/api/recherche?q=yass')).body.membres.length, 0);
    const membres = (await request(app).get('/api/recherche?q=yass').set(salma.auth)).body.membres;
    assert.equal(membres[0].prenom, 'yassine');
    assert.equal(membres[0].email, undefined);
  });
});

describe('Fichiers et présence', () => {
  test('pièce jointe : acceptée, téléchargée et supprimée avec la publication ; html refusé', async () => {
    const salma = await membre('salma');
    const envoyer = (nom) => request(app).post('/api/problemes').set(salma.auth).field('titre', 'T').field('description', 'D').attach('pieces', Buffer.from('ligne 1'), nom);
    await envoyer('page.html').expect(400);
    const { body } = await envoyer('système.log').expect(201);
    const [piece] = body.probleme.pieces;
    assert.deepEqual([piece.nom, piece.taille], ['système.log', 7]);
    const fichier = await request(app).get(piece.chemin).expect(200);
    assert.equal(fichier.headers['content-disposition'], 'attachment');
    await request(app).delete(`/api/problemes/${body.probleme._id}`).set(salma.auth).expect(200);
    assert.equal(fs.existsSync(`.${piece.chemin}`), false);
  });

  test('photo de profil remplacée puis retirée', async () => {
    const salma = await membre('salma');
    const envoyer = (type) => request(app).post('/api/utilisateurs/moi/avatar').set(salma.auth).attach('avatar', Buffer.from('x'), { filename: 'a', contentType: type });
    await envoyer('image/svg+xml').expect(400);
    const un = (await envoyer('image/png').expect(200)).body.user.avatar;
    const deux = (await envoyer('image/png').expect(200)).body.user.avatar;
    assert.equal(fs.existsSync(`.${un}`), false);
    await request(app).delete('/api/utilisateurs/moi/avatar').set(salma.auth).expect(200);
    assert.equal(fs.existsSync(`.${deux}`), false);
  });

  test('présence : seulement les membres passés récemment', async () => {
    const salma = await membre('salma');
    const omar = await membre('omar');
    await User.updateOne({ _id: omar.id }, { vuLe: new Date(Date.now() - 3_600_000) });
    const { body } = await request(app).get('/api/utilisateurs/presence').set(salma.auth).expect(200);
    assert.equal(body.total, 1);
    assert.deepEqual(body.membres.map((m) => [m.prenom, m.enLigne]), [['salma', true], ['omar', false]]);
  });
});
