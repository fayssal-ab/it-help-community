/**
 * Données de démonstration, suite : membres, publications récentes, salons d'aide. Tout est fictif.
 * Mêmes conventions que publications.js : dates en heures avant maintenant, membres désignés par leur prénom.
 * `images` et `pieces` sont des fichiers de scripts/exemples/fichiers.
 */
const texte = (...paragraphes) => paragraphes.join('\n\n');
const code = (langage, contenu) => `\`\`\`${langage}\n${contenu}\n\`\`\``;

export const MEMBRES = [
  { prenom: 'Admin', nom: 'IHC', email: 'admin@ithelp.ma', role: 'Admin', password: 'Admin1234', vu_il_y_a: 20, bio: 'Compte de modération de la communauté.' },
  { prenom: 'Yassine', nom: 'Benali', email: 'helper@ithelp.ma', role: 'Helper', password: 'Helper1234', vu_il_y_a: 1, specialites: ['Réseau', 'Windows', 'Linux'], interets: ['dns', 'wifi', 'ssh', 'windows-11', 'nginx'], communautes: ['Réseau', 'Linux', 'Windows'], bio: "Technicien réseau. Je réponds surtout le soir. Donnez-moi la sortie des commandes, pas leur résumé." },
  { prenom: 'Salma', nom: 'Idrissi', email: 'user@ithelp.ma', role: 'User', password: 'User12345', vu_il_y_a: 3, interets: ['wifi', 'windows-11', 'react', 'dns'], communautes: ['Réseau', 'Développement web'], bio: 'Étudiante en 4e année. Je débute en React.' },
  { prenom: 'Imane', nom: 'Tazi', email: 'imane@ithelp.ma', role: 'Helper', password: 'Helper1234', vu_il_y_a: 2, specialites: ['MongoDB', 'Docker', 'Python'], interets: ['mongodb', 'docker', 'python', 'postgresql'], communautes: ['Bases de données', 'Logiciels', 'Linux'], bio: 'Données et automatisation. Je garde toujours une sauvegarde de la sauvegarde.' },
  { prenom: 'Omar', nom: 'Fassi', email: 'omar@ithelp.ma', role: 'User', password: 'User12345', vu_il_y_a: 5, interets: ['docker', 'nodejs', 'git'], communautes: ['Linux', 'Développement web'], bio: 'Développeur Node.js en alternance.' },
  { prenom: 'Mehdi', nom: 'Alaoui', email: 'mehdi@ithelp.ma', role: 'Helper', password: 'Helper1234', vu_il_y_a: 4, specialites: ['Docker', 'Nginx', 'Linux', 'CI/CD'], interets: ['docker', 'nginx', 'github-actions', 'linux'], communautes: ['Linux', 'Développement web', 'Sécurité'], bio: "Administration système et déploiement. Si c'est fait deux fois à la main, c'est un script." },
  { prenom: 'Zineb', nom: 'Lahlou', email: 'zineb@ithelp.ma', role: 'Helper', password: 'Helper1234', vu_il_y_a: 6, specialites: ['React', 'TypeScript', 'CSS'], interets: ['react', 'typescript', 'css', 'nodejs'], communautes: ['Développement web'], bio: "Développement front-end et accessibilité." },
  { prenom: 'Karim', nom: 'Sebti', email: 'karim@ithelp.ma', role: 'Helper', password: 'Helper1234', vu_il_y_a: 28, specialites: ['Matériel', 'BIOS', 'Windows'], interets: ['ssd', 'bios', 'ram', 'imprimante'], communautes: ['Matériel', 'Windows'], bio: "Atelier de réparation à Fès depuis 2014." },
  { prenom: 'Hajar', nom: 'Bennis', email: 'hajar@ithelp.ma', role: 'Helper', password: 'Helper1234', vu_il_y_a: 9, specialites: ['Sécurité', 'Réseau', 'Linux'], interets: ['ssh', 'phishing', 'mots-de-passe', 'pare-feu'], communautes: ['Sécurité', 'Réseau'], bio: 'Analyste sécurité. Aucune question sur un message suspect n\'est idiote.' },
  { prenom: 'Khadija', nom: 'Amrani', email: 'khadija@ithelp.ma', role: 'User', password: 'User12345', vu_il_y_a: 2, interets: ['nginx', 'nodejs', 'docker'], communautes: ['Développement web', 'Linux'], bio: 'Je déploie mes projets moi-même, donc je les casse moi-même.' },
  { prenom: 'Reda', nom: 'Chraibi', email: 'reda@ithelp.ma', role: 'User', password: 'User12345', vu_il_y_a: 31, interets: ['python', 'sql', 'excel'], communautes: ['Bases de données', 'Logiciels'], bio: 'Contrôle de gestion, et de plus en plus de Python.' },
  { prenom: 'Nora', nom: 'Ziani', email: 'nora@ithelp.ma', role: 'User', password: 'User12345', vu_il_y_a: 12, interets: ['react', 'css', 'typescript'], communautes: ['Développement web'], bio: '' },
  { prenom: 'Anas', nom: 'Berrada', email: 'anas@ithelp.ma', role: 'User', password: 'User12345', vu_il_y_a: 52, interets: ['ram', 'ssd', 'windows-11'], communautes: ['Matériel', 'Windows'], bio: 'Je monte des PC pour toute la famille.' },
  { prenom: 'Sofia', nom: 'Kettani', email: 'sofia@ithelp.ma', role: 'User', password: 'User12345', vu_il_y_a: 76, interets: ['phishing', 'mots-de-passe'], communautes: ['Sécurité', 'Logiciels'], bio: '' },
];

