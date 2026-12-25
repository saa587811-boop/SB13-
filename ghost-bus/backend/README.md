# Ghost Bus NYX AI — backend indépendant

Ce service est séparé du serveur historique. **NYX AI est l'identité et l'orchestrateur** ; les fournisseurs externes sont des moteurs techniques interchangeables.

## Routes
- `GET /api/health` : santé publique du service, sans détail sensible.
- `GET /api/nyx/status` : moteurs configurés et état du circuit breaker (jeton utilisateur requis).
- `POST /api/nyx/chat` : conversation multi-moteurs (jeton utilisateur requis).

## Authentification obligatoire

Les routes NYX exigent un JWT utilisateur signé en HS256 dans l'en-tête `Authorization: Bearer <token>`. Le serveur vérifie la signature, l'expiration, le sujet et, si configurés, l'émetteur et l'audience. Les jetons doivent être émis par un système d'identité de confiance ; ce backend ne fabrique pas de comptes ni de jetons.

Variables :
- `NYX_JWT_SECRET` : secret aléatoire d'au moins 32 caractères, conservé dans Render.
- `NYX_JWT_ISSUER` : émetteur attendu (facultatif, recommandé).
- `NYX_JWT_AUDIENCE` : audience attendue (facultatif, recommandé).

**Important :** l'application mobile/web doit obtenir son jeton auprès du fournisseur d'identité choisi et l'envoyer à l'API. Ne jamais intégrer le secret JWT ni les clés des moteurs dans l'APK ou le navigateur. Sans secret serveur valide, les routes NYX refusent les requêtes.

### Contrat de raccordement de l'application

Avant d'appeler l'API, le bootstrap de l'application doit installer un fournisseur d'identité dans `window.GHOST_BUS_NYX_AUTH` avec une méthode asynchrone `getAccessToken()` qui retourne un JWT utilisateur signé par le système d'identité configuré pour le backend. Le noyau `nyx-core.js` ajoute ensuite automatiquement l'en-tête Bearer aux appels de statut et de conversation. En l'absence de fournisseur ou de session valide, l'application affiche une erreur explicite et ne tente pas d'appeler une route protégée.

Ce contrat est volontairement une interface : aucun secret serveur, jeton statique ou clé fournisseur ne doit être embarqué dans le code web ou l'APK. Il reste nécessaire de choisir et configurer le fournisseur d'identité réel avant les tests de bout en bout.

## Moteurs et variables Render

Configurer uniquement les secrets nécessaires dans Render. Ne jamais placer de clé dans le navigateur ou l'APK.

| Moteur | Variables |
|---|---|
| OpenAI | `OPENAI_API_KEY`, `OPENAI_MODEL` |
| Anthropic | `ANTHROPIC_API_KEY`, `ANTHROPIC_MODEL` |
| Google AI | `GOOGLE_AI_API_KEY`, `GOOGLE_AI_MODEL` |

- `NYX_ENGINE_ORDER=openai,anthropic,google` définit l'ordre de préférence.
- `NYX_ALLOWED_ORIGINS` contient les origines web exactes autorisées, séparées par des virgules. Les origines Capacitor locales sont prises en charge ; elles ne remplacent jamais le JWT.
- `NYX_RATE_LIMIT` règle le nombre de demandes par fenêtre de cinq minutes et par identité/adresse source (20 par défaut).

## Routage intelligent et santé des moteurs

NYX privilégie l'ordre configuré, mais évite temporairement un moteur qui a accumulé deux échecs. Le circuit breaker reste ouvert pendant 30 secondes, puis le moteur redevient éligible. Une réponse réussie réinitialise son compteur. La bascule est séquentielle et les états sont conservés en mémoire par instance ; ce mécanisme n'est pas encore un routage global distribué.

## Déploiement Render

Créer un Web Service depuis ce dépôt avec :
- Root Directory : `ghost-bus/backend`
- Build Command : `npm install --omit=dev`
- Start Command : `npm start`
- Health Check Path : `/api/health`
- Node : 18 ou supérieur

Ajouter les variables JWT et les clés/modèles des moteurs dans les variables d'environnement Render. Le domaine Render doit ensuite être injecté dans la configuration de l'application Ghost Bus. Ne supprimer aucun ancien service avant validation du nouveau.

## Limites et prochaines intégrations

- La limitation de débit et l'état des circuits sont en mémoire et propres à chaque instance. Pour plusieurs instances, connecter un stockage partagé Redis/Valkey avant d'augmenter la capacité.
- L'émetteur de JWT doit être configuré et testé avec l'application ; la vérification HS256 ne remplace pas un fournisseur d'identité.
- Les conversations ne sont pas persistées volontairement par ce backend. `store: false` est utilisé pour OpenAI.
- Les horaires, positions et perturbations de transport ne sont pas fournis par ce backend : ne pas les présenter comme des données temps réel tant que les sources opérateurs officielles ne sont pas intégrées.
- Effectuer des tests d'intégration avec des clés autorisées, vérifier les quotas/coûts de chaque fournisseur et tester la bascule avant toute mise en production.

## Tests locaux

`npm test` exécute les tests unitaires sans appeler de fournisseur externe.
