# Lewys Hub

Plateforme interne de l'équipe Lewys, prête pour Netlify. Les comptes et les données de l'équipe sont enregistrés sur le serveur du Hub (stockage intégré à Netlify) et partagés entre tous les postes.

## Mise en ligne

### 1. GitHub
1. Sur github.com : **New repository**, nom `lewys-hub`, visibilité **Private**, puis **Create repository**.
2. Sur la page du dépôt : **uploading an existing file**, puis glissez **tout le contenu** de ce dossier (fichiers et dossiers `public` et `netlify`). Validez avec **Commit changes**.

Le dépôt doit rester privé : le dossier `netlify/lib` contient la liste de départ de vos clients.

### 2. Netlify
1. **Add new project → Import an existing project → GitHub**, puis choisissez `lewys-hub`.
2. Ne changez aucun réglage (ils sont lus dans `netlify.toml`) et cliquez sur **Deploy**.
3. Dans **Project configuration**, donnez un nom au site, par exemple `lewys-hub` : l'adresse devient `https://lewys-hub.netlify.app`.

### 3. Première connexion
Ouvrez l'adresse du Hub et connectez-vous avec le compte administrateur `mathis` et le mot de passe convenu. Seule l'empreinte de ce mot de passe figure dans le code (`netlify/lib/core.mjs`), jamais le mot de passe lui-même.

### 3 bis. Reprendre les données d'un ancien Hub
Administration → Sauvegarde & transfert → « Transférer depuis l'ancien Hub » : indiquez l'ancienne adresse et vos identifiants sur l'ancien Hub. Toutes les données du serveur sont copiées (comptes, outils, heures, Suivi client, Budget, Groupes, Audits, notes, signatures, revue de presse, réglages Slack et Notion). L'ancien Hub doit tourner avec la même version du code. Les données propres à chaque navigateur ne sont pas transférées : clé Claude, connexion Google, conversation avec Mira.

### 4. Équipe
Administration → Équipe : créez un compte par personne, avec un mot de passe provisoire à lui transmettre. Chacun le changera à sa première connexion.

### 5. Google (mails, Drive, agenda en lecture seule)
Administration → Connexions & temps : suivez le guide de la page pour créer l'identifiant Google, en indiquant l'adresse du Hub comme origine autorisée.

### 6. Claude
Chaque personne ouvre « Mes connexions » (en bas du menu) et colle sa clé API Claude.

## Mettre à jour le Hub
Remplacez les fichiers dans le dépôt GitHub : Netlify republie le site automatiquement en une minute. Les données de l'équipe ne sont pas touchées.

## Ce qui est partagé

| Donnée | Qui peut la modifier |
|---|---|
| Comptes, rôles, outils, droits, sources de presse, message d'équipe | L'administrateur |
| Nom, poste, photo, mot de passe | Chaque personne, pour son compte |
| Heures du jour | Chaque personne, pour elle-même |
| Suivi client | L'administrateur partout ; chaque RM sur ses propres saisies |
| Budget, Groupes, Audits | Les personnes dont le rôle a accès au module |
| Notes « À ne pas oublier » | Chaque personne (privées) |
| Espace LEWYS (pages partagées, fiches hôtels, infos du mois, onboarding, templates, ressources) | Toute l'équipe ; chaque modification est signée (nom + date) |
| Mon espace (pages et tableaux personnels) | Chaque personne, pour elle seule (invisible des autres, administrateur compris) |
| Revue de presse | Mise à jour par le serveur toutes les heures |

Restent dans le navigateur de chaque personne : sa clé Claude, sa session Google et sa conversation avec Mira.

## Sécurité

- Les mots de passe sont vérifiés par le serveur et jamais renvoyés au navigateur. Huit erreurs de suite bloquent le compte cinq minutes.
- La session dure 12 heures.
- Drive et Agenda sont en lecture seule (`drive.readonly`, `calendar.readonly`). Pour Gmail, le Hub demande `gmail.modify` : lire, rédiger, envoyer, classer et mettre à la corbeille. Ce droit ne permet pas de supprimer définitivement un mail.
- Un mail ne part que sur un clic de la personne sur « Envoyer », suivi d'une confirmation. Mira rédige et reformule du texte, mais n'a aucun moyen d'envoyer, de modifier ou de supprimer un mail, un fichier, un message ou une page extérieure.
- Seule exception, dans le Hub : à la demande de la personne, Mira peut remplir une fiche hôtel ou ajouter un point aux infos du mois de l'Espace LEWYS. Ces modifications sont signées « Mira (pour Prénom Nom) » dans l'historique et peuvent être annulées (versions).
- Les pages du Hub sont accessibles à qui connaît l'adresse, mais aucune donnée ne s'affiche sans connexion.

## Limites connues

- Les données du Suivi client (honoraires, coûts horaires) sont envoyées en entier au navigateur de chaque personne connectée, même si l'écran d'un RM n'en montre qu'une partie.
- La session Google dure une heure, puis demande un clic sur « Reconnecter ».
- Il n'y a pas de sauvegarde automatique : téléchargez régulièrement la sauvegarde complète (Administration → Sauvegarde & transfert).

## Contenu du dossier

