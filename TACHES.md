# Tâches de chacun

| Membre | Partie | Branche | Besoins | État |
|---|---|---|---|---|
| **ABAIBAT Fayssal** | 1. Socle, authentification et profil | `main` | BF01, BF02, BNF01 | ✅ terminé |
| **EL HARRAK Ilyass** | 2. Problèmes, catégories et recherche | `partie-2/problemes` | BF03, BF04, BF07 | à faire |
| **RABI Aymane** | 3. Réponses, commentaires, clôture et administration | `partie-3/reponses` | BF05, BF06, BF08, BF09 | ✅ terminé |

Le contrat de chaque route (URL, accès, corps, réponse) est dans [docs/API.md](docs/API.md). Les maquettes sont dans le rapport (`CR_Maquettes`).

## Pour commencer (Ilyass et Aymane)

1. Acceptez l'invitation GitHub (e-mail ou https://github.com/fayssal-ab/it-help-community/invitations).
2. Installez le projet en suivant le [README](README.md) : `docker compose up -d`, puis `npm install`, `npm run seed`, `npm run dev` dans `server/` et `client/`.
3. Créez votre branche : `git checkout -b partie-2/problemes` (Ilyass) ou `git checkout -b partie-3/reponses` (Aymane).
4. Vos routes et vos pages existent déjà mais répondent « à faire » : remplacez-les par votre code (fichiers indiqués ci-dessous).
5. Avant chaque push : `npm test` dans `server/` et `npm run build` dans `client/`.
6. Quand une tâche est finie : `git push`, puis ouvrez une **Pull Request** vers `main`. Un autre membre la relit avant la fusion.

Ce que la Partie 1 vous donne déjà :

- **Base de données** : les cinq modèles sont prêts dans `server/src/models/` ; importez-les avec `import { Problem, Category } from '../models/index.js'`.
- **Serveur** : `requireAuth` (membre connecté) et `requireRole('Helper', 'Admin')` dans `server/src/middleware/auth.js` ; l'utilisateur connecté est dans `req.user` ; erreurs prêtes : `badRequest()`, `notFound()`, `forbidden()` dans `server/src/utils/httpError.js`.
- **Client** : `api.get / post / patch / del` dans `client/src/api/client.ts` (le jeton est ajouté tout seul) ; `useAuth()` pour lire l'utilisateur ; composants `Field`, `Alert`, `Avatar`, `RoleBadge`, `Icon` ; classes Tailwind `btn`, `btn-ink`, `btn-lime`, `card`, `input`, `tag`.

---

## ABAIBAT Fayssal — Partie 1 ✅

**Socle, authentification et profil · BF01, BF02, BNF01 · Maquettes 01, 02, 03, 09**

- [x] Structure du dépôt : `client/` (React + TypeScript + Tailwind), `server/` (Express + Mongoose), `docker-compose.yml` (MongoDB)
- [x] Configuration `.env`, connexion MongoDB, erreurs renvoyées en JSON
- [x] Modèle `User` (collection `users`) : rôles `User | Helper | Admin`, statut `ACTIF | SUSPENDU`, spécialités
- [x] Inscription (choix User ou Helper), mots de passe hachés avec bcrypt
- [x] Connexion avec JWT, blocage 15 min après 5 essais ratés, compte suspendu refusé
- [x] Middlewares `requireAuth` et `requireRole` pour les autres parties
- [x] Profil : modification, changement de mot de passe, profil public sans e-mail
- [x] Pages Accueil, Inscription, Connexion, Profil, menu latéral, routes protégées, version mobile
- [x] Comptes de démonstration (`npm run seed`) et 16 tests de l'API

Reste pour Fayssal : relire les Pull Requests des parties 2 et 3.

---

## EL HARRAK Ilyass — Partie 2

**Problèmes, catégories et recherche · BF03, BF04, BF07 · Maquettes 04 fil des problèmes, 05 publier, 07 recherche, 08 mes demandes**

### Backend

Fichiers : `server/src/routes/problemes.js`, `server/src/routes/categories.js`. Les modèles `Category` et `Problem` sont déjà créés.

- [x] **Modèle `Category`** (collection `categories`) : `libelle` (String, obligatoire, unique), `description` (String)
- [ ] Catégories d'exemple dans `server/scripts/seed.js` : Réseau, Windows, Linux, Matériel, Logiciels, Sécurité
- [x] **Modèle `Problem`** (collection `problems`) :
  `titre` (obligatoire), `description` (obligatoire), `categorie` (ObjectId → Category), `tags` ([String]), `systeme` (String), `urgent` (Boolean), `auteur` (ObjectId → User, obligatoire), `statut` (`OUVERT | EN_COURS | RESOLU`, défaut `OUVERT`), `vues` (Number), `nbReponses` (Number), `timestamps: true`, `collection: 'problems'`
- [x] Index texte : `problemSchema.index({ titre: 'text', description: 'text', tags: 'text' })`
- [ ] `GET /api/categories` (public) et `POST /api/categories` (Admin)
- [ ] `POST /api/problemes` (BF03) : `requireAuth`, titre et description obligatoires, `auteur = req.user._id`, statut `OUVERT` → 201
- [ ] `GET /api/problemes` (BF04) : filtres `statut`, `categorie`, `tag`, 20 par page (`page`), tri du plus récent, `populate('auteur', 'prenom nom role')` et `populate('categorie', 'libelle')`
- [ ] `GET /api/problemes?q=wifi` (BF07) : recherche avec `$text` (ou `$regex` sur le titre, comme dans le cahier de conception)
- [ ] `GET /api/problemes/:id` : détail, `vues` + 1 ; 404 si introuvable
- [ ] `GET /api/problemes/mes-demandes` : problèmes de `req.user`
- [ ] `PATCH /api/problemes/:id` : seulement l'auteur (sinon 403)
- [ ] `DELETE /api/problemes/:id` : l'auteur ou un Admin
- [ ] Tests dans `server/tests/problemes.test.js` (copier le style de `tests/auth.test.js`) : publier sans jeton → 401, publier → 201 OUVERT, recherche par mot-clé, modifier le problème d'un autre → 403

