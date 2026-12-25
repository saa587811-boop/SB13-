# Ghost Bus NYX AI — migration sécurisée des anciens identifiants

## État de cette étape

- L'identité visible de l'application reste **GHOST BUS NYX AI**.
- L'hôte Render historique `sb13-app.onrender.com` est conservé comme solution de repli tant que le nouveau backend n'est pas déployé et testé.
- Le client NYX accepte désormais une base API HTTPS configurable via `window.GHOSTBUS_NYX_API_BASE`. Cette valeur doit être définie avant le chargement de `nyx-core.js`.
- Le serveur accepte des origines CORS supplémentaires via `NYX_ALLOWED_ORIGINS`, une liste d'origines HTTPS séparées par des virgules. Les origines historiques et Capacitor restent autorisées pendant la transition.
- Identifiants Android indépendants : `applicationId`, namespace et identifiant Capacitor sont tous `com.ghostbus.nyxai`. L'ancienne application `com.sb13.app` reste installable séparément.
- Le cookie serveur `sb13_session` reste temporairement historique ; il ne détermine pas l'identité de l'application Android.

## Étapes obligatoires avant de retirer les références historiques

1. Créer et déployer le nouveau service backend Ghost Bus sur son domaine définitif.
2. Configurer `NYX_ALLOWED_ORIGINS` avec les origines exactes autorisées.
3. Définir `window.GHOSTBUS_NYX_API_BASE` vers le nouveau domaine dans la configuration web/Android.
4. Vérifier `/api/health`, `/api/nyx/status`, un échange réel avec NYX et les journaux serveur.
5. Pour les sessions, mettre en place une migration compatible : lecture temporaire de l'ancien cookie et du nouveau, émission coordonnée des deux cookies sur le même identifiant de session, puis tests de connexion/déconnexion et expiration. Ne retirer `sb13_session` qu'après confirmation de la migration.
6. Construire l'APK, vérifier son applicationId `com.ghostbus.nyxai`, installer en parallèle si nécessaire et tester ouverture, réseau et fonctions principales sur téléphone réel.

## Ce qui n'est pas fait ici

Aucun domaine Render n'est créé ou remplacé automatiquement, aucun secret d'hébergement n'est modifié, aucun cookie existant n'est invalidé, aucun package Android/namespace technique n'est renommé et aucune ancienne icône/fichier n'est supprimé sans inventaire et validation.
