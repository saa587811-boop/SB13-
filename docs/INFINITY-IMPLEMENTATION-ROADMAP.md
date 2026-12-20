# SB13 GhostGram V12 INFINITY — plan d’implémentation maximum

> Document de pilotage technique. Il décrit l’état observé dans la branche de base et les travaux à réaliser. Une ligne « cible » n’est pas une fonctionnalité déjà disponible.

## 1. État de départ observé

La base inspectée est `feature/sb13-unified-red-flame`.

| Domaine | État observé | Conséquence |
|---|---|---|
| Application | PWA web Node.js avec wrapper Capacitor Android | Garder une base web + Android tant que les tests natifs ne justifient pas une réécriture |
| Serveur | Un serveur HTTP Node.js dans `server.js` | Séparer progressivement routes, services et middleware |
| Comptes | Mot de passe dérivé avec scrypt, sessions en mémoire, OAuth Google conditionnel | Ajouter persistance des sessions, révocation, MFA et récupération sûre |
| Données | Fichier JSON local `.ghostgram-storage/ghostgram-data.json` | Migrer vers PostgreSQL géré avant une montée en charge multi-instance |
| Médias | Fichiers sur disque local, limite de taille, types MIME et premier contrôle de signature binaire | Ajouter décodage/validation approfondie, stockage objet privé et analyse asynchrone |
| Protection web | En-têtes HTTP, CSP, contrôle d’origine, limite de tentatives en mémoire | Renforcer CSP, rate limits partagés, observabilité et tests de sécurité |
| Social | Profils, amis, publications, stories, commentaires et médias | Formaliser les règles d’accès et tests inter-comptes |
| Appels | Signalisation WebRTC présente | Configurer TURN, chiffrement/identité, tests réseau et anti-abus |
| Traduction | LibreTranslate via variables d’environnement | Garder l’intégration optionnelle et surveiller les coûts/quotas |
| Sécurité mobile | Panneau Graphene Shield et diagnostic Android natif si bridge présent | Cartographier les contrôles MASVS et vérifier chaque contrôle sur appareil |
| Services additionnels | Modules web de recherche, appels/anti-spam, Mail & CryptoVault, restaurants et laboratoire présents dans des scripts dédiés | Distinguer outils informatifs, prototypes locaux et véritables services connectés |

## 2. Architecture cible

### Application cliente
- PWA responsive et application Android Capacitor.
- Couche API unique, gestion d’état et validation d’entrées.
- Stockage local minimal ; secrets et clés dans Android Keystore/StrongBox quand disponibles.
- Notifications avec consentement explicite et préférences par catégorie.
- Accessibilité, internationalisation et fonctionnement dégradé hors ligne.

### Backend
- API versionnée derrière un reverse proxy/WAF.
- Services métier séparés : identité, profils/social, conversations, médias, appels, restaurants, notifications et administration.
- PostgreSQL comme source de vérité ; migrations versionnées et sauvegardes testées.
- Stockage objet privé pour médias, liens signés de courte durée et traitement asynchrone.
- Redis/Valkey pour cache, quotas et files ; ne pas utiliser la mémoire d’un seul processus pour les limites ou sessions en production.
- Workers isolés pour transcodage, notifications, analyse de médias et tâches planifiées.
- OpenTelemetry pour traces, métriques et journaux structurés sans secrets ni contenu privé.

### Sécurité et confiance
- Zero Trust : authentifier et autoriser chaque action et chaque objet.
- Sessions persistantes, rotation, révocation par appareil et MFA/passkeys.
- TLS partout, CSP restrictive avec suppression progressive des scripts inline.
- Chiffrement au repos pour les données sensibles et protocole E2EE audité pour les conversations.
- Gestion des clés séparée des données ; rotation, sauvegarde contrôlée et procédure de récupération.
- OWASP MASVS/MASTG pour Android, ASVS/API pour le backend, tests d’autorisation inter-comptes.
- SBOM, signature des artefacts, provenance de build, CodeQL, Gitleaks, Dependabot et analyse des dépendances.

## 3. Plan d’exécution par lots

### Lot 0 — Fiabiliser la base
- Inventorier les routes API, permissions et modèles de données.
- Ajouter tests unitaires et tests d’intégration reproductibles.
- Ajouter validation de configuration au démarrage et gestion propre des erreurs.
- Définir environnements local, test et production sans secrets dans Git.
- Critère de sortie : CI verte, tests de régression et documentation de déploiement à jour.

### Lot 1 — Données et exploitation
- Migrer les données JSON vers PostgreSQL avec migrations et stratégie de reprise.
- Ajouter stockage objet privé pour médias et restauration vérifiée.
- Externaliser sessions et limites de débit dans un stockage partagé.
- Ajouter tâches asynchrones et supervision des workers.
- Critère de sortie : redémarrage et montée en charge sans perte de session/donnée ; test de restauration réussi.

### Lot 2 — Identité et Graphene Shield
- Ajouter passkeys/WebAuthn et MFA avec récupération sécurisée.
- Ajouter inventaire des appareils, alertes de connexion et révocation distante.
- Appliquer autorisation deny-by-default sur chaque route et média.
- Un premier contrôle de signature binaire des formats déclarés est ajouté dans cette PR, avec tests unitaires Node.js ; compléter par décodage/validation approfondie, quotas par compte et traitement isolé.
- Ajouter tests MASVS/MASTG sur appareils Android réels.
- Critère de sortie : scénarios d’accès interdit inter-comptes tous rejetés et tests de session réussis.

