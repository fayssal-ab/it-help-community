# Répartition des tâches

Chaque partie correspond à des besoins fonctionnels (BF) du cahier de conception et à des maquettes (`maquettes/` du rapport).
Cochez les cases au fur et à mesure (dans votre Pull Request).

---

## Partie 1 — Socle, authentification et profil · ABAIBAT Fayssal ✅

**Besoins : BF01, BF02, BNF01 · Maquettes : 01 accueil, 02 inscription, 03 connexion, 09 profil**

- [x] Structure du dépôt : `client/` (React + TypeScript + Tailwind), `server/` (Express), `docker-compose.yml` (MongoDB)
- [x] Connexion MongoDB avec Mongoose, configuration par `.env`, gestion des erreurs en JSON
- [x] Modèle `User` (collection `users`) : nom, prénom, e-mail unique, rôle `User | Helper | Admin`, statut `ACTIF | SUSPENDU`, bio, spécialités, nbreReponses
- [x] Inscription avec choix « demander de l'aide » ou « devenir Helper » (jamais Admin)
- [x] Mots de passe hachés avec **bcrypt** (12 tours), règle : 8 caractères, lettres et chiffres
- [x] Connexion avec **JWT** ; même message si l'e-mail n'existe pas (on ne révèle pas les comptes)
- [x] Blocage 15 min après 5 mots de passe incorrects, compte suspendu refusé
- [x] Middlewares `requireAuth` et `requireRole(...)` pour les parties 2 et 3
- [x] Profil : consultation, modification (nom, bio, spécialités), changement de mot de passe, profil public sans e-mail
- [x] Frontend : charte graphique, menu latéral, routes protégées, pages Accueil, Inscription, Connexion, Profil, version mobile
- [x] Client API (`api.get/post/patch/del`) qui ajoute le jeton et déconnecte sur 401
- [x] Script `npm run seed` (comptes Admin, Helper, User) et 16 tests de l'API

---

## Partie 2 — Problèmes, catégories et recherche · EL HARRAK Ilyass

**Besoins : BF03, BF04, BF07 · Maquettes : 04 fil des problèmes, 05 publier, 07 recherche, 08 mes demandes**

Backend (`server/src/routes/problemes.js`, `categories.js`) :
- [ ] Modèle `Category` (collection `categories`) : `libelle` (obligatoire, unique), `description` ; catégories d'exemple dans `scripts/seed.js`
- [ ] Modèle `Problem` (collection `problems`) : titre, description, categorie (ref), tags, systeme, urgent, auteur (ref `User`), statut `OUVERT | EN_COURS | RESOLU` (défaut OUVERT), vues, nbReponses, timestamps
- [ ] Index texte `{ titre, description, tags }` pour la recherche
- [ ] `POST /api/problemes` (BF03) : `requireAuth`, validation, statut OUVERT, `auteur = req.user._id`
- [ ] `PATCH` / `DELETE /api/problemes/:id` : seulement l'auteur (ou Admin pour supprimer)
- [ ] `GET /api/problemes` (BF04) : filtres `statut`, `categorie`, `tag`, pagination, tri (récents / sans réponse), avec `populate('auteur', 'prenom nom role')`
- [ ] `GET /api/problemes?q=...` (BF07) : recherche `$text` (ou `$regex` sur le titre)
- [ ] `GET /api/problemes/:id` (+1 vue) et `GET /api/problemes/mes-demandes`
- [ ] `GET /api/categories`, `POST /api/categories` (Admin)
- [ ] Tests dans `server/tests/problemes.test.js`

Frontend (remplacer les `<AFaire>` dans `client/src/App.tsx`) :
- [ ] Types `Probleme`, `Categorie` dans `client/src/types.ts`
- [ ] Page **Fil des problèmes** : cartes (statut, titre, tags, auteur, réponses, vues), onglets, filtre catégorie
- [ ] Page **Publier un problème** : formulaire (titre, catégorie, système, description, bloc d'erreur, tags, urgence), erreurs de validation
- [ ] Page **Recherche** : barre de recherche, résultats
- [ ] Page **Mes demandes** : mes problèmes par statut

---

## Partie 3 — Réponses, commentaires, clôture et administration · RABI Aymane

**Besoins : BF05, BF06, BF08, BF09 · Maquettes : 06 détail d'un problème, 10 administration**

Backend (`server/src/routes/reponses.js`, `commentaires.js`, `admin.js`) :
- [ ] Modèle `Answer` (collection `answers`) : probleme (ref), auteur (ref), contenu, estAcceptee (défaut false), votes, timestamps
- [ ] Modèle `Comment` (collection `comments`) : cible `Probleme | Reponse`, cibleId (refPath), auteur, contenu, timestamps
- [ ] `POST /api/problemes/:id/reponses` (BF05) : Helper ou Admin ; le problème passe EN_COURS ; `nbReponses` du problème et du Helper +1
- [ ] `GET /api/problemes/:id/reponses` : réponse acceptée en premier
- [ ] `POST /api/reponses/:id/accepter` (BF08) : seulement l'auteur du problème ; problème RESOLU
- [ ] `POST /api/problemes/:id/cloturer` (BF08)
- [ ] Commentaires (BF06) : `GET /api/commentaires?cible=&cibleId=`, `POST`, `DELETE` (auteur ou Admin)
- [ ] Admin (BF09) : stats, liste des comptes, suspendre / réactiver (`statut`), supprimer une publication
- [ ] Tests dans `server/tests/reponses.test.js` et `admin.test.js`

Frontend :
- [ ] Page **Détail d'un problème** : problème, réponses (acceptée en avant), commentaires, bouton « Accepter », statut et historique
- [ ] Formulaire de réponse (visible pour les Helpers) et de commentaire
- [ ] Page **Administration** : chiffres clés, liste des comptes avec suspension, modération

---

## Fin du projet (ensemble)

- [ ] Relire les Pull Requests des autres
- [ ] Compléter `scripts/seed.js` avec des données d'exemple réalistes
- [ ] Captures d'écran finales pour le rapport
