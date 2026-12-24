# Inventaire des modules Ghost Bus NYX AI + NYX

Date de vérification : 23 décembre 2026  
Dépôt : `saa587811-boop/Ghost Bus NYX AI-`  
Branche examinée : `feature/nyx-security-audit`  
Base de l'inventaire : fichiers réellement présents dans le dépôt (interface, scripts, serveur, Android, tests et workflows). Un élément documenté mais non implémenté n'est pas marqué comme terminé.

## Légende

- **Présent dans le code** : fonctionnalité identifiable dans les fichiers du dépôt ; cela ne signifie pas que tous les scénarios ont été testés sur un appareil réel.
- **Partiel / à valider** : une base existe, mais il manque des contrôles, une validation opérationnelle ou une persistance robuste.
- **À développer** : aucune implémentation fonctionnelle suffisante identifiée dans cette branche.

## A. Modules Ghost Bus NYX AI existants

| # | Module | État vérifié | Éléments / travail restant |
|---:|---|---|---|
| 1 | Comptes, inscription et connexion | Partiel / à valider | Authentification locale et connexion Google conditionnelle présentes. Renforcer MFA, récupération de compte et tests de session. |
| 2 | Profils et confidentialité | Présent dans le code | Profil, bio, avatar emoji et profil privé ; compléter les tests d'accès et de confidentialité. |
| 3 | Amis et demandes | Présent dans le code | Demandes, acceptation et liste d'amis. Tester les autorisations et cas limites. |
| 4 | Publications et fil d'actualité | Présent dans le code | Publications texte et médias, fil et commentaires. Tests fonctionnels et contrôle d'accès à compléter. |
| 5 | Photos, caméra et téléversement | Partiel / à valider | Capture et envoi de médias présents ; validation approfondie du contenu, antivirus/sandbox et limites à renforcer. |
| 6 | Stories | Présent dans le code | Stories photo/vidéo avec expiration annoncée de 24 h ; tester la purge et les accès. |
| 7 | Vidéos et Reels | Présent dans le code | Fil vidéo vertical et lecture présents ; tests multi-appareils et charge à faire. |
| 8 | Filtres photo/vidéo | Présent dans le code | Filtres d'aperçu et caméra identifiés ; vérifier les appareils compatibles. |
| 9 | Messagerie privée | Partiel / à valider | Des fonctions de messages et groupes sont présentes dans le serveur ; vérifier l'interface, les droits, la persistance et les tests multi-appareils. |
| 10 | Messages vocaux | Présent dans le code | Enregistrement et envoi aux amis confirmés ; tester formats, taille et accès aux médias. |
| 11 | Appels audio/vidéo | Partiel / à valider | Signalisation WebRTC présente ; essais réels nécessaires et serveur TURN à prévoir pour certains réseaux. |
| 12 | Groupes et discussions de groupe | Présent dans le code | Création de groupes et messages de groupe présents ; tests d'appartenance et d'accès à compléter. |
| 13 | Traduction automatique | Partiel / à valider | Intégration LibreTranslate conditionnée à la configuration serveur ; tester avec et sans service configuré. |
| 14 | Albums privés | Présent dans le code | Albums et contrôle propriétaire présents ; tester les accès directs aux fichiers et les formats. |
| 15 | Découverte géolocalisée | Partiel / à valider | Découverte de publications géolocalisées et rayon limité documentés ; pas de suivi GPS permanent identifié. Tester permissions et confidentialité. |
| 16 | Actualités | Présent dans le code | Flux RSS Google Actualités avec cache ; dépendance à un service externe. |
| 17 | Tendances / hashtags | Présent dans le code | Calcul sur les publications visibles ; ce n'est pas une tendance mondiale. |
| 18 | Recherche | Présent dans le code | Recherche de membres/publications et ouverture de moteurs externes ; vérifier les règles de visibilité. |
| 19 | Notifications | Partiel / à valider | Notifications applicatives pour événements identifiés ; notifications push non confirmées. |
| 20 | Thème clair / sombre | Présent dans le code | Préférence locale identifiée ; tests d'interface à compléter. |
| 21 | PWA et service worker | Présent dans le code | Manifeste et cache installable présents ; tests hors-ligne, mise à jour et purge de cache à faire. |
| 22 | Application Android / Capacitor | Partiel / à valider | Projet Android et APK debug compilé par CI ; installation et permissions sur téléphone réel non confirmées. |

