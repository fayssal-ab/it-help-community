import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { app, useTestDb } from './helpers.js';

useTestDb();

async function compte(email = 'yassine@example.com', role = 'Helper') {
  const { body } = await request(app).post('/api/auth/inscription')
    .send({ prenom: 'Yassine', nom: 'Benali', email, password: 'Motdepasse1', role });
  return { token: body.token, id: body.user.id, auth: { Authorization: `Bearer ${body.token}` } };
}

describe('BF02 — profil', () => {
  it('modifie nom, bio et spécialités, mais pas le rôle ni le statut', async () => {
    const { auth } = await compte();
    const res = await request(app).patch('/api/utilisateurs/moi').set(auth)
      .send({ bio: 'Admin réseau', specialites: ['Linux', ' Linux ', 'Réseau', ''], role: 'Admin', statut: 'ACTIF', email: 'pirate@x.ma' });
    assert.equal(res.status, 200);
    assert.equal(res.body.user.bio, 'Admin réseau');
    assert.deepEqual(res.body.user.specialites, ['Linux', 'Réseau']);
    assert.equal(res.body.user.role, 'Helper');
    assert.equal(res.body.user.email, 'yassine@example.com');
  });

  it('refuse un nom vide', async () => {
    const { auth } = await compte();
    const res = await request(app).patch('/api/utilisateurs/moi').set(auth).send({ nom: '   ' });
    assert.equal(res.status, 400);
  });

  it("change le mot de passe seulement avec l'ancien", async () => {
    const { auth } = await compte();
    const mauvais = await request(app).patch('/api/utilisateurs/moi/mot-de-passe').set(auth).send({ ancien: 'faux12345', nouveau: 'Nouveau123' });
    assert.equal(mauvais.status, 400);
    const ok = await request(app).patch('/api/utilisateurs/moi/mot-de-passe').set(auth).send({ ancien: 'Motdepasse1', nouveau: 'Nouveau123' });
    assert.equal(ok.status, 200);
    const login = await request(app).post('/api/auth/connexion').send({ email: 'yassine@example.com', password: 'Nouveau123' });
    assert.equal(login.status, 200);
  });

  it("le profil public d'un membre ne montre pas son e-mail", async () => {
    const a = await compte('a@example.com');
    const b = await compte('b@example.com', 'User');
    const res = await request(app).get(`/api/utilisateurs/${a.id}`).set(b.auth);
    assert.equal(res.status, 200);
    assert.equal(res.body.user.email, undefined);
    assert.equal(res.body.user.prenom, 'Yassine');
    assert.equal((await request(app).get('/api/utilisateurs/pas-un-id').set(b.auth)).status, 400);
  });
});

describe('Routes de la partie 3', () => {
  it('répondent 501 « à faire » tant qu’elles ne sont pas codées', async () => {
    const res = await request(app).get('/api/problemes/000000000000000000000000/reponses');
    assert.equal(res.status, 501);
    assert.match(res.body.message, /Partie 3/);
  });
});
