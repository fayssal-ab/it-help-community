# API REST — contrat

Base : `http://localhost:4000/api` (le client Vite redirige `/api` vers ce serveur).
Format : JSON. Authentification : en-tête `Authorization: Bearer <jeton>` (reçu à l'inscription ou à la connexion).
Erreurs : `{ "message": "…", "details": { "champ": "…" } }` avec le code HTTP (400, 401, 403, 404, 409, 423, 501).

## Partie 1 — fait

| Méthode | Route | Accès | Corps | Réponse |
|---|---|---|---|---|
| POST | `/auth/inscription` | public | `{ prenom, nom, email, password, role?: 'User' \| 'Helper' }` | 201 `{ token, user }` · 409 e-mail déjà utilisé |
| POST | `/auth/connexion` | public | `{ email, password }` | 200 `{ token, user }` · 401 `{ details.remainingAttempts }` · 423 bloqué · 403 suspendu |
| GET | `/auth/moi` | membre | | `{ user }` |
| GET | `/utilisateurs/moi` | membre | | `{ user }` |
| PATCH | `/utilisateurs/moi` | membre | `{ prenom?, nom?, bio?, specialites?: string[], interets?: string[] }` | `{ user }` |
| PATCH | `/utilisateurs/moi/mot-de-passe` | membre | `{ ancien, nouveau }` | `{ message }` |
| POST | `/utilisateurs/moi/avatar` | membre | `multipart/form-data`, champ `avatar`, JPG / PNG / WEBP, 2 Mo | `{ user }` |
| DELETE | `/utilisateurs/moi/avatar` | membre | | `{ user }` |
| GET | `/utilisateurs/presence` | membre | | `{ total, membres: [{ _id, prenom, nom, role, avatar, enLigne, vuLe }] }`, en ligne = actif depuis moins de 5 minutes |
| GET | `/utilisateurs/:id` | membre | | `{ user }` (sans e-mail) |
| GET | `/utilisateurs/:id/contributions` | membre | | `{ contributions: [{ nature: 'PUBLICATION' \| 'REPONSE' \| 'COMMENTAIRE', type?, acceptee?, date, probleme, titre }] }`, un an au maximum |
| GET | `/sante` | public | | `{ ok, mongo }` |

`user` = `{ id, prenom, nom, email, role, statut, bio, avatar, specialites, interets, communautes, enLigne, nbreReponses, createdAt }`.

## Partie 2 — fait

| Méthode | Route | Accès | Notes |
|---|---|---|---|
| GET | `/problemes?type=&statut=&categorie=&tag=&q=&page=` | public | fil + recherche, 20 par page. Chaque publication porte aussi `nbCommentaires`, `solution` (`{ auteur, extrait, collective }` ou `null`), `salon` ouvert (`{ _id, participants }` ou `null`), `reactions`, `mesReactions` et `signet`. `tag` ignore les majuscules. Un `statut` sans `type` ne renvoie que des problèmes |
| GET | `/problemes?sansReponse=1` | public | problèmes non résolus sans aucune réponse, les plus anciens d'abord |
| GET | `/problemes?fil=pour-vous` | membre | publications des technologies et des communautés suivies · 401 pour un visiteur |
| GET | `/problemes/:id/similaires` | public | `{ problemes }` : cinq au maximum, mêmes tags puis même catégorie |
| GET | `/problemes/a-la-une` | public | `{ probleme }` : le problème du jour, le même pour tous jusqu'à minuit ; `null` si tout est résolu |
| GET | `/problemes/technologies` | public | `{ technologies: [{ nom, total, documentes, entrees }] }` : index par tag, trois entrées documentées au maximum |
| GET | `/problemes/mes-demandes` | membre | |
| GET | `/problemes/:id` | public | +1 vue, sauf avec `?sansVue=1` (formulaire de modification) |
| POST | `/problemes` | membre | `{ type?, titre, description, categorie?, tags?, systeme?, urgent? }` → 201 ; `type` : `PROBLEME` (défaut), `DISCUSSION`, `ARTICLE`, `PROJET`, statut OUVERT. En `multipart/form-data` : champ `images`, 3 maximum, JPG / PNG / WEBP, et champ `pieces`, 3 maximum (txt, log, md, json, csv, yml, conf, ini, pdf, zip), 5 Mo par fichier |
| PATCH | `/problemes/:id` | auteur ou Admin | sans les images |
| DELETE | `/problemes/:id` | auteur ou Admin | supprime aussi les réponses, commentaires, réactions, signets, salons et fichiers |
| GET | `/categories` | public | |
| POST | `/categories` | Admin | `{ libelle, description? }` · 409 si le libellé existe |
| PATCH | `/categories/:id` | Admin | `{ libelle?, description? }` · 409 si le libellé existe |
| DELETE | `/categories/:id` | Admin | 409 si des problèmes l'utilisent |

## Partie 3 — fait

| Méthode | Route | Accès | Notes |
|---|---|---|---|
| GET | `/problemes/:id/reponses` | public | acceptée en premier |
| POST | `/problemes/:id/reponses` | Helper, Admin | `{ contenu }` → 201 `{ reponse, probleme }`, problème EN_COURS · 409 si le problème est résolu ou si la publication n'est pas un `PROBLEME` |
| PATCH | `/reponses/:id` | auteur de la réponse | `{ contenu }` → `{ reponse }` |
| POST | `/reponses/:id/accepter` | auteur du problème | `{ reponse, probleme }`, problème RESOLU ; une seule réponse acceptée à la fois |
| POST | `/problemes/:id/cloturer` | auteur du problème | `{ probleme }`, problème RESOLU, date dans `resoluLe` · 409 s'il l'est déjà |
| GET | `/commentaires?cible=Probleme\|Reponse&cibleId=` | public | |
| POST | `/commentaires` | membre | `{ cible, cibleId, contenu }` |
| DELETE | `/commentaires/:id` | auteur ou Admin | |
| GET | `/admin/stats` | Admin | `{ stats: { utilisateurs, helpers, suspendus, problemes, resolus, reponses, commentaires } }` |
| GET | `/admin/utilisateurs?q=&statut=` | Admin | `{ utilisateurs, total }`, 100 comptes au maximum |
| PATCH | `/admin/utilisateurs/:id` | Admin | `{ statut?, role? }` · 400 sur son propre compte |
| DELETE | `/admin/problemes/:id`, `/admin/reponses/:id` | Admin | supprime aussi les réponses et commentaires liés |

## Vie de la communauté

| Méthode | Route | Accès | Notes |
|---|---|---|---|
| POST | `/reactions` | membre | `{ cible: 'Probleme' \| 'Reponse', cibleId, type }` → `{ reactions, mesReactions }` ; `type` : `UTILE`, `MEME_PROBLEME`, `MERCI` |
| DELETE | `/reactions/:cible/:cibleId/:type` | membre | `{ reactions, mesReactions }` |
| GET | `/signets` | membre | `{ problemes }`, le dernier ajouté en premier |
| POST, DELETE | `/signets/:problemeId` | membre | `{ signet }` |
| GET | `/communautes` | public | `{ communautes: [{ _id, libelle, description, membres, publications, cetteSemaine }] }` : une communauté est une catégorie |
| POST, DELETE | `/communautes/:id/adhesion` | membre | `{ user }` |
| GET | `/recherche?q=` | public | `{ publications, solutions, technologies, membres }` ; `membres` est vide pour un visiteur |

## Salons d'aide

Un seul salon ouvert par problème. Il se ferme après 24 heures sans activité, ou quand le problème est résolu.

| Méthode | Route | Accès | Notes |
|---|---|---|---|
| GET | `/salons` | public | `{ salons }` ouverts |
| POST | `/salons` | auteur du problème, Helper, Admin | `{ probleme }` → 201 `{ salon: { _id } }`, ou 200 avec le salon déjà ouvert |
| GET | `/salons/:id?apres=` | membre | `{ salon, messages }` ; `apres` : identifiant du dernier message reçu, pour ne lire que la suite |
| POST | `/salons/:id/rejoindre`, `/quitter` | membre | |
| POST | `/salons/:id/messages` | participant | `{ type: 'TEXTE' \| 'CODE', contenu, langage? }` → 201 `{ message }` |
| PATCH | `/salons/:id/document` | participant | `{ contenu, version }` → `{ document }` · 409 avec `details.document` si un autre membre a enregistré entre-temps |
| POST | `/salons/:id/publier` | participant Helper ou Admin | 201 `{ reponse }`, signée par lui et créditée aux autres rédacteurs ; ferme le salon |
| POST | `/salons/:id/fermer` | hôte, auteur du problème, Admin | |

## Notifications

Un membre est prévenu de ce que les autres font sur ses publications et ses réponses, jamais de ses propres actions. Le même événement ne prévient qu'une fois, même si une réaction est retirée puis remise. Elles sont effacées après 90 jours, ou avec la publication, la réponse ou le commentaire concerné. Toutes les routes portent sur les notifications du membre connecté.

| Méthode | Route | Accès | Notes |
|---|---|---|---|
| GET | `/notifications?page=&nonLues=1` | membre | `{ notifications, nonLues, pagination }`, les plus récentes d'abord, 20 par page ; `nonLues` est le total des non lues |
| GET | `/notifications/compte` | membre | `{ nonLues }`, pour la pastille |
| POST | `/notifications/:id/lue` | destinataire | `{ nonLues }` · 404 si elle appartient à un autre membre |
| POST | `/notifications/lues` | membre | `{ nonLues: 0 }`, tout marquer comme lu |

`notification` = `{ _id, type, acteur, probleme: { _id, titre, type }, reponse, commentaire, salon, reaction, lue, createdAt }`.

| `type` | Prévient |
|---|---|
| `REPONSE` | l'auteur du problème |
| `COMMENTAIRE` | l'auteur de la publication ou de la réponse commentée (`reponse` est alors rempli) |
| `REPONSE_ACCEPTEE` | l'auteur de la réponse et ses co-rédacteurs |
| `REACTION` | l'auteur de la publication ou de la réponse ; `reaction` : `UTILE`, `MEME_PROBLEME`, `MERCI` |
| `SALON_OUVERT` | l'auteur du problème |
| `SOLUTION_PUBLIEE` | l'auteur du problème, les rédacteurs et les participants du salon |

Exemple dans une route (Partie 2) :

```js
import { requireAuth } from '../middleware/auth.js';
import { badRequest } from '../utils/httpError.js';

router.post('/', requireAuth, async (req, res) => {
  const { titre, description } = req.body;
  if (!titre || !description) throw badRequest('Titre et description obligatoires');
  const probleme = await Problem.create({ titre, description, auteur: req.user._id, statut: 'OUVERT' });
  res.status(201).json({ probleme });
});
```