### Frontend

Fichiers : nouvelles pages dans `client/src/pages/`, puis remplacer les `<AFaire …>` correspondants dans `client/src/App.tsx`.

- [ ] Types `Probleme` et `Categorie` dans `client/src/types.ts`
- [ ] **Fil des problèmes** (`/problemes`) : une carte par problème (statut en couleur, titre, tags, auteur, réponses, vues), onglets Récents / Sans réponse / Résolus, filtre par catégorie, pagination
- [ ] **Publier un problème** (`/problemes/nouveau`) : titre, catégorie, système, description, bloc « message d'erreur », tags, urgent ; erreurs sous les champs ; après succès, aller au détail du problème
- [ ] **Recherche** (`/recherche`) : barre de recherche, résultats, message « aucun résultat »
- [ ] **Mes demandes** (`/mes-demandes`) : mes problèmes groupés par statut, bouton modifier

**Terminé quand** : on peut publier un problème, le voir dans le fil et le retrouver par mot-clé.

---

## RABI Aymane — Partie 3

**Réponses, commentaires, clôture et administration · BF05, BF06, BF08, BF09 · Maquettes 06 détail d'un problème, 10 administration**

⚠ Les réponses et commentaires sont liés aux problèmes de la Partie 2 : le modèle `Problem` est déjà sur `main`, vous pouvez donc commencer sans attendre les routes d'Ilyass (créez un problème de test avec `Problem.create`).

### Backend

Fichiers : `server/src/routes/reponses.js`, `server/src/routes/commentaires.js`, `server/src/routes/admin.js`. Les modèles `Answer` et `Comment` sont déjà créés.

- [x] **Modèle `Answer`** (collection `answers`) : `probleme` (ObjectId → Problem, obligatoire), `auteur` (ObjectId → User, obligatoire), `contenu` (obligatoire), `estAcceptee` (Boolean, défaut false), `votes` (Number), `timestamps: true`
- [x] **Modèle `Comment`** (collection `comments`) : `cible` (`Probleme | Reponse`), `cibleId` (ObjectId → Problem ou Answer selon `cible`), `auteur` (ObjectId → User), `contenu` (obligatoire), `timestamps: true`
- [x] `POST /api/problemes/:id/reponses` (BF05) : Helper ou Admin (déjà protégé par `requireRole`) ; le problème passe `EN_COURS` ; `nbReponses` + 1 sur le problème et sur le Helper (`User.nbreReponses`)
- [x] `GET /api/problemes/:id/reponses` : la réponse acceptée en premier, puis les plus récentes
- [x] `PATCH /api/reponses/:id` : seulement l'auteur de la réponse
- [x] `POST /api/reponses/:id/accepter` (BF08) : seulement l'auteur du problème ; `estAcceptee = true` ; problème `RESOLU`
- [x] `POST /api/problemes/:id/cloturer` (BF08) : seulement l'auteur du problème
- [x] Commentaires (BF06) : `GET /api/commentaires?cible=Probleme&cibleId=…`, `POST /api/commentaires` (membre), `DELETE /api/commentaires/:id` (auteur ou Admin)
- [x] Administration (BF09), déjà réservée à l'Admin : `GET /api/admin/stats`, `GET /api/admin/utilisateurs?q=&statut=`, `PATCH /api/admin/utilisateurs/:id` (`statut: 'SUSPENDU' | 'ACTIF'`), `DELETE /api/admin/problemes/:id`, `DELETE /api/admin/reponses/:id`
- [x] Tests dans `server/tests/reponses.test.js` et `admin.test.js` : un User ne peut pas répondre (403), accepter une réponse rend le problème RESOLU, un Admin suspend un compte et ce compte ne peut plus se connecter

### Frontend

Fichiers : nouvelles pages dans `client/src/pages/`, puis remplacer les `<AFaire …>` correspondants dans `client/src/App.tsx`.

- [x] Types `Reponse` et `Commentaire` dans `client/src/types.ts`
- [x] **Détail d'un problème** (`/problemes/:id`) : le problème, les réponses (l'acceptée en avant avec un badge), les commentaires sous le problème et sous chaque réponse
- [x] Formulaire de réponse visible seulement pour les Helpers et l'Admin ; formulaire de commentaire pour tous les membres
- [x] Bouton **Accepter cette réponse** et **Clôturer** pour l'auteur du problème ; panneau de droite avec le statut
- [x] **Administration** (`/admin`) : chiffres clés, tableau des comptes avec recherche et bouton Suspendre / Réactiver, suppression d'une publication

**Terminé quand** : un Helper répond à un problème, l'auteur accepte la réponse, le problème passe Résolu ; l'admin peut suspendre un compte.

---

## Ensemble, à la fin

- [ ] Relire et fusionner les Pull Requests
- [ ] Compléter `server/scripts/seed.js` avec des problèmes, réponses et commentaires d'exemple
- [ ] Captures d'écran finales pour le rapport
- [ ] Vérifier le parcours complet : inscription → publier → répondre → accepter → résolu
