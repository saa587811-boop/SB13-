# NYX SECURITY SHIELD — Fondations techniques

**Produit :** GHOST BUS NYX AI INFINITY  
**Branche :** feature/nyx-security-shield-foundations  
**État :** première implémentation technique en revue ; pas encore déployée ni certifiée.

## Périmètre livré

1. **NYX IDENTITY PROTECTION** — politique de mot de passe, dérivation scrypt asynchrone, comparaison à temps constant, utilitaires TOTP et codes de récupération.
2. **NYX SESSION GUARD** — identifiants de session aléatoires, empreintes SHA-256 en mémoire, expiration, révocation individuelle et globale par utilisateur, parsing de cookies tolérant aux valeurs malformées.
3. **NYX DATA FORTRESS** — chiffrement authentifié AES-256-GCM, clé de 32 octets fournie exclusivement par variable serveur NYX_DATA_ENCRYPTION_KEY.
4. **NYX SERVER FORTRESS** — en-têtes de sécurité, HSTS seulement en production, validation d'origine.
5. **NYX API SENTINEL** — limiteur de débit mémoire borné, validation du type JSON et de la taille annoncée des corps.

## Branchement au serveur existant

- Le serveur utilise maintenant SessionGuard pour émettre, vérifier et révoquer les sessions côté processus.
- Les en-têtes Server Fortress sont appliqués aux réponses du serveur ; la politique des capteurs conserve l'accès same-origin pour les fonctions autorisées de l'application.
- API Sentinel, chiffrement des données métier et parcours complet MFA restent des briques prêtes à intégrer, mais ne sont pas déclarés actifs sur les routes métier tant que leur branchement et leurs tests d'intégration n'ont pas été revus.

## Limites à respecter

- Les sessions de SessionGuard sont locales au processus : pour plusieurs instances ou une persistance après redémarrage, utiliser un stockage partagé avec TTL et révocation atomique. Ne pas remplacer le système de session de production avant migration et tests de compatibilité.
- Le limiteur mémoire doit être remplacé par un stockage partagé (par exemple Redis/Valkey) si plusieurs instances sont utilisées. Derrière un proxy, l'adresse IP ne doit être considérée fiable que si les en-têtes proxy sont configurés explicitement.
- TOTP est un utilitaire de vérification ; l'enrôlement MFA nécessite un parcours utilisateur, chiffrement du secret au repos, codes de secours à usage unique et tests d'intégration.
- AES-GCM protège les données seulement si la clé est correctement générée, conservée dans les secrets du fournisseur, renouvelable et sauvegardée séparément. Ne jamais intégrer la clé au client.
- Les modules doivent être branchés progressivement aux routes existantes après revue. Leur présence seule ne signifie pas que les routes historiques sont déjà protégées par eux.

## Configuration de clé

Générer une clé de 32 octets côté administrateur et la convertir en base64, puis la définir dans le gestionnaire de secrets du serveur sous NYX_DATA_ENCRYPTION_KEY. Ne jamais la committer dans Git, un APK ou un fichier de configuration versionné.

## Tests

Exécuter npm run test:security avec Node.js 18 ou supérieur. Les tests sont des tests unitaires locaux, pas un audit de production ni un test d'intrusion.
