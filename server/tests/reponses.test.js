import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { app, useTestDb } from './helpers.js';
import { Answer, Problem, User } from '../src/models/index.js';

useTestDb();

const INCONNU = '000000000000000000000000';

async function compte(prenom, role = 'User') {
  const { body } = await request(app).post('/api/auth/inscription')
    .send({ prenom, nom: 'Test', email: `${prenom}@example.com`, password: 'Motdepasse1', role });
  return { id: body.user.id, auth: { Authorization: `Bearer ${body.token}` } };
}
async function donnees() {
  const auteur = await compte('salma');
  const helper = await compte('yassine', 'Helper');
  const { id } = await Problem.create({ titre: 'Wifi lent', description: 'Coupe le soir', auteur: auteur.id });
  return { auteur, helper, id };
}
const repondre = (id, { auth }, contenu = 'Changez de canal') =>
  request(app).post(`/api/problemes/${id}/reponses`).set(auth).send({ contenu });
const accepter = (id, { auth }) => request(app).post(`/api/reponses/${id}/accepter`).set(auth);
const cloturer = (id, { auth }) => request(app).post(`/api/problemes/${id}/cloturer`).set(auth);
const statut = async (id) => (await Problem.findById(id)).statut;

describe('BF05 — répondre à un problème', () => {
  it('refuse un visiteur (401) et un simple User (403)', async () => {
    const { auteur, id } = await donnees();
    assert.equal((await repondre(id, { auth: {} })).status, 401);
    assert.equal((await repondre(id, auteur)).status, 403);
    assert.equal(await statut(id), 'OUVERT');
  });

  it('un Helper répond : problème EN_COURS et compteurs à jour', async () => {
    const { helper, id } = await donnees();
    const res = await repondre(id, helper);
    assert.equal(res.status, 201);
    assert.equal(res.body.reponse.estAcceptee, false);
    assert.equal(res.body.reponse.auteur.prenom, 'yassine');
    assert.equal(res.body.reponse.auteur.email, undefined);
    assert.equal(res.body.probleme.statut, 'EN_COURS');
    assert.equal(res.body.probleme.nbReponses, 1);
    assert.equal((await User.findById(helper.id)).nbreReponses, 1);
  });

  it('refuse un contenu vide (400) et un problème inconnu (404) sans toucher aux compteurs', async () => {
    const { helper, id } = await donnees();
    assert.equal((await repondre(id, helper, '  ')).status, 400);
    assert.equal((await repondre(id, helper, 'x'.repeat(10001))).status, 400);
    assert.equal((await repondre(INCONNU, helper)).status, 404);
    assert.equal((await repondre('pas-un-id', helper)).status, 400);
    assert.equal((await Problem.findById(id)).nbReponses, 0);
    assert.equal((await User.findById(helper.id)).nbreReponses, 0);
  });

  it("seul l'auteur de la réponse peut la modifier", async () => {
    const { auteur, helper, id } = await donnees();
    const { _id } = (await repondre(id, helper)).body.reponse;
    const modifier = ({ auth }) => request(app).patch(`/api/reponses/${_id}`).set(auth).send({ contenu: 'Corrigé', estAcceptee: true });
    assert.equal((await modifier(auteur)).status, 403);
    const res = await modifier(helper);
    assert.equal(res.body.reponse.contenu, 'Corrigé');
    assert.equal(res.body.reponse.estAcceptee, false);
  });
});

