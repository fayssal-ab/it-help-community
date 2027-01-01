/**
 * Publications de démonstration, insérées par seed.js si leur titre n'existe pas encore.
 * Dates en heures avant maintenant ; `auteur` et `de` sont les prénoms des comptes de démonstration.
 */
export const PUBLICATIONS = [
  {
    type: 'PROBLEME', il_y_a: 5, auteur: 'Salma', categorie: 'Réseau', tags: ['wifi', 'windows-11'], systeme: 'Windows 11 24H2', vues: 12,
    titre: 'Le Wi-Fi disparaît de la liste après chaque sortie de veille',
    description: "Depuis la mise à jour de mardi, quand je rouvre mon portable, l'icône Wi-Fi est remplacée par un globe et aucun réseau n'apparaît. Un redémarrage complet règle le problème jusqu'à la prochaine veille.\n\nLa carte est une Intel AX201. J'ai déjà désactivé `Autoriser l'ordinateur à éteindre ce périphérique` dans le gestionnaire de périphériques, sans effet.",
  },
  {
    type: 'PROBLEME', il_y_a: 27, auteur: 'Omar', categorie: 'Linux', tags: ['docker', 'permissions'], systeme: 'Ubuntu 24.04', vues: 31,
    titre: 'Les fichiers créés par un conteneur appartiennent à root sur ma machine',
    description: "Je monte mon dossier de projet dans un conteneur Node pour générer un build :\n\n```\ndocker run --rm -v \"$PWD\":/app -w /app node:22 npm run build\n```\n\nTout fonctionne, mais le dossier `dist` appartient ensuite à root et je dois passer par `sudo` pour le supprimer. Comment l'éviter sans changer les droits à la main à chaque fois ?",
    commentaires: [{ de: 'Imane', il_y_a: 25, contenu: 'Quel est le résultat de `id -u` sur ta machine ?' }, { de: 'Omar', il_y_a: 24, contenu: '1000, le compte par défaut.' }],
  },
  {
    type: 'PROBLEME', il_y_a: 31, auteur: 'Omar', categorie: 'Logiciels', tags: ['mongodb', 'mongoose', 'nodejs'], systeme: 'Node.js 22', vues: 64, urgent: true,
    titre: 'E11000 duplicate key alors que la collection est vide',
    description: "En créant mon deuxième utilisateur, Mongoose renvoie :\n\n```\nMongoServerError: E11000 duplicate key error collection: app.users index: pseudo_1 dup key: { pseudo: null }\n```\n\nJe n'ai pourtant plus de champ `pseudo` dans mon schéma, je l'ai retiré la semaine dernière.",
    reponses: [
      { de: 'Imane', il_y_a: 29, acceptee: true, contenu: "Retirer un champ du schéma ne supprime pas son index dans MongoDB. L'ancien index unique `pseudo_1` existe toujours, et tous les documents sans `pseudo` comptent comme `null` : le deuxième est donc un doublon.\n\nVérifiez, puis supprimez l'index :\n\n```\ndb.users.getIndexes()\ndb.users.dropIndex('pseudo_1')\n```\n\nPour éviter que cela se reproduise en développement, `await User.syncIndexes()` aligne les index de la collection sur ceux du schéma." },
      { de: 'Yassine', il_y_a: 30, contenu: "Vous pouvez aussi supprimer la collection si les données n'ont pas d'importance, l'index partira avec elle." },
    ],
    resolu_il_y_a: 28,
    commentaires: [{ de: 'Omar', il_y_a: 28, contenu: "C'était bien ça, `getIndexes()` affichait encore l'ancien index." }],
  },
  {
    type: 'ARTICLE', il_y_a: 52, auteur: 'Imane', categorie: 'Logiciels', tags: ['mongodb', 'index'], vues: 118,
    titre: "Lire un explain() de MongoDB sans s'y perdre",
    description: "Une requête lente se diagnostique presque toujours avec trois nombres. Voici comment les trouver et quoi en conclure.\n\nLancez la requête avec le détail d'exécution :\n\n```\ndb.problems.find({ statut: 'OUVERT' }).sort({ createdAt: -1 }).explain('executionStats')\n```\n\nDans `executionStats`, comparez `nReturned` (documents renvoyés), `totalKeysExamined` (entrées d'index lues) et `totalDocsExamined` (documents lus). Dans une requête bien indexée, les trois sont proches.\n\nSi `totalDocsExamined` est beaucoup plus grand que `nReturned`, MongoDB lit des documents pour les jeter ensuite. Regardez alors l'étape la plus profonde de `winningPlan` : `COLLSCAN` signifie qu'aucun index n'a servi.\n\nUne étape `SORT` indique que le tri se fait en mémoire. Un index composé qui contient d'abord les champs d'égalité, puis le champ de tri, la fait disparaître :\n\n```\ndb.problems.createIndex({ statut: 1, createdAt: -1 })\n```\n\nRelancez `explain()` après chaque changement : un index que la requête n'utilise pas ralentit les écritures pour rien.",
    commentaires: [{ de: 'Yassine', il_y_a: 47, contenu: "À ajouter : l'ordre égalité, tri, puis intervalle, que la documentation appelle ESR." }],
  },
  {
    type: 'DISCUSSION', il_y_a: 74, auteur: 'Yassine', categorie: 'Sécurité', tags: ['mots-de-passe'], vues: 87,
    titre: 'Faut-il encore imposer un changement de mot de passe tous les 90 jours ?',
    description: "Le NIST déconseille le renouvellement périodique sans indice de compromission, mais beaucoup d'entreprises le gardent dans leur politique. Chez vous, qu'est-ce qui a fait évoluer la règle, ou qu'est-ce qui bloque ?",
    commentaires: [
      { de: 'Omar', il_y_a: 72, contenu: 'Chez nous les gens ajoutaient simplement le numéro du mois à la fin. On a fini par arrêter.' },
      { de: 'Imane', il_y_a: 70, contenu: "Le blocage venait de l'audit. Avec la double authentification activée partout, l'auditeur a accepté de retirer la règle." },
    ],
  },
  {
    type: 'PROBLEME', il_y_a: 98, auteur: 'Salma', categorie: 'Réseau', tags: ['dns', 'windows-11'], systeme: 'Windows 11', vues: 140,
    titre: "ERR_NAME_NOT_RESOLVED sur un seul site, qui marche sur mon téléphone",
    description: "Un site que j'utilise tous les jours ne s'ouvre plus sur mon PC, avec `ERR_NAME_NOT_RESOLVED`. Il s'ouvre normalement sur mon téléphone, sur le même Wi-Fi. Les autres sites marchent.",
    reponses: [
      { de: 'Yassine', il_y_a: 94, acceptee: true, contenu: "Votre PC garde probablement une ancienne réponse DNS. Ouvrez un terminal et videz le cache :\n\n```\nipconfig /flushdns\n```\n\nSi l'erreur persiste, comparez `nslookup lesite.ma` et `nslookup lesite.ma 1.1.1.1`. Deux résultats différents désignent le serveur DNS de la box, pas votre PC. Regardez aussi si le site figure dans `C:\\Windows\\System32\\drivers\\etc\\hosts`." },
    ],
    resolu_il_y_a: 93,
  },
  {
    type: 'PROJET', il_y_a: 122, auteur: 'Imane', categorie: 'Logiciels', tags: ['python', 'snmp', 'réseau'], systeme: 'Python 3.12, Linux', vues: 53,
    titre: 'Inventaire automatique des imprimantes du campus',
    description: "Un script qui interroge les imprimantes en SNMP et signale les toners bientôt vides. La lecture fonctionne sur les modèles HP.\n\nJe cherche quelqu'un pour les modèles Canon, qui n'exposent pas les mêmes OID, et quelqu'un pour une petite page de consultation.",
    commentaires: [{ de: 'Omar', il_y_a: 110, contenu: 'Je peux prendre la page de consultation.' }],
  },
  {
    type: 'PROBLEME', il_y_a: 146, auteur: 'Omar', categorie: 'Matériel', tags: ['ssd', 'bios'], systeme: 'Windows 10', vues: 72,
    titre: "Le nouveau SSD NVMe n'apparaît pas dans l'installateur Windows",
    description: "Le BIOS voit le disque, mais l'installateur Windows affiche une liste vide. Carte mère Intel de 12e génération, disque neuf.",
    reponses: [{ de: 'Yassine', il_y_a: 140, contenu: "Vérifiez si le contrôleur est en mode VMD ou RAID dans le BIOS. Dans ce cas, l'installateur a besoin du pilote Intel RST : copiez-le sur la clé USB et choisissez « Charger un pilote ». Désactiver VMD fonctionne aussi si vous n'utilisez pas de RAID." }],
  },
  {
    type: 'PROBLEME', il_y_a: 196, auteur: 'Omar', categorie: 'Linux', tags: ['ssh', 'permissions'], systeme: 'Debian 12', vues: 45,
    titre: 'SSH redemande le mot de passe malgré la clé publique installée',
    description: "J'ai ajouté ma clé dans `~/.ssh/authorized_keys` sur le serveur, mais SSH me demande toujours le mot de passe. La même clé fonctionne sur un autre serveur.",
  },
  {
    type: 'PROBLEME', il_y_a: 260, auteur: 'Salma', categorie: 'Matériel', tags: ['imprimante'], systeme: 'Windows 11', vues: 38,
    titre: "L'imprimante imprime une page vide entre chaque page",
    description: "Une HP LaserJet sort une feuille blanche après chaque page imprimée, seulement depuis Word. Depuis un PDF, tout est normal.",
  },
  {
    type: 'PROBLEME', il_y_a: 700, auteur: 'Omar', categorie: 'Linux', tags: ['ssh', 'git'], systeme: 'Fedora 41', vues: 164,
    titre: 'Git refuse de pousser : Permission denied (publickey)',
    description: "Après avoir réinstallé mon système, `git push` échoue avec `Permission denied (publickey)`. J'ai pourtant restauré mon dossier `.ssh` depuis une sauvegarde.",
    reponses: [{ de: 'Yassine', il_y_a: 676, acceptee: true, contenu: "Une sauvegarde restaure souvent des droits trop larges, et SSH ignore alors la clé privée. Corrigez-les :\n\n```\nchmod 700 ~/.ssh\nchmod 600 ~/.ssh/id_ed25519\nssh -T git@github.com\n```\n\nLa dernière commande doit afficher votre nom d'utilisateur GitHub." }],
    resolu_il_y_a: 670,
  },
  {
    type: 'ARTICLE', il_y_a: 1500, auteur: 'Yassine', categorie: 'Réseau', tags: ['dns', 'réseau'], vues: 233,
    titre: "Une panne réseau, cinq commandes, dans l'ordre",
    description: "Quand « Internet ne marche pas », avancer couche par couche évite de changer dix réglages à la fois.\n\nCommencez par `ip addr` (ou `ipconfig`) : sans adresse, le problème est local. Une adresse en `169.254` indique que le DHCP n'a pas répondu.\n\nTestez ensuite la passerelle, puis une adresse publique, puis un nom :\n\n```\nping 192.168.1.1\nping 1.1.1.1\nnslookup emsi.ma\n```\n\nSi la passerelle ne répond pas, cherchez du côté du câble ou du Wi-Fi. Si `1.1.1.1` répond mais pas `nslookup`, c'est le DNS. Si tout répond, regardez le proxy du navigateur.\n\nNotez à quelle étape cela casse : c'est la première chose qu'on vous demandera ici.",
  },
];
