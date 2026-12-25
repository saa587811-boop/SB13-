# Configuration du moteur NYX avec OpenAI

Le serveur Ghost Bus NYX AI expose :
- `GET /api/nyx/status` : indique si le moteur distant est configuré, sans révéler de secret.
- `POST /api/nyx/chat` : transmet une conversation courte à l’API OpenAI Responses.

## Variables d’environnement du serveur

Configurer sur l’hébergeur, dans les variables secrètes du service qui exécute `server.js` :

- `OPENAI_API_KEY` : clé API du projet OpenAI. Secret obligatoire.
- `OPENAI_MODEL` : facultatif ; valeur par défaut `gpt-6.3-astra`.

Ne jamais mettre la clé dans GitHub, dans un fichier du dépôt, dans le navigateur ou dans l’APK. Ne pas la transmettre dans une conversation.

L’APK charge désormais ses fichiers HTML/JS depuis ses propres assets Android et appelle le backend hébergé à l’adresse configurée dans `ghost-bus/www/nyx-core.js`. Les routes NYX autorisent uniquement les appels CORS nécessaires à cette API sans cookie ; l’endpoint de chat reste limité en débit.

Après configuration, redémarrer/redéployer le service puis vérifier `GET /api/nyx/status`. La réponse doit indiquer `configured: true`. Un appel de chat réel reste nécessaire pour valider l’accès, les crédits et les permissions du projet API.

## Protection intégrée

- clé lue uniquement depuis l’environnement serveur ;
- limite de 20 messages par adresse IP sur 5 minutes ;
- maximum 12 messages d’historique, 4 000 caractères par message et 12 000 caractères au total ;
- délai réseau de 45 secondes ;
- messages d’erreur sans divulguer la clé ;
- les informations de transport en direct ne sont jamais inventées : elles restent indisponibles tant que les flux opérateurs ne sont pas branchés.

L’API Responses et l’authentification Bearer sont documentées par OpenAI : https://developers.openai.com/api/reference/overview/ et https://developers.openai.com/api/reference/resources/responses/methods/create
