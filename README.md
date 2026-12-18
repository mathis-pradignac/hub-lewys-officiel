# Lewys Hub

Plateforme interne de l'équipe Lewys, aux couleurs de la charte Lewys et prête pour Netlify. L'accueil présente les applications sous forme de tuiles, comme Odoo. La plupart des outils s'ouvrent dans le Hub, sous la barre Lewys. Les comptes et les données de l'équipe sont enregistrés sur le serveur du Hub (stockage intégré à Netlify) et partagés entre tous les postes.

## Version 2.1 (18/12/2026)

- Retirés du Hub : **Mails**, **Slack**, **Espace LEWYS** et **Mon espace**.
- En haut à gauche : le logo Lewys (fixe, non cliquable), puis les 9 points, qui ramènent au menu d'accueil depuis n'importe quelle page.
- Les icônes de l'accueil sont centrées.
- Google n'est plus relié qu'en lecture (Gmail, Drive, Agenda) : chacun accepte une fois la nouvelle autorisation à sa prochaine connexion Google.
- Slack reste relié dans « Mes connexions », sans être affiché : il sert à Mira et au bouton IA de la saisie des heures.
- Les données de l'Espace LEWYS restent sur le serveur et dans la sauvegarde complète : rien n'est effacé.

## Version 2 (17/12/2026)

- **Charte Lewys** : couleurs Electrik Blue, Lilas Blue, Gold et Dark Grey ; polices Lexend Exa (titres), Plus Jakarta Sans (texte) et Lexend Zetta (accroches) ; arrondis de 8 et 16 px ; logo « light » sur fond bleu.
- **Barre supérieure et lanceur d'applications** (style Odoo) :
  - les 9 points (ou la touche « / ») ramènent au menu d'accueil ;
  - la cloche signale les heures à saisir ;
  - l'avatar ouvre le profil, la sécurité du compte, Mes connexions, l'Administration et la déconnexion.
- **Double authentification** : par application sur le téléphone, par code e-mail ou par SMS (facultatif). Elle est obligatoire pour toute l'équipe par défaut (réglable).
- **Outils** :
  - dans le Hub : Rapports, Budgets, Groupes, Audit, Planning équipe, CRM - Commercial, et **Pilotage comptable** avec connexion automatique ;
  - dans un nouvel onglet : Studio Lewys et Site web Lewys.
- **Temps & rentabilité** remplace le Suivi client (voir plus bas).
- La revue de presse est en bas de l'accueil. Mira, Claude et la connexion Google sont inchangés.

Les outils retirés lors de la refonte (par exemple Drive Yield, Setia, Eaxess, le Google Sheet de pilotage, Tiime, GoCardless) sont dans Administration → Outils & droits → « Outils retirés ». Un clic les remet dans le Hub.

## Mise en ligne

### 1. GitHub
1. Sur github.com : **New repository**, nom `lewys-hub`, visibilité **Private**, puis **Create repository**.
2. Sur la page du dépôt : **uploading an existing file**, puis glissez **tout le contenu** de ce dossier (fichiers et dossiers `public` et `netlify`). Validez avec **Commit changes**.

Le dépôt doit rester privé : le dossier `netlify/lib` contient la liste de départ de vos clients.

Pour une mise à jour d'un Hub existant, remplacez tous les fichiers. Supprimez aussi du dépôt les fichiers qui n'existent plus : `public/suivi-client.html`, `public/hub-mail.js`, `public/hub-espace.js`, `public/hub-espace-db.js` et `public/hub-espace.css`. Netlify republie le site en une minute et les données de l'équipe ne sont pas touchées.

### 2. Netlify
1. **Add new project → Import an existing project → GitHub**, puis choisissez `lewys-hub`.
2. Ne changez aucun réglage (ils sont lus dans `netlify.toml`) et cliquez sur **Deploy**.
3. Dans **Project configuration**, donnez un nom au site, par exemple `lewys-hub` : l'adresse devient `https://lewys-hub.netlify.app`.

### 3. Variables d'environnement (Project configuration → Environment variables)