## B. Sécurité Graphene Shield et NYX

| # | Module | État vérifié | Éléments / travail restant |
|---:|---|---|---|
| 23 | Graphene Shield — tableau de bord et checklist | Présent dans le code | Panneau et checklist locale présents. La checklist n'est pas un scan automatique et ne certifie pas GrapheneOS. |
| 24 | NYX — moteur local d'analyse | Présent dans le code | Moteur déterministe `nyx-engine.js`, règles explicables, score et recommandations ; tests Node présents. Ce n'est pas un antivirus ni une IA autonome. |
| 25 | NYX — diagnostic Android natif | Partiel / à valider | Pont Android en lecture seule et signaux accessibles (verrouillage, chiffrement exposé, ADB, options développeur, indices root, build debug, réseau, correctif). Validation sur appareil réel requise. |
| 26 | NYX — HTTPS et contexte sécurisé | Présent dans le code | Règle de détection HTTPS intégrée au moteur ; tester les environnements de déploiement. |
| 27 | NYX — surveillance réseau avancée | À développer | Le diagnostic de connectivité n'est pas une détection d'intrusion ni une surveillance réseau approfondie. |
| 28 | NYX — analyse antivirus des fichiers | À développer | Aucune analyse antivirus complète ou analyse isolée des fichiers utilisateurs identifiée. |
| 29 | NYX — protection serveur / détection d'attaque | Partiel / à développer | En-têtes, contrôles d'origine, limitation locale de tentatives et scans CI existent ; détection continue, alertes et protections distribuées restent à concevoir. |
| 30 | NYX — identité et surveillance des comptes | Partiel / à développer | Contrôles d'authentification de base présents ; MFA, détection de connexion anormale, révocation globale et alertes à développer. |
| 31 | NYX — audit et rapports | Partiel / à valider | Documentation d'audit et rapports locaux présents ; journal d'audit opérationnel centralisé et tests d'intrusion restent à faire. |

## C. Modules demandés / envisagés mais non confirmés dans le code

| Module | État |
|---|---|
| Ghost Bus NYX AI Mail | À développer |
| CryptoVault / coffre chiffré | À développer |
| Commerce, boutiques et paiements | À développer |
| Restaurants et réservations | À développer |
| Transport et itinéraires | À développer |
| GPS live / partage de position en continu | À développer ; la découverte géolocalisée existante n'est pas du suivi continu |
| Assistant / avatar IA avancé NYX | À développer |
| Anti-spam et filtrage d'appels téléphoniques | À développer |

## D. Contrôles transversaux encore nécessaires

L'audit du dépôt identifie notamment les travaux suivants avant une mise en production : CSP sans `unsafe-inline` (avec validation Google Sign-In), sessions persistantes/partagées avec rotation et révocation, limitation de débit partagée, stockage durable avec sauvegarde/restauration, validation et analyse isolée des médias, tests CSRF/XSS/IDOR/WebRTC, revue des domaines tiers, tests multi-appareils et validation Android réelle. Les scans CI verts ne remplacent pas ces essais.

## Bilan fiable

- **31 lignes de modules** sont détaillées dans les sections A et B.
- Parmi elles, certains modules sont présents dans le code, d'autres sont partiels ou à valider, et plusieurs capacités NYX avancées restent à développer.
- **8 modules supplémentaires** sont demandés ou envisagés mais non confirmés dans le code.
- Ce décompte est un inventaire fonctionnel par domaine, pas un nombre de composants logiciels indépendants. Il ne faut donc pas annoncer « 33 modules terminés ».
- La CI de la branche a été observée verte pour les contrôles automatisés et la compilation de l'APK debug ; l'installation sur un téléphone réel et la validation de production restent à faire.

## Ordre de travail recommandé

1. Terminer les tests de sécurité et corriger les points de l'audit.
2. Tester NYX et le pont Android sur un téléphone réel.
3. Vérifier les modules sociaux critiques : comptes, confidentialité, médias, messages et appels.
4. Mettre en place stockage/sauvegardes, sessions persistantes et protections opérationnelles.
5. Développer ensuite les modules demandés non présents : Mail, CryptoVault, commerce, restaurants, transport et IA avancée.
6. Ne fusionner la PR d'intégration qu'après revue et validations nécessaires.
