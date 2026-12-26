# GHOST BUS STORIES — Pilier indépendant

## Décision d’architecture

GHOST BUS STORIES est un pilier produit autonome de GHOST BUS NYX AI INFINITY. Il possède son interface, ses services applicatifs, son modèle de données, ses règles de sécurité et son cycle de livraison. Il reste connecté à NYX CENTRAL BRAIN par des contrats d’API explicites et des événements autorisés.

Cette spécification décrit la cible d’architecture. Elle ne signifie pas que les services, les bases de données ou les fonctions sociales sont déjà déployés.

## Principes non négociables

1. **Autonomie fonctionnelle** — Stories doit pouvoir publier, afficher et modérer ses contenus sans dépendre d’un appel synchrone à NYX pour chaque action.
2. **Frontières de données** — les données sociales appartiennent à Stories. Les autres piliers n’y accèdent pas directement dans la base.
3. **Contrats explicites** — les échanges avec NYX et les autres piliers passent par des API versionnées ou des événements documentés.
4. **Identité maîtrisée** — une identité de compte peut être partagée à l’échelle de la plateforme, mais les profils, préférences et autorisations propres à Stories restent dans son domaine.
5. **Sécurité par défaut** — authentification, autorisation côté serveur, contrôle d’accès par ressource, limitation de débit, validation des fichiers, journalisation et protection contre les abus.
6. **Évolutivité progressive** — commencer avec un service Stories modulaire et isolé, puis séparer les composants lorsque la charge et les besoins le justifient.
7. **Transparence d’état** — distinguer clairement prévu, développé, connecté et testé. Aucune fonction ne doit être annoncée comme opérationnelle avant vérification.

## Périmètre fonctionnel Stories

- Profils sociaux, paramètres et personnalisation.
- Publications texte, photos et vidéos.
- Stories éphémères avec durée de conservation et suppression explicites.
- Flux d’actualité, abonnements et relations communautaires.
- Réactions, commentaires, partage et signalements.
- Messagerie et appels, intégrés par étapes avec consentement et contrôles de confidentialité.
- Vidéos courtes et diffusion en direct, après mise en place de l’infrastructure média.
- Découverte, recherche, communautés et outils de création.
- Outils créateurs et monétisation, après définition des règles légales, de paiement, de modération et de lutte contre la fraude.

## Architecture logique

```text
GHOST BUS NYX AI INFINITY
|
+-- NYX CENTRAL BRAIN
|   +-- orchestration IA
|   +-- politiques et permissions
|   +-- appels aux capacités autorisées
|
+-- GHOST BUS STORIES (pilier autonome)
|   +-- Stories Web / Android UI
|   +-- Stories API
|   +-- domaine social et règles métier
|   +-- stockage médias Stories
|   +-- données Stories et index de recherche
|   +-- modération, sécurité et audit
|
+-- autres piliers (Transit, Creative, Geo, ...)
```

NYX CENTRAL BRAIN ne devient pas propriétaire des données sociales. Il reçoit uniquement le contexte minimal autorisé, via les interfaces Stories, pour les fonctions IA demandées par l’utilisateur.

## Services et responsabilités

| Composant | Responsabilité |
|---|---|
| Stories UI | Expérience sociale dédiée, accessible depuis l’application principale |
| Stories API | Point d’entrée authentifié, validation et autorisation |
| Social domain | Profils, publications, relations, réactions, commentaires et flux |
| Media service | Téléversement contrôlé, traitement, stockage et diffusion des médias |
| Messaging service | Conversations et pièces jointes, avec règles de confidentialité dédiées |
| Live service | Sessions de direct, diffusion et modération en temps réel |
| Trust & Safety | Signalements, modération, appels et protections anti-abus |
| Creator service | Statistiques, outils créateurs et monétisation encadrée |
| Events / integrations | Échanges versionnés avec NYX et les autres piliers |

Ces composants sont des frontières logiques. Ils ne nécessitent pas chacun un serveur séparé dès la première version.

## Données et isolation

Stories possède ses propres entités : profils Stories, publications, médias, stories éphémères, abonnements, réactions, commentaires, communautés, conversations, signalements, décisions de modération et statistiques créateurs.

- Prévoir un espace de données dédié (schéma Stories isolé ou base séparée selon les contraintes d’exploitation).
- Appliquer des politiques d’accès au niveau des lignes et vérifier les droits côté serveur.
- Les médias utilisent des espaces de stockage privés par défaut, avec URL temporaires et contrôles d’accès.
- Définir les durées de conservation, la suppression, l’export et les demandes liées aux données personnelles.
- Ne jamais exposer de clé privilégiée dans l’application Android ou le navigateur.
- Les autres piliers ne lisent pas directement les tables Stories.

