/** Types de publication, problème du jour, bureau sans réponse, index et contributions. */
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import mongoose from 'mongoose';
import { app, useTestDb } from './helpers.js';
import { Answer, Problem, User } from '../src/models/index.js';
import { problemeDuJour } from '../src/utils/publications.js';

useTestDb();

async function membre(prenom, role) {
  const res = await request(app).post('/api/auth/inscription')
    .send({ prenom, nom: 'Test', email: `${prenom}@test.ma`, password: 'Motdepasse1', role }).expect(201);
  return { ...res.body.user, auth: { Authorization: `Bearer ${res.body.token}` } };
}
const publier = (m, corps) => request(app).post('/api/problemes').set(m.auth).send({ titre: 'T', description: 'D', ...corps });
const ilYaJours = (n) => new Date(Date.now() - n * 86_400_000);

describe('Types de publication', () => {
  test('PROBLEME par défaut, type inconnu refusé, filtre par type', async () => {
    const salma = await membre('salma', 'User');
    assert.equal((await publier(salma).expect(201)).body.probleme.type, 'PROBLEME');
    await publier(salma, { type: 'ARTICLE', titre: 'Article' }).expect(201);
    await publier(salma, { type: 'ROMAN' }).expect(400);
    await request(app).get('/api/problemes?type=ROMAN').expect(400);

    const articles = await request(app).get('/api/problemes?type=ARTICLE').expect(200);
    assert.deepEqual(articles.body.problemes.map((p) => p.titre), ['Article']);
    // Un article n'est pas un « problème ouvert »
    const ouverts = await request(app).get('/api/problemes?statut=OUVERT').expect(200);
    assert.deepEqual(ouverts.body.problemes.map((p) => p.titre), ['T']);
  });

  test('un problème enregistré avant le champ « type » reste un problème', async () => {
    const salma = await membre('salma', 'User');
    await Problem.collection.insertOne({
      titre: 'Ancien', description: 'D', auteur: new mongoose.Types.ObjectId(salma.id), images: [], tags: [], statut: 'OUVERT', nbReponses: 0, createdAt: ilYaJours(30),
    });
    const { body } = await request(app).get('/api/problemes?type=PROBLEME').expect(200);
    assert.equal(body.problemes[0].type, 'PROBLEME');
  });

  test('une discussion ne reçoit ni réponse ni clôture', async () => {
    const yassine = await membre('yassine', 'Helper');
    const { body } = await publier(yassine, { type: 'DISCUSSION' });
    await request(app).post(`/api/problemes/${body.probleme._id}/reponses`).set(yassine.auth).send({ contenu: 'R' }).expect(409);
    await request(app).post(`/api/problemes/${body.probleme._id}/cloturer`).set(yassine.auth).expect(409);
  });
});

describe('Résolution', () => {
  test('la date est enregistrée et la solution apparaît dans le fil', async () => {
    const salma = await membre('salma', 'User');
    const yassine = await membre('yassine', 'Helper');
    const { body } = await publier(salma);
    const id = body.probleme._id;
    const rep = await request(app).post(`/api/problemes/${id}/reponses`).set(yassine.auth).send({ contenu: 'Videz le cache DNS' }).expect(201);
    await request(app).post('/api/commentaires').set(salma.auth).send({ cible: 'Probleme', cibleId: id, contenu: 'Merci' }).expect(201);
    const acc = await request(app).post(`/api/reponses/${rep.body.reponse._id}/accepter`).set(salma.auth).expect(200);
    assert.ok(acc.body.probleme.resoluLe);

    const [p] = (await request(app).get('/api/problemes').expect(200)).body.problemes;
    assert.equal(p.solution.extrait, 'Videz le cache DNS');
    assert.equal(p.solution.auteur.prenom, 'yassine');
    assert.equal(p.nbCommentaires, 1);
  });
});

describe('Bureau sans réponse', () => {
  test('les plus anciens d’abord, sans les résolus ni les discussions', async () => {
    const { id: auteur } = await membre('salma', 'User');
    const base = { description: 'D', auteur };
    await Problem.create([
      { ...base, titre: 'Récent', createdAt: ilYaJours(1) },
      { ...base, titre: 'Ancien', createdAt: ilYaJours(9) },
      { ...base, titre: 'Répondu', nbReponses: 1, statut: 'EN_COURS' },
      { ...base, titre: 'Clôturé', statut: 'RESOLU' },
      { ...base, titre: 'Discussion', type: 'DISCUSSION' },
    ]);
    const { body } = await request(app).get('/api/problemes?sansReponse=1').expect(200);
    assert.deepEqual(body.problemes.map((p) => p.titre), ['Ancien', 'Récent']);
  });
});

describe('Problème du jour', () => {
  test('null sans candidat, puis stable toute la journée', async () => {
    assert.equal((await request(app).get('/api/problemes/a-la-une').expect(200)).body.probleme, null);
    const { id: auteur } = await membre('salma', 'User');
    const base = { description: 'D', auteur };
    await Problem.create(Array.from({ length: 6 }, (_, i) => ({ ...base, titre: `P${i}`, createdAt: ilYaJours(i + 2) })));
    const choisi = await problemeDuJour();
    await Problem.create({ ...base, titre: 'Nouveau' });
    await Problem.updateOne({ _id: choisi._id }, { statut: 'RESOLU', resoluLe: new Date() });
    const { body } = await request(app).get('/api/problemes/a-la-une').expect(200);
    assert.equal(body.probleme._id, String(choisi._id));
  });
});

describe('Index et contributions', () => {
  test('index par tag : volumes, et seulement les connaissances documentées', async () => {
    const { id: auteur } = await membre('salma', 'User');
    const base = { description: 'D', auteur };
    await Problem.create([
      { ...base, titre: 'Résolu', tags: ['wifi', 'dns'], statut: 'RESOLU' },
      { ...base, titre: 'Ouvert', tags: ['wifi'] },
    ]);
    const { body } = await request(app).get('/api/problemes/technologies').expect(200);
    assert.deepEqual(body.technologies.map((t) => [t.nom, t.total, t.documentes]), [['dns', 1, 1], ['wifi', 2, 1]]);
    assert.deepEqual(body.technologies[1].entrees.map((e) => e.titre), ['Résolu']);
  });

  test('contributions : membre connecté, liens vers la publication d’origine', async () => {
    const salma = await membre('salma', 'User');
    const yassine = await membre('yassine', 'Helper');
    const p = (await publier(salma, { titre: 'Wi-Fi' })).body.probleme;
    const r = (await request(app).post(`/api/problemes/${p._id}/reponses`).set(yassine.auth).send({ contenu: 'R' })).body.reponse;
    await request(app).post('/api/commentaires').set(yassine.auth).send({ cible: 'Reponse', cibleId: r._id, contenu: 'C' }).expect(201);

    await request(app).get(`/api/utilisateurs/${yassine.id}/contributions`).expect(401);
    await request(app).get(`/api/utilisateurs/${new mongoose.Types.ObjectId()}/contributions`).set(salma.auth).expect(404);
    const { body } = await request(app).get(`/api/utilisateurs/${yassine.id}/contributions`).set(salma.auth).expect(200);
    assert.deepEqual(body.contributions.map((c) => [c.nature, c.titre, c.probleme]), [['COMMENTAIRE', 'Wi-Fi', p._id], ['REPONSE', 'Wi-Fi', p._id]]);
    assert.equal(await Answer.countDocuments(), 1);
    assert.equal((await User.findById(yassine.id)).nbreReponses, 1);
  });
});