### Lot 3 — Communication privée
- Définir un protocole E2EE éprouvé, avec bibliothèques auditées ; ne pas inventer de cryptographie.
- Vérifier les identités des contacts et gérer les changements de clés.
- Durcir appels WebRTC : serveur TURN administré, authentification des signaux, quotas et tests multi-réseaux.
- Ajouter notifications sans exposer le contenu privé.
- Critère de sortie : revue cryptographique, tests de récupération et tests d’appels sur réseaux mobiles/Wi-Fi.

### Lot 4 — Mail, CryptoVault et fichiers
- Connecter un fournisseur mail via OAuth/IMAP/SMTP ou API documentée ; ne jamais demander le mot de passe de boîte mail en clair.
- Chiffrer les fichiers côté client lorsque le cas d’usage l’exige.
- Ajouter partage par lien révocable, expiration configurable et contrôle d’accès.
- Séparer clairement chiffrement local d’un texte et véritable chiffrement E2EE d’une messagerie.
- Critère de sortie : tests de permissions, révocation, import/export et restauration.

### Lot 5 — IA, recherche et anti-fraude
- Ajouter une couche de fournisseurs IA interchangeables, avec clés côté serveur et budgets.
- Limiter l’analyse IA aux données autorisées ; ne pas déchiffrer les conversations privées pour les analyser.
- Détection de phishing, spam et anomalies avec seuils explicables et possibilité de contestation.
- Journaliser les décisions de modération sans stocker inutilement les contenus.
- Critère de sortie : jeux de tests faux positifs/faux négatifs, limites de coût et validation humaine pour les décisions sensibles.

### Lot 6 — Restaurants et services locaux
- Brancher un fournisseur de lieux/menus/réservations selon ses conditions d’utilisation.
- Afficher disponibilité et réservation uniquement après réponse réelle du fournisseur.
- Protéger les données de localisation, demander l’autorisation au moment utile et permettre le refus.
- Critère de sortie : tests de consentement, exactitude des horaires, réservation et annulation.

### Lot 7 — Android et distribution
- Vérifier les composants exportés, intents, permissions et ponts JavaScript natifs.
- Protéger la clé de signature hors dépôt et séparer debug/release.
- Générer SBOM, signer APK/AAB, vérifier la signature et conserver les artefacts de build.
- Tester installation, mise à jour, désinstallation, restauration et appareils Android pris en charge.
- Critère de sortie : APK/AAB release signée, tests de mise à jour réussis et rapport de sécurité associé.

## 4. Technologies à retenir — seulement si elles répondent au besoin

| Besoin | Technologie candidate | Règle de décision |
|---|---|---|
| Base relationnelle | PostgreSQL | Source de vérité durable ; migration et sauvegardes obligatoires |
| Cache / quotas / files | Redis ou Valkey | Service partagé, persistance adaptée au rôle |
| Médias | Stockage objet compatible S3 | Buckets privés, URL signées, lifecycle |
| Appels | WebRTC + TURN | TURN administré et tests de connectivité |
| Identité | WebAuthn/passkeys, OAuth/OIDC | Bibliothèques maintenues et flux standards |
| Cryptographie mobile | Android Keystore / StrongBox | Utiliser matériel sécurisé si disponible, gérer le fallback |
| Observabilité | OpenTelemetry | Pas de secrets, tokens ni corps de messages dans les traces |
| Sécurité code | CodeQL, Gitleaks, Dependabot, SBOM | Bloquer les releases sur findings critiques non traités |
| IA | Fournisseurs interchangeables derrière une API serveur | Consentement, minimisation, quotas et protection des données |

## 5. Règles de livraison

Chaque fonctionnalité doit porter un statut explicite :
- **Existant** : présent dans le code de la branche examinée.
- **Prototype** : démonstration ou traitement local avec limites connues.
- **À intégrer** : dépendance, fournisseur ou configuration manquante.
- **Testé** : tests reproductibles réussis sur l’environnement indiqué.
- **Production** : déployé, surveillé, documenté et exploité.

Aucune interface, checklist ou réponse IA ne doit annoncer « protégé », « chiffré de bout en bout », « bloqué » ou « réservé » sans mécanisme réel et test associé.

## 6. Décisions et dépendances à traiter avant production

- Choisir et valider le fournisseur PostgreSQL et la stratégie de migration ; vérifier les changements déjà proposés dans les PR Supabase ouvertes avant de créer une seconde intégration.
- Confirmer l’hébergeur, les environnements, les domaines, les sauvegardes et les politiques de conservation.
- Choisir le fournisseur de stockage objet, de TURN, d’email transactionnel, de push et de lieux/réservations.
- Définir les exigences RGPD : finalités, base légale, rétention, export, suppression, sous-traitants et transferts.
- Organiser une revue de sécurité indépendante avant toute annonce de conformité ou mise en production à grande échelle.

## 7. Liens de référence

- OWASP MASVS : https://mas.owasp.org/MASVS/
- OWASP MASTG : https://mas.owasp.org/MASTG/
- OWASP ASVS : https://owasp.org/www-project-application-security-verification-standard/
- NIST Zero Trust Architecture : https://csrc.nist.gov/pubs/sp/800/207/final
- WebAuthn : https://www.w3.org/TR/webauthn-3/
- OpenTelemetry : https://opentelemetry.io/docs/
- SLSA : https://slsa.dev/
