# Ghost Bus NYX AI — backend indépendant

Ce service est séparé du serveur social historique SB13.

## Routes
- `GET /api/health` : santé du service.
- `GET /api/nyx/status` : état de configuration sans exposer de secret.
- `POST /api/nyx/chat` : conversation via l’API OpenAI Responses.

## Variables Render
- `OPENAI_API_KEY` : secret API, à saisir uniquement dans Render.
- `OPENAI_MODEL` : identifiant du modèle API autorisé sur le compte.
- `NYX_ALLOWED_ORIGINS` : origines web exactes autorisées, séparées par des virgules. Les origines Capacitor locales sont déjà prises en charge.

La clé n’est jamais envoyée au navigateur ou à l’APK. Les requêtes utilisent `store: false`, une limite de débit, une limite de taille et un délai maximal.

## Déploiement Render
Créer un Web Service depuis ce dépôt avec :
- Root Directory : `ghost-bus/backend`
- Build Command : `npm install --omit=dev`
- Start Command : `npm start`
- Health Check Path : `/api/health`

Le domaine généré par Render doit ensuite être injecté dans la configuration de l’application Ghost Bus avant de publier une APK. Ne supprimer aucun ancien service avant validation du nouveau.
