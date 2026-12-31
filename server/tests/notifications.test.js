/** Notifications : qui est prévenu, de quoi, une seule fois, et ce qui disparaît avec la publication. */
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { app, useTestDb } from './helpers.js';
import { Notification, User } from '../src/models/index.js';

useTestDb();

async function membre(prenom, role) {
  const res = await request(app).post('/api/auth/inscription')
    .send({ prenom, nom: 'Test', email: `${prenom}@test.ma`, password: 'Motdepasse1', role }).expect(201);
  return { ...res.body.user, auth: { Authorization: `Bearer ${res.body.token}` } };
}
const post = (m, url, corps = {}) => request(app).post(`/api${url}`).set(m.auth).send(corps);
const suppr = (m, url) => request(app).delete(`/api${url}`).set(m.auth);
const lire = async (m, suite = '') => (await request(app).get(`/api/notifications${suite}`).set(m.auth).expect(200)).body;
const types = async (m) => (await lire(m)).notifications.map((n) => n.type);

async function decor() {
  const salma = await membre('salma');
  const omar = await membre('omar');
  const yassine = await membre('yassine', 'Helper');
  const probleme = (await post(salma, '/problemes', { titre: 'Panne', description: 'D' })).body.probleme;
  return { salma, omar, yassine, probleme };
}
const repondre = async (m, probleme) => (await post(m, `/problemes/${probleme._id}/reponses`, { contenu: 'Essayez ceci' }).expect(201)).body.reponse;

describe('Émission', () => {
  test('réponse, commentaires, solution retenue et réaction préviennent la bonne personne', async () => {
    const { salma, omar, yassine, probleme } = await decor();
    const reponse = await repondre(yassine, probleme);
    await post(omar, '/commentaires', { cible: 'Probleme', cibleId: probleme._id, contenu: 'Pareil' }).expect(201);
    await post(omar, '/commentaires', { cible: 'Reponse', cibleId: reponse._id, contenu: 'Merci' }).expect(201);
    await post(omar, '/reactions', { cible: 'Reponse', cibleId: reponse._id, type: 'UTILE' }).expect(201);
    await post(salma, `/reponses/${reponse._id}/accepter`).expect(200);

    const pourSalma = await lire(salma);
    assert.deepEqual(pourSalma.notifications.map((n) => n.type), ['COMMENTAIRE', 'REPONSE']);
    const [, n] = pourSalma.notifications;
    assert.deepEqual([n.acteur.prenom, n.probleme.titre, n.reponse, n.lue, n.cle], ['yassine', 'Panne', reponse._id, false, undefined]);
    assert.equal(n.acteur.email, undefined);
    assert.deepEqual(await types(yassine), ['REPONSE_ACCEPTEE', 'REACTION', 'COMMENTAIRE']);
    assert.deepEqual(await types(omar), []);
  });

  test('jamais à soi-même', async () => {
    const { salma, probleme } = await decor();
    await post(salma, '/commentaires', { cible: 'Probleme', cibleId: probleme._id, contenu: 'Précision' }).expect(201);
    await post(salma, '/reactions', { cible: 'Probleme', cibleId: probleme._id, type: 'UTILE' }).expect(201);
    await post(salma, '/salons', { probleme: probleme._id }).expect(201);
    assert.equal(await Notification.countDocuments(), 0);
  });

  test('retirer puis remettre une réaction ne prévient pas deux fois, même après lecture', async () => {
    const { salma, omar, probleme } = await decor();
    const cle = { cible: 'Probleme', cibleId: probleme._id, type: 'UTILE' };
    await post(omar, '/reactions', cle).expect(201);
    await post(salma, '/notifications/lues').expect(200);
    await suppr(omar, `/reactions/Probleme/${probleme._id}/UTILE`).expect(200);
    await post(omar, '/reactions', cle).expect(201);
    const { notifications, nonLues } = await lire(salma);
    assert.deepEqual([notifications.length, notifications[0].reaction, nonLues], [1, 'UTILE', 0]);
  });

  test('salon : ouverture pour l\'auteur, solution publiée pour l\'auteur et les participants', async () => {
    const { salma, omar, yassine, probleme } = await decor();
    const { _id } = (await post(yassine, '/salons', { probleme: probleme._id }).expect(201)).body.salon;
    assert.deepEqual(await types(salma), ['SALON_OUVERT']);
    await post(omar, `/salons/${_id}/rejoindre`).expect(200);
    await request(app).patch(`/api/salons/${_id}/document`).set(omar.auth).send({ contenu: 'La cause', version: 0 }).expect(200);
    await post(yassine, `/salons/${_id}/publier`).expect(201);
    // Une seule notification : pas « réponse » en plus de « solution publiée »
    assert.deepEqual(await types(salma), ['SOLUTION_PUBLIEE', 'SALON_OUVERT']);
    assert.deepEqual(await types(omar), ['SOLUTION_PUBLIEE']);
    assert.deepEqual(await types(yassine), []);
  });

  test("une panne de notification n'empêche pas l'action", async (t) => {
    const { yassine, omar, probleme } = await decor();
    t.mock.method(Notification, 'bulkWrite', async () => { throw new Error('panne'); });
    const journal = t.mock.method(console, 'error', () => {});
    await repondre(yassine, probleme);
    await post(omar, '/reactions', { cible: 'Probleme', cibleId: probleme._id, type: 'UTILE' }).expect(201);
    assert.equal(journal.mock.callCount(), 2);
    assert.equal(await Notification.countDocuments(), 0);
  });
});

