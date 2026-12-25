# GHOST BUS NYX AI INFINITY — Architecture directrice

**Statut :** architecture de référence — les éléments décrits ne sont pas réputés implémentés tant que leur statut de livraison et leurs tests ne sont pas validés.  
**Nom produit :** GHOST BUS NYX AI. Le nom historique du dépôt ne doit pas apparaître dans l'interface, le nom Android, les écrans ou les communications produit.  
**Objectif :** stabiliser les contrats entre modules avant d'étendre l'application Android.

## 1. Principes non négociables

1. **Modularité réelle :** chaque grand pilier possède une responsabilité, une interface et des données délimitées. Les modules peuvent évoluer séparément.
2. **Cerveau central sans monolithe :** NYX CENTRAL BRAIN coordonne, arbitre et fournit les services communs ; il ne devient pas propriétaire de toutes les données métier.
3. **Séparation des données :** chaque domaine reste maître de ses données. Les échanges passent par des API versionnées ou des événements documentés.
4. **Sécurité par défaut :** moindre privilège, authentification vérifiée côté serveur, RLS sur les données privées, secrets exclusivement côté serveur, journalisation des actions sensibles.
5. **Pas de promesse fictive :** une interface, un catalogue ou un prototype ne constitue pas un service opérationnel. Les flux transport temps réel, l'IA, les appels, les lives, la monétisation et les données externes doivent être réellement connectés et testés.
6. **Évolution sans refonte :** contrats API versionnés, migrations réversibles quand possible, compatibilité ascendante, tests de non-régression et registre des capacités.
7. **Autonomie contrôlée :** NYX SELF-IMPROVEMENT peut proposer et tester des changements ; aucune modification autonome non revue du code, des permissions ou de la production.

## 2. Vue d'ensemble

- **NYX INFINITY COMMAND :** plan de commande hiérarchique logique jusqu'à 100 000 niveaux.
- **NYX CENTRAL BRAIN :** raisonnement, orchestration, mémoire autorisée, routage et arbitrage.
- **NYX BRUNE :** pilier d'assistance et de coordination spécialisé.
- **NYX BLONDE :** pilier d'assistance et de coordination spécialisé.
- **NYX MULTI-AGENT :** exécution distribuée par agents spécialisés, avec limites et permissions.
- **GHOST BUS STORIES :** réseau social autonome, relié au cerveau central par contrats partagés.
- **GHOST BUS TRANSPORTS :** mobilité et informations de transport.
- **GHOST CREATIVE STUDIO ULTIMATE / NYX SOCIAL CREATIVE :** création et adaptation multimédia.
- **NYX GEO INTELLIGENCE :** données géographiques et analyses spatiales autorisées.
- **NYX DEEP SEARCH / SEARCH INFINITY :** recherche, comparaison et vérification de sources.
- **NYX SECURITY / GRAPHENE SHIELD :** sécurité, confidentialité, détection et réponse.
- **NYX SELF-IMPROVEMENT :** mesure, propositions, tests et validation des améliorations.

## 3. Commande à 100 000 niveaux

La cible architecturale est **100 000 niveaux logiques**, pas 100 000 processus, agents actifs ou tables SQL.

- Chaque nœud possède un identifiant stable, une clé, un niveau (1 à 100 000), un parent facultatif, un pilier, une responsabilité, un statut, des permissions et des métadonnées versionnées.
- Les nœuds sont créés à la demande (lazy provisioning). On ne pré-remplit pas 100 000 lignes sans besoin réel.
- Le niveau 1 porte la direction générale. Les niveaux 2 organisent les quatre piliers : NYX BRUNE, NYX BLONDE, NYX CENTRAL BRAIN, NYX MULTI-AGENT.
- Les niveaux suivants décomposent les domaines, capacités, équipes logiques, agents, tâches et contrôles.
- Les limites de profondeur, cycles parent-enfant, délégations, budgets, délais, concurrence et permissions sont validés par le serveur.
- Les tâches sont idempotentes quand possible, traçables et soumises à des limites de ressources.
- Toute action à effet externe ou sensible exige une autorisation explicite adaptée.

Le registre des programmes peut contenir jusqu'à 100 000 entrées numérotées. Un programme est un élément de catalogue tant que son code, ses dépendances, ses tests, son propriétaire et son déploiement ne sont pas validés.

## 4. Contrats inter-modules

- Les appels synchrones utilisent des API versionnées, authentifiées et documentées.
- Les traitements différés utilisent des événements avec identifiant, version de schéma, horodatage, producteur, corrélation, clé d'idempotence et politique de rétention.
- Un module ne lit pas directement les tables privées d'un autre module.
- Les événements peuvent être rejoués sans produire de doublons.
- Les erreurs sont explicites : indisponible, non autorisé, donnée absente, source non vérifiée, tâche en attente.
- Les données partagées sont minimisées ; aucune localisation précise ni donnée privée n'est diffusée par défaut.

## 5. Domaines fonctionnels

### GHOST BUS STORIES
Service, interface et stockage propres. Fonctions cibles : profils et apparence personnalisables, publications, photos, vidéos courtes, stories éphémères, flux, abonnements/amis, réactions, commentaires, messagerie, découverte, communautés, modération, outils créateurs, appels vidéo, diffusion en direct et monétisation. Les appels, lives et paiements restent désactivés tant que les fournisseurs, protections, conformité et tests ne sont pas validés. NYX SOCIAL CREATIVE fournit des capacités créatives sans absorber le domaine Stories.

