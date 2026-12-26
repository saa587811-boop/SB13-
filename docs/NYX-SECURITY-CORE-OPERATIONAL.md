# NYX SECURITY CORE — première activation opérationnelle

Cette livraison ajoute un tableau de contrôles réels, déclenchés manuellement et exécutés localement dans l'application Android.

## Contrôles effectivement reliés
- **NYX DEVICE SHIELD** : verrouillage écran, état de chiffrement exposé par Android, débogage USB, options développeur, indicateurs heuristiques de root, version Android/correctif et build débogable.
- **NYX NETWORK & WEB SHIELD** : validation de la connectivité Internet fournie par Android. Un réseau non validé n'est pas présenté comme une attaque.
- **NYX SENSOR & PERMISSION SHIELD** : état des permissions demandées par NYX GO pour caméra, microphone, localisation, notifications, photos et vidéos.

## Résultats
Chaque programme affiche **OK**, **RISQUE DÉTECTÉ** ou **NON VÉRIFIABLE**. Les programmes sans contrôle réel connecté restent « NON VÉRIFIABLE ». Une permission refusée n'est pas automatiquement une vulnérabilité : elle peut être inutilisée par l'application.

Un résumé et un historique limité à 20 analyses sont conservés dans le stockage local du navigateur/appareil. Aucun résultat n'est transmis au serveur.

## Limites
- Les indicateurs de root sont heuristiques et peuvent produire des faux positifs ou manquer une compromission.
- L'état réseau ne détecte pas les attaques Wi-Fi ni le phishing.
- Cette version n'analyse pas les autres applications, ne scanne pas tout le stockage et ne remplace pas un antivirus.
- Les programmes 02, 03, 05, 07, 08, 09 et 10 restent non vérifiables tant que leurs contrôles dédiés ne sont pas implémentés et testés.
- Les valeurs indisponibles ne sont jamais transformées artificiellement en « OK ».

## Validation attendue
Les workflows CI doivent vérifier le JavaScript et compiler l'APK. Un test sur téléphone réel reste nécessaire pour confirmer le comportement du WebView et les valeurs réellement exposées par la version Android installée.
