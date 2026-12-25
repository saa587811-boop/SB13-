# NYX SECRETARIAT — Live Avatar Integration

## Décision produit

Intégrer dans GHOST BUS NYX AI INFINITY une secrétaire virtuelle :
- femme brune photoréaliste, personnage synthétique original (pas l'imitation d'une personne réelle) ;
- vidéo interactive en direct ;
- voix féminine française douce et naturelle ;
- synchronisation labiale avec l'audio réellement diffusé ;
- états visuels : repos, écoute, réflexion, parole, erreur/reconnexion ;
- interface mobile Android/PWA avec commandes explicites microphone, haut-parleur, raccrocher et chat.

Cette spécification décrit le travail à réaliser. Elle ne signifie pas que le fournisseur, les clés, l'avatar ou le déploiement sont déjà configurés.

## État du dépôt observé

Le dépôt utilise un serveur HTTP Node.js natif (server.js) et une interface web/PWA (index.html), avec Capacitor pour Android. Une première API conversationnelle NYX existe à /api/nyx/chat et /api/nyx/status. Le script vocal actuel utilise les API de reconnaissance vocale du navigateur et speechSynthesis; il ne fournit pas de vidéo d'avatar ni de synchronisation labiale.

## Architecture recommandée

1. NYX CENTRAL BRAIN reste propriétaire de la logique métier, du contexte et des outils.
2. Node.js côté serveur authentifie l'utilisateur, applique les limites de session et conserve toutes les clés secrètes côté serveur.
3. LiveAvatar (HeyGen) fournit le flux vidéo photoréaliste et la synchronisation labiale.
4. ElevenLabs fournit la voix française choisie.
5. WebRTC / LiveKit transporte le flux audio/vidéo vers le téléphone.
6. L'interface Android/PWA affiche l'avatar, le statut de session, les sous-titres facultatifs et les commandes de confidentialité.

### Parcours d'intégration

Commencer par le mode Sandbox de LiveAvatar pour valider l'expérience sans consommer de crédits. Pour le prototype de production, privilégier LiveAvatar FULL avec un adaptateur LLM compatible NYX et une voix ElevenLabs importée/configurée si le compte fournisseur et les droits de licence le permettent. FULL gère VAD, STT, LLM et TTS; le coût documenté est de 2 crédits LiveAvatar par minute. Si le contrôle complet du pipeline NYX l'exige, étudier ensuite LITE (1 crédit/minute) avec pipeline vocal propre et envoi de l'audio PCM 16-bit, 24 kHz mono à LiveAvatar. Ne pas développer un pont audio LITE avant d'avoir validé les formats, événements et la latence sur un test isolé.

La compatibilité de la langue française, de la voix ElevenLabs choisie et de l'adaptateur NYX doit être testée avec un vrai compte avant de figer le mode. Le coût ElevenLabs éventuel est distinct des crédits LiveAvatar.

## Configuration serveur à prévoir

Variables Render (secrets, jamais commitées) :
- LIVEAVATAR_API_KEY
- LIVEAVATAR_AVATAR_ID
- LIVEAVATAR_VOICE_AGENT_ID ou identifiants de configuration FULL retenus après test
- ELEVENLABS_API_KEY uniquement si la configuration choisie l'exige côté serveur
- ELEVENLABS_AGENT_ID uniquement si le parcours Connector/Agent est retenu
- NYX_SECRETARIAT_ENABLED=true après configuration complète

Ne jamais envoyer les clés fournisseur au navigateur, à l'APK, aux logs ou au dépôt Git. Les jetons de session temporaires sont émis par le serveur après authentification et ne doivent pas être persistés.

## Contrat API applicatif proposé

