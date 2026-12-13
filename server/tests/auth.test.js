import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { app, useTestDb } from './helpers.js';
import { User } from '../src/models/User.js';

useTestDb();

const salma = { prenom: 'Salma', nom: 'Idrissi', email: 'Salma@Example.com', password: 'Motdepasse1' };
const inscrire = (body = salma) => request(app).post('/api/auth/inscription').send(body);
const connecter = (email, password) => request(app).post('/api/auth/connexion').send({ email, password });

describe('BF01 — inscription', () => {
  it('crée le compte, renvoie un jeton et jamais le hash', async () => {
    const res = await inscrire();
    assert.equal(res.status, 201);
    assert.ok(res.body.token);
    assert.equal(res.body.user.email, 'salma@example.com');
    assert.equal(res.body.user.role, 'User');
    assert.equal(res.body.user.passwordHash, undefined);
    const doc = await User.findOne({ email: 'salma@example.com' }).select('+passwordHash');
    assert.match(doc.passwordHash, /^\$2b\$12\$/); // haché avec bcrypt
  });

  it("permet de s'inscrire comme Helper mais jamais comme Admin", async () => {
    assert.equal((await inscrire({ ...salma, role: 'Helper' })).body.user.role, 'Helper');
    const res = await inscrire({ ...salma, email: 'autre@example.com', role: 'Admin' });
    assert.equal(res.body.user.role, 'User');
  });

  it('refuse un e-mail déjà utilisé (409)', async () => {
    await inscrire();
    const res = await inscrire({ ...salma, email: 'SALMA@example.com' });
    assert.equal(res.status, 409);
  });

  it('refuse un mot de passe faible et les champs manquants (400)', async () => {
    assert.equal((await inscrire({ ...salma, password: 'court' })).status, 400);
    assert.equal((await inscrire({ ...salma, password: 'seulementdeslettres' })).status, 400);
    const res = await inscrire({ email: 'x@y.ma', password: 'Motdepasse1' });
    assert.equal(res.status, 400);
    assert.ok(res.body.details.nom && res.body.details.prenom);
  });
});

describe('BF01 — connexion', () => {
  it('connecte avec le bon mot de passe', async () => {
    await inscrire();
    const res = await connecter('salma@example.com', salma.password);
    assert.equal(res.status, 200);
    assert.ok(res.body.token);
  });

  it('même message pour un e-mail inconnu et un mauvais mot de passe', async () => {
    await inscrire();
    const a = await connecter('inconnu@example.com', 'x');
    const b = await connecter('salma@example.com', 'mauvais1');
    assert.equal(a.status, 401);
    assert.equal(b.status, 401);
    assert.equal(a.body.message, b.body.message);
    assert.equal(b.body.details.remainingAttempts, 4);
  });

  it('bloque le compte après 5 essais ratés, même avec le bon mot de passe ensuite (423)', async () => {
    await inscrire();
    for (let i = 0; i < 4; i++) assert.equal((await connecter('salma@example.com', 'mauvais1')).status, 401);
    assert.equal((await connecter('salma@example.com', 'mauvais1')).status, 423);
    assert.equal((await connecter('salma@example.com', salma.password)).status, 423);
  });

  it('refuse un compte suspendu (403)', async () => {
    await inscrire();
    await User.updateOne({ email: 'salma@example.com' }, { statut: 'SUSPENDU' });
    assert.equal((await connecter('salma@example.com', salma.password)).status, 403);
  });
});

describe('Jeton JWT et rôles', () => {
  it('GET /api/auth/moi demande un jeton valide', async () => {
    const { body } = await inscrire();
    assert.equal((await request(app).get('/api/auth/moi')).status, 401);
    assert.equal((await request(app).get('/api/auth/moi').set('Authorization', 'Bearer faux')).status, 401);
    const res = await request(app).get('/api/auth/moi').set('Authorization', `Bearer ${body.token}`);
    assert.equal(res.status, 200);
    assert.equal(res.body.user.prenom, 'Salma');
  });

  it('un jeton cesse de marcher si le compte est suspendu', async () => {
    const { body } = await inscrire();
    await User.updateOne({ email: 'salma@example.com' }, { statut: 'SUSPENDU' });
    const res = await request(app).get('/api/auth/moi').set('Authorization', `Bearer ${body.token}`);
    assert.equal(res.status, 403);
  });

  it("les routes admin refusent un simple membre (403)", async () => {
    const { body } = await inscrire();
    const res = await request(app).get('/api/admin/stats').set('Authorization', `Bearer ${body.token}`);
    assert.equal(res.status, 403);
  });
});
