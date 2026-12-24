# SB13 V1

SB13 est une application sociale web installable (PWA), en français.

## SB13 + NYX — plateforme unifiée

SB13 est l'application principale ; NYX est son moteur local d'analyse de sécurité intégré. Il ne s'agit pas de deux applications séparées : l'objectif est de distribuer une seule application SB13 avec ses contrôles NYX.

### NYX actuellement intégré dans cette branche

- Moteur de règles déterministes et explicables (nyx-engine.js).
- Analyse locale des signaux disponibles : HTTPS, verrouillage de l'écran, état de chiffrement lorsqu'il est exposé, ADB, options développeur, indicateurs heuristiques de root, build Android de débogage, réseau et date du correctif.
- Affichage des constats, de leur niveau de gravité, d'un indice de risque et de recommandations dans le bouclier de sécurité.
- Pont Android fondé sur WebMessageListener, limité à l'origine HTTPS de SB13 et aux messages du cadre principal.
- Tests automatisés Node.js du moteur NYX.

### Limites à respecter

NYX 1.0 est un moteur de règles local ; ce n'est ni un antivirus, ni une IA autonome, ni un outil de détection exhaustive des attaques. Un score faible ou l'absence d'alerte ne prouve pas qu'un appareil est sain. Le diagnostic est en lecture seule et ne transmet pas les données de l'appareil. Les fonctions avancées de surveillance réseau, d'analyse antivirus des fichiers et de protection serveur décrites comme objectifs futurs ne sont pas déclarées opérationnelles par cette version.

### Validation avant publication

La PR d'intégration NYX doit rester non fusionnée jusqu'à la validation des workflows, des tests PWA et des essais sur un véritable appareil Android. L'APK de cette branche est un build de test ; il ne constitue pas une version de production signée.

## Fonctionnalités présentes

- Création de compte et connexion par pseudo/mot de passe
- Connexion Google, si les identifiants Google Cloud sont configurés
- Carte de profil personnalisable (bio, avatar emoji, profil privé)
- QR code de partage du profil
- Demandes d'amis, acceptation et liste d'amis
- Publications texte, photos et vidéos
- Stories photo/vidéo avec expiration après 24 heures
- Caméra du téléphone : prise de photo et enregistrement vidéo
- Fil d'actualité et onglet de découverte des vidéos
- Commentaires sur les publications
- Interface mobile et installation PWA

## Démarrage

Prérequis : Node.js 16 ou plus récent.

```bash
npm install
npm start
```

Ouvre ensuite l'adresse locale indiquée par le serveur.

## Configuration et sécurité

- Déployer derrière HTTPS pour activer correctement la caméra, les cookies sécurisés et l'installation PWA.
- Configurer les variables d'environnement documentées dans `server.js` avant la mise en production.
- Pour Google Sign-In, créer un client OAuth Web dans Google Cloud et renseigner le client ID attendu par le serveur.
- Utiliser un stockage persistant pour les données et médias en production. Ne pas considérer le stockage local éphémère d'un hébergeur comme une sauvegarde.
- Ne jamais publier de secrets, mots de passe ou clés API dans le dépôt GitHub.

## Améliorations V1

- Correction d'un défaut CSS qui empêchait une partie du style du logo de s'appliquer correctement.
- Meilleur indicateur de focus clavier pour rendre les commandes plus accessibles.
- Vérification de l'origine des requêtes qui modifient les données, afin de réduire le risque de CSRF.
- Renouvellement du cache du service worker pour que les appareils récupèrent la nouvelle interface.

## Vérification

Le dépôt inclut une vérification automatique de syntaxe Node.js pour le serveur et le service worker via GitHub Actions.

## État

Version de présentation : **1.0.0**. Cette documentation décrit les fonctionnalités de l'interface actuelle ; elle ne constitue pas une certification de sécurité ni une confirmation de déploiement en production.


## SB13 V3

- Fil de vidéos vertical avec défilement aimanté.
- Filtres photo/vidéo sur les aperçus et la prévisualisation caméra.
- Messages vocaux réservés aux amis confirmés.
- Appels audio/vidéo via WebRTC et signalisation serveur (un serveur TURN peut être nécessaire selon les réseaux).
- Groupes privés avec messagerie réservée aux membres.
- Traduction automatique par LibreTranslate.
- Albums privés accessibles uniquement à leur propriétaire.
- Carte de découverte géolocalisée, avec autorisation demandée au moment de l’action.
- Mode clair/sombre mémorisé localement.

### Configuration de la traduction

Définir `LIBRETRANSLATE_URL` dans les variables d’environnement Render. Si le service demande une clé, définir aussi `LIBRETRANSLATE_API_KEY`. Sans ces variables, l’interface indique clairement que la traduction n’est pas configurée.

Les publications ne sont visibles sur la carte que si elles contiennent des coordonnées valides ; la géolocalisation n’est pas collectée en arrière-plan.


### Sécurité et limites V3

- La découverte exige une session connectée et ne retourne que les publications géolocalisées situées dans un rayon de 25 km.
- Les appels entrants demandent une confirmation avant l’accès au microphone ou à la caméra.
- La signalisation d’appel valide les descriptions et candidats WebRTC, limite le volume de signaux et purge les éléments expirés.
- Les albums restent accessibles à leur propriétaire ; leurs médias ne sont pas publiés dans le fil.
- Les appels utilisent un serveur STUN public pour la connectivité de base. Selon les réseaux mobiles et pare-feu, un serveur TURN configuré et administré par le projet peut encore être nécessaire.
- Les fichiers proposés dans un album sont limités aux formats acceptés par l’API : JPG, PNG, WEBP, MP4 et WEBM.

