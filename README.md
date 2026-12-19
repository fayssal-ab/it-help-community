# IT Help Community

Plateforme communautaire d'entraide informatique : un membre publie son problème, les **Helpers** proposent des solutions, tout le monde peut commenter, et les problèmes résolus restent consultables.

Mini-projet NoSQL — EMSI, 4IIR, Groupe 22 — encadré par Pr. Aniss Moumen (2026–2027).
Équipe : ABAIBAT Fayssal · EL HARRAK Ilyass · RABI Aymane.

## Architecture MERN

```
┌──────────────────────────────────────────────┐
│  client/   React + TypeScript + Tailwind CSS │  Interface : pages, composants, formulaires
└──────────────────────┬───────────────────────┘
                       │  API REST — JSON / HTTP  (jeton JWT dans l'en-tête Authorization)
┌──────────────────────┴───────────────────────┐
│  server/   Node.js + Express                 │  Authentification, utilisateurs, problèmes, réponses
└──────────────────────┬───────────────────────┘
                       │  Mongoose
┌──────────────────────┴───────────────────────┐
│  MongoDB   base « ithelp »                   │  users · problems · answers · comments · categories
└──────────────────────────────────────────────┘
```

| Technologie | Rôle |
|---|---|
| React + TypeScript | Interface frontend, typage |
| Tailwind CSS | Design (charte des maquettes) et responsive |
| Node.js + Express | API REST |
| MongoDB + Mongoose | Base documentaire, modélisation des documents |
| JWT | Authentification |
| bcrypt | Hachage des mots de passe |
| Git / GitHub | Collaboration (une branche par partie, Pull Request vers `main`) |

## Répartition du travail

| Partie | Responsable | Besoins | État |
|---|---|---|---|
| **1. Socle, authentification et profil** | ABAIBAT Fayssal | BF01, BF02, BNF01 | ✅ fait |
| **2. Problèmes, catégories et recherche** | EL HARRAK Ilyass | BF03, BF04, BF07 | à faire |
| **3. Réponses, commentaires, clôture et administration** | RABI Aymane | BF05, BF06, BF08, BF09 | à faire |

La liste détaillée des tâches est dans [TACHES.md](TACHES.md), et le contrat de l'API dans [docs/API.md](docs/API.md). Les cinq collections MongoDB sont déjà créées dans `server/src/models/`. Les routes et les pages des parties 2 et 3 existent déjà : elles répondent « à faire » (HTTP 501 / page « À coder ») et il suffit de les remplacer.

## Lancer le projet

Prérequis : Node.js 20.6 ou plus, Docker (pour MongoDB).

```bash
git clone https://github.com/fayssal-ab/it-help-community.git
cd it-help-community

# 1. MongoDB (port 27018)
docker compose up -d

# 2. API
cd server
cp .env.example .env        # puis mettre une longue chaîne dans JWT_SECRET
npm install
npm run seed                # comptes de démonstration
npm run dev                 # http://localhost:4000/api/sante

# 3. Interface (dans un autre terminal)
cd client
npm install
npm run dev                 # http://localhost:5173
```

Comptes créés par `npm run seed` :

| Rôle | E-mail | Mot de passe |
|---|---|---|
| Admin | admin@ithelp.ma | Admin1234 |
| Helper | helper@ithelp.ma | Helper1234 |
| User | user@ithelp.ma | User12345 |

Tests de l'API : `cd server && npm test` (utilise la base `ithelp_test`, vidée à chaque test).

## Organisation du code

```
server/src/
  app.js                 montage des routes
  config.js  db.js       configuration (.env) et connexion MongoDB
  middleware/auth.js     requireAuth, requireRole('Helper', 'Admin')   ← à utiliser dans vos routes
  middleware/error.js    erreurs → JSON en français
  models/                toutes les collections : User, Category, Problem, Answer, Comment
  routes/auth.js         /api/auth          (Partie 1)
  routes/users.js        /api/utilisateurs  (Partie 1)
  routes/problemes.js  categories.js        (Partie 2 — à coder)
  routes/reponses.js  commentaires.js  admin.js   (Partie 3 — à coder)
  utils/httpError.js     badRequest(), notFound(), forbidden()…
server/tests/            tests node:test + supertest
client/src/
  api/client.ts          api.get / api.post / api.patch / api.del (ajoute le jeton)
  auth/                  AuthContext (useAuth), RequireAuth, RequireRole
  components/            Layout (menu latéral), ui (Avatar, Field, Alert…), Icon
  pages/                 Accueil, Connexion, Inscription, Profil  (+ AFaire pour vos pages)
```

## Règles de travail en équipe

1. Créez une branche pour votre partie : `git checkout -b partie-2/problemes`.
2. Faites des commits courts et clairs (`Partie 2 : publier un problème`).
3. Avant de pousser : `npm test` dans `server/`, `npm run build` dans `client/`.
4. Ouvrez une **Pull Request** vers `main` ; un autre membre la relit avant la fusion.
5. Ne poussez jamais le fichier `server/.env`.

## Captures (Partie 1)

| Inscription | Profil |
|---|---|
| ![Inscription](docs/captures/03_inscription.png) | ![Profil](docs/captures/05_profil.png) |
| **Connexion : mot de passe incorrect** | **Mobile** |
| ![Connexion](docs/captures/06_connexion_erreur.png) | ![Mobile](docs/captures/08_mobile.png) |
