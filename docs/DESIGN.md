# Système graphique

Un réseau social de travail : dense, lisible, sans décor. La publication, le code et les personnes passent devant l'interface. Les jetons et les classes sont dans `client/src/index.css`.

## Couleurs

Chaque jeton a une valeur claire (blanc et ardoise) et une valeur sombre (graphite). On écrit `bg-surface` ou `text-ink-2`, jamais une couleur en dur : le mode sombre suit seul.

| Jeton | Clair | Sombre | Usage |
|---|---|---|---|
| `fond` | `#FFFFFF` | `#16181C` | fond de page |
| `surface` / `surface-2` | `#F8FAFC` / `#F1F5F9` | `#1B1E23` / `#25292F` | blocs de code / survol, tags, élément actif |
| `line` / `line-2` | `#E2E8F0` / `#CBD5E1` | `#2D3239` / `#444B55` | séparations / contour des champs et des boutons |
| `ink` / `ink-2` / `muted` | `#0F172A` / `#475569` / `#64748B` | `#E8EAED` / `#B3B9C2` / `#8F96A1` | texte principal / secondaire / métadonnées |
| `accent` | `#1D4ED8` | `#82AEFF` | liens, réaction active, élément suivi |
| `accent-plein` | `#2563EB` | `#2563EB` | bouton principal, un seul par écran |
| `ok` / `ok-fond` | `#15803D` / `#F0FDF4` | `#5FCB8A` / `#18281F` | résolu, solution retenue, en ligne. Rien d'autre |
| `attente` / `danger` | `#B45309` / `#B91C1C` | `#E3A857` / `#F58A8A` | en cours, temps d'attente / erreur, urgence, suppression |

Le thème (`clair`, `sombre`, `auto`) est gardé dans le navigateur et posé sur `<html data-theme>` par `index.html`, avant le premier affichage.

## Typographie

Inter pour l'interface, JetBrains Mono pour le code et les tags, sans ligatures : `=>` doit rester deux caractères.

| Classe | Taille | Usage |
|---|---|---|
| `titre-page` | 20 px | titre d'une page de liste |
| titre d'une publication | 22 px ouverte, 16 px dans le fil | |
| `titre-section` | 15 px | parties d'une page |
| texte | 14,5 px | |
| `meta` | 13 px | dates, compteurs, aide |

## Mise en page

- Trois colonnes : navigation 240 px, contenu, contexte 320 px. Le contexte disparaît sous 1280 px, la navigation se réduit aux icônes sous 1024 px, puis laisse place à une barre en bas sous 768 px.
- Les publications sont séparées par un filet, pas posées dans des cartes. Un cadre signale un objet à part : du code, un fichier, une solution, un salon.
- Rayon de 6 px, aucune ombre sauf sous une fenêtre de dialogue.
- La colonne de droite dépend de la page : salons et discussions dans le fil, chronologie et sujets proches sur une question.

## États

| État d'un problème | Signe |
|---|---|
| Ouvert | cercle vide |
| En cours | cercle à moitié plein, ambre |
| Résolu | coche verte |

La forme suffit à les distinguer, et le libellé est toujours écrit. Une réaction ou un signet actif passe en bleu et porte `aria-pressed`. Chaque liste a son chargement, son état vide avec l'étape suivante, et son erreur avec « Réessayer ».

## Règles

- Un élément n'est affiché que s'il sert : un bloc de contexte sans contenu disparaît, et « en ligne » veut dire actif dans les cinq dernières minutes.
- Les avatars sont la photo du membre, ou ses initiales sur une teinte sourde.
- Pas de dégradé, pas de transparence floutée, pas d'illustration, pas d'animation hors du chargement (coupée si le système demande moins de mouvement).
- Tout se fait au clavier : `Ctrl K` pour chercher, flèches dans les résultats, `Entrée` pour envoyer un message, `Ctrl Entrée` pour envoyer du code.
