# NYX INTERNET & SERVER DEFENSE INFINITY

## Objectif
Spécification d'une sécurité réellement applicable à l'application web/mobile, aux API, à l'authentification, aux bases de données, à l'hébergement, aux domaines et aux sauvegardes de GHOST BUS NYX AI INFINITY.

**Ce document est une spécification, pas une preuve de protection active.** Chaque contrôle doit être configuré sur le service concerné puis vérifié par un test reproductible.

## Principes obligatoires
- Défense en profondeur et moindre privilège.
- Secrets privés exclusivement côté serveur : aucune clé service-role, clé privée ou identifiant d'administration dans le navigateur, l'application Android, le dépôt ou les journaux.
- HTTPS/TLS pour les échanges externes ; cookies Secure, HttpOnly et SameSite lorsque des cookies sont utilisés.
- Autorisations vérifiées côté serveur pour chaque ressource et chaque action.
- Journaux sans mots de passe, jetons, clés, données bancaires ou localisation précise non nécessaire.
- Sauvegardes chiffrées et restauration testée.
- Minimisation des données, consentement et durées de conservation documentés.
- Tests uniquement sur les systèmes appartenant au projet ou explicitement autorisés.

## Architecture cible

### 1. NYX INTERNET SHIELD — bordure Internet
- DNS et gestion du domaine.
- CDN/WAF et protection DDoS adaptés à l'hébergeur, par exemple Cloudflare si le domaine et le plan le permettent.
- HTTPS/TLS, redirection vers HTTPS et en-têtes de sécurité.
- Limitation de débit et règles anti-automatisation sur les routes exposées.
- Tester les règles et les faux positifs avant activation générale.

### 2. NYX SERVER SHIELD — hébergement
- Durcissement des configurations, comptes et permissions.
- Services et dépendances maintenus à jour.
- Accès d'administration limité, authentification forte et traçabilité.
- Vérifications de santé et alertes de disponibilité.
- Sur un hébergement managé comme Render, utiliser les contrôles de la plateforme : ne pas prétendre installer un pare-feu système ou Fail2ban si l'accès à l'hôte n'est pas disponible.

### 3. NYX API SHIELD — interfaces API
- Validation stricte des entrées, types et tailles.
- Authentification et autorisation côté serveur, contrôle d'accès objet par objet.
- Protection contre injections, SSRF, CSRF selon l'authentification, CORS trop permissif et abus de ressources.
- Quotas et rate limits ; erreurs ne révélant pas les détails internes.
- Tests selon OWASP ASVS et OWASP API Security Top 10.

### 4. NYX DATABASE SHIELD — données
- Pour Supabase/PostgreSQL : RLS activée sur chaque table exposée ; politiques testées avec plusieurs rôles.
- Clé publishable uniquement dans le client si nécessaire ; clé service_role exclusivement côté serveur.
- Comptes à privilèges minimaux, migrations contrôlées et sauvegardes vérifiées.
- Chiffrement en transit et au repos selon les capacités du fournisseur.

### 5. NYX IDENTITY SHIELD — comptes
- Hachage de mots de passe adapté (Argon2id ou mécanisme géré par le fournisseur).
- MFA pour les administrateurs et opérations sensibles.
- Expiration, rotation et révocation des sessions.
- Protection contre force brute et credential stuffing.
- Récupération de compte sécurisée et alertes pertinentes.

### 6. NYX THREAT MONITOR — détection
- Journaux structurés, métriques et alertes sur événements anormaux.
- Détection de scans, échecs de connexion répétés, changements de privilèges et accès inhabituels.
- Suricata peut être étudié sur une infrastructure réseau compatible et administrée par le projet ; il n'est pas automatiquement installable sur un PaaS managé.
- Fail2ban est réservé aux machines Linux administrées avec accès aux journaux et au pare-feu système ; ce n'est pas une solution universelle pour Render ou Supabase.

