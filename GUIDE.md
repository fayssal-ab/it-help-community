# Guide d'utilisation

Comment lancer IT Help Community, s'en servir selon son rôle, et la présenter en cinq minutes.

- [Démarrer](#démarrer)
- [Les comptes de démonstration](#les-comptes-de-démonstration)
- [Se repérer](#se-repérer)
- [Poser une question](#poser-une-question)
- [Aider : le rôle Helper](#aider--le-rôle-helper)
- [Les salons d'aide](#les-salons-daide)
- [Administrer](#administrer)
- [Démonstration en cinq minutes](#démonstration-en-cinq-minutes)
- [En cas de problème](#en-cas-de-problème)

## Démarrer

Il faut Node.js 20.6 ou plus, et Docker lancé.

| Où | Commandes |
|---|---|
| Racine du projet | `docker compose up -d` |
| `server/`, la première fois | `cp .env.example .env`, `npm install`, `npm run seed` |
| `server/` | `npm run dev` |
| `client/`, dans un autre terminal | `npm install`, puis `npm run dev` |

Ouvrez <http://localhost:5173>. Après un `git pull`, relancez `npm install` dans `server/` et dans `client/`.

## Les comptes de démonstration

Tout est fictif. Les Helpers ont le mot de passe `Helper1234`, les membres `User12345`.

| Membre | E-mail | Rôle | À essayer avec |
|---|---|---|---|
| Admin IHC | admin@ithelp.ma (`Admin1234`) | Admin | l'administration |
| Yassine Benali | helper@ithelp.ma | Helper | répondre, réseau et Linux |
| Mehdi Alaoui | mehdi@ithelp.ma | Helper | le salon Nginx |
| Imane Tazi | imane@ithelp.ma | Helper | bases de données, salon Docker |
| Zineb Lahlou | zineb@ithelp.ma | Helper | React et TypeScript |
| Hajar Bennis | hajar@ithelp.ma | Helper | sécurité |
| Karim Sebti | karim@ithelp.ma | Helper | matériel |
| Salma Idrissi | user@ithelp.ma | User | un fil personnalisé, des signets |
| Khadija Amrani | khadija@ithelp.ma | User | l'autrice de la question Nginx |
| Omar, Reda, Nora, Anas, Sofia | prénom@ithelp.ma | User | |

## Se repérer

La barre du haut suit partout : recherche à gauche, onglets au centre, vos boutons à droite.

| Barre du haut | Ce qu'on y trouve |
|---|---|
| **Rechercher** | questions, solutions, technologies et membres, avec vos dernières recherches |
| **+** | publier une question, une discussion, un article ou un projet |
| **Cloche** | réponses, commentaires, réactions, solutions retenues et salons qui vous concernent |
| **Votre avatar** | profil, publications, signets, thème clair ou sombre, raccourcis clavier, administration, déconnexion |

| Navigation à gauche | Ce qu'elle contient |
|---|---|
| **Accueil** | « Pour vous » : vos technologies et vos communautés. « Récents » : tout, dans l'ordre |
| **Salons d'aide** | les questions travaillées à plusieurs en ce moment |
| **Communautés** | les thèmes à rejoindre |
| **Technologies** | l'index de ce qui est déjà documenté, avec un bouton « Suivre » |
| **Sans réponse** | les questions qui attendent, la plus ancienne en premier |
| **Signets** | ce que vous avez gardé de côté, visible de vous seul |

Sur mobile, les pages principales sont dans la barre du bas et le reste dans le menu en haut à gauche.

`Ctrl K` ouvre la recherche, `P` publie et `?` affiche tous les raccourcis.

Sans compte, on peut tout lire sauf les profils et l'intérieur des salons.

## Poser une question

1. Cliquez sur **Question**, sous le champ en haut du fil.
2. Décrivez ce que vous faisiez, le message exact et ce que vous avez déjà essayé.
3. Ajoutez la technologie en tag : les membres qui la suivent verront la question dans leur fil.
4. Joignez jusqu'à trois captures et trois fichiers. Retirez d'abord les mots de passe des journaux.

Pour afficher du code, entourez-le de trois accents graves, avec le langage :

````
```bash
docker compose logs api
```
````

Quand une réponse fonctionne, cliquez sur **Retenir comme solution** : la question passe en « Résolu » et la solution apparaît dans le fil. Si vous avez trouvé seul, utilisez **Clôturer ma demande**.

« Moi aussi » signale que vous avez le même problème, sans ajouter un commentaire.

## Aider : le rôle Helper

Le rôle se choisit à l'inscription. Un Helper peut répondre aux problèmes, ouvrir un salon sur n'importe quelle question et publier la solution d'un salon. Un membre peut commenter partout.

Renseignez vos spécialités dans votre profil : la page **Sans réponse** marque alors les questions qui vous correspondent.

## Les salons d'aide

Un salon sert quand une question demande plusieurs allers-retours. Il est temporaire et reste attaché à sa question.

1. **Ouvrir.** Sur un problème non résolu, l'auteur ou un Helper clique sur « Ouvrir un salon d'aide ». Tout membre peut ensuite le rejoindre.
2. **Chercher.** À gauche, on discute. Le bouton « Code » envoie un bloc avec son langage.
3. **Rédiger.** À droite, la solution commune. « Ajouter à la solution », sur un message de code, l'y copie.
4. **Publier.** Un Helper publie la solution comme réponse. Les autres rédacteurs sont crédités et le salon se ferme.

Si deux membres modifient la solution en même temps, le second voit les deux versions et choisit : rien n'est écrasé sans le savoir.

Un salon se ferme aussi quand le problème est résolu, ou après 24 heures sans activité. Son contenu reste lisible.

## Administrer

Avec le compte Admin :

- **Administration** : les chiffres, les comptes (suspendre, réactiver) et la suppression des publications. Une réponse ou un commentaire se supprime depuis la question.
- **Catégories** : chaque catégorie est aussi une communauté. Elle ne peut pas être supprimée tant qu'une publication l'utilise.

## Démonstration en cinq minutes

Préparez deux navigateurs, ou une fenêtre normale et une fenêtre privée : **Khadija** dans l'une, **Mehdi** dans l'autre.

| Temps | Écran | À montrer |
|---|---|---|
| 0:00 | Khadija, accueil | le fil « Pour vous », le code, le fichier joint, la solution verte dans la publication suivante |
| 0:45 | Khadija, `Ctrl K`, « mongo » | une seule recherche pour les questions, les solutions, les technologies et les membres |
| 1:15 | question « Nginx répond 502 » | l'historique à droite, les sujets proches, les réactions |
| 2:00 | le salon, dans les deux fenêtres côte à côte | Khadija écrit un message, il arrive chez Mehdi ; Mehdi envoie du code et l'ajoute à la solution |
| 3:15 | Mehdi | « Publier comme réponse » : le salon se ferme chez les deux |
| 3:45 | Khadija | « Retenir comme solution » : la question est résolue |
| 4:15 | question « PostgreSQL refuse les connexions » | un salon terminé, resté lisible, et sa réponse signée à plusieurs |
| 4:40 | la cloche, puis le thème sombre dans le menu de l'avatar | les notifications reçues pendant la démonstration |

Le salon Nginx ne se publie qu'une fois. Pour répéter la démonstration, ouvrez un salon sur une autre question, ou repartez d'une base neuve.

## En cas de problème

| Symptôme | Cause et solution |
|---|---|
| Vite affiche `ECONNREFUSED 127.0.0.1:4000` | l'API ne tourne pas. Lancez `npm run dev` dans `server/` et lisez son message |
| L'API s'arrête sur une erreur de connexion MongoDB | Docker est éteint. Lancez-le, puis `docker compose up -d` |
| `Cannot find module` ou une police introuvable | `npm install` n'a pas été relancé après un `git pull` |
| Le fil est vide | `npm run seed` dans `server/` |
| « Pour vous » est vide | suivez une technologie ou rejoignez une communauté |
| Connexion bloquée | trop d'essais avec un mauvais mot de passe. Attendez la fin du délai affiché |

Pour repartir d'une base neuve, **ce qui efface tous les comptes et toutes les publications** : `docker compose down -v`, `docker compose up -d`, puis `npm run seed` dans `server/`.