describe('BF08 — accepter et clôturer', () => {
  it("l'auteur accepte une réponse : problème RESOLU, réponse acceptée en premier", async () => {
    const { auteur, helper, id } = await donnees();
    const premiere = (await repondre(id, helper, 'Première')).body.reponse._id;
    await repondre(id, helper, 'Deuxième');
    const lire = async () => (await request(app).get(`/api/problemes/${id}/reponses`)).body.reponses.map((r) => r.contenu);
    assert.deepEqual(await lire(), ['Deuxième', 'Première']);

    assert.equal((await accepter(premiere, helper)).status, 403);
    assert.equal(await statut(id), 'EN_COURS');

    const res = await accepter(premiere, auteur);
    assert.equal(res.status, 200);
    assert.equal(res.body.reponse.estAcceptee, true);
    assert.equal(await statut(id), 'RESOLU');
    assert.deepEqual(await lire(), ['Première', 'Deuxième']);
  });

  it('garde une seule réponse acceptée', async () => {
    const { auteur, helper, id } = await donnees();
    const a = (await repondre(id, helper)).body.reponse._id;
    const b = (await repondre(id, helper)).body.reponse._id;
    await accepter(a, auteur);
    await accepter(b, auteur);
    const acceptees = await Answer.find({ probleme: id, estAcceptee: true });
    assert.deepEqual(acceptees.map((r) => r.id), [b]);
  });

  it("seul l'auteur clôture ; un problème résolu ne reçoit plus de réponses (409)", async () => {
    const { auteur, helper, id } = await donnees();
    assert.equal((await cloturer(id, helper)).status, 403);
    assert.equal((await cloturer(id, auteur)).body.probleme.statut, 'RESOLU');
    assert.equal((await cloturer(id, auteur)).status, 409);
    assert.equal((await repondre(id, helper)).status, 409);
    assert.equal(await statut(id), 'RESOLU');
    assert.equal(await Answer.countDocuments(), 0);
  });
});

describe('BF06 — commentaires', () => {
  const commenter = ({ auth }, body) => request(app).post('/api/commentaires').set(auth).send(body);
  const lire = (cible, cibleId) => request(app).get('/api/commentaires').query({ cible, cibleId });

  it('commente un problème et une réponse séparément', async () => {
    const { auteur, helper, id } = await donnees();
    const reponse = (await repondre(id, helper)).body.reponse._id;
    assert.equal((await commenter({ auth: {} }, { cible: 'Probleme', cibleId: id, contenu: 'x' })).status, 401);
    assert.equal((await commenter(helper, { cible: 'Probleme', cibleId: id, contenu: 'Quelle box ?' })).status, 201);
    assert.equal((await commenter(auteur, { cible: 'Reponse', cibleId: reponse, contenu: 'Merci' })).status, 201);
    const surProbleme = (await lire('Probleme', id)).body.commentaires;
    assert.deepEqual(surProbleme.map((c) => c.contenu), ['Quelle box ?']);
    assert.equal(surProbleme[0].auteur.prenom, 'yassine');
    assert.deepEqual((await lire('Reponse', reponse)).body.commentaires.map((c) => c.contenu), ['Merci']);
  });

  it('refuse une cible inconnue, un contenu vide et un identifiant invalide', async () => {
    const { auteur, id } = await donnees();
    assert.equal((await commenter(auteur, { cible: 'Autre', cibleId: id, contenu: 'x' })).status, 400);
    assert.equal((await commenter(auteur, { cible: 'Probleme', cibleId: id, contenu: ' ' })).status, 400);
    assert.equal((await commenter(auteur, { cible: 'Probleme', cibleId: { $ne: null }, contenu: 'x' })).status, 400);
    assert.equal((await commenter(auteur, { cible: 'Reponse', cibleId: id, contenu: 'x' })).status, 404);
    assert.equal((await lire('Probleme', 'pas-un-id')).status, 400);
    assert.equal((await lire('Autre', id)).status, 400);
  });

  it("supprime seulement si on est l'auteur ou un Admin", async () => {
    const { auteur, helper, id } = await donnees();
    const admin = await compte('admin');
    await User.updateOne({ _id: admin.id }, { role: 'Admin' });
    const creer = async () => (await commenter(auteur, { cible: 'Probleme', cibleId: id, contenu: 'x' })).body.commentaire._id;
    const supprimer = (c, { auth }) => request(app).delete(`/api/commentaires/${c}`).set(auth);
    const [a, b] = [await creer(), await creer()];
    assert.equal((await supprimer(a, helper)).status, 403);
    assert.equal((await supprimer(a, auteur)).status, 200);
    assert.equal((await supprimer(b, admin)).status, 200);
    assert.equal((await supprimer(b, admin)).status, 404);
  });
});
