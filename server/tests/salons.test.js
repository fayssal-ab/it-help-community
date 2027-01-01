/** Salons d'aide : ouverture, échanges, document commun, publication et fermeture. */
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { app, useTestDb } from './helpers.js';
import { Salon } from '../src/models/index.js';

useTestDb();

async function membre(prenom, role) {
  const res = await request(app).post('/api/auth/inscription')
    .send({ prenom, nom: 'Test', email: `${prenom}@test.ma`, password: 'Motdepasse1', role }).expect(201);
  return { ...res.body.user, auth: { Authorization: `Bearer ${res.body.token}` } };
}
const post = (m, url, corps = {}) => request(app).post(`/api${url}`).set(m.auth).send(corps);

async function decor() {
  const salma = await membre('salma');
  const omar = await membre('omar');
  const yassine = await membre('yassine', 'Helper');
  const probleme = (await post(salma, '/problemes', { titre: 'Panne', description: 'D' })).body.probleme;
  return { salma, omar, yassine, probleme };
}

describe('Ouvrir et rejoindre', () => {
  test('auteur ou Helper seulement, un seul salon ouvert par problème', async () => {
    const { salma, omar, yassine, probleme } = await decor();
    await post(omar, '/salons', { probleme: probleme._id }).expect(403);
    const un = await post(salma, '/salons', { probleme: probleme._id }).expect(201);
    const deux = await post(yassine, '/salons', { probleme: probleme._id }).expect(200);
    assert.equal(un.body.salon._id, deux.body.salon._id);
    const liste = (await request(app).get('/api/salons').expect(200)).body.salons;
    assert.deepEqual([liste.length, liste[0].probleme.titre, liste[0].participants.length], [1, 'Panne', 1]);
    assert.equal((await request(app).get('/api/problemes')).body.problemes[0].salon.participants, 1);

    const discussion = (await post(yassine, '/problemes', { titre: 'D', description: 'D', type: 'DISCUSSION' })).body.probleme;
    await post(yassine, '/salons', { probleme: discussion._id }).expect(409);
  });

  test('il faut rejoindre pour écrire ; « apres » ne renvoie que les nouveaux messages', async () => {
    const { salma, omar, probleme } = await decor();
    const { _id } = (await post(salma, '/salons', { probleme: probleme._id })).body.salon;
    await post(omar, `/salons/${_id}/messages`, { contenu: 'Bonjour' }).expect(403);
    await post(omar, `/salons/${_id}/rejoindre`).expect(200);
    await post(omar, `/salons/${_id}/rejoindre`).expect(200);
    const m = (await post(omar, `/salons/${_id}/messages`, { type: 'CODE', langage: 'bash', contenu: 'ip addr\n' }).expect(201)).body.message;
    await post(omar, `/salons/${_id}/messages`, { type: 'CODE', langage: 'klingon', contenu: 'x' }).expect(400);
    await post(salma, `/salons/${_id}/messages`, { contenu: 'Merci' }).expect(201);

    const tout = (await request(app).get(`/api/salons/${_id}`).set(salma.auth).expect(200)).body;
    assert.deepEqual(tout.messages.map((x) => x.type), ['SYSTEME', 'SYSTEME', 'CODE', 'TEXTE']);
    assert.equal(tout.salon.participants.length, 2);
    const suite = (await request(app).get(`/api/salons/${_id}?apres=${m._id}`).set(salma.auth)).body.messages;
    assert.deepEqual(suite.map((x) => x.contenu), ['Merci']);
    await request(app).get(`/api/salons/${_id}`).expect(401);
  });
});

describe('Solution commune', () => {
  test('un enregistrement sur une ancienne version est refusé avec le texte actuel', async () => {
    const { salma, yassine, probleme } = await decor();
    const { _id } = (await post(salma, '/salons', { probleme: probleme._id })).body.salon;
    await post(yassine, `/salons/${_id}/rejoindre`);
    const ecrire = (m, contenu, version) => request(app).patch(`/api/salons/${_id}/document`).set(m.auth).send({ contenu, version });
    assert.equal((await ecrire(salma, 'v1', 0).expect(200)).body.document.version, 1);
    const conflit = await ecrire(yassine, 'écrasement', 0).expect(409);
    assert.equal(conflit.body.details.document.contenu, 'v1');
    await ecrire(yassine, 'v1 puis v2', 1).expect(200);

    // BF05 inchangé : un simple membre ne publie pas de réponse
    await post(salma, `/salons/${_id}/publier`).expect(403);
    const { reponse } = (await post(yassine, `/salons/${_id}/publier`).expect(201)).body;
    assert.equal(reponse.contenu, 'v1 puis v2');
    assert.deepEqual(reponse.contributeurs.map((c) => c.prenom), ['salma']);
    await post(yassine, `/salons/${_id}/publier`).expect(409);
    await post(salma, `/salons/${_id}/messages`, { contenu: 'trop tard' }).expect(409);

    const p = (await request(app).get(`/api/problemes/${probleme._id}`)).body.probleme;
    assert.deepEqual([p.statut, p.nbReponses, p.salon], ['EN_COURS', 1, null]);
    const archive = (await request(app).get(`/api/salons/${_id}`).set(salma.auth).expect(200)).body.salon;
    assert.deepEqual([archive.statut, archive.motifFermeture, archive.reponse], ['FERME', 'PUBLIE', reponse._id]);
  });

  test('solution vide refusée, et le salon reste ouvert', async () => {
    const { yassine, probleme } = await decor();
    const { _id } = (await post(yassine, '/salons', { probleme: probleme._id })).body.salon;
    await post(yassine, `/salons/${_id}/publier`).expect(400);
    await post(yassine, `/salons/${_id}/messages`, { contenu: 'toujours là' }).expect(201);
  });
});

describe('Fermeture', () => {
  test('24 h sans activité, résolution du problème, ou à la main par l’hôte ou l’auteur', async () => {
    const { salma, omar, yassine, probleme } = await decor();
    const ouvrir = async () => (await post(yassine, '/salons', { probleme: probleme._id }).expect(201)).body.salon._id;
    const motif = async (id) => (await Salon.findById(id)).motifFermeture;

    const a = await ouvrir();
    await Salon.updateOne({ _id: a }, { expireLe: new Date(Date.now() - 1000) });
    assert.equal((await request(app).get('/api/salons')).body.salons.length, 0);
    assert.equal(await motif(a), 'INACTIF');

    const b = await ouvrir();
    await post(omar, `/salons/${b}/fermer`).expect(403);
    await post(salma, `/salons/${b}/fermer`).expect(200);
    assert.equal(await motif(b), 'MANUEL');

    const c = await ouvrir();
    await post(salma, `/problemes/${probleme._id}/cloturer`).expect(200);
    assert.equal(await motif(c), 'RESOLU');
    await post(yassine, '/salons', { probleme: probleme._id }).expect(409);

    await request(app).delete(`/api/problemes/${probleme._id}`).set(salma.auth).expect(200);
    assert.equal(await Salon.countDocuments(), 0);
  });
});