export const PUBLICATIONS_COMMUNAUTE = [
  {
    type: 'PROBLEME', il_y_a: 2, auteur: 'Khadija', categorie: 'Développement web', tags: ['nginx', 'nodejs', 'docker'], systeme: 'Ubuntu 24.04, Docker 27', vues: 38, urgent: true,
    titre: 'Nginx répond 502 Bad Gateway depuis que mon API est dans un conteneur',
    description: texte(
      "Mon API Express tournait directement sur le serveur, derrière Nginx. Je l'ai mise dans un conteneur ce matin et toutes les requêtes renvoient maintenant 502. Depuis le serveur, `curl localhost:3000/health` répond bien `ok`.",
      code('conf', 'location /api/ {\n    proxy_pass http://localhost:3000/;\n    proxy_set_header Host $host;\n}'),
      "Nginx est lui aussi dans un conteneur, dans le même `docker-compose.yml`. Le journal d'erreurs est joint."),
    pieces: ['nginx-error.log'],
    commentaires: [{ de: 'Omar', il_y_a: 1.8, contenu: "J'ai eu la même chose le mois dernier, je suis avec intérêt." }],
    reactions: { MEME_PROBLEME: 3, UTILE: 1 },
  },
  {
    type: 'PROBLEME', il_y_a: 4, auteur: 'Nora', categorie: 'Développement web', tags: ['react', 'typescript'], systeme: 'React 19, Vite', vues: 45,
    titre: 'useEffect relance ma requête en boucle quand je passe un objet de filtres',
    description: texte(
      "Mon composant recharge la liste sans arrêt dès que j'ajoute `filtres` au tableau de dépendances. Si je l'enlève, le linter se plaint et la liste ne suit plus les filtres.",
      code('tsx', "function Liste({ statut }: { statut: string }) {\n  const filtres = { statut, limite: 20 }\n  const [lignes, setLignes] = useState<Ligne[]>([])\n\n  useEffect(() => {\n    charger(filtres).then(setLignes)\n  }, [filtres])\n\n  return <Tableau lignes={lignes} />\n}")),
    reponses: [
      { de: 'Zineb', il_y_a: 3.2, acceptee: true, contenu: texte(
        "`filtres` est un nouvel objet à chaque rendu. React compare les dépendances par référence : l'effet se relance, `setLignes` provoque un rendu, qui crée un nouvel objet, et ainsi de suite.",
        "Construisez l'objet dans l'effet et ne dépendez que des valeurs simples :",
        code('tsx', 'useEffect(() => {\n  let actif = true\n  charger({ statut, limite: 20 }).then((l) => { if (actif) setLignes(l) })\n  return () => { actif = false }\n}, [statut])'),
        "Le drapeau `actif` évite aussi qu'une ancienne réponse, arrivée en retard, écrase la nouvelle.") },
    ],
    resolu_il_y_a: 3,
    commentaires: [{ de: 'Nora', il_y_a: 3, contenu: "Merci, et je comprends enfin pourquoi le linter insistait." }],
    reactions: { UTILE: 6, MEME_PROBLEME: 2 },
  },
  {
    type: 'PROBLEME', il_y_a: 7, auteur: 'Sofia', categorie: 'Sécurité', tags: ['phishing', 'messagerie'], systeme: 'Outlook', vues: 61, urgent: true,
    titre: "J'ai cliqué sur un faux lien de livraison et saisi mon mot de passe",
    description: texte(
      "Le message ressemblait à celui de mon transporteur. J'ai entré mon adresse et mon mot de passe de messagerie avant de remarquer l'adresse du site. Je n'ai donné aucun numéro de carte.",
      "Que dois-je faire, et dans quel ordre ?"),
    reponses: [
      { de: 'Hajar', il_y_a: 6.6, acceptee: true, contenu: texte(
        "Depuis un appareil sûr, dans cet ordre :",
        "1. Changez le mot de passe de la messagerie.\n2. Déconnectez toutes les sessions ouvertes, dans la page de sécurité du compte.\n3. Activez la double authentification.\n4. Vérifiez les règles de transfert et de filtrage : un attaquant en ajoute souvent une pour recevoir vos messages en copie.\n5. Changez ce mot de passe partout où il est réutilisé, la banque et les réseaux sociaux en premier.",
        "Si c'est un compte professionnel, prévenez aussi votre service informatique maintenant : ils peuvent bloquer le lien pour les autres.") },
    ],
    resolu_il_y_a: 6,
    commentaires: [
      { de: 'Sofia', il_y_a: 6, contenu: "Il y avait bien une règle de transfert vers une adresse inconnue. Je l'ai supprimée." },
      { de: 'Yassine', il_y_a: 5.5, contenu: "Gardez une capture de cette règle, elle peut servir si vous portez plainte." },
    ],
    reactions: { UTILE: 9, MEME_PROBLEME: 1 },
  },
  {
    type: 'DISCUSSION', il_y_a: 9, auteur: 'Zineb', categorie: 'Développement web', tags: ['typescript', 'revue-de-code'], vues: 74,
    titre: 'Quelle règle de revue de code avez-vous abandonnée sans regret ?',
    description: texte(
      "Nous avons supprimé l'obligation de deux approbations pour les petites corrections. Les revues sont plus rapides, et je n'ai pas vu plus d'erreurs passer.",
      "Quelle règle avez-vous retirée, et qu'est-ce qui l'a remplacée ?"),
    commentaires: [
      { de: 'Mehdi', il_y_a: 8.4, contenu: "Les commentaires de style. Le formateur s'en charge, la revue ne parle plus que du fond." },
      { de: 'Imane', il_y_a: 8, contenu: "La limite de 400 lignes par demande. Elle poussait à découper des changements qui n'avaient de sens qu'ensemble." },
      { de: 'Omar', il_y_a: 6, contenu: "En alternance j'apprends surtout par les revues. J'espère que personne ne les supprimera complètement." },
    ],
    reactions: { UTILE: 5, MERCI: 1 },
  },
  {
    type: 'PROBLEME', il_y_a: 11, auteur: 'Anas', categorie: 'Matériel', tags: ['ram', 'bios'], systeme: 'Ryzen 5 7600, B650', vues: 29,
    titre: 'Le PC ne démarre plus avec quatre barrettes de DDR5, alors que deux suffisent',
    description: texte(
      "J'ai ajouté un deuxième kit identique de 2 × 16 Go en 6000 MT/s. Avec les quatre barrettes, la diode DRAM reste orange et rien ne s'affiche. Chaque kit fonctionne seul, dans les emplacements A2 et B2.",
      "Le BIOS est à jour et EXPO est activé."),
    reponses: [
      { de: 'Karim', il_y_a: 10, contenu: texte(
        "Quatre barrettes de DDR5 demandent beaucoup plus au contrôleur mémoire du processeur : 6000 MT/s n'est pas garanti dans cette configuration, même avec des kits identiques.",
        "Démarrez avec deux barrettes, désactivez EXPO, éteignez, ajoutez les deux autres et laissez le PC allumé dix minutes : le premier apprentissage de la mémoire est long, l'écran reste noir. Montez ensuite par paliers, 4800 puis 5200.") },
    ],
    commentaires: [{ de: 'Anas', il_y_a: 9, contenu: "Il a démarré à 3600 après huit minutes d'écran noir. J'essaie les paliers ce soir." }],
    reactions: { UTILE: 2, MEME_PROBLEME: 1 },
  },
  {
    type: 'PROBLEME', il_y_a: 15, auteur: 'Reda', categorie: 'Bases de données', tags: ['postgresql', 'nodejs'], systeme: 'PostgreSQL 16, Node.js 22', vues: 96,
    titre: 'PostgreSQL refuse les connexions en fin de journée : too many clients already',
    description: texte(
      "Notre petit outil interne tombe presque tous les soirs avec cette erreur, et repart après un redémarrage :",
      code('texte', 'error: sorry, too many clients already\n    at Parser.parseErrorMessage (node_modules/pg-protocol/dist/parser.js:285:98)\n  code: \'53300\''),
      "Nous ne sommes que douze à l'utiliser. `max_connections` vaut 100."),
    images: ['pg-connexions.png'],
    commentaires: [{ de: 'Mehdi', il_y_a: 14.5, contenu: "Douze personnes et cent connexions : quelque chose les ouvre sans les rendre. On regarde ensemble dans un salon ?" }],
    reactions: { UTILE: 7, MEME_PROBLEME: 4 },
    resolu_il_y_a: 12,
    salon: {
      statut: 'FERME', hote: 'Mehdi', participants: ['Mehdi', 'Reda', 'Imane'], redacteurs: ['Mehdi', 'Imane'], publiePar: 'Imane',
      messages: [
        { de: 'Mehdi', il_y_a: 14, type: 'SYSTEME', contenu: 'a ouvert le salon' },
        { de: 'Reda', il_y_a: 13.9, type: 'SYSTEME', contenu: 'a rejoint le salon' },
        { de: 'Mehdi', il_y_a: 13.8, contenu: "Reda, peux-tu lancer cette requête pendant que l'outil tourne ?" },
        { de: 'Mehdi', il_y_a: 13.8, type: 'CODE', langage: 'sql', contenu: "SELECT state, count(*), max(now() - state_change) AS depuis\nFROM pg_stat_activity\nWHERE datname = 'outil'\nGROUP BY state;" },
        { de: 'Reda', il_y_a: 13.5, type: 'CODE', langage: 'texte', contenu: ' state  | count |     depuis\n--------+-------+-----------------\n idle   |    91 | 07:42:10.118\n active |     1 | 00:00:00' },
        { de: 'Imane', il_y_a: 13.4, type: 'SYSTEME', contenu: 'a rejoint le salon' },
        { de: 'Imane', il_y_a: 13.3, contenu: "91 connexions inactives depuis des heures : elles ne sont jamais rendues. Montre-nous l'endroit où tu crées le client." },
        { de: 'Reda', il_y_a: 13.1, type: 'CODE', langage: 'javascript', contenu: "app.get('/rapports', async (req, res) => {\n  const pool = new Pool()\n  const { rows } = await pool.query('SELECT * FROM rapports')\n  res.json(rows)\n})" },
        { de: 'Imane', il_y_a: 13, contenu: "Voilà. Un `Pool` est créé à chaque requête, il doit être unique pour toute l'application." },
        { de: 'Reda', il_y_a: 12.4, contenu: "Corrigé : 6 connexions au total, et ça ne bouge plus." },
        { de: 'Imane', il_y_a: 12.1, type: 'SYSTEME', contenu: 'a publié la solution' },
      ],
      document: texte(
        "La cause : la route crée un `Pool` à chaque requête. Chaque pool garde ses connexions ouvertes, et PostgreSQL atteint `max_connections` en quelques heures.",
        "Créez un seul pool au démarrage et importez-le partout :",
        code('javascript', "// db.js\nimport { Pool } from 'pg'\n\nexport const pool = new Pool({ max: 10, idleTimeoutMillis: 30_000 })"),
        code('javascript', "import { pool } from './db.js'\n\napp.get('/rapports', async (req, res) => {\n  const { rows } = await pool.query('SELECT * FROM rapports')\n  res.json(rows)\n})"),
        "Pour vérifier, comptez les connexions après quelques minutes d'utilisation. Le total doit rester sous 10 :",
        code('sql', "SELECT state, count(*) FROM pg_stat_activity WHERE datname = 'outil' GROUP BY state;")),
    },
  },
  {
    type: 'ARTICLE', il_y_a: 20, auteur: 'Mehdi', categorie: 'Linux', tags: ['docker', 'dockerfile', 'nodejs'], vues: 152,
    titre: "Passer une image Node.js de 1,2 Go à 180 Mo",
    description: texte(
      "Une image trop lourde ralentit chaque déploiement. Trois changements suffisent dans la plupart des projets Node.js, et aucun ne touche au code.",
      "D'abord, séparez la construction de l'exécution. L'étape finale ne garde que ce qui sert à lancer l'application :",
      code('dockerfile', "FROM node:22-slim AS build\nWORKDIR /app\nCOPY package*.json ./\nRUN npm ci\nCOPY . .\nRUN npm run build && npm prune --omit=dev\n\nFROM node:22-slim\nWORKDIR /app\nCOPY --from=build /app/dist ./dist\nCOPY --from=build /app/node_modules ./node_modules\nCOPY package.json ./\nUSER node\nCMD [\"node\", \"dist/server.js\"]"),
      "Ensuite, copiez `package*.json` avant le reste. Tant que les dépendances ne changent pas, Docker réutilise la couche de `npm ci`.",
      "Enfin, ajoutez un `.dockerignore`. Sans lui, votre `node_modules` local, `.git` et parfois `.env` partent dans l'image :",
      code('texte', 'node_modules\n.git\n.env\ndist'),
      "Pour voir ce qui pèse encore, `docker history mon-image` affiche la taille de chaque couche."),
    commentaires: [
      { de: 'Khadija', il_y_a: 18, contenu: "De 1,1 Go à 210 Mo chez moi. Le `.dockerignore` oublié comptait pour 400 Mo." },
      { de: 'Hajar', il_y_a: 17, contenu: "Merci d'avoir mis `USER node`, on l'oublie trop souvent." },
    ],
    reactions: { UTILE: 11, MERCI: 5 },
  },
  {
    type: 'PROBLEME', il_y_a: 26, auteur: 'Omar', categorie: 'Développement web', tags: ['cors', 'nodejs', 'react'], systeme: 'Express 5, Chrome', vues: 133,
    titre: 'Erreur CORS uniquement sur les requêtes PATCH',
    description: texte(
      "Mes GET et mes POST passent. Dès que j'envoie un PATCH depuis le front, le navigateur bloque la requête. Dans Postman, la même requête fonctionne.",
      code('javascript', "app.use((req, res, next) => {\n  res.header('Access-Control-Allow-Origin', 'http://localhost:5173')\n  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization')\n  next()\n})")),
    images: ['cors-console.png'],
    reponses: [
      { de: 'Zineb', il_y_a: 25, acceptee: true, contenu: texte(
        "Avant un PATCH, le navigateur envoie une requête `OPTIONS` pour demander si la méthode est permise. Votre serveur n'annonce pas les méthodes autorisées, et la liste par défaut ne contient que GET, HEAD et POST. Postman ne fait pas cette vérification.",
        "Le paquet `cors` répond à `OPTIONS` et envoie les bons en-têtes :",
        code('javascript', "import cors from 'cors'\n\napp.use(cors({ origin: 'http://localhost:5173' }))"),
        "Placez cette ligne avant vos routes et avant l'authentification : la requête `OPTIONS` ne porte pas de jeton.") },
    ],
    resolu_il_y_a: 24,
    reactions: { UTILE: 8, MEME_PROBLEME: 6 },
  },
  {
    type: 'PROBLEME', il_y_a: 34, auteur: 'Reda', categorie: 'Logiciels', tags: ['python', 'excel', 'pandas'], systeme: 'Python 3.12, pandas 2.2', vues: 57,
    titre: "pandas transforme mes codes clients « 00420 » en 420",
    description: texte(
      "Je lis un export Excel avec `pandas.read_excel`. Les codes clients perdent leurs zéros de tête et la jointure avec l'autre fichier échoue.",
      code('python', "import pandas as pd\n\nclients = pd.read_excel('clients.xlsx')\nprint(clients['code'].head())\n# 0    420\n# 1    1187")),
    reponses: [
      { de: 'Imane', il_y_a: 33, acceptee: true, contenu: texte(
        "pandas devine un type numérique. Imposez du texte à la lecture :",
        code('python', "clients = pd.read_excel('clients.xlsx', dtype={'code': str})"),
        "Si les zéros manquent toujours, ils ne sont pas dans la cellule : Excel les affiche seulement par un format personnalisé. Remettez-les alors vous-même, ici sur cinq caractères :",
        code('python', "clients['code'] = clients['code'].str.zfill(5)")) },
    ],
    resolu_il_y_a: 32,
    reactions: { UTILE: 5, MEME_PROBLEME: 2 },
  },
  {
    type: 'PROBLEME', il_y_a: 40, auteur: 'Khadija', categorie: 'Linux', tags: ['github-actions', 'ssh', 'ci-cd'], systeme: 'GitHub Actions', vues: 44,
    titre: 'Host key verification failed pendant le déploiement automatique',
    description: texte(
      "Mon workflow se connecte au serveur en SSH. La clé privée est bien dans les secrets du dépôt, mais l'étape s'arrête sur `Host key verification failed`. Depuis mon ordinateur, la même commande passe.",
      code('yaml', "- name: Déployer\n  run: |\n    mkdir -p ~/.ssh\n    echo \"${{ secrets.SSH_KEY }}\" > ~/.ssh/id_ed25519\n    chmod 600 ~/.ssh/id_ed25519\n    ssh deploy@203.0.113.20 './deploy.sh'")),
    reponses: [
      { de: 'Mehdi', il_y_a: 39, contenu: texte(
        "La machine de GitHub est neuve à chaque exécution : elle n'a jamais vu votre serveur, et personne n'est là pour répondre « yes ».",
        "Relevez la clé du serveur une fois depuis votre ordinateur avec `ssh-keyscan -t ed25519 203.0.113.20`, comparez son empreinte à celle du serveur, puis enregistrez la ligne dans un secret `KNOWN_HOSTS` :",
        code('yaml', "    echo \"${{ secrets.KNOWN_HOSTS }}\" > ~/.ssh/known_hosts"),
        "Évitez `StrictHostKeyChecking=no` : il fait disparaître l'erreur en acceptant n'importe quel serveur.") },
    ],
    reactions: { UTILE: 3, MEME_PROBLEME: 1 },
  },
  {
    type: 'PROBLEME', il_y_a: 44, auteur: 'Salma', categorie: 'Windows', tags: ['windows-11', 'windows-update'], systeme: 'Windows 11 23H2', vues: 88,
    titre: "La mise à jour s'arrête à 35 % puis « Annulation des modifications »",
    description: texte(
      "Trois soirs de suite, la mise à jour cumulative redémarre, monte à 35 %, puis tout est annulé avec le code `0x800f0922`. J'ai 80 Go libres sur C:.",
      "J'ai déjà vidé `SoftwareDistribution` et lancé l'utilitaire de résolution des problèmes."),
    commentaires: [{ de: 'Karim', il_y_a: 42, contenu: "Quelle est la taille de votre partition EFI ? Avec ce code, elle est souvent pleine. `diskpart`, puis `list partition`." }],
    reactions: { MEME_PROBLEME: 5 },
  },
  {
    type: 'PROJET', il_y_a: 60, auteur: 'Omar', categorie: 'Développement web', tags: ['nodejs', 'react', 'mongodb'], systeme: 'Node.js 22, React 19', vues: 79,
    titre: "Un carnet de prêt de matériel pour les associations de l'école",
    description: texte(
      "Micros, projecteurs, rallonges : tout se prête et rien ne revient. L'application garde qui a quoi, et envoie un rappel la veille du retour.",
      "Le prêt et le retour fonctionnent. Il me manque quelqu'un pour les rappels par e-mail et quelqu'un pour tester avec une vraie association."),
    commentaires: [{ de: 'Nora', il_y_a: 57, contenu: "Le club vidéo perd un trépied par mois. Nous voulons bien tester." }, { de: 'Omar', il_y_a: 56, contenu: "Parfait, je vous prépare un accès cette semaine." }],
    reactions: { UTILE: 4, MERCI: 1 },
  },
  {
    type: 'ARTICLE', il_y_a: 82, auteur: 'Hajar', categorie: 'Sécurité', tags: ['ssh', 'linux', 'pare-feu'], systeme: 'Debian 12', vues: 167,
    titre: "Sécuriser l'accès SSH d'un nouveau serveur en dix minutes",
    description: texte(
      "Un serveur exposé reçoit ses premières tentatives de connexion en quelques minutes. Gardez une session ouverte pendant toute la manipulation : elle vous sauvera si une ligne est fausse.",
      "Copiez votre clé, et vérifiez que la connexion passe sans mot de passe :",
      code('bash', "ssh-copy-id deploy@serveur\nssh deploy@serveur"),
      "Interdisez ensuite les mots de passe et la connexion directe de root, dans un fichier séparé que les mises à jour ne toucheront pas :",
      code('bash', "sudo tee /etc/ssh/sshd_config.d/10-durcissement.conf <<'FIN'\nPasswordAuthentication no\nPermitRootLogin no\nFIN\nsudo sshd -t && sudo systemctl reload ssh"),
      "`sshd -t` vérifie la configuration avant de recharger. Ouvrez une deuxième session pour tester, et seulement alors fermez la première.",
      "Terminez par le pare-feu, en autorisant SSH avant de l'activer :",
      code('bash', "sudo ufw allow OpenSSH\nsudo ufw enable")),
    commentaires: [{ de: 'Yassine', il_y_a: 80, contenu: "La session gardée ouverte, on ne le répète jamais assez." }],
    reactions: { UTILE: 10, MERCI: 4 },
  },
  {
    type: 'PROBLEME', il_y_a: 105, auteur: 'Nora', categorie: 'Développement web', tags: ['css', 'react'], systeme: 'Chrome, Safari', vues: 92,
    titre: "Un tableau trop large fait défiler toute la page au lieu de défiler seul",
    description: texte(
      "Le conteneur du tableau a bien `overflow-x: auto`, mais sur mobile c'est toute la page qui déborde.",
      code('css', ".page {\n  display: grid;\n  grid-template-columns: 240px 1fr;\n}\n.tableau {\n  overflow-x: auto;\n}")),
    reponses: [
      { de: 'Zineb', il_y_a: 104, acceptee: true, contenu: texte(
        "Une colonne `1fr` ne descend pas sous la largeur minimale de son contenu. Elle s'élargit donc avec le tableau, et `overflow` n'a rien à couper. Autorisez-la à rétrécir :",
        code('css', ".page {\n  grid-template-columns: 240px minmax(0, 1fr);\n}"),
        "Avec flexbox, l'équivalent est `min-width: 0` sur l'enfant.") },
    ],
    resolu_il_y_a: 103,
    reactions: { UTILE: 7, MEME_PROBLEME: 3 },
  },
  {
    type: 'DISCUSSION', il_y_a: 128, auteur: 'Reda', categorie: 'Bases de données', tags: ['sql', 'mongodb', 'postgresql'], vues: 121,
    titre: 'MongoDB ou PostgreSQL pour un premier projet de gestion ?',
    description: texte(
      "Je dois suivre des commandes, des clients et des factures. Je connais un peu SQL, et mon collègue ne jure que par MongoDB.",
      "Sur quoi vous êtes-vous décidés pour des données de ce genre, et l'avez-vous regretté ?"),
    commentaires: [
      { de: 'Imane', il_y_a: 126, contenu: "Commandes, clients et factures sont liés et doivent rester cohérents : PostgreSQL. Je prends MongoDB quand un document se lit et s'écrit en entier." },
      { de: 'Mehdi', il_y_a: 125, contenu: "D'accord avec Imane. Et PostgreSQL a un type `jsonb` pour les quelques champs vraiment libres." },
      { de: 'Omar', il_y_a: 120, contenu: "J'ai fait l'inverse sur un projet d'école. Les rapports avec cinq `$lookup` m'ont convaincu de ne pas recommencer." },
    ],
    reactions: { UTILE: 8 },
  },
  {
    type: 'PROBLEME', il_y_a: 150, auteur: 'Sofia', categorie: 'Logiciels', tags: ['excel', 'formules'], systeme: 'Excel 365', vues: 64,
    titre: 'RECHERCHEX renvoie #N/A alors que la valeur existe',
    description: "La référence cherchée est visible dans les deux feuilles, et `=RECHERCHEX(A2;Stock!A:A;Stock!C:C)` renvoie quand même `#N/A` sur la moitié des lignes. Si je retape la référence à la main, la formule marche.",
    reponses: [
      { de: 'Karim', il_y_a: 148, acceptee: true, contenu: texte(
        "Si la formule marche après une nouvelle saisie, les deux cellules n'ont pas le même contenu : l'une est un nombre et l'autre du texte, ou il y a une espace invisible à la fin. `=NBCAR(A2)` montre l'espace en trop, `=ESTTEXTE(A2)` montre le type.",
        "Pour nettoyer sans tout retaper :",
        code('texte', '=RECHERCHEX(SUPPRESPACE(A2)&"";Stock!A:A&"";Stock!C:C;"Absent")')) },
    ],
    resolu_il_y_a: 146,
    reactions: { UTILE: 4, MEME_PROBLEME: 2 },
  },
];

