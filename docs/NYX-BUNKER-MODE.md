# NYX BUNKER MODE — GRAPHENE SHIELD INFINITY

## Objectif
Protéger les photos, vidéos, messages et écrans sensibles affichés dans GHOST BUS NYX AI INFINITY contre les captures et enregistrements d'écran pris en charge par Android.

## Comportement attendu
- Activation volontaire par l'utilisateur depuis GRAPHENE SHIELD.
- Activation native de `WindowManager.LayoutParams.FLAG_SECURE` sur la fenêtre Android de l'application.
- Désactivation volontaire et retour à l'état normal.
- L'interface n'affiche « activé » que si le pont Android confirme le résultat.
- Message explicatif : une capture bloquée peut être refusée ou apparaître noire selon la version Android, l'application de capture et le fabricant.
- La protection ne bloque pas une photographie de l'écran réalisée avec un autre appareil et ne modifie pas le téléphone d'un tiers.

## Détection et journalisation
Le blocage par `FLAG_SECURE` et la détection d'une capture sont deux fonctions différentes.
- N'enregistrer une tentative que lorsqu'un signal Android réel et disponible la confirme.
- La détection dépend de la version Android et des API accessibles ; elle ne permet pas de connaître l'identité de la personne qui a tenté la capture.
- Ne pas afficher d'alerte « tentative détectée » en l'absence de signal système.
- Ne pas envoyer de notification à un autre appareil sans fonctionnalité de compte/notification distincte, consentement et authentification.

## Intégration Android requise
Le JavaScript appelle le pont `window.SB13Security.setScreenCaptureProtection(Boolean)`.
La méthode native `@JavascriptInterface` doit :
1. être exposée uniquement dans le WebView de l'application ;
2. vérifier le paramètre booléen ;
3. appliquer ou retirer `FLAG_SECURE` sur le thread UI de l'Activity ;
4. retourner un JSON `{ "success": true }` uniquement après application effective, ou `{ "success": false, "message": "..." }` en cas d'échec ;
5. ne jamais geler, redémarrer, endommager ou perturber le téléphone d'une autre personne.

L'activation de `FLAG_SECURE` protège la fenêtre de l'application entière. Pour protéger uniquement certaines pages, l'application devra activer le drapeau à l'entrée de l'espace sensible et le retirer à sa sortie, avec restauration sûre lors des changements d'écran et du cycle de vie Android.

## Statuts honnêtes
- **Prévu** : cette spécification est présente.
- **Interface ajoutée** : le panneau et le bouton sont présents.
- **Pont natif intégré** : la méthode Android est implémentée.
- **Testé** : captures et enregistrements vérifiés sur appareils et versions Android identifiés.

Tant que le pont natif n'est pas ajouté et testé, le mode reste indisponible et l'interface doit le dire clairement.

## Tests d'acceptation
- Le bouton ne prétend jamais activer la protection sans confirmation native.
- Capture Android standard pendant l'activation : le contenu sensible est absent/noir ou la capture est refusée.
- Enregistrement d'écran compatible : le contenu sensible est protégé.
- Désactivation : les captures redeviennent possibles dans le cadre normal du système.
- Aucun blocage, redémarrage ou dommage n'est provoqué sur un appareil tiers.
- Vérification sur plusieurs versions Android et fabricants.