describe('Lecture', () => {
  test('réservée au destinataire', async () => {
    const { salma, omar, yassine, probleme } = await decor();
    await repondre(yassine, probleme);
    const [n] = (await lire(salma)).notifications;
    await request(app).get('/api/notifications').expect(401);
    await post(omar, `/notifications/${n._id}/lue`).expect(404);
    await post(omar, '/notifications/lues').expect(200);
    assert.equal((await lire(salma, '/compte')).nonLues, 1);
    await post(salma, '/notifications/pas-un-id/lue').expect(400);
  });

  test('marquer une notification puis toutes, filtre des non lues', async () => {
    const { salma, omar, yassine, probleme } = await decor();
    await repondre(yassine, probleme);
    for (const type of ['UTILE', 'MERCI']) await post(omar, '/reactions', { cible: 'Probleme', cibleId: probleme._id, type }).expect(201);
    const [premiere] = (await lire(salma)).notifications;
    assert.equal((await post(salma, `/notifications/${premiere._id}/lue`).expect(200)).body.nonLues, 2);
    const nonLues = await lire(salma, '?nonLues=1');
    assert.deepEqual([nonLues.notifications.length, nonLues.pagination.total], [2, 2]);
    assert.equal((await post(salma, '/notifications/lues').expect(200)).body.nonLues, 0);
    assert.equal((await lire(salma)).notifications.length, 3);
  });

  test('vingt par page, les plus récentes en premier', async () => {
    const { salma, omar, probleme } = await decor();
    for (let i = 0; i < 21; i += 1) await post(omar, '/commentaires', { cible: 'Probleme', cibleId: probleme._id, contenu: `n° ${i}` }).expect(201);
    const [un, deux] = [await lire(salma), await lire(salma, '?page=2')];
    assert.deepEqual([un.notifications.length, deux.notifications.length], [20, 1]);
    assert.deepEqual(un.pagination, { page: 1, limit: 20, total: 21, pages: 2 });
    assert.ok(un.notifications[0].createdAt > deux.notifications[0].createdAt);
  });
});

describe('Nettoyage', () => {
  test('un commentaire, une réponse ou une publication supprimés emportent leurs notifications', async () => {
    const { salma, omar, yassine, probleme } = await decor();
    const admin = await membre('admin');
    await User.updateOne({ _id: admin.id }, { role: 'Admin' });
    const reponse = await repondre(yassine, probleme);
    const { commentaire } = (await post(omar, '/commentaires', { cible: 'Probleme', cibleId: probleme._id, contenu: 'Pareil' })).body;
    await post(omar, '/reactions', { cible: 'Reponse', cibleId: reponse._id, type: 'MERCI' }).expect(201);
    await post(yassine, '/reactions', { cible: 'Probleme', cibleId: probleme._id, type: 'UTILE' }).expect(201);

    await suppr(omar, `/commentaires/${commentaire._id}`).expect(200);
    assert.deepEqual(await types(salma), ['REACTION', 'REPONSE']);
    await suppr(admin, `/admin/reponses/${reponse._id}`).expect(200);
    assert.deepEqual([await types(salma), await types(yassine)], [['REACTION'], []]);
    await suppr(salma, `/problemes/${probleme._id}`).expect(200);
    assert.equal(await Notification.countDocuments(), 0);
  });

  test('MongoDB efface les notifications de plus de 90 jours', async () => {
    const ttl = (await Notification.collection.indexes()).find((i) => i.expireAfterSeconds);
    assert.deepEqual([ttl.key, ttl.expireAfterSeconds], [{ createdAt: 1 }, 90 * 24 * 3600]);
  });
});