/** Salons ouverts, rattachés à une publication par son titre. */
export const SALONS_OUVERTS = [
  {
    probleme: 'Nginx répond 502 Bad Gateway depuis que mon API est dans un conteneur',
    hote: 'Khadija', participants: ['Khadija', 'Mehdi', 'Yassine'], redacteurs: ['Mehdi'],
    messages: [
      { de: 'Khadija', il_y_a: 1.6, type: 'SYSTEME', contenu: 'a ouvert le salon' },
      { de: 'Mehdi', il_y_a: 1.5, type: 'SYSTEME', contenu: 'a rejoint le salon' },
      { de: 'Mehdi', il_y_a: 1.45, contenu: "Dans un conteneur, `localhost` désigne le conteneur lui-même. Nginx cherche donc l'API chez lui. Tu peux coller ton `docker-compose.yml` ?" },
      { de: 'Khadija', il_y_a: 1.4, type: 'CODE', langage: 'yaml', contenu: 'services:\n  api:\n    build: .\n    ports: ["3000:3000"]\n  nginx:\n    image: nginx:1.27\n    ports: ["80:80"]\n    volumes:\n      - ./nginx.conf:/etc/nginx/conf.d/default.conf:ro' },
      { de: 'Yassine', il_y_a: 1.3, type: 'SYSTEME', contenu: 'a rejoint le salon' },
      { de: 'Mehdi', il_y_a: 1.25, contenu: "Les deux services partagent le réseau du projet. Il suffit d'appeler l'API par son nom :" },
      { de: 'Mehdi', il_y_a: 1.25, type: 'CODE', langage: 'texte', contenu: 'proxy_pass http://api:3000/;' },
      { de: 'Yassine', il_y_a: 1.1, contenu: "Pour vérifier avant de recharger : `docker compose exec nginx curl -s http://api:3000/health`." },
      { de: 'Khadija', il_y_a: 0.9, contenu: "Le `curl` répond `ok` depuis le conteneur Nginx. Je modifie la configuration et je recharge." },
    ],
    document: texte(
      "Nginx tourne dans son propre conteneur : pour lui, `localhost:3000` est son propre port 3000, où rien n'écoute.",
      "Dans un même `docker-compose.yml`, un service se joint par son nom :",
      code('texte', 'location /api/ {\n    proxy_pass http://api:3000/;\n    proxy_set_header Host $host;\n}')),
  },
  {
    probleme: 'Les fichiers créés par un conteneur appartiennent à root sur ma machine',
    hote: 'Imane', participants: ['Imane', 'Omar'], redacteurs: [],
    messages: [
      { de: 'Imane', il_y_a: 5, type: 'SYSTEME', contenu: 'a ouvert le salon' },
      { de: 'Omar', il_y_a: 4.8, type: 'SYSTEME', contenu: 'a rejoint le salon' },
      { de: 'Imane', il_y_a: 4.7, contenu: "Le processus du conteneur tourne en root. Essaie de lui donner ton identifiant :" },
      { de: 'Imane', il_y_a: 4.7, type: 'CODE', langage: 'bash', contenu: 'docker run --rm --user "$(id -u):$(id -g)" \\\n  -v "$PWD":/app -w /app node:22 npm run build' },
      { de: 'Omar', il_y_a: 4.2, contenu: "Mieux, mais npm se plaint maintenant de ne pas pouvoir écrire dans `/.npm`." },
    ],
    document: '',
  },
];
