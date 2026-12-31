# IT Help Community

Réseau social d'entraide informatique : un membre publie son problème, les **Helpers** proposent des solutions, tout le monde peut commenter, et les problèmes résolus restent consultables.

![Le fil de la communauté](docs/captures/accueil.png)

Mini-projet NoSQL — EMSI, 4IIR, Groupe 22 — encadré par Pr. Aniss Moumen (2026–2027).
Équipe : ABAIBAT Fayssal · EL HARRAK Ilyass · RABI Aymane.

**Pour utiliser l'application ou préparer une démonstration, lisez le [guide](GUIDE.md).**

## Fonctionnalités

- **Fil personnalisé** selon les technologies suivies et les communautés rejointes.
- **Publications** de quatre natures (problème, discussion, article, projet), avec code coloré, captures et fichiers joints.
- **Échanges** : réponses des Helpers, solution retenue par l'auteur, commentaires, réactions, signets.
- **Salons d'aide** : un espace temporaire attaché à une question, où les membres discutent en direct, partagent du code et rédigent ensemble la solution.
- **Notifications** : réponses, commentaires, réactions, solutions retenues et salons, avec le nombre de non lues.
- **Recherche globale** (`Ctrl K`) dans les publications, les solutions, les technologies et les membres.
- **Profils** avec couverture, photo, spécialités, présence et historique des contributions.
- **Administration** : comptes, modération, catégories.
- Thème clair ou sombre, mobile, navigation au clavier.

| Un salon d'aide | Un problème résolu |
|---|---|
| ![Salon d'aide](docs/captures/salon.png) | ![Problème résolu](docs/captures/probleme.png) |
| **Mode sombre** | **Mobile** |
| ![Mode sombre](docs/captures/sombre.png) | ![Mobile](docs/captures/mobile.png) |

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
│                                              │  reactions · salons · salonmessages · notifications
└──────────────────────────────────────────────┘
```

| Technologie | Rôle |
|---|---|
| React + TypeScript | Interface frontend, typage |
| Tailwind CSS | Design (voir [docs/DESIGN.md](docs/DESIGN.md)) et responsive |
| Node.js + Express | API REST |
| MongoDB + Mongoose | Base documentaire, modélisation des documents |
| JWT | Authentification |
| bcrypt | Hachage des mots de passe |
| Git / GitHub | Collaboration (une branche par partie, Pull Request vers `main`) |

## Répartition du travail

| Partie | Responsable | Besoins | État |
|---|---|---|---|
| **1. Socle, authentification et profil** | ABAIBAT Fayssal | BF01, BF02, BNF01 | ✅ fait |
| **2. Problèmes, catégories et recherche** | EL HARRAK Ilyass | BF03, BF04, BF07 | ✅ fait |
| **3. Réponses, commentaires, clôture et administration** | RABI Aymane | BF05, BF06, BF08, BF09 | ✅ fait |

La liste détaillée des tâches est dans [TACHES.md](TACHES.md), et le contrat de l'API dans [docs/API.md](docs/API.md). Les collections MongoDB sont décrites dans `server/src/models/`.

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
npm run seed                # membres, publications et salons de démonstration
npm run dev                 # http://localhost:4000/api/sante

# 3. Interface (dans un autre terminal)
cd client
npm install
npm run dev                 # http://localhost:5173
```

Comptes de démonstration à utiliser en premier :

| Rôle | E-mail | Mot de passe |
|---|---|---|
| Admin | admin@ithelp.ma | Admin1234 |
| Helper | helper@ithelp.ma | Helper1234 |
| User | user@ithelp.ma | User12345 |

`npm run seed` crée 14 membres fictifs, 28 publications avec leurs réponses, commentaires et réactions, et 3 salons d'aide. Il peut être relancé : il ajoute ce qui manque et ne modifie rien d'autre. Tous les comptes sont dans le [guide](GUIDE.md#les-comptes-de-démonstration). Ces mots de passe sont publics : ne lancez pas le seed sur un serveur en ligne.

Tests de l'API : `cd server && npm test` (utilise la base `ithelp_test`, vidée à chaque test).

## Organisation du code

```
server/src/
  app.js                 montage des routes
  config.js  db.js       configuration (.env) et connexion MongoDB
  middleware/auth.js     requireAuth, requireRole('Helper', 'Admin')   ← à utiliser dans vos routes
  middleware/error.js    erreurs → JSON en français
  models/                toutes les collections : User, Category, Problem, Answer, Comment, Reaction, Salon
  routes/auth.js         /api/auth          (Partie 1)
  routes/users.js        /api/utilisateurs  (Partie 1)
  routes/problemes.js  categories.js        (Partie 2)
  routes/reponses.js  commentaires.js  admin.js   (Partie 3)
  routes/social.js       réactions, signets, communautés, recherche globale
  routes/salons.js       salons d'aide
  utils/httpError.js     badRequest(), notFound(), forbidden()…
server/scripts/seed.js   données de démonstration (contenu dans exemples/)
server/tests/            tests node:test + supertest
client/src/
  api/client.ts          api.get / api.post / api.patch / api.del (ajoute le jeton)
  auth/                  AuthContext (useAuth), RequireAuth, RequireRole
  components/            Layout (navigation), Page (colonnes), Contexte (colonne de droite), ui, Texte et Code
    problemes/  reponses/  salons/  membres/  commun/
  pages/                 Connexion, Inscription, Profil, problemes/, salons/, communautes/, membres/, admin/
```

## Règles de travail en équipe

1. Créez une branche pour votre partie : `git checkout -b partie-2/problemes`.
2. Faites des commits courts et clairs (`Partie 2 : publier un problème`).
3. Avant de pousser : `npm test` dans `server/`, `npm run build` dans `client/`.
4. Ouvrez une **Pull Request** vers `main` ; un autre membre la relit avant la fusion.
5. Ne poussez jamais le fichier `server/.env`.