### GHOST BUS TRANSPORTS
Bus, métro, tram, train et bateau ; lignes, arrêts, horaires, itinéraires, correspondances, perturbations et positions véhicules si un flux opérateur autorisé existe. Commencer par Lyon/TCL, étendre ensuite à la France puis à l'international. Détection « GHOST » : comparer des observations successives fiables (GTFS-RT, SAEIV ou source opérateur autorisée) avec le service prévu ; classer l'anomalie avec niveau de confiance et source. Les signalements communautaires sont clairement distingués des données opérateur. Pas de télémétrie inventée. Le panneau d'informations sur les amendes est hors périmètre.

### Création
GHOST CREATIVE STUDIO ULTIMATE gère les projets et tâches photo/vidéo, retouche, montage, effets, transitions, ralenti, synchronisation audio et exports. NYX SOCIAL CREATIVE adapte les contenus aux formats sociaux. Les fichiers sont stockés dans un espace privé avec contrôle d'accès, quotas, antivirus/validation de type et politique de conservation.

### GEO INTELLIGENCE et DEEP SEARCH
Sources ouvertes et autorisées, provenance, date, licence, couverture et limites documentées. Les analyses géographiques respectent la vie privée et n'offrent pas de surveillance clandestine de personnes. Les réponses de recherche distinguent VERIFIED / FALSE / PENDING et exposent les sources ; l'absence de preuve n'est pas présentée comme une preuve.

### Sécurité et amélioration
GRAPHENE SHIELD couvre comptes/données, médias/messages, GPS, caméra/micro, réseau, détection d'incidents et alertes. Les permissions appareil restent explicites et révocables. SELF-IMPROVEMENT mesure les performances, propose des correctifs, exécute des tests isolés et soumet les changements à revue avant déploiement.

## 6. Identité, données et infrastructure

- Choisir et documenter un fournisseur d'identité unique avant d'ouvrir les routes Stories protégées.
- Les JWT sont vérifiés côté serveur (issuer, audience, signature, expiration, algorithme et sujet).
- Les connexions PostgreSQL applicatives utilisent des rôles non propriétaires, non superuser et sans BYPASSRLS.
- RLS et GRANT sont vérifiés ensemble ; une policy ne remplace pas un privilège SQL.
- Les clés de service et clés fournisseurs ne sont jamais intégrées au client Android/PWA.
- Les médias utilisent des buckets privés et des URLs signées courtes si nécessaire.
- Les journaux excluent mots de passe, jetons, secrets et contenu privé inutile.
- Sauvegardes, restauration testée, migrations suivies et stratégie de rétention sont obligatoires avant production.

## 7. Application Android/PWA

L'application est une coque cliente versionnée qui consomme les API des modules. Elle ne contient pas les secrets fournisseurs et ne doit pas être couplée aux schémas SQL internes. Les capacités indisponibles affichent un état honnête (prévu, en test, indisponible) plutôt qu'un faux statut connecté.

Identité visible obligatoire : **Ghost Bus NYX AI**. Identifiant Android retenu sur la branche examinée : `com.ghostbus.nyxai`. Avant APK final : vérifier nom, icône, identifiant, signature, permissions, URL de production, démarrage à froid, connexion, stockage, mise à jour et installation sur appareil réel.

## 8. États de livraison normalisés

- `planned` : idée approuvée, pas encore conçue.
- `designed` : contrat et critères définis.
- `development` : implémentation en cours.
- `testing` : tests en cours.
- `active` : tests acceptés et déploiement vérifié.
- `paused` : suspendu.
- `deprecated` : retiré avec plan de migration.

Ne jamais déclarer `active` sur la seule présence d'une ligne de catalogue ou d'une maquette.

## 9. Ordre de réalisation et portes de sortie

1. **Fondations et sécurité :** schéma, RLS/GRANT, identité, rôles, secrets, migrations, sauvegardes.
2. **Contrats NYX :** registre des programmes, hiérarchie, permissions, tâches, événements, audit et limites.
3. **Services autonomes :** Stories et Transports avec API propres et tests d'intégration.
4. **Capacités partagées :** recherche, GEO, création, notifications, mémoire autorisée.
5. **Client unifié :** interface cohérente, états honnêtes, navigation et gestion des erreurs.
6. **Préproduction :** tests sécurité, charge, accessibilité, sauvegarde/restauration, observabilité.
7. **APK final :** identité vérifiée, build reproductible, signature, tests sur appareil réel et procédure de mise à jour.

Chaque étape doit passer ses critères avant que la suivante soit considérée terminée. Les changements de schéma passent par migrations versionnées et PR ; aucune modification directe de production non traçable.

## 10. État de départ constaté

La base Supabase contient un socle de 25 tables avec RLS activée, 13 modules au catalogue, 13 programmes de catalogue, 5 nœuds de hiérarchie initiale et 16 liens de dépendance. Cela représente une fondation, pas une plateforme complète. Le dépôt possède encore des éléments hérités dans le serveur principal et le package npm ; le nettoyage et l'intégration Supabase doivent être réalisés par étapes. La PR Stories API #71 reste un brouillon et précise qu'aucun fournisseur d'identité n'est encore sélectionné/configuré. Ne pas la présenter comme service déployé.

---
Dernière révision : 2026-12-25.