| Variable | À quoi elle sert | Obligatoire |
|---|---|---|
| `HUB_COMPTA_SECRET` | Secret partagé avec le Pilotage comptable (24 caractères au moins). Il permet de lire les paiements et d'ouvrir la compta sans se reconnecter. | Pour la rentabilité |
| `COMPTA_URL` | Adresse du Pilotage comptable, si ce n'est pas `https://comptalewys.netlify.app` | Non |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM` | Envoi des codes de connexion par e-mail. Exemple avec Google Workspace : `smtp.gmail.com`, `465`, l'adresse d'envoi, un « mot de passe d'application » Google. | Pour le code par e-mail |
| `TWILIO_SID`, `TWILIO_TOKEN`, `TWILIO_FROM` | Envoi des codes par SMS (compte Twilio) | Non |

Après avoir ajouté ou modifié une variable : Deploys → **Trigger deploy**.

Sans `SMTP_…`, la double authentification fonctionne avec l'application du téléphone (Google Authenticator, Microsoft Authenticator, 1Password…), qui ne demande aucun service extérieur.

### 4. Première connexion
Ouvrez l'adresse du Hub et connectez-vous avec le compte administrateur `mathis` et le mot de passe convenu. Le Hub demande ensuite d'activer la double authentification : scannez le QR code avec l'application de votre téléphone, saisissez le code, c'est fait. Cochez « Ne plus demander de code sur cet appareil pendant 30 jours » sur votre poste habituel.

### 5. Équipe et accès
Administration → **Équipe & accès** :
- créez un compte par personne, avec un rôle, son e-mail et un mot de passe provisoire à lui transmettre ;
- chacun change son mot de passe à sa première connexion, puis active sa double authentification.

Ensuite :
- **Outils & droits** : choisissez quels rôles voient chaque outil, et s'il s'ouvre dans le Hub ou dans un onglet ;
- **Sécurité** : double authentification obligatoire pour toute l'équipe, pour les administrateurs seulement, ou facultative ; durée des appareils de confiance.

Téléphone perdu : Équipe & accès → Modifier → « Réinitialiser sa double authentification ». La personne la réactive à sa prochaine connexion.

### 6. Pilotage comptable dans le Hub
Le Hub affiche https://comptalewys.netlify.app et y lit les paiements clients. Il faut une seule fois :
1. Mettre la même variable `HUB_COMPTA_SECRET` sur le site du Hub **et** sur celui de la compta.
2. Appliquer à la compta le correctif livré à côté du Hub (`comptalewys-maj-hub`). Il :
   - autorise l'adresse du Hub à l'afficher ;
   - ajoute la connexion automatique ;
   - ajoute la lecture des paiements ;
   - prévient le Hub à chaque enregistrement.
3. Donner à chaque personne autorisée un compte dans la compta (section Utilisateurs) avec **le même identifiant que dans le Hub**. Si l'identifiant est différent, indiquez-le dans Équipe & accès → Modifier → « Identifiant dans le Pilotage comptable ».

Par défaut, seul l'administrateur voit le Pilotage comptable (Outils & droits pour l'ouvrir à un rôle).

### 7. Google, Slack, Notion, Claude
- Administration → **Connexions** : identifiant Google (Gmail, Drive, Agenda en lecture), application Slack et intégration Notion, avec les guides pas à pas.
- Chacun relie son Claude, son Google, son Slack et son Notion depuis **Mes connexions** (menu de son compte, en haut à droite).
- Slack et Notion ne sont pas affichés dans le Hub : ils servent de sources à Mira, et Slack au bouton IA de la saisie des heures.
- Slack : le Hub demande maintenant le droit `search:read` et n'a plus besoin de `chat:write`. Mettez à jour l'application Slack (OAuth & Permissions → User Token Scopes, la liste exacte est dans Administration → Connexions) et demandez à chacun de reconnecter Slack une fois. Sans `search:read`, le Hub relit les conversations récentes, plus lentement.

## Temps & rentabilité (remplace le Suivi client)

