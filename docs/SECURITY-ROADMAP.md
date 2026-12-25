# SB13 — Cyber Defense Ultimate

## Statut et objectif

Ce document définit le périmètre cible du programme de cybersécurité SB13 pour les applications Android/Capacitor, PWA/Web, API et serveurs. Il s'agit d'une feuille de route d'architecture : l'inscription d'un composant ici ne signifie pas qu'il est déjà installé, configuré, audité ou actif en production.

Objectifs : prévention, détection, investigation, réponse et reprise après incident, avec protection de la vie privée et contrôle humain des actions sensibles.

## Principes obligatoires

- Défense en profondeur et Zero Trust ; moindre privilège pour chaque utilisateur, service et appareil.
- Séparation des environnements développement, test, laboratoire et production.
- Aucun secret dans Git ; gestion centralisée des secrets et rotation.
- Chiffrement en transit et au repos, clés séparées des données.
- Journaux horodatés, protégés contre l'altération et avec rétention limitée.
- Mises à jour signées, dépendances inventoriées et chaîne de livraison vérifiée.
- Consentement explicite pour les permissions mobiles et collecte minimale des données.
- Actions automatiques réversibles par défaut ; isolement ou suppression soumis à politique et validation humaine.
- Tests uniquement sur les systèmes SB13 ou les environnements pour lesquels une autorisation explicite existe.

## Domaines fonctionnels à couvrir

### 1. Terminaux et mobiles
- Protection Android, vérification d'intégrité de l'application et des mises à jour.
- Contrôle des permissions sensibles, stockage privé, sauvegardes et liens profonds.
- Détection des comportements anormaux et applications à risque, dans les limites des API Android.
- Protection anti-malware, anti-spyware, anti-stalkerware, anti-rootkit et anti-ransomware lorsque la plateforme permet une détection fiable.
- Politique de verrouillage, sessions, révocation d'appareils et effacement sélectif des données SB13.

### 2. Identités et accès
- MFA, passkeys/WebAuthn/FIDO2, récupération de compte sécurisée.
- RBAC/ABAC, moindre privilège, comptes administrateurs séparés et PAM.
- Détection de connexion inhabituelle, protection contre credential stuffing et vol de session.
- Gestion du cycle de vie des sessions, cookies sécurisés, rotation et révocation des jetons.
- Protection OAuth/OIDC, consentements et intégrations tierces.

### 3. Messagerie, email et ingénierie sociale
- Détection du phishing, spear phishing, smishing, vishing et QR phishing.
- Contrôles de domaines, liens, pièces jointes, usurpation et homographes.
- SPF, DKIM, DMARC et indicateurs de fraude lorsque l'email est géré par SB13.
- Détection de deepfakes audio/vidéo avec score de confiance et avertissement, jamais comme preuve absolue.
- Signalement utilisateur, quarantaine, avertissement et procédure de récupération.

### 4. Applications Web, API et données
- WAF, limitation de débit, protection DDoS via fournisseur spécialisé.
- Validation serveur des entrées, contrôle d'accès objet, CSRF, XSS, injection et SSRF.
- Gestion des CORS, CSP, en-têtes de sécurité et configuration HTTPS/TLS.
- API gateway, authentification service-à-service, quotas et inventaire des endpoints.
- Chiffrement, classification, minimisation, contrôle d'accès et prévention des fuites (DLP).
- Protection des bases, sauvegardes testées, restauration et contrôle des exports.

### 5. Réseau et infrastructure
- Pare-feu, segmentation, DNS sécurisé, IDS/IPS et surveillance NDR.
- Inventaire des actifs, durcissement des systèmes et gestion des correctifs.
- Protection des environnements cloud, conteneurs et orchestrateurs si utilisés.
- Supervision des accès SSH/RDP, certificats, ports et services exposés.
- Sécurité Wi-Fi/Bluetooth côté application dans les limites des capacités du système ; aucune promesse de contrôle global du téléphone.

### 6. Détection et opérations de sécurité
- Collecte centralisée et corrélation SIEM.
- EDR/XDR lorsque des agents compatibles et autorisés sont disponibles.
- UEBA, règles de détection, alertes hiérarchisées et réduction des faux positifs.
- SOAR pour playbooks sûrs : enrichissement, notification, blocage temporaire réversible.
- Centre de sécurité SOC, tableaux de bord, astreinte et procédures d'escalade.
- Threat intelligence : IOC, TTP, flux vérifiés et suivi des campagnes, avec validation des sources.

