# Ghost Bus NYX AI

Ghost Bus NYX AI est une application de mobilité et de transports publics, avec NYX AI comme assistante centrale.

## Modules

- Préparation d'itinéraires et accès aux cartes.
- Signalement des anomalies de transport, notamment les événements « bus fantôme ».
- Historique des observations GPS soumises par les utilisateurs.
- Assistant NYX AI et architecture multi-moteur.
- Authentification et stockage avec Supabase, en complément du backend Render.

## Architecture

- **Application web** : `ghost-bus/www/`
- **API et traitements** : `ghost-bus/backend/`, hébergés sur Render.
- **Données et authentification** : Supabase Auth et PostgreSQL.
- **Android** : applicationId `com.ghostbus.nyxai`, nom affiché « Ghost Bus NYX AI ».

Render reste le serveur applicatif. Supabase complète l'architecture pour les comptes, les données et l'historique ; aucune migration destructive n'est prévue.

## Configuration Supabase

Consulter `ghost-bus/backend/SUPABASE_SETUP.md`. Les migrations doivent être exécutées dans l'ordre indiqué. La clé `SUPABASE_SERVICE_ROLE_KEY` doit rester exclusivement dans les variables secrètes du serveur Render ; elle ne doit jamais être intégrée au client web ou à l'APK.

## État fonctionnel

Les signalements et les observations GPS sont stockés dans les tables dédiées public.ghost_bus_reports et public.ghost_bus_observations après configuration des migrations et des variables d'environnement. Les tables transport existantes, notamment public.ghost_reports, restent intactes. Cela ne constitue pas un suivi automatique des véhicules. Les flux opérateurs officiels (GTFS-RT, SIRI ou SAEIV), les horaires temps réel et les alertes réseau doivent encore être connectés et validés avant de présenter ces données comme disponibles.

## Vérifications

La CI vérifie le code et la construction Android. Un APK généré par CI doit encore être installé et testé sur un téléphone réel avant d'être considéré comme validé.