### 7. NYX BACKUP & RECOVERY — résilience
- Sauvegardes automatiques, chiffrées et isolées de la production.
- Rétention et objectifs RPO/RTO documentés.
- Exercices de restauration périodiques et compte rendu.
- Procédure de rotation des secrets et réponse en cas de fuite.

## Technologies et références réelles à évaluer

| Besoin | Technologie ou référence | Condition |
|---|---|---|
| DNS, CDN, WAF, DDoS | Cloudflare | Domaine configuré, règles testées, plan adapté |
| Sécurité web | OWASP ASVS | Exigences de vérification sélectionnées |
| Sécurité API | OWASP API Security Top 10 | Tests des routes et autorisations |
| Base de données | PostgreSQL / Supabase RLS | Politiques testées par rôle |
| Détection réseau | Suricata | Infrastructure compatible |
| Blocage d'abus sur hôte | Fail2ban | Serveur Linux administré |
| Dépendances | npm audit, Dependabot ou équivalent | Résultats triés et correctifs vérifiés |
| Analyse de code | CodeQL et revue de code | Alertes examinées et résolues |

Ces technologies sont des options réelles, pas des intégrations confirmées dans le projet. Le choix dépend de l'hébergeur, du domaine, du schéma de données et des services effectivement utilisés.

## Plan de réalisation et preuves attendues

### Phase 0 — Inventaire
Identifier domaines, hébergeurs, API, bases de données, environnements, flux et responsables. Ne jamais copier de secrets dans les issues, PR, captures ou documents.
**Preuve :** inventaire sans secret et cartographie des flux.

### Phase 1 — Bordure et comptes
Vérifier HTTPS, en-têtes, MFA administrateur, DNS, WAF, DDoS et règles de débit. Tester les accès anonymes, authentifiés et administrateurs.
**Preuve :** résultats de tests datés et reproductibles.

### Phase 2 — API et base de données
Établir la matrice rôles/ressources/actions. Tester RLS avec plusieurs utilisateurs de test. Vérifier qu'un utilisateur ne peut lire ou modifier les objets d'un autre. Tester validation, limites et rate limiting.
**Preuve :** tests positifs et négatifs automatisés.

### Phase 3 — Surveillance et réponse
Centraliser les journaux utiles avec accès restreint. Créer des alertes actionnables sans collecter de données inutiles. Documenter triage, confinement, rotation des secrets et notification.
**Preuve :** alerte reçue et incident simulé documenté en préproduction.

### Phase 4 — Sauvegarde et reprise
Vérifier fréquence, chiffrement et rétention ; restaurer dans un environnement isolé ; mesurer le temps de reprise.
**Preuve :** rapport de restauration réussi.

### Phase 5 — Audit
Évaluer les contrôles avec OWASP ASVS et API Security Top 10. Réaliser uniquement des tests autorisés en préproduction ou sur un périmètre explicitement approuvé. Corriger puis refaire les tests.
**Preuve :** rapport, couverture, corrections et risques résiduels.

## États affichés dans NYX
- **Prévu** : décrit, pas développé.
- **Développé** : code présent, pas encore relié à l'environnement réel.
- **Configuré** : réglage appliqué au service identifié.
- **Testé** : test daté et reproductible réussi.
- **Échec / À corriger** : test non réussi ou contrôle absent.
- **Non applicable** : capacité indisponible sur la plateforme, avec explication.

Ne jamais afficher « serveur protégé », « anti-piratage actif » ou « sécurité garantie » sur la seule base d'un catalogue, d'une dépendance installée ou d'un workflow CI vert.

## Informations requises avant activation réelle
Confirmer sans transmettre de mot de passe ni de clé privée : l'hébergeur backend, le domaine/DNS, le projet et les tables de base de données, les routes API, les environnements et les comptes administrateurs autorisés.

Toute modification de production exige une sauvegarde, un plan de retour arrière et une validation explicite.