Ces protections réduisent certains risques mais ne remplacent pas un audit de sécurité ni des essais multi-appareils avant la mise en production.


## SB13 V4 — actualités et découverte

- Navigation mobile vers l'accueil, les actualités, les tendances, la recherche, les notifications, les communautés et le profil.
- Actualités du monde, France, sport, technologie, culture et événements via des flux RSS Google Actualités, avec cache serveur de cinq minutes.
- Recherche des membres et publications visibles, en respectant les profils privés et les amitiés confirmées.
- Tendances calculées à partir des hashtags des publications visibles.
- Notifications pour les demandes d'amis reçues et les commentaires sur ses propres publications.
- Nouvelle feuille de style et nouveau script V4 ; cache PWA renouvelé.

### Limites V4

- Les articles sont des liens vers les médias d'origine ; SB13 ne republie pas leur contenu.
- Les actualités dépendent de la disponibilité des flux RSS Google Actualités.
- Les tendances reflètent uniquement les publications SB13 visibles par le visiteur, pas une mesure mondiale.
- Les notifications actuelles couvrent les demandes d'amis et les commentaires ; elles ne sont pas encore des notifications push.
- Les événements sont une rubrique de recherche d'articles, pas encore un calendrier d'événements vérifiés.



## Mise à jour V4.1

- Navigation mobile rendue persistante pendant le défilement et plus lisible.
- Les notifications sont automatiquement rechargées après la connexion.
- Les liens vers le profil et les communautés redirigent vers la connexion lorsqu'une session est nécessaire.
- Cache PWA renouvelé pour forcer le chargement des fichiers V4 actualisés.


## Catalogue unifié des programmes SB13

Le fichier `world-programs.js` ajoute un catalogue central filtrable qui rassemble les fonctions identifiées dans l'inventaire SB13 + NYX, les programmes récents et les nouveaux modules demandés. Il distingue les éléments présents dans le code, ceux partiels à valider et ceux à développer. Le catalogue ne présente pas les modules planifiés comme opérationnels.

Un espace **GHOST BUS WORLD INFINIT** est ajouté avec les familles de fonctions prévues : détection d'anomalies, identification de flotte, historique GPS reçu, lignes et arrêts, analyse, rapports, coffre d'archives, chronologie, recherche, couverture France/Europe/Monde, comparaison des villes, carte et alertes. Les connexions aux flux des opérateurs et le stockage historique durable restent à réaliser avant l'exploitation réelle.


## SB13 CryptoVault — première version

- Chiffrement et déchiffrement de texte directement dans le navigateur avec Web Crypto (AES-256-GCM).
- Dérivation de clé PBKDF2-SHA-256 avec 310 000 itérations et sel aléatoire ; nonce aléatoire par chiffrement.
- Export/import d'un paquet JSON chiffré portable.
- Le mot de passe n'est ni stocké ni envoyé au serveur ; la perte du mot de passe rend le contenu irrécupérable.
- Limites : cette version protège du texte saisi dans l'interface ; elle ne chiffre pas encore les pièces jointes, les e-mails ni les données déjà stockées ailleurs. Éviter les appareils compromis et conserver une sauvegarde du paquet chiffré.


## Six nouveaux programmes SB13 — première livraison locale

Le module `sb13-world-services.js` ajoute six espaces dans l'application et le menu :

- **SB13 Mail** : rédaction, sauvegarde locale et export de brouillons. L'envoi/réception exige encore un serveur mail et une configuration de comptes.
- **CryptoVault fichiers** : chiffrement/déchiffrement local de fichiers jusqu'à 20 Mo avec AES-256-GCM et PBKDF2-SHA-256 (310 000 itérations). Le paquet et le mot de passe doivent être conservés séparément.
- **NYX IA (expérimental)** : repérage local de signaux de risque par règles heuristiques. Ce n'est pas une IA générative ni un antivirus.
- **SB13 Commerce** : catalogue de démonstration stocké dans le navigateur. Les comptes vendeurs, commandes, paiements et remboursements ne sont pas activés.
- **SB13 Restaurants** : carnet local de restaurants et liens HTTPS saisis par l'utilisateur. Aucune disponibilité ni réservation n'est confirmée.
- **Transport / GPS** : position ponctuelle ou suivi volontaire, arrêt possible à tout moment et lien cartographique OpenStreetMap. Les flux opérateurs, horaires GTFS-RT et suivi des véhicules ne sont pas encore connectés.

Les brouillons, catalogues et restaurants de cette première version sont enregistrés dans le stockage local du navigateur : ils ne sont pas synchronisés entre appareils et peuvent être effacés par le navigateur. Les permissions GPS ne sont demandées qu'après une action de l'utilisateur.


## NYX SEARCH INFINITY — centre de recherche

- Ajout d'un espace de recherche documentaire et scientifique dans l'application.
- Recherche directe parallèle via les API publiques d'OpenAlex, Crossref, Open Library et Internet Archive ; les résultats renvoient vers leurs sources.
- Catalogue de sources mondiales, archives, bibliothèques, sciences, outils d'indexation, moteurs vectoriels et bibliothèques IA.
- Catalogue des 10 niveaux NYX DEEP SEARCH, de 50+ programmes spécialisés, des 25 modules NYX GEO et des 12 programmes exceptionnels.
- Les connecteurs sans API directe sont explicitement marqués « à configurer » ; les moteurs techniques et bibliothèques IA sont des composants à déployer, pas des services déjà installés.
- Les appels directs aux API publiques dépendent de leur disponibilité, de leurs quotas et de la politique CORS. Une infrastructure serveur, des clés API et un index persistant seront nécessaires pour une recherche mondiale à grande échelle.
- La recherche ne contourne pas les accès privés ou les protections d'accès ; les sources originales et leurs licences restent applicables.
