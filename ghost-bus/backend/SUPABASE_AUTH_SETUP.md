# Configuration de Supabase Auth pour NYX GO

Cette branche prépare la connexion e-mail / mot de passe de NYX GO et la validation des sessions par Supabase Auth.

## Variables du backend Render

Sur le service backend existant, conserver `SUPABASE_URL` et ajouter :

- `SUPABASE_PUBLISHABLE_KEY` : la clé publique `sb_publishable_...` du projet Supabase existant.

La clé publishable est destinée aux clients publics. Ne jamais mettre une clé `service_role`, une clé secrète Supabase, un mot de passe de base de données ou une clé de fournisseur IA dans l'application Android ou dans le JavaScript public.

Le backend valide chaque jeton utilisateur auprès de `/auth/v1/user`. Il ne suppose pas que les jetons sont signés en HS256 et ne fait confiance ni au rôle ni aux droits contenus dans `user_metadata`.

## Réglages Auth à vérifier dans Supabase

Avant d'activer la connexion en production, vérifier dans Authentication :

1. Le fournisseur E-mail est activé.
2. La confirmation d'adresse e-mail correspond au parcours souhaité.
3. Les URL de redirection autorisées couvrent le domaine web réel et le schéma profond Android/Capacitor utilisé par l'application.
4. Les modèles d'e-mail de confirmation et de récupération renvoient vers des destinations valides.

Ne pas désactiver la confirmation d'e-mail pour contourner un problème de redirection.

## Déploiement prudent

- Cette branche ne change pas les variables Render et ne déploie pas le service.
- Ajouter la variable au service Render existant uniquement après vérification de la PR.
- Garder le même service, la même URL API et le même identifiant Android.
- Tester création de compte, confirmation e-mail, connexion, renouvellement de session, déconnexion et appel authentifié à `/api/nyx/status`.
- Les appels à NYX AI resteront indisponibles tant qu'au moins un moteur IA n'est pas configuré côté serveur.
