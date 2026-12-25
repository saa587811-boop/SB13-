# Ghost Bus NYX AI — backend indépendant

Ce service est séparé du serveur historique. **NYX AI est l'identité et l'orchestrateur** ; les fournisseurs externes sont des moteurs techniques interchangeables.

## Routes
- `GET /api/health` : santé publique du service, sans détail sensible.
- `GET /api/nyx/status` : moteurs configurés et état du circuit breaker (jeton utilisateur requis).
- `POST /api/nyx/chat` : conversation multi-moteurs (jeton utilisateur requis).\n- `GET /api/nyx/modules` : lecture du registre central (jeton utilisateur requis).\n- `PATCH /api/nyx/modules` : mise à jour des statuts (compte administrateur du registre requis).

## Authentification obligatoire

Les routes NYX exigent un JWT utilisateur Supabase dans l'en-tête `Authorization: Bearer <token>`. Quand `SUPABASE_URL` est défini, le serveur vérifie la signature avec les clés JWKS du projet, l'émetteur, l'audience `authenticated` et l'expiration. Le mode HS256 historique reste uniquement comme mode de compatibilité si Supabase n'est pas configuré.

Variables :
- `NYX_JWT_SECRET` : secret aléatoire d'au moins 32 caractères, conservé dans Render.
- `NYX_JWT_ISSUER` : émetteur attendu (facultatif, recommandé).
- `NYX_JWT_AUDIENCE` : audience attendue (facultatif, recommandé).

**Important :** l'application mobile/web doit obtenir son jeton auprès du fournisseur d'identité choisi et l'envoyer à l'API. Ne jamais intégrer le secret JWT ni les clés des moteurs dans l'APK ou le navigateur. Sans secret serveur valide, les routes NYX refusent les requêtes.

### Contrat de raccordement de l'application

Le module `supabase-auth.js` installe `window.GHOST_BUS_NYX_AUTH` et fournit `getAccessToken()` à partir de la session Supabase active. Les paramètres publics du projet sont définis dans `supabase-config.js`. Le noyau `nyx-core.js` ajoute ensuite automatiquement l'en-tête Bearer aux appels de statut et de conversation. En l'absence de fournisseur ou de session valide, l'application affiche une erreur explicite et ne tente pas d'appeler une route protégée.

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
- `NYX_RATE_LIMIT` règle le nombre de demandes par fenêtre de cinq minutes et par identité/adresse source (20 par défaut).\n- `NYX_REGISTRY_ADMIN_SUBJECT` : UUID Supabase (`sub`) du compte autorisé à modifier les statuts du registre NYX.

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


## Signalements Ghost Bus et configuration Supabase

- `POST /api/ghost/reports` : crée un signalement après authentification Supabase, validation des champs et limitation de débit.
- Les signalements sont enregistrés par le backend Render avec la clé `SUPABASE_SERVICE_ROLE_KEY`, jamais depuis le navigateur.
- La clé publique Supabase et l'URL de l'API Render sont configurées dans `ghost-bus/www/supabase-config.js`.
- La procédure détaillée est décrite dans `SUPABASE_SETUP.md`.

La configuration d'un projet Supabase réel, les secrets Render et les essais sur un compte utilisateur restent des étapes opérateur avant la mise en service.
\n\n## Registre central des modules NYX\n\nExécuter également la migration `202612250003_nyx_module_registry.sql`. Le tableau de bord `nyx-module-center.html` lit les modules depuis Supabase via Render. Les statuts sont indépendants mais soumis à l’ordre Prévu → Développé → Connecté → Testé. La modification est réservée au compte dont l’UUID est défini dans `NYX_REGISTRY_ADMIN_SUBJECT`. Le registre est paginé par lot de 500 entrées ; le schéma accepte un catalogue pouvant grandir jusqu’à 100 000 capacités. Les neuf premières fiches sont un inventaire de départ, pas le catalogue complet.\n