**Saisie** (seule page visible des revenue managers) :
- chaque jour, le temps passé sur chaque hôtel de son portefeuille et ce qui a été fait ;
- « + Ajouter un autre hôtel » pour un hôtel hors portefeuille ;
- « Pas d'heure client ce jour » pour un congé ou une journée interne ;
- l'enregistrement est automatique ;
- un récapitulatif de la semaine par hôtel est affiché sous la saisie ;
- passé 17 h 15, un rappel s'affiche si la journée n'est pas remplie.

**Bouton IA** : Claude cherche ce que la personne a fait ce jour-là, puis rédige la description. Il lit :
- ses mails envoyés et reçus ;
- les fichiers Drive qu'elle a modifiés ;
- son agenda ;
- ses messages Slack.

« Rédiger ma journée avec l'IA » le fait pour tous les hôtels à la fois et propose les heures quand c'est possible. Le texte se relit et se corrige avant d'être gardé. Il faut que la personne ait relié Claude et Google, et Slack si possible.

**Équipe**, **Clients**, **Rentabilité** et **Réglages** sont visibles des administrateurs et des personnes ajoutées dans Réglages → Accès.
- **Équipe** : heures de chacun, jour par jour, et taux de charge par rapport à la capacité.
- **Clients** : un profil par hôtel, construit à partir des saisies :
  - le temps et le chiffre d'affaires des 12 derniers mois ;
  - le journal de tout ce qui a été fait ;
  - la répartition du temps entre les personnes ;
  - les derniers paiements ;
  - une synthèse rédigée par Claude (« Établir le profil »).
- **Rentabilité** : par client et pour une période au choix :
  - le chiffre d'affaires encaissé HT, les heures, le coût du temps (heures × coût horaire), la marge et le CA par heure ;
  - les clients sous l'objectif de marge sont signalés ;
  - le tableau s'exporte en CSV.
- **Réglages** :
  - l'équipe de chaque hôtel, qui forme les portefeuilles ;
  - les honoraires et le temps prévu ;
  - le client de la compta relié à chaque hôtel ;
  - les coûts horaires et capacités ;
  - les rôles qui saisissent, les personnes qui voient la rentabilité, l'objectif de marge et le rappel.

**Chiffre d'affaires** :
- Il vient des paiements du Pilotage comptable, rattachés au mois de service, comme dans l'écran « Clients & paiements » de la compta : régularisations, paiements d'avance et ajustements manuels compris.
- Chaque hôtel est relié à son client dans la compta, automatiquement quand les noms se ressemblent (étiquette « compta · auto ») ou au choix dans Réglages.
- Un client qui paie pour plusieurs hôtels est réparti au prorata des honoraires.
- Sans client relié, ce sont les honoraires du contrat qui comptent (étiquette « forfait »).