### 7. Vulnérabilités et sécurité du développement
- SAST, DAST, SCA, tests API, scan d'images et configuration.
- SBOM, signature des artefacts, provenance de build et protection CI/CD.
- Détection des secrets, dépendances vulnérables et licences à risque.
- Gestion des CVE, priorisation par exposition et exploitabilité, délais de correction.
- Revue de code, tests de régression et tests d'intrusion autorisés.
- Modélisation des menaces dès la conception.

### 8. IA et nouvelles menaces
- Défense contre prompt injection, fuite de données, outils non fiables et abus d'agents.
- Cloisonnement des outils, listes d'autorisation, validation des sorties et permissions minimales.
- Surveillance des modèles et jeux de données, traçabilité et évaluation des risques.
- Détection assistée par IA avec explication, seuils et validation humaine.
- Protection contre fraude automatisée, bots, usurpation et contenus synthétiques trompeurs.

### 9. Cryptographie et résilience
- CryptoVault : chiffrement des fichiers et secrets, gestion des clés et récupération contrôlée.
- Algorithmes modernes éprouvés via bibliothèques maintenues ; pas de cryptographie maison.
- Préparation à la cryptographie post-quantique selon les standards et la maturité des bibliothèques.
- Sauvegardes chiffrées, hors ligne/immutables, tests de restauration et plan de reprise.
- Plan de continuité, objectifs RPO/RTO et exercices de crise.

### 10. Investigation et laboratoire
- Bac à sable isolé pour analyser fichiers, liens et échantillons inoffensifs ou autorisés.
- Collecte de preuves, chaîne de conservation, analyse forensic et chronologie d'incident.
- Honeypots et simulations uniquement dans un réseau de laboratoire isolé.
- Exercices purple-team et scénarios de réponse sur des systèmes de test.
- Les outils offensifs ne sont pas déployés contre des tiers ; aucun module de vol d'identifiants, espionnage ou persistance clandestine.

### 11. Gouvernance, conformité et vie privée
- Registre des traitements, minimisation, consentement et durée de conservation.
- Gestion des rôles, accès aux journaux et audit des actions administratives.
- Procédure de notification d'incident et demandes d'accès/suppression.
- Référentiels à considérer : OWASP ASVS/MASVS, NIST CSF, CIS Benchmarks et exigences RGPD applicables.
- Accessibilité, transparence des alertes et contrôle des faux positifs.

## Pile d'outils à évaluer (pas une installation automatique)

- Wazuh : supervision et détection hôte.
- Suricata et Zeek : visibilité et détection réseau.
- YARA et ClamAV : règles et analyse antivirus.
- MISP et OpenCTI : renseignement sur les menaces.
- Velociraptor : investigation des terminaux administrés.
- Falco : détection runtime des environnements compatibles.
- Trivy : vulnérabilités et configurations de conteneurs.
- Semgrep : analyse statique du code.
- OWASP ZAP : tests web autorisés.
- Outils de gestion de secrets, SBOM, signature et scanning CI/CD à sélectionner selon l'environnement réel.

Chaque outil devra être évalué selon compatibilité, maintenance, licence, coût, données collectées, surface d'attaque et charge opérationnelle avant adoption.

## Phasage de réalisation

1. Inventaire technique du dépôt, des services, des données et des environnements.
2. Socle : secrets, HTTPS, sessions, contrôle d'accès, sauvegardes, dépendances et CI.
3. Sécurité applicative : tests API/Web, durcissement Android, validation des permissions.
4. Visibilité : journaux, alertes, SIEM et tableaux de bord.
5. Détection spécialisée : phishing, fraude, malware et réseau selon les données accessibles.
6. Réponse : playbooks testés, procédures d'incident et restauration.
7. Audit indépendant, tests multi-appareils et validation avant production.

## Critères d'acceptation

- Chaque contrôle est relié à un risque, un propriétaire et un test reproductible.
- Aucun secret ou donnée personnelle sensible n'apparaît dans les journaux ou dépôts.
- Les permissions mobiles sont demandées au moment utile et peuvent être révoquées.
- Les alertes expliquent le motif et le niveau de confiance.
- Les blocages automatiques sont proportionnés, journalisés et réversibles.
- Les sauvegardes sont restaurées avec succès lors d'un exercice.
- Les scans et tests passent dans CI ; les exceptions sont documentées et limitées.
- Aucun module n'est déclaré opérationnel avant preuve par tests et déploiement vérifié.
