# Audit de sécurité Ghost Bus NYX AI — 23 décembre 2026

## Périmètre
Revue statique du serveur Node.js, sessions, authentification, en-têtes HTTP/CSP, PWA/service worker, pont Android/WebView, permissions Android, dépendances et workflows. Ce document n'est pas une certification ni un test d'intrusion.

## Corrections de cette branche
- NYX local : moteur de règles déterministe et explicable, sans télémétrie.
- Tests Node.js des cas neutres, HTTPS non sécurisé, indices root et limites.
- Lecture des cookies de session tolérante aux valeurs malformées.
- Nettoyage opportuniste et plafond mémoire de la table des tentatives d'authentification.
- HSTS en production, sous réserve d'un déploiement exclusivement HTTPS.

## Travaux restant nécessaires avant production
1. CSP : `script-src 'unsafe-inline'` est encore présent et l'HTML contient des scripts intégrés. Migrer vers des nonces/hashes après inventaire, puis tester Google Sign-In.
2. Sessions : le magasin actuel est en mémoire et perd les sessions au redémarrage. Prévoir un magasin partagé, rotation et révocation.
3. Limitation de débit : la limite reste locale au processus/IP ; un stockage partagé avec expiration est requis derrière le proxy de confiance.
4. Données : le stockage JSON local n'est pas transactionnel. Valider sauvegardes, restauration, concurrence et persistance hébergeur.
5. Médias : compléter la validation MIME/signature par analyse/décodage isolé, limites et tests de contrôle d'accès.
6. Android : tester sur appareil l'origine WebMessageListener, le cadre principal, les liens externes et chaque permission.
7. Tiers : réduire et documenter les domaines externes autorisés par CSP.
8. Dépendances : exécuter npm audit, SBOM et contrôle des licences sur chaque PR ; mettre à jour les actions après validation.
9. Déploiement : protéger la branche, isoler les secrets, configurer les environnements et prévoir la rotation après incident.
10. Tests opérationnels : CSRF, sessions, contrôle d'accès/IDOR, XSS, upload, WebRTC, restauration, charge et tests multi-appareils.

## Conclusion
La base contient des protections utiles, mais ne doit pas être qualifiée d'inviolable ou certifiée. Les éléments ci-dessus sont des travaux à vérifier/compléter, pas tous des vulnérabilités confirmées. Ne pas fusionner avant CI verte et essais Android réels.
