# Configuration Supabase — Ghost Bus NYX AI

Cette intégration conserve Render comme serveur/API et ajoute Supabase pour Auth et PostgreSQL. Aucun secret serveur ne doit être ajouté au dépôt, au navigateur ou à l'APK.

## 1. Créer le projet Supabase

1. Créer un projet dans le tableau de bord Supabase.
2. Copier l'URL HTTPS du projet et sa clé publique (publishable ou anon).
3. Dans SQL Editor, exécuter les migrations dans l’ordre : `supabase/migrations/202612250001_ghost_reports.sql`, puis `supabase/migrations/202612250002_ghost_gps_history.sql`, puis `supabase/migrations/202612250003_nyx_module_registry.sql`.

## 2. Configurer l'application

Dans `ghost-bus/www/supabase-config.js`, remplacer les trois exemples :
- `url` : URL HTTPS du projet Supabase.
- `anonKey` : clé publique uniquement.
- `apiBase` : URL HTTPS réelle du Web Service Render qui héberge `ghost-bus/backend`.

La clé `service_role` ne doit jamais apparaître dans ce fichier.

## 3. Variables privées sur Render

Ajouter dans le service Render du backend :
- `SUPABASE_URL` : même URL Supabase.
- `SUPABASE_SERVICE_ROLE_KEY` : clé privée service role, uniquement dans les variables secrètes Render.
- `NYX_ALLOWED_ORIGINS` : origines web exactes autorisées, séparées par des virgules.\n- `NYX_REGISTRY_ADMIN_SUBJECT` : UUID `sub` du compte Supabase autorisé à modifier les statuts du registre (lecture accessible à tout compte authentifié).

Le projet Supabase doit utiliser une signature JWT asymétrique compatible avec son endpoint JWKS. Le serveur attend l'audience `authenticated`.

## 4. Contrôles avant mise en service

- Confirmer que le domaine Render correspond au service réellement déployé.
- Vérifier que le service Render démarre et que `GET /api/health` répond.
- Créer un compte de test, confirmer l'e-mail si demandé, se connecter puis se déconnecter.
- Tester l'accès NYX avec une session valide et le refus sans jeton.
- Envoyer un signalement test et vérifier la ligne dans `public.ghost_reports`.
- Envoyer une observation test à `POST /api/ghost/observations` avec un jeton utilisateur ; vérifier sa présence dans `public.ghost_observations`.
- Vérifier les coordonnées, l'horodatage, la ligne, le réseau et le statut d'observation dans l'historique.
- Vérifier qu'un utilisateur ne peut lire que ses propres signalements.\n- Vérifier `GET /api/nyx/modules` avec un compte authentifié.\n- Configurer `NYX_REGISTRY_ADMIN_SUBJECT`, puis tester `PATCH /api/nyx/modules` avec ce compte et vérifier le refus pour un autre compte.\n- Vérifier que les statuts respectent l’ordre Prévu → Développé → Connecté → Testé.
- Lancer tous les contrôles GitHub Actions et tester l'APK sur un appareil Android.

## Limites connues

Les observations GPS soumises par les utilisateurs et leur historique sont pris en charge après exécution de la seconde migration. Cela ne constitue pas un suivi GPS automatique des véhicules. Les flux opérateurs GTFS-RT/SAEIV, les horaires temps réel, les alertes réseau et les conversations NYX persistées ne sont pas activés par cette PR. Les sources opérateurs devront être connectées côté serveur et validées avant de pouvoir être considérées comme officielles.
