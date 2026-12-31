# Système graphique

Un réseau social d'entraide : la structure est familière (barre en haut, navigation à gauche, fil au centre), le dessin est propre au site. Les jetons et les classes sont dans `client/src/index.css`.

## L'idée : le détrompeur

Une carte SIM ou une barrette de mémoire a un angle coupé qui empêche de la brancher à l'envers. Cet angle, en haut à droite, revient dans le logo, les pictogrammes, les emblèmes et les illustrations. Les câbles, les prises et le chevron du terminal complètent la famille.

| Composant | Usage |
|---|---|
| `Icon` | icône au trait dans l'interface ; `plein` pour un onglet ou un état actif |
| `Picto` | navigation et en-têtes de page, en couleurs |
| `Embleme` | une communauté. Dessin dédié pour les catégories du seed, motif déduit du nom pour les autres |
| `GlypheTechno` | une technologie. Jamais le logo de la marque |
| `Couverture` | bandeau d'un profil ou d'une communauté, toujours le même pour la même graine |
| `Illustration` | états vides, page introuvable, connexion |

`Icon` est dans `components/Icon.tsx`. Le reste s'importe depuis `components/Pictos.tsx`.

## Couleurs

Chaque jeton a une valeur claire et une valeur sombre. On écrit `bg-fond` ou `text-ink-2`, jamais une couleur en dur : le mode sombre suit seul.

| Jeton | Clair | Sombre | Usage |
|---|---|---|---|
| `page` | `#EEF1F6` | `#121417` | derrière les cartes |
| `fond` | `#FFFFFF` | `#1B1E23` | cartes, barre du haut, menus |
| `surface` / `surface-2` | `#F8FAFC` / `#EAEEF4` | `#21252B` / `#2A2F36` | blocs de code / survol, champs ronds, bulles |
| `line` / `line-2` | `#E2E8F0` / `#CBD5E1` | `#2F353D` / `#444B55` | séparations / contour des champs |
| `ink` / `ink-2` / `muted` | `#0F172A` / `#475569` / `#5A6A80` | `#E8EAED` / `#B3B9C2` / `#8F96A1` | texte principal / secondaire / métadonnées |
| `accent` / `accent-plein` | `#1D4ED8` / `#2563EB` | `#82AEFF` / `#2563EB` | liens et éléments actifs / bouton principal |
| `ok` | `#15803D` | `#5FCB8A` | résolu, solution retenue, en ligne. Rien d'autre |
| `attente` / `danger` | `#B45309` / `#B91C1C` | `#E3A857` / `#F58A8A` | en cours / erreur, urgence, suppression |
| `p-bleu`, `p-corail`, `p-ambre`, `p-menthe`, `p-violet`, `p-nuit` | | | dessins seulement, jamais du texte |

Le thème (`clair`, `sombre`, `auto`) est gardé dans le navigateur et posé sur `<html data-theme>` par `index.html`, avant le premier affichage.

## Typographie

Trois familles, servies par le site (paquets `@fontsource-variable`) :

- **Bricolage Grotesque** (`font-titre`) pour le logo et les titres. Ses encoches aux jonctions répondent à l'angle coupé des dessins ; la taille optique est fixée à 28 pour qu'elles se voient dès 17 px.
- **Onest** (`font-sans`) pour tout le reste : ouverte et lisible à 13 px, avec tous les accents français.
- **JetBrains Mono** (`font-mono`) pour le code et les tags, sans ligatures : `=>` doit rester deux caractères.

| Classe | Taille | Usage |
|---|---|---|
| `titre-affiche` | 34 px (29 sur mobile) | nom d'un profil, mode lecture, chiffres de l'administration, accroche de connexion |
| `titre-page` | 26 px (23), extra-gras | titre d'une page |
| `titre-publication` | 26 px (23), gras | titre d'une question ouverte |
| `titre-carte` | 18 px | titre dans le fil, carte, menu, fenêtre, état vide |
| `titre-section` | 17 px | en-tête d'un bloc |
| `text-corps` | 15 px, interligne 1,5 | texte courant, navigation |
| `text-sm` | 14 px | boutons, onglets, étiquettes |
| `meta`, `text-meta` | 13 px | date, auteur, aide d'un champ |
| `text-code`, `text-note`, `text-mini` | 12,5 / 12 / 11 px | blocs de code / tags / pastilles |

On prend une taille de cette échelle, jamais `text-[13px]` ; seules les initiales des avatars et la barre du bas y échappent, car elles suivent la taille de leur support. Les champs passent à 16 px sur mobile et au doigt, sinon iOS zoome. `tabular-nums` est réservé aux colonnes, aux statistiques et aux compteurs qui changent à l'écran.

## Mise en page

- Barre du haut de 56 px, navigation à gauche, contenu, contexte de 320 px. Le contexte disparaît sous 1280 px et la navigation sous 1024 px ; sous 768 px, une barre en bas prend le relais.
- Tout contenu est posé sur une `.carte` (rayon 12 px, ombre fine), à 16 px de la suivante. Pas de carte dans une carte.
- Sous 768 px, les menus, les filtres et les confirmations montent du bas dans une `Feuille` (`components/commun/Feuille.tsx`), les cartes vont bord à bord et la barre du haut se retire au défilement.
- Ce qui concerne le compte est dans le menu de l'avatar, jamais dans la navigation.

## États

| État d'un problème | Signe |
|---|---|
| Ouvert | cercle vide |
| En cours | cercle à moitié plein, ambre |
| Résolu | coche verte |

La forme suffit à les distinguer, et le libellé est toujours écrit. Une réaction active porte `aria-pressed`. Chaque liste a son chargement, son état vide avec l'étape suivante, et son erreur avec « Réessayer ».

## Règles

- Un élément n'est affiché que s'il sert : un bloc de contexte sans contenu disparaît, et « en ligne » veut dire actif dans les cinq dernières minutes.
- Pas de dégradé, pas de transparence floutée. Les animations durent 200 ms au plus et s'arrêtent si le système demande moins de mouvement.
- Tout se fait au clavier. Échap ferme un menu et rend le focus au bouton qui l'a ouvert.
