# Configuration Supabase — Ghost Bus NYX AI

Cette intégration conserve Render comme serveur/API et ajoute Supabase pour Auth et PostgreSQL. Aucun secret serveur ne doit être ajouté au dépôt, au navigateur ou à l'APK.

## 1. Projet Supabase raccordé

Le projet existant est ofppbymqbhkgohlsuvyd (région eu-west-1).
- URL : https://ofppbymqbhkgohlsuvyd.supabase.co
- La clé publique publishable est déjà configurée dans ghost-bus/www/supabase-config.js.
- Ne jamais copier une clé service_role dans le code client.

Le schéma existant contient déjà public.ghost_reports et plusieurs tables transport. Les nouvelles tables de cette intégration sont donc isolées sous les noms ghost_bus_reports et ghost_bus_observations afin de ne pas modifier ni casser les tables existantes.

## 2. Migrations

Exécuter les migrations dans l'ordre après les migrations NYX déjà présentes :
1. supabase/migrations/20261226110000_ghost_bus_reports.sql
2. supabase/migrations/20261226110100_ghost_bus_gps_history.sql
3. supabase/migrations/20261226110200_ghost_bus_report_fk_index.sql

Elles créent les tables dédiées, activent RLS et n'autorisent la lecture qu'aux lignes du compte propriétaire. Les insertions passent par le backend Render authentifié, qui utilise la clé serveur.

## 3. Configuration de l'application

Dans ghost-bus/www/supabase-config.js, vérifier :
- url : URL HTTPS du projet Supabase.
- anonKey : clé publique publishable uniquement.
- apiBase : https://ghost-bus-nyx-ai.onrender.com.

## 4. Variables privées sur Render

Service Render : ghost-bus-nyx-ai (racine ghost-bus/backend).

Variables nécessaires :
- SUPABASE_URL=https://ofppbymqbhkgohlsuvyd.supabase.co
- SUPABASE_SERVICE_ROLE_KEY : clé secrète service role du projet, à saisir dans les variables secrètes Render uniquement.
- NYX_ALLOWED_ORIGINS : doit inclure exactement https://ghost-bus-nyx-interface.onrender.com, sans supprimer les autres origines déjà nécessaires.
- NYX_JWT_SECRET : secret historique conservé pour le mode de compatibilité ; lorsque SUPABASE_URL est défini, les sessions Supabase sont vérifiées par JWKS.

Ne pas publier ni envoyer la clé service role dans GitHub, dans cette documentation, dans le navigateur ou dans l'APK. Le service Render doit redémarrer après ajout des variables.

Le serveur vérifie les JWT Supabase via le JWKS du projet, l'émetteur, l'audience authenticated et l'expiration. Le projet doit conserver une méthode de signature asymétrique compatible avec JWKS.

## 5. Contrôles de bout en bout

- Vérifier que GET /api/health répond sur le service Render.
- Créer un compte de test, confirmer l'e-mail si demandé, se connecter puis se déconnecter.
- Tester l'accès NYX avec une session valide et le refus sans jeton.
- Envoyer un signalement test et vérifier la ligne dans public.ghost_bus_reports.
- Envoyer une observation test à POST /api/ghost/observations avec un jeton utilisateur ; vérifier sa présence dans public.ghost_bus_observations.
- Vérifier que deux comptes différents ne peuvent pas lire les données de l'autre.
- Lancer tous les contrôles GitHub Actions et installer l'APK sur un appareil Android réel.

## Limites connues

Les signalements et observations GPS soumis par les utilisateurs sont enregistrables après configuration des migrations et variables Render. Cela ne constitue pas un suivi GPS automatique des véhicules. Les flux opérateurs GTFS-RT/SAEIV, les horaires temps réel, les alertes réseau et les conversations NYX persistées ne sont pas activés par cette PR. Les sources opérateurs devront être connectées côté serveur et validées avant de pouvoir être considérées comme officielles.
