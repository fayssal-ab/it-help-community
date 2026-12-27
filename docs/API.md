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
| PATCH | `/utilisateurs/moi` | membre | `{ prenom?, nom?, bio?, specialites?: string[] }` | `{ user }` |
| PATCH | `/utilisateurs/moi/mot-de-passe` | membre | `{ ancien, nouveau }` | `{ message }` |
| GET | `/utilisateurs/:id` | membre | | `{ user }` (sans e-mail) |
| GET | `/sante` | public | | `{ ok, mongo }` |

`user` = `{ id, prenom, nom, email, role, statut, bio, specialites, nbreReponses, createdAt }`.

## Partie 2 — fait

| Méthode | Route | Accès | Notes |
|---|---|---|---|
| GET | `/problemes?statut=&categorie=&tag=&q=&page=` | public | fil + recherche, 20 par page |
| GET | `/problemes/mes-demandes` | membre | |
| GET | `/problemes/:id` | public | +1 vue, sauf avec `?sansVue=1` (formulaire de modification) |
| POST | `/problemes` | membre | `{ titre, description, categorie?, tags?, systeme?, urgent? }` → 201, statut OUVERT. En `multipart/form-data` : champ `images`, 3 maximum, JPG / PNG / WEBP, 5 Mo chacune |
| PATCH | `/problemes/:id` | auteur ou Admin | sans les images |
| DELETE | `/problemes/:id` | auteur ou Admin | supprime aussi les images du disque |
| GET | `/categories` | public | |
| POST | `/categories` | Admin | `{ libelle, description? }` · 409 si le libellé existe |
| PATCH | `/categories/:id` | Admin | `{ libelle?, description? }` · 409 si le libellé existe |
| DELETE | `/categories/:id` | Admin | 409 si des problèmes l'utilisent |

## Partie 3 — fait

| Méthode | Route | Accès | Notes |
|---|---|---|---|
| GET | `/problemes/:id/reponses` | public | acceptée en premier |
| POST | `/problemes/:id/reponses` | Helper, Admin | `{ contenu }` → 201 `{ reponse, probleme }`, problème EN_COURS · 409 si le problème est résolu |
| PATCH | `/reponses/:id` | auteur de la réponse | `{ contenu }` → `{ reponse }` |
| POST | `/reponses/:id/accepter` | auteur du problème | `{ reponse, probleme }`, problème RESOLU ; une seule réponse acceptée à la fois |
| POST | `/problemes/:id/cloturer` | auteur du problème | `{ probleme }`, problème RESOLU · 409 s'il l'est déjà |
| GET | `/commentaires?cible=Probleme\|Reponse&cibleId=` | public | |
| POST | `/commentaires` | membre | `{ cible, cibleId, contenu }` |
| DELETE | `/commentaires/:id` | auteur ou Admin | |
| GET | `/admin/stats` | Admin | `{ stats: { utilisateurs, helpers, suspendus, problemes, resolus, reponses, commentaires } }` |
| GET | `/admin/utilisateurs?q=&statut=` | Admin | `{ utilisateurs, total }`, 100 comptes au maximum |
| PATCH | `/admin/utilisateurs/:id` | Admin | `{ statut?, role? }` · 400 sur son propre compte |
| DELETE | `/admin/problemes/:id`, `/admin/reponses/:id` | Admin | supprime aussi les réponses et commentaires liés |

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