| Élément | Rôle |
|---|---|
| `public/` | Les pages du Hub et des modules |
| `netlify/functions/api.mjs` | Le serveur : connexion et données partagées |
| `netlify/functions/press-refresh.mjs` | Mise à jour horaire de la revue de presse |
| `netlify/lib/` | Logique du serveur et données de départ du Suivi client |
| `netlify.toml`, `package.json` | Réglages lus par Netlify |
| `dev-server.mjs` | Test sur un poste : `npm run dev`, puis `http://localhost:8888` |
| `public/hub-bridge.js` | Facultatif : à ajouter aux applications hébergées ailleurs pour que Mira lise leur page |
| `public/hub-espace.js`, `hub-espace-db.js`, `hub-espace.css` | Espace LEWYS et Mon espace : pages, tableaux, kanbans, fiches hôtels |
| `public/espace-core.mjs` | Règles communes de l'Espace (utilisées par le navigateur et par le serveur) |
| `netlify/lib/espace.mjs` | Serveur de l'Espace : enregistrement, droits, historique, versions |
| `netlify/lib/seed-espace.mjs` | Contenu de départ repris de Notion (utilisé une seule fois) |

## Slack et Notion

Chaque personne relie son compte depuis « Mes connexions ». Avant cela, l'administrateur crée une application Slack et une intégration Notion, une seule fois : le guide pas à pas et les adresses à recopier sont dans Administration → Connexions & temps.

- **Slack** : le Hub affiche les conversations de la personne, lui permet d'y répondre, et signale les nouveaux messages (accueil, menu et notification en bas à droite). Vérification toutes les 75 secondes.
- **Notion** : il n'est pas affiché dans le Hub. Il sert de source à Mira, qui peut y chercher et y lire.
- **Mira** peut lire Slack et Notion. Elle ne peut ni envoyer de message ni modifier une page.
- Slack et Notion interdisent l'affichage de leur application dans un autre site : c'est pourquoi le Hub affiche leur contenu lui-même.
- Les accès Slack et Notion de chacun restent sur le serveur du Hub, jamais dans le navigateur.

## Mails

Le module Mails affiche les mails qui attendent une réponse et les brouillons déjà présents dans Gmail (par exemple ceux préparés par une tâche Claude). On peut y corriger le texte, demander à Mira de rédiger ou de reformuler, puis envoyer.

- La signature de chacun est enregistrée dans le Hub (importable depuis Gmail) et ajoutée à l'envoi.
- Le module sert de boîte mail : réception, envoyés, brouillons, corbeille, recherche ; archiver, marquer non lu, mettre à la corbeille (récupérable 30 jours), supprimer un brouillon (définitif, après confirmation). Ouvrir un mail le marque comme lu.
- Ces actions ne se font que sur un clic de la personne. Mira n'en dispose pas.
- Chaque personne doit reconnecter une fois son compte Google pour autoriser l'envoi.

## Espace LEWYS et Mon espace (remplace Notion)

Deux entrées dans le menu : **LEWYS** (partagé) et **Mon espace** (privé).

**Espace LEWYS** — visible et modifiable par toute l'équipe :
- **Accueil** : le mois en cours (points à cocher), les onboardings en cours, le portefeuille, les dernières modifications de l'équipe.
- **Infos du mois** : un onglet par mois (onboardings, switchs, budgets, points importants, fin de mois). Chaque case cochée affiche le prénom et la date. « Nouveau mois » copie la page « Modèle d'un nouveau mois ».
- **Hôtels** : une fiche par hôtel (infos, statut de chaque distributeur, packages, notes) et plusieurs vues : Fiches, Distribution (tableau hôtels × distributeurs), Portefeuille RM, Par statut, Paiements BKG / EXP, Toutes les infos.
- **Onboarding** : « Lancer un onboarding » copie un ou plusieurs modèles (Onboarding hôtel, Onboarding RMS, Mailing OTAs) pour un hôtel. Les modèles se modifient comme une page.
- **Templates** (mails d'onboarding, de switch, d'activation OTA… avec « Copier »), **Ressources** (architecture tarifaire, spécificités hôtels, astreinte, contacts OTAs, paiements), **Administratif**, **Marketing**.

**Mon espace** — pages et tableaux personnels, sur le modèle « Organisation semaine » (Notes, Onboarding du mois, Follow-up, Lundi → Vendredi). On peut en créer autant qu'on veut, ajouter / renommer / colorer / déplacer les colonnes, ajouter des propriétés (statut, priorité, date, hôtel…), glisser les cartes.

Dans une page : tapez « / » pour choisir un bloc (titre, case à cocher, liste, liste dépliante, encadré, citation, code, lien), ou les raccourcis `# `, `## `, `- `, `[] `, `1. `, `> `, `---`. Sélectionnez du texte pour le mettre en gras, en couleur, ou en lien. Tab / Maj+Tab pour décaler.

**Historique** : chaque modification est enregistrée avec le nom de la personne et la date (bouton « Historique » sur chaque page, et « Historique » en haut pour tout l'espace). Pour les pages, l'onglet « Versions » garde les 30 derniers états et permet de restaurer une version. Les pages supprimées vont dans la **Corbeille** (restaurables ; suppression définitive par l'administrateur).

**Contenu de départ** : au premier affichage, l'Espace LEWYS est créé à partir du Notion (import du 02/12/2026). Les fichiers (logos, polices, brand guidelines) et la version « conciergerie » de l'architecture tarifaire sont restés dans Notion : des liens y mènent.

Les données de l'Espace sont incluses dans la sauvegarde complète (Administration → Sauvegarde & transfert).
