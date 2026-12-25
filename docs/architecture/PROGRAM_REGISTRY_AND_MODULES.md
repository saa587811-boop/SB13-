# Registre des modules et programmes — GHOST BUS NYX AI INFINITY

Ce document est le catalogue fonctionnel de référence. Une entrée de catalogue n'implique pas que le programme soit codé ou déployé. Chaque programme doit avoir un propriétaire, une version, des dépendances, des permissions, des critères d'acceptation, des tests et un statut exact.

## Modules de premier niveau

| Clé logique | Nom produit | Responsabilité | Autonomie |
|---|---|---|---|
| nyx_central_brain | NYX CENTRAL BRAIN | Coordination, arbitrage, routage, mémoire autorisée | Service central |
| nyx_infinity_command | NYX INFINITY COMMAND | Hiérarchie de commande logique jusqu'à 100 000 niveaux | Plan de contrôle |
| nyx_brune | NYX BRUNE | Pilier d'assistance et de coordination | Agent/pilier |
| nyx_blonde | NYX BLONDE | Pilier d'assistance et de coordination | Agent/pilier |
| nyx_multi_agent | NYX MULTI-AGENT | Agents spécialisés, délégation et supervision | Orchestrateur |
| ghost_bus_stories | GHOST BUS STORIES | Réseau social mondial | Service autonome |
| nyx_social_creative | NYX SOCIAL CREATIVE | Création et adaptation de contenus sociaux | Service/agent créatif |
| ghost_bus_transport | GHOST BUS TRANSPORTS | Mobilité, horaires, itinéraires et anomalies | Service autonome |
| ghost_creative_studio | GHOST CREATIVE STUDIO ULTIMATE | Création, retouche et montage multimédia | Service autonome |
| nyx_deep_search | NYX DEEP SEARCH / SEARCH INFINITY | Recherche, vérification et provenance | Service partagé |
| nyx_geo_intelligence | NYX GEO INTELLIGENCE | Données géographiques et analyses spatiales | Service spécialisé |
| nyx_security | NYX SECURITY / GRAPHENE SHIELD | Sécurité, confidentialité, alertes et audit | Service transversal |
| nyx_self_improvement | NYX SELF-IMPROVEMENT | Mesure, propositions et validation d'améliorations | Gouvernance contrôlée |

## Contrats de dépendances

- Tous les modules peuvent utiliser les interfaces partagées de NYX CENTRAL BRAIN, mais gardent la propriété de leurs données métier.
- NYX INFINITY COMMAND dépend de NYX CENTRAL BRAIN, NYX MULTI-AGENT et NYX SECURITY.
- GHOST BUS STORIES dépend de NYX SOCIAL CREATIVE pour les fonctions créatives et de NYX SECURITY pour la protection ; il demeure un service, une interface et un domaine de données autonomes.
- GHOST BUS TRANSPORTS dépend de NYX GEO INTELLIGENCE pour les capacités cartographiques et de NYX SECURITY pour les comptes et signalements. Les flux opérateurs sont des intégrations externes explicites.
- GHOST CREATIVE STUDIO ULTIMATE dépend des services centraux partagés et des contrôles de sécurité des médias.
- NYX DEEP SEARCH et NYX GEO INTELLIGENCE échangent des références de sources, pas des données privées sans autorisation.
- NYX SELF-IMPROVEMENT dépend du cerveau central et de GRAPHENE SHIELD ; les changements de code/production restent soumis à revue humaine.

## Familles de programmes (catalogue cible de 100 000 entrées)

Le numéro de programme est un identifiant de catalogue, pas un niveau hiérarchique. Les plages ci-dessous sont réservées pour organiser le travail et peuvent être affinées sans casser les identifiants stables.

| Plage | Domaine | Exemples de familles |
|---|---|---|
| 00001–00999 | Commande et gouvernance | racine, niveaux, délégation, politiques, audit, budgets |
| 01000–01999 | Cerveau central | routage, contexte, mémoire, arbitrage, outils |
| 02000–02999 | NYX BRUNE | dialogue, tâches, coordination |
| 03000–03999 | NYX BLONDE | dialogue, tâches, coordination |
| 04000–04999 | Multi-agent | registre d'agents, planification, exécution, supervision |
| 05000–05999 | Stories | profils, publications, flux, relations, messages, communautés |
| 06000–06999 | Social Creative | formats, légendes, visuels, vidéos courtes, calendrier |
| 07000–07999 | Transports | réseaux, lignes, arrêts, horaires, itinéraires, GHOST, alertes |
| 08000–08999 | Creative Studio | import, retouche, timeline, effets, audio, rendu |
| 09000–09999 | Deep Search | recherche, recoupement, sources, statuts de vérification |
| 10000–10999 | GEO Intelligence | géocodage, couches, analyses, historique autorisé |
| 11000–11999 | Security / Graphene | identité, sessions, permissions, incidents, alertes |
| 12000–12999 | Self-Improvement | métriques, évaluations, propositions, tests, validation |
| 13000–99999 | Extensions | nouveaux pays, opérateurs, langues, intégrations, capacités |

Les plages sont une convention de classement, pas une promesse que chaque numéro correspondra à un composant autonome. Le registre est paginé et indexé ; il ne doit jamais charger les 100 000 entrées d'un coup.

## Champs requis pour toute nouvelle entrée

- `program_number` : entier unique de 1 à 100000.
- `program_key` : clé stable, minuscule, non réutilisée.
- `module_id` : module propriétaire.
- `purpose` : résultat attendu et limites.
- `status` : état de livraison normalisé.
- `version` : version sémantique ou version de contrat.
- `owner_agent_id` : responsable logique, si applicable.
- `permissions` : permissions minimales, scopes et opérations interdites.
- `dependencies` : dépendances explicites et versions minimales.
- `acceptance_criteria` : critères mesurables.
- `test_summary` : dernier résultat de tests avec référence de workflow/commit.
- `metadata` : provenance, documentation et notes non sensibles.

## Cycle de vie

1. Réserver la clé et le numéro.
2. Décrire le besoin, le propriétaire, les dépendances et les risques.
3. Définir les contrats API/événements et les critères d'acceptation.
4. Implémenter dans une branche dédiée avec migration si nécessaire.
5. Tester unitairement, en intégration, en sécurité et en non-régression.
6. Déployer d'abord en préproduction ; vérifier observabilité et restauration.
7. Passer à `active` uniquement après preuve de fonctionnement réel.
8. Déprécier avec migration et période de compatibilité, jamais par suppression silencieuse.

## Séparation des concepts

- **Niveau de commande** : position logique dans l'arbre de délégation (1–100000).
- **Programme** : capacité ou unité de travail inscrite au catalogue (1–100000).
- **Agent** : processus logiciel ayant une identité, un rôle et des permissions.
- **Tâche** : exécution ponctuelle ou récurrente d'un programme.
- **Module** : domaine fonctionnel autonome avec contrat et données propres.

Ces cinq concepts ne doivent pas être confondus dans le schéma ni dans l'interface.