## Connexion à NYX CENTRAL BRAIN

NYX fournit une intelligence et une orchestration facultatives, pas une dépendance obligatoire pour les opérations sociales de base.

Exemples de capacités accessibles par contrat :
- assistance à la rédaction et adaptation de contenu ;
- suggestions de découverte personnalisées, si l’utilisateur l’autorise ;
- aide à la traduction et à l’accessibilité ;
- assistance de modération avec décision humaine selon le niveau de risque ;
- recherche dans les contenus auxquels l’utilisateur a déjà accès.

Garde-fous :
- consentement et paramètres de confidentialité respectés ;
- minimisation des données envoyées à NYX ;
- permissions vérifiées par Stories avant chaque opération ;
- aucune action de publication, suppression, message ou paiement sans autorisation explicite appropriée ;
- journal d’audit des actions sensibles ;
- désactivation possible des fonctions IA sans interrompre le réseau social.

## Contrats d’intégration

- API REST versionnée sous un espace Stories dédié, par exemple `/api/stories/v1`.
- Jetons d’identité validés côté serveur ; les autorisations Stories restent spécifiques à chaque ressource.
- Événements documentés et versionnés (ex. `stories.post.published.v1`, `stories.content.reported.v1`).
- Événements idempotents, horodatés et sans données personnelles superflues.
- Aucun partage de tables ni dépendance à des identifiants internes non documentés.
- Les indisponibilités de NYX ne doivent pas empêcher la publication, la consultation ou la suppression des contenus Stories.

## Sécurité, confidentialité et modération

- Contrôle d’accès par utilisateur, ressource et action.
- Protection CSRF si cookies, validation stricte des entrées, encodage de sortie et défense contre injections.
- Limitation de débit et protections anti-spam, anti-usurpation et anti-bruteforce.
- Analyse des fichiers, limites de taille et de format, métadonnées EXIF traitées avec prudence.
- Paramètres de visibilité clairs : public, abonnés, communauté ou privé.
- Blocage, sourdine, signalement, recours et historique des décisions.
- Contrôles renforcés pour mineurs, contenus sensibles, directs et monétisation.
- Journalisation sans enregistrer inutilement le contenu privé ou les secrets.

## Plan de réalisation

### Phase 1 — Fondation
- Créer le domaine Stories, sa documentation, ses conventions API et son schéma de données isolé.
- Définir l’authentification, les rôles, les permissions et les politiques de conservation.
- Créer une interface Stories dédiée et un service API minimal.
- Ajouter tests unitaires, tests d’autorisation et contrôles CI.

### Phase 2 — Réseau social de base
- Profils, publications, photos, commentaires, réactions, abonnements et flux.
- Stockage média privé et règles de visibilité.
- Signalement, blocage et outils de modération initiaux.

### Phase 3 — Création et communauté
- Stories éphémères, vidéos courtes, communautés et découverte.
- Intégration progressive de NYX SOCIAL CREATIVE et GHOST CREATIVE STUDIO.

### Phase 4 — Temps réel
- Messagerie, appels et directs avec infrastructure dédiée, consentement et modération adaptés.

### Phase 5 — Créateurs et échelle
- Statistiques, monétisation, paiements et lutte contre la fraude.
- Mise à l’échelle des services selon les mesures réelles de charge.

## Critères d’acceptation

- Les fonctions sociales de base continuent de fonctionner lorsque NYX est indisponible.
- Les données Stories sont isolées des autres domaines et protégées par des tests d’accès.
- Un utilisateur ne peut lire, modifier ou supprimer que les ressources autorisées.
- Les intégrations NYX utilisent des contrats versionnés et des permissions minimales.
- Les médias privés ne sont pas accessibles sans autorisation.
- Les demandes de suppression et les durées de conservation sont testées.
- La CI vérifie syntaxe, tests, dépendances et contrôles de sécurité.
- Les statuts « développé », « connecté » et « testé » sont attribués uniquement sur preuves.

## Hors périmètre de cette première spécification

Cette étape ne déploie pas de réseau social complet, de diffusion vidéo mondiale, de paiements, de modération automatique parfaite ni de capacité illimitée. Ces fonctions nécessitent des implémentations, des fournisseurs, des coûts, des tests et des validations distincts.
