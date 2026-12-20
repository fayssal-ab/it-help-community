import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import request from 'supertest';
import { app, useTestDb } from './helpers.js';
import { Category, Problem, User } from '../src/models/index.js';

useTestDb();

const DOSSIER = path.resolve('uploads/problems');
const fichiers = () => fs.readdirSync(DOSSIER).sort();
const surDisque = (image) => path.join(DOSSIER, path.basename(image));
const PNG = Buffer.from('89504e470d0a1a0a', 'hex');
const png = { filename: 'capture.png', contentType: 'image/png' };

async function compte(email = 'salma@example.com', role = 'User') {
  const { body } = await request(app).post('/api/auth/inscription')
    .send({ prenom: 'Salma', nom: 'Idrissi', email, password: 'Motdepasse1' });
  if (role === 'Admin') await User.updateOne({ _id: body.user.id }, { role });
  return { Authorization: `Bearer ${body.token}` };
}
const publier = (auth, body = {}) => request(app).post('/api/problemes').set(auth)
  .send({ titre: 'Le wifi coupe', description: 'Toutes les 5 minutes', ...body });

describe('BF03 — publier un problème', () => {
  it('refuse sans jeton (401) et sans titre (400)', async () => {
    assert.equal((await publier({})).status, 401);
    assert.equal((await publier(await compte(), { titre: ' ' })).status, 400);
  });

  it('crée un problème OUVERT', async () => {
    const res = await publier(await compte(), { statut: 'RESOLU', tags: ['wifi'] });
    assert.equal(res.status, 201);
    assert.equal(res.body.probleme.statut, 'OUVERT');
  });

  it('enregistre les images puis les supprime avec le problème', async () => {
    const auth = await compte();
    // L'extension vient du type de l'image, pas du nom du fichier
    const res = await request(app).post('/api/problemes').set(auth)
      .field('titre', 'Écran bleu').field('description', 'Au démarrage')
      .attach('images', PNG, { filename: 'page.html', contentType: 'image/png' });
    assert.equal(res.status, 201);
    const [image] = res.body.probleme.images;
    assert.match(image, /^\/uploads\/problems\/[\w-]+\.png$/);
    assert.ok(fs.existsSync(surDisque(image)));
    assert.equal((await request(app).delete(`/api/problemes/${res.body.probleme._id}`).set(auth)).status, 200);
    assert.ok(!fs.existsSync(surDisque(image)));
  });

  it('refuse les images invalides avec un message clair (400) et ne garde aucun fichier', async () => {
    const auth = await compte();
    const avant = fichiers();
    const envoi = () => request(app).post('/api/problemes').set(auth).field('titre', 'T').field('description', 'D');

    const format = await envoi().attach('images', PNG, png).attach('images', Buffer.from('x'), { filename: 'a.pdf', contentType: 'application/pdf' });
    assert.equal(format.status, 400);
    assert.match(format.body.message, /Format invalide/);

    const taille = await envoi().attach('images', Buffer.alloc(5 * 1024 * 1024 + 1), png);
    assert.equal(taille.status, 400);
    assert.match(taille.body.message, /5 Mo/);

    let quatre = envoi();
    for (let i = 0; i < 4; i++) quatre = quatre.attach('images', PNG, png);
    const nombre = await quatre;
    assert.equal(nombre.status, 400);
    assert.match(nombre.body.message, /3 images maximum/);

    const sansTitre = await request(app).post('/api/problemes').set(auth).field('description', 'D').attach('images', PNG, png);
    assert.equal(sansTitre.status, 400);

    assert.deepEqual(fichiers(), avant);
    assert.equal(await Problem.countDocuments(), 0);
  });
});

describe('BF04, BF07 — consulter et rechercher', () => {
  it('compte une vue par lecture, sauf avec sansVue=1', async () => {
    const { body } = await publier(await compte());
    const url = `/api/problemes/${body.probleme._id}`;
    assert.equal((await request(app).get(url)).body.probleme.vues, 1);
    const res = await request(app).get(`${url}?sansVue=1`);
    assert.equal(res.body.probleme.vues, 1);
    assert.equal(res.body.probleme.auteur.prenom, 'Salma');
  });

  it('retrouve un problème par mot-clé', async () => {
    const auth = await compte();
    await publier(auth);
    await publier(auth, { titre: 'Imprimante bloquée' });
    const res = await request(app).get('/api/problemes?q=wifi');
    assert.deepEqual(res.body.problemes.map((p) => p.titre), ['Le wifi coupe']);
  });
});

describe('Modifier et supprimer un problème', () => {
  it("refuse le problème d'un autre (403), accepte l'auteur et l'Admin", async () => {
    const auteur = await compte();
    const autre = await compte('autre@example.com');
    const admin = await compte('admin@example.com', 'Admin');
    const url = `/api/problemes/${(await publier(auteur)).body.probleme._id}`;
    assert.equal((await request(app).patch(url).set(autre).send({ titre: 'X' })).status, 403);
    assert.equal((await request(app).delete(url).set(autre)).status, 403);
    assert.equal((await request(app).patch(url).set(auteur).send({ titre: 'Nouveau' })).body.probleme.titre, 'Nouveau');
    assert.equal((await request(app).delete(url).set(admin)).status, 200);
  });
});

describe('Catégories', () => {
  it("réserve la gestion à l'Admin et renvoie les erreurs par champ", async () => {
    const admin = await compte('admin@example.com', 'Admin');
    const creer = (auth, libelle) => request(app).post('/api/categories').set(auth).send({ libelle });
    assert.equal((await creer(await compte(), 'Réseau')).status, 403);
    assert.equal((await creer(admin, 'Réseau')).status, 201);
    assert.equal((await creer(admin, 'Réseau')).status, 409);
    const long = await creer(admin, 'x'.repeat(61));
    assert.equal(long.status, 400);
    assert.ok(long.body.details.libelle);
  });

  it('refuse de supprimer une catégorie utilisée (409)', async () => {
    const admin = await compte('admin@example.com', 'Admin');
    const { id } = await Category.create({ libelle: 'Réseau' });
    const { body } = await publier(admin, { categorie: id });
    const supprimer = () => request(app).delete(`/api/categories/${id}`).set(admin);
    const refus = await supprimer();
    assert.equal(refus.status, 409);
    assert.match(refus.body.message, /utilisée par 1 problème/);
    await request(app).delete(`/api/problemes/${body.probleme._id}`).set(admin);
    assert.equal((await supprimer()).status, 200);
  });
});
