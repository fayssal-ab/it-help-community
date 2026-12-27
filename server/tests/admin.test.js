import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { app, useTestDb } from './helpers.js';
import { Answer, Comment, Problem, User } from '../src/models/index.js';

useTestDb();

const password = 'Motdepasse1';

async function compte(prenom, role = 'User') {
  const { body } = await request(app).post('/api/auth/inscription')
    .send({ prenom, nom: 'Test', email: `${prenom}@example.com`, password });
  if (role !== 'User') await User.updateOne({ _id: body.user.id }, { role });
  return { id: body.user.id, auth: { Authorization: `Bearer ${body.token}` } };
}
const modifier = (id, { auth }, body) => request(app).patch(`/api/admin/utilisateurs/${id}`).set(auth).send(body);
const supprimer = (chemin, { auth }) => request(app).delete(`/api/admin/${chemin}`).set(auth);

/** Un problème avec deux réponses du même Helper et un commentaire sur chaque publication. */
async function publications() {
  const admin = await compte('admin', 'Admin');
  const auteur = await compte('salma');
  const helper = await compte('yassine', 'Helper');
  const { id } = await Problem.create({ titre: 'Wifi lent', description: 'Coupe', auteur: auteur.id });
  const reponses = [];
  for (const contenu of ['A', 'B']) {
    const { body } = await request(app).post(`/api/problemes/${id}/reponses`).set(helper.auth).send({ contenu });
    reponses.push(body.reponse._id);
    await Comment.create({ cible: 'Reponse', cibleId: body.reponse._id, auteur: auteur.id, contenu: 'c' });
  }
  await Comment.create({ cible: 'Probleme', cibleId: id, auteur: auteur.id, contenu: 'c' });
  return { admin, auteur, helper, id, reponses };
}

describe('BF09 — accès', () => {
  it("toutes les routes sont réservées à l'Admin", async () => {
    const helper = await compte('yassine', 'Helper');
    for (const [methode, chemin] of [
      ['get', 'stats'], ['get', 'utilisateurs'], ['patch', `utilisateurs/${helper.id}`],
      ['delete', `problemes/${helper.id}`], ['delete', `reponses/${helper.id}`],
    ]) {
      assert.equal((await request(app)[methode](`/api/admin/${chemin}`)).status, 401, chemin);
      assert.equal((await request(app)[methode](`/api/admin/${chemin}`).set(helper.auth)).status, 403, chemin);
    }
  });
});

describe('BF09 — comptes', () => {
  it('un compte suspendu ne peut plus se connecter, puis il est réactivé', async () => {
    const admin = await compte('admin', 'Admin');
    const salma = await compte('salma');
    const connexion = () => request(app).post('/api/auth/connexion').send({ email: 'salma@example.com', password });
    const res = await modifier(salma.id, admin, { statut: 'SUSPENDU' });
    assert.equal(res.status, 200);
    assert.equal(res.body.user.statut, 'SUSPENDU');
    assert.equal((await connexion()).status, 403);
    assert.equal((await request(app).get('/api/auth/moi').set(salma.auth)).status, 403);
    await modifier(salma.id, admin, { statut: 'ACTIF' });
    assert.equal((await connexion()).status, 200);
  });

  it('refuse un statut inconnu, un corps vide, son propre compte et un compte inconnu', async () => {
    const admin = await compte('admin', 'Admin');
    const salma = await compte('salma');
    assert.equal((await modifier(salma.id, admin, { statut: 'BANNI' })).status, 400);
    assert.equal((await modifier(salma.id, admin, { nom: 'Pirate' })).status, 400);
    assert.equal((await modifier(admin.id, admin, { statut: 'SUSPENDU' })).status, 400);
    assert.equal((await modifier('000000000000000000000000', admin, { statut: 'ACTIF' })).status, 404);
    assert.equal((await modifier(salma.id, admin, { role: 'Helper' })).body.user.role, 'Helper');
  });

  it('cherche par nom ou e-mail et filtre par statut', async () => {
    const admin = await compte('admin', 'Admin');
    const salma = await compte('salma');
    await modifier(salma.id, admin, { statut: 'SUSPENDU' });
    const chercher = async (query) => {
      const { body } = await request(app).get('/api/admin/utilisateurs').query(query).set(admin.auth);
      return body.utilisateurs.map((u) => u.prenom);
    };
    assert.deepEqual(await chercher({}), ['salma', 'admin']);
    assert.deepEqual(await chercher({ q: 'SALMA test' }), ['salma']);
    assert.deepEqual(await chercher({ q: 'admin@' }), ['admin']);
    assert.deepEqual(await chercher({ q: '.*' }), []); // texte cherché tel quel, pas une expression régulière
    assert.deepEqual(await chercher({ statut: 'SUSPENDU' }), ['salma']);
    const invalide = await request(app).get('/api/admin/utilisateurs?statut=AUTRE').set(admin.auth);
    assert.equal(invalide.status, 400);
  });
});

describe('BF09 — statistiques et modération', () => {
  it('compte les utilisateurs, problèmes, réponses et commentaires', async () => {
    const { admin } = await publications();
    const { body } = await request(app).get('/api/admin/stats').set(admin.auth);
    assert.deepEqual(body.stats, {
      utilisateurs: 3, helpers: 1, suspendus: 0, problemes: 1, resolus: 0, reponses: 2, commentaires: 3,
    });
  });

  it('supprimer un problème supprime ses réponses et ses commentaires', async () => {
    const { admin, helper, id } = await publications();
    const autre = await Problem.create({ titre: 'Autre', description: 'x', auteur: helper.id });
    await Comment.create({ cible: 'Probleme', cibleId: autre._id, auteur: helper.id, contenu: 'reste' });
    assert.equal((await supprimer(`problemes/${id}`, admin)).status, 200);
    assert.equal(await Problem.countDocuments(), 1);
    assert.equal(await Answer.countDocuments(), 0);
    assert.deepEqual((await Comment.find()).map((c) => c.contenu), ['reste']);
    assert.equal((await User.findById(helper.id)).nbreReponses, 0);
    assert.equal((await supprimer(`problemes/${id}`, admin)).status, 404);
  });

  it('supprimer une réponse met à jour le compteur et le statut du problème', async () => {
    const { admin, auteur, helper, id, reponses: [a, b] } = await publications();
    await request(app).post(`/api/reponses/${a}/accepter`).set(auteur.auth);
    const premiere = await supprimer(`reponses/${a}`, admin);
    assert.equal(premiere.body.probleme.statut, 'EN_COURS'); // la solution acceptée a disparu
    assert.equal(premiere.body.probleme.nbReponses, 1);
    assert.equal(await Comment.countDocuments({ cible: 'Reponse' }), 1);
    assert.equal((await User.findById(helper.id)).nbreReponses, 1);
    assert.equal((await supprimer(`reponses/${b}`, admin)).body.probleme.statut, 'OUVERT');
  });

  it("garde RESOLU si l'auteur avait clôturé sans solution acceptée", async () => {
    const { admin, auteur, id, reponses: [a] } = await publications();
    await request(app).post(`/api/problemes/${id}/cloturer`).set(auteur.auth);
    assert.equal((await supprimer(`reponses/${a}`, admin)).body.probleme.statut, 'RESOLU');
  });
});
