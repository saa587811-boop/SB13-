# Ghost Bus NYX AI — backend indépendant

Ce service est séparé du serveur historique. **NYX AI est l'identité et l'orchestrateur** ; les fournisseurs externes sont des moteurs techniques interchangeables.

## Routes
- `GET /api/health` : santé du service.
- `GET /api/nyx/status` : moteurs configurés (sans exposer les clés).
- `POST /api/nyx/chat` : conversation avec routage multi-moteurs et bascule séquentielle.

## Moteurs et variables Render

Configurer uniquement les secrets nécessaires dans Render. Ne jamais placer de clé dans le navigateur ou l'APK.

| Moteur | Variables |
|---|---|
| OpenAI | `OPENAI_API_KEY`, `OPENAI_MODEL` |
| Anthropic | `ANTHROPIC_API_KEY`, `ANTHROPIC_MODEL` |
| Google AI | `GOOGLE_AI_API_KEY`, `GOOGLE_AI_MODEL` |

- `NYX_ENGINE_ORDER=openai,anthropic,google` définit l'ordre de priorité et de bascule.
- `NYX_ALLOWED_ORIGINS` contient les origines web exactes autorisées, séparées par des virgules. Les origines Capacitor locales sont déjà prises en charge.
- `NYX_RATE_LIMIT` règle le nombre de demandes par fenêtre de cinq minutes et par adresse source (20 par défaut).

Un seul moteur configuré suffit pour démarrer. Les moteurs non configurés sont ignorés. Si un moteur échoue, NYX tente le suivant dans l'ordre configuré. Le statut indique les moteurs activés, sans révéler les secrets.

## Déploiement Render
Créer un Web Service depuis ce dépôt avec :
- Root Directory : `ghost-bus/backend`
- Build Command : `npm install --omit=dev`
- Start Command : `npm start`
- Health Check Path : `/api/health`
- Node : 18 ou supérieur

Le domaine Render doit ensuite être injecté dans la configuration de l'application Ghost Bus avant de publier une APK. Ne supprimer aucun ancien service avant validation du nouveau.

## Limites de sécurité et validation avant production

- Les limites de débit sont actuellement en mémoire et propres à chaque instance ; elles ne remplacent pas un quota partagé (Redis/Valkey) en déploiement multi-instance.
- CORS n'est pas une authentification. Une application mobile peut appeler l'API sans en-tête Origin ; ajouter une authentification utilisateur côté serveur avant d'exposer le chat publiquement.
- Les clés fournisseurs restent exclusivement dans les variables secrètes Render.
- Les conversations ne sont pas persistées volontairement par ce backend. Le paramètre `store: false` est utilisé pour OpenAI.
- Les horaires, positions et perturbations de transport ne sont pas fournis par ce backend : il ne faut pas les présenter comme des données temps réel tant que les sources opérateurs ne sont pas intégrées.
- Effectuer des tests d'intégration avec des clés de test, vérifier les quotas/coûts de chaque fournisseur et tester la bascule avant toute mise en production.

## Tests locaux
`npm test` exécute les tests unitaires du gestionnaire de moteurs sans appeler de fournisseur externe.