**Mise à jour** : la rentabilité est recalculée dès que la compta change.
- Chaque enregistrement dans la compta (import d'un relevé, ajustement…) change son numéro de version.
- Le Hub le vérifie à l'ouverture de la page, puis chaque minute.
- Il le sait aussi immédiatement quand la compta est ouverte dans le Hub.

**Reprise** : à la première ouverture, le Hub reprend :
- les hôtels, RM attitrés, honoraires et coûts horaires de l'ancien Suivi client ;
- les heures déjà saisies, jour par jour ;
- les saisies hebdomadaires faites directement dans l'ancien Suivi.

Un RM de l'ancien Suivi sans compte dans le Hub est indiqué « Ancien RM » dans Réglages.

## Ce qui est partagé

| Donnée | Qui peut la modifier |
|---|---|
| Comptes, rôles, outils, droits, règles de sécurité, sources de presse, message d'équipe | L'administrateur |
| Nom, poste, photo, e-mail, mot de passe, méthodes de double authentification | Chaque personne, pour son compte |
| Heures et travaux du jour (Temps & rentabilité) | Chaque personne, pour elle-même ; l'administrateur pour tous |
| Hôtels, portefeuilles, honoraires, coûts horaires | L'administrateur (Temps & rentabilité → Réglages) |
| Budget, Groupes, Audits | Les personnes dont le rôle a accès au module |
| Notes « À ne pas oublier » | Chaque personne (privées) |
| Revue de presse | Mise à jour par le serveur toutes les heures |

Restent dans le navigateur de chaque personne : sa clé Claude, sa session Google, sa conversation avec Mira et les synthèses de profils clients qu'elle a établies.

## Sécurité

- Mots de passe vérifiés par le serveur, jamais renvoyés au navigateur. Huit erreurs de suite bloquent le compte cinq minutes.
- **Double authentification** :
  - code à 6 chiffres ; le code de l'application change toutes les 30 secondes et ne sert qu'une fois ;
  - le code e-mail ou SMS vaut 10 minutes ; on ne peut en demander qu'un toutes les 30 secondes ;
  - six codes faux bloquent dix minutes.
- Les appareils de confiance (30 jours par défaut) sont annulés dès que la personne change son mot de passe ou que sa double authentification est réinitialisée.
- La session dure 12 heures.
- Les coûts horaires, honoraires et chiffres d'affaires ne sont envoyés qu'aux personnes qui voient la rentabilité. Un revenue manager ne reçoit que ses hôtels et ses propres saisies.
- Pilotage comptable :
  - le Hub y lit les paiements avec un secret partagé, de serveur à serveur ;
  - la connexion automatique utilise un jeton signé, valable 2 minutes et utilisable une seule fois ;
  - la personne doit avoir un compte dans la compta.
- Google est relié en lecture seule : `gmail.readonly`, `drive.readonly`, `calendar.readonly`. Slack et Notion aussi : le Hub n'y écrit rien.
- Mira et le bouton IA lisent seulement. Mira peut ajouter une note dans « Infos & agenda » ; le bouton IA propose un texte de saisie, que la personne relit.

## Limites connues

- La session Google dure une heure, puis demande un clic sur « Reconnecter » (Mes connexions).
- Safari bloque parfois les cookies des sites affichés dans une autre page. Si le Pilotage comptable redemande l'identifiant à chaque fois, ouvrez-le avec « Ouvrir dans un onglet » (barre du haut).
- Il n'y a pas de sauvegarde automatique : téléchargez régulièrement la sauvegarde complète (Administration → Sauvegarde & transfert).

## Contenu du dossier

| Élément | Rôle |
|---|---|
| `public/index.html` | Page du Hub : connexion, accueil, administration |
| `public/hub-theme.css` | Charte Lewys, barre supérieure, lanceur d'applications |
| `public/hub-auth.js` | Connexion en deux étapes, mise en place et réglage de la double authentification |
| `public/hub-temps.js`, `hub-temps.css` | Temps & rentabilité |
| `public/hub-modules.js` | Barre supérieure, accueil, liaison avec la compta, Infos & agenda, Revue de presse, Drive |
| `public/hub-mira.js`, `hub-apps.js` | Mira, Claude, Google, connexions Slack et Notion |
| `public/espace-core.mjs`, `netlify/lib/espace.mjs` | Ancien Espace LEWYS : gardés pour conserver ses données (plus affiché) |
| `public/budget.html`, `groupes.html`, `audit.html` | Modules livrés avec le Hub |
| `netlify/functions/api.mjs` | Le serveur : connexion et données partagées |
| `netlify/lib/core.mjs` | Comptes, sessions, double authentification, données |
| `netlify/lib/mfa.mjs` | Codes à usage unique, envoi par e-mail et SMS |
| `netlify/lib/temps.mjs` | Temps & rentabilité, reprise de l'ancien Suivi, lecture de la compta |
| `netlify/lib/seed-*.mjs` | Données de départ |
| `dev-server.mjs` | Test sur un poste : `npm install`, `npm run dev`, puis `http://localhost:8888` (les codes de connexion s'affichent dans le terminal) |

## Modules retirés le 18/12/2026

Mails, Slack, Espace LEWYS et Mon espace ne sont plus dans le Hub. Les anciennes adresses (`#/mails`, `#/slack`, `#/espace`, `#/perso`) ramènent à l'accueil. Les pages de l'Espace LEWYS et de Mon espace restent sur le serveur et dans la sauvegarde complète (Administration → Sauvegarde & transfert) : elles peuvent être remises plus tard sans perte.
