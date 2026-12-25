# Ghost Bus NYX AI — backend indépendant

Ce service est séparé du serveur historique. **NYX AI est l'identité et l'orchestrateur** ; les fournisseurs externes sont des moteurs techniques interchangeables.

## Routes
- `GET /api/health` : santé publique du service, sans détail sensible.
- `GET /api/nyx/status` : moteurs configurés et état du circuit breaker (jeton utilisateur requis).
- `POST /api/nyx/chat` : conversation multi-moteurs (jeton utilisateur requis).

## Authentification obligatoire — Supabase Auth

Les routes NYX exigent un jeton d'accès utilisateur Supabase dans l'en-tête `Authorization: Bearer <token>`. Le backend valide chaque jeton auprès de l'endpoint officiel `/auth/v1/user` du projet Supabase. Cette validation fonctionne avec les jetons HS256 historiques comme avec les clés de signature asymétriques (par exemple ES256), sans maintenir un secret de signature JWT dans Render.

Variables obligatoires dans Render :
- `SUPABASE_URL` : URL HTTPS du projet Supabase (ex. `https://<project-ref>.supabase.co`).
- `SUPABASE_PUBLISHABLE_KEY` : clé publique `sb_publishable_...` du projet. Pour compatibilité avec les anciens projets, `SUPABASE_ANON_KEY` est également accepté.

Utiliser uniquement une clé publishable/anon côté client et pour cette vérification. **Ne jamais utiliser ni exposer `service_role`, une clé secrète `sb_secret_...`, ou le secret de signature JWT.** Aucun de ces secrets ne doit être placé dans l'APK ou dans le navigateur.

Le backend refuse les jetons invalides/expirés, échoue fermé si Supabase Auth est indisponible et applique un délai maximal de vérification de 8 secondes. L'identifiant utilisateur retourné par Supabase sert à isoler la limitation de débit.

### Contrat de raccordement de l'application

Le bootstrap de l'application doit installer `window.GHOST_BUS_NYX_AUTH` avec une méthode asynchrone `getAccessToken()` qui retourne le jeton d'accès de la session Supabase active (et non le refresh token). Le noyau `nyx-core.js` ajoute automatiquement l'en-tête Bearer aux appels de statut et de conversation. Le fournisseur d'identité côté application doit gérer le renouvellement de session avec Supabase Auth. En l'absence de session valide, l'API refuse l'accès.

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
- Le raccordement du client Supabase Auth au bootstrap de l'application et les tests de bout en bout restent à effectuer.
- Les conversations ne sont pas persistées volontairement par ce backend. `store: false` est utilisé pour OpenAI.
- Les horaires, positions et perturbations de transport ne sont pas fournis par ce backend : ne pas les présenter comme des données temps réel tant que les sources opérateurs officielles ne sont pas intégrées.
- Effectuer des tests d'intégration avec des clés autorisées, vérifier les quotas/coûts de chaque fournisseur et tester la bascule avant toute mise en production.

## Tests locaux

`npm test` exécute les tests unitaires sans appeler de fournisseur externe.