- GET /api/nyx/secretariat/status : état de configuration sans révéler de secret (configured, provider, mode).
- POST /api/nyx/secretariat/session : exige une session utilisateur valide; crée une session LiveAvatar et renvoie uniquement les informations temporaires nécessaires au SDK.
- POST /api/nyx/secretariat/session/stop : ferme la session courante et libère les ressources.
- Les requêtes doivent être limitées par utilisateur et par IP; valider Origin/CSRF comme les autres routes sensibles.
- Les données d'agenda, contacts, messages et mémoire doivent être cloisonnées par utilisateur et soumises à des autorisations distinctes.

## Interface prévue

- Carte/écran NYX SECRÉTARIAT accessible depuis le menu principal.
- Zone vidéo portrait/16:9 adaptative avec autoplay, playsinline et gestion du refus d'autoplay.
- Bouton « Démarrer ma secrétaire » (aucun microphone ouvert avant action).
- Commandes « Couper le micro », « Couper le son », « Terminer la conversation ».
- Indicateur visible « NYX écoute / réfléchit / parle / hors connexion ».
- Sous-titres optionnels et champ texte de secours.
- Après fermeture ou perte de réseau : arrêter les pistes média, fermer WebSocket/WebRTC et invalider la session.

## Confidentialité, sécurité et conformité

- Demander l'autorisation microphone au moment où l'utilisateur démarre la conversation; caméra utilisateur désactivée par défaut.
- Signaler clairement que l'interlocutrice est un avatar IA.
- Ne pas enregistrer les conversations par défaut; demander un consentement distinct si une transcription ou un enregistrement est activé.
- Ne pas créer de clone vocal/visuel d'une personne réelle sans autorisation et preuve de droits. Utiliser un personnage synthétique original.
- Ne jamais permettre à la secrétaire de passer des appels, envoyer des messages ou effectuer des paiements sans confirmation explicite pour chaque action sensible.
- Appliquer minimisation des données, suppression, durée de conservation configurable et conformité RGPD.
- Ne pas exposer les clés LiveAvatar/ElevenLabs dans le client ou les fichiers statiques.

## Étapes de réalisation

1. Créer/configurer un compte LiveAvatar et tester un avatar public en Sandbox.
2. Valider une voix féminine française douce; vérifier la disponibilité et les conditions ElevenLabs.
3. Créer l'avatar personnalisé brun photoréaliste avec une image originale dont les droits sont détenus; attendre la validation/formation fournisseur.
4. Implémenter les routes serveur de session et l'adaptateur NYX sur une branche dédiée.
5. Ajouter l'écran vidéo et le SDK WebRTC/LiveAvatar dans la PWA.
6. Tester sur navigateur Android et sur l'APK Capacitor : permissions, réseau mobile, interruption, reconnexion, batterie et arrêt propre.
7. Ajouter les limites de coûts, métriques, journaux sans données sensibles et tests automatisés.
8. Déployer d'abord en environnement de test; ne publier en production qu'après validation des secrets, coûts et tests.

## Critères d'acceptation

- La secrétaire apparaît en flux vidéo réel (pas une vidéo préenregistrée).
- La voix est en français et la synchronisation labiale est cohérente.
- L'utilisateur peut interrompre la parole et couper le micro immédiatement.
- Aucune clé fournisseur n'est visible côté client.
- Une session non authentifiée ne peut pas obtenir de jeton.
- La fermeture de l'écran arrête la session et ses flux.
- L'application reste utilisable en mode texte si le service avatar est indisponible.
- Les coûts/quotas et les erreurs fournisseur sont affichés clairement.

## Références techniques

- LiveAvatar FULL overview: https://docs.liveavatar.com/docs/full-mode/overview
- LiveAvatar LITE lifecycle: https://docs.liveavatar.com/docs/lite-mode/lifecycle
- LiveAvatar LITE events/audio format: https://docs.liveavatar.com/docs/lite-mode/events
- LiveAvatar integrations/secrets: https://docs.liveavatar.com/docs/core-concepts/secrets
- LiveAvatar custom TTS: https://docs.liveavatar.com/docs/full-mode/custom-tts
- ElevenLabs Agents WebSocket: https://elevenlabs.io/docs/eleven-agents/libraries/web-sockets