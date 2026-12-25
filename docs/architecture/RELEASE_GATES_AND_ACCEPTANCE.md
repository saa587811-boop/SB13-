# Portes de validation avant stabilisation de l'application

Ce document empêche de confondre code présent, interface visible et fonctionnalité réellement disponible.

## Porte A — Fondations de données et sécurité
- [ ] Migrations versionnées et reproductibles sur environnement vierge.
- [ ] Toutes les tables privées ont RLS activée et policies testées avec au moins deux utilisateurs.
- [ ] GRANT SQL vérifiés indépendamment des policies RLS.
- [ ] Rôles d'exécution non propriétaires, non superuser, NOBYPASSRLS.
- [ ] Identité fournisseur choisie ; issuer, audience et JWKS documentés.
- [ ] Tests de jetons invalides, expirés, mauvais issuer/audience et sujet incorrect.
- [ ] Secrets uniquement dans le gestionnaire de secrets serveur.
- [ ] Sauvegarde et restauration testées.

## Porte B — NYX INFINITY COMMAND
- [ ] Registre des programmes et des modules versionné.
- [ ] Hiérarchie parent-enfant validée (profondeur 1 à 100000, absence de cycles).
- [ ] Création paresseuse des nœuds ; pagination et limites de requêtes.
- [ ] Permissions par nœud et délégation bornée.
- [ ] Tâches idempotentes, corrélation, délais, annulation et journal d'audit.
- [ ] Limites de concurrence, budgets et protection contre les boucles d'agents.
- [ ] Tests d'autorisation et de charge sur les parcours hiérarchiques.

## Porte C — GHOST BUS STORIES
- [ ] Service Stories séparé, authentification réelle et accès DB sous rôle limité.
- [ ] Modèle de relations (abonnements/amis, blocs, communautés) défini.
- [ ] Visibilité public/abonnés/privé et modération testées sous RLS.
- [ ] API profil, publication, commentaires, réactions, flux et messagerie testées.
- [ ] Stockage média privé, validation des fichiers, quotas et suppression.
- [ ] Signalement, blocage, modération et mécanismes de sécurité.
- [ ] Appels vidéo, lives et monétisation uniquement après fournisseurs, consentement, protections et validation juridique/technique.

**PR #71 :** elle ne constitue que la frontière d'authentification/autorisation initiale. Elle indique qu'aucun fournisseur d'identité n'est encore choisi, qu'aucun endpoint CRUD ni service de production n'est déployé. La garder en brouillon jusqu'aux validations listées dans sa description.

## Porte D — GHOST BUS TRANSPORTS
- [ ] Import des réseaux, lignes, arrêts, calendriers et horaires avec provenance.
- [ ] Association ligne-arrêt et heures de passage représentées sans ambiguïté.
- [ ] Sources officielles et conditions d'utilisation documentées par opérateur.
- [ ] Flux temps réel réellement connecté et horodaté ; sinon affichage « temps réel indisponible ».
- [ ] Itinéraires et correspondances testés sur données réelles.
- [ ] Détection GHOST évaluée sur observations successives, avec confiance et faux positifs mesurés.
- [ ] Signalements communautaires séparés des données certifiées opérateur.
- [ ] Rétention, anonymisation et suppression des données de localisation définies.

## Porte E — Création, GEO et DEEP SEARCH
- [ ] Stockage privé des créations, quotas, antivirus/validation MIME et politiques de conservation.
- [ ] Tâches de rendu isolées, surveillées et annulables.
- [ ] Sources GEO avec licence, date, provenance et limites.
- [ ] Recherche avec citations et états VERIFIED / FALSE / PENDING justifiés.
- [ ] Pas de surveillance clandestine ni d'inférence sensible sur des personnes.

## Porte F — Application Android/PWA
- [ ] Nom affiché exact : Ghost Bus NYX AI.
- [ ] Identifiant package exact et stable : com.ghostbus.nyxai.
- [ ] Icône, splash screen, nom dans manifest et métadonnées harmonisés.
- [ ] Aucun ancien nom de produit dans l'interface, notifications, titres ou ressources visibles.
- [ ] URL backend et domaines autorisés cohérents ; CORS strict.
- [ ] Aucun secret dans le bundle web ou APK.
- [ ] Vérification permissions Android et justification de chaque permission.
- [ ] Tests installation propre, mise à jour, lancement à froid, reprise réseau et mode hors ligne.
- [ ] Signature de release contrôlée et sauvegarde sécurisée du keystore.
- [ ] APK testé sur appareil Android réel avant annonce de disponibilité.

## Porte G — Préproduction et lancement
- [ ] Tests unitaires, intégration, RLS, sécurité, charge et non-régression verts.
- [ ] Observabilité sans données personnelles inutiles.
- [ ] Procédure de rollback vérifiée.
- [ ] Politique confidentialité, conditions, suppression de compte et contacts support publiés.
- [ ] Revue de conformité des fonctions sociales, médias, géolocalisation et monétisation.
- [ ] Liste des capacités réellement actives publiée dans l'application.

## Règle de statut
Une porte est « validée » uniquement avec des preuves : commit, migration, workflow vert, résultat de test et environnement ciblé. Une case non testée reste non cochée. Aucun déploiement public ou achat de service n'est déclenché par cette checklist.
