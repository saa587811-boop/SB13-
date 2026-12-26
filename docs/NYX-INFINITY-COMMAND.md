# NYX INFINITY COMMAND
## Spécification d’architecture — GHOST BUS NYX AI INFINITY

**Statut :** spécification initiale à intégrer et valider avant implémentation.  
**Rôle :** plan de commande, d’orchestration et de gouvernance global de l’écosystème NYX.

## 1. Objectif

NYX INFINITY COMMAND est le plan de pilotage global de GHOST BUS NYX AI INFINITY. Il coordonne les assistantes, le cerveau central, les agents spécialisés et les modules applicatifs. Il fournit un point de contrôle cohérent, observable, sécurisé et évolutif.

Les « 100 000 niveaux » désignent une capacité logique de hiérarchisation et de délégation. Ils ne signifient pas que 100 000 agents, processus ou fonctions doivent être créés au démarrage. Les niveaux sont générés et utilisés à la demande, selon les besoins réels.

## 2. Les quatre piliers

1. **NYX BRUNE** — interface d’assistance conversationnelle et incarnée ; reçoit les demandes, dialogue avec l’utilisateur et présente les résultats.
2. **NYX BLONDE** — seconde interface d’assistance ; peut collaborer, effectuer une contre-vérification et prendre le relais selon les règles de disponibilité.
3. **NYX CENTRAL BRAIN** — noyau de coordination : contexte autorisé, planification, arbitrage, routage vers les moteurs compatibles et synthèse des résultats. Il ne doit pas être confondu avec un fournisseur de modèle externe.
4. **NYX MULTI-AGENT** — agents spécialisés et isolés, affectés à des tâches délimitées : transport, recherche, cartographie, sécurité, création, diagnostic, etc.

Les deux assistantes partagent les services centraux autorisés ; elles ne doivent pas créer des mémoires contradictoires ou contourner les permissions du cerveau central.

## 3. Modèle des 100 000 niveaux

La hiérarchie est une structure logique à profondeur et granularité configurables :

- Niveau de gouvernance : objectifs, politiques, limites et priorités globales.
- Niveau de domaine : grandes familles fonctionnelles.
- Niveau de module : capacités applicatives.
- Niveau de mission : résultat attendu et critères de réussite.
- Niveau de tâche : unité de travail attribuable.
- Niveau de sous-tâche : étapes atomiques et dépendances.
- Niveau d’exécution : appels d’outils, traitements et opérations.
- Niveau de contrôle : validation, preuve, journalisation et gestion d’erreur.

Chaque nœud de commande possède au minimum : identifiant, parent, domaine, objectif, propriétaire/agent responsable, permissions requises, priorité, état, dépendances, limites de temps/coût, résultat attendu et traces d’audit. La profondeur effective est déterminée par les besoins ; aucune profondeur artificielle n’est imposée.

## 4. Cycle de pilotage

1. Recevoir une demande et vérifier l’identité/contexte disponibles.
2. Classer le domaine, la priorité et le niveau de risque.
3. Vérifier les permissions et les données accessibles.
4. Décomposer la demande en mission, tâches et sous-tâches.
5. Sélectionner l’agent et le moteur compatibles.
6. Exécuter dans un périmètre limité, avec délais et budgets.
7. Contrôler les résultats, les sources et les critères de réussite.
8. Demander une confirmation humaine avant les actions sensibles ou irréversibles.
9. Présenter le résultat, enregistrer les traces utiles et clôturer la mission.

## 5. Règles de gouvernance et de sécurité

- Principe du moindre privilège : chaque agent ne reçoit que les droits nécessaires à sa tâche.
- Cloisonnement des agents, des secrets, des sessions et des données personnelles.
- Validation humaine pour les paiements, suppressions, publications, changements de permissions, déploiements et autres actions à impact important.
- Aucun agent ne peut augmenter ses propres droits, désactiver les journaux ou modifier les règles de gouvernance.
- Les modifications du système passent par une proposition, des tests, une revue et un déploiement contrôlé ; pas d’auto-modification libre du code en production.
- Toute action doit être traçable : demande, décision de routage, agent, outils, résultat, erreurs et approbations.
- Prévoir arrêt d’urgence, révocation de jetons, limites de concurrence, quotas, délais, reprise et mode dégradé.
- Les données de mémoire sont soumises à des règles de consentement, de rétention et de suppression.

## 6. États normalisés d’une mission

`RECEIVED` → `PLANNED` → `AUTHORIZED` → `RUNNING` → `VERIFYING` → `COMPLETED`

États alternatifs : `NEEDS_APPROVAL`, `BLOCKED`, `FAILED`, `CANCELLED`, `RETRYING`.

Une mission n’est `COMPLETED` que si ses critères de réussite sont vérifiés. Une réponse incertaine doit rester explicitement marquée comme telle.

## 7. Contrats entre composants

- **Command Router** : reçoit et distribue les missions.
- **Policy & Permission Engine** : applique les rôles, autorisations et règles de risque.
- **Planner** : produit le graphe de tâches et leurs dépendances.
- **Agent Registry** : décrit les agents disponibles, leurs compétences, versions et états de santé.
- **Model/Engine Router** : choisit un moteur compatible selon capacité, disponibilité, coût et politique ; les fournisseurs restent interchangeables.
- **Execution Runtime** : exécute les tâches dans des environnements isolés.
- **Verification Service** : contrôle cohérence, preuves, sources et critères.
- **Audit & Observability** : conserve les événements et métriques utiles.
- **Human Approval Gateway** : recueille les confirmations nécessaires.
- **Emergency Controls** : arrêt, révocation et mise en quarantaine.

Ces contrats sont des frontières d’architecture à implémenter progressivement ; leur présence dans cette spécification ne signifie pas que les services existent déjà dans l’application.

## 8. Indicateurs de pilotage

Suivre notamment : taux de réussite vérifiée, taux d’échec et de reprise, latence, coût par mission, erreurs de routage, escalades humaines, incidents de permission, disponibilité des agents et satisfaction utilisateur. Ne jamais optimiser la vitesse au détriment de la sécurité ou de la fiabilité.

## 9. Plan d’intégration recommandé

1. Définir les contrats, schémas de mission et permissions.
2. Construire un orchestrateur minimal avec quelques agents réellement utiles.
3. Ajouter journalisation, vérification, quotas et approbations.
4. Relier progressivement NYX BRUNE, NYX BLONDE et les modules existants.
5. Tester les pannes, conflits, abus de permissions et reprises.
6. Étendre la hiérarchie logique jusqu’à la capacité cible de 100 000 niveaux, uniquement lorsque la charge et les usages le justifient.

## 10. Critères d’acceptation

- Une demande peut être suivie de bout en bout avec un identifiant de mission.
- Chaque tâche possède un responsable, un état et des permissions explicites.
- Un agent ne peut pas appeler un outil non autorisé.
- Les actions sensibles exigent une approbation explicite.
- Les résultats non vérifiés ne sont pas présentés comme certains.
- Les pannes d’un agent n’arrêtent pas automatiquement toute la plateforme.
- Les événements importants sont consultables dans l’audit.
- La capacité de hiérarchie est testée sans créer artificiellement 100 000 agents.

---
**Principe directeur :** NYX INFINITY COMMAND coordonne l’ensemble ; NYX CENTRAL BRAIN raisonne et arbitre ; NYX BRUNE et NYX BLONDE incarnent l’assistance ; NYX MULTI-AGENT exécute les missions spécialisées. La gouvernance et les autorisations s’appliquent à tous les piliers.
