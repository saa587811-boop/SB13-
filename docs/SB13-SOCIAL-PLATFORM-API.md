# SB13 — Contrats API et événements (proposition)

Ce document décrit les contrats cibles. Il ne prétend pas que ces routes existent déjà dans le serveur actuel.

Base : /api/v1. Toutes les routes privées exigent une session valide et une autorisation serveur sur chaque ressource.

## Authentification et compte
- POST /auth/login, POST /auth/logout, POST /auth/refresh
- GET /me, PATCH /me/profile, GET /me/sessions, DELETE /me/sessions/{id}
- POST /me/export, DELETE /me
- MFA/passkeys : routes dédiées avec vérification anti-rejeu.

## Social
- GET /feed?cursor=, POST /posts, GET /posts/{id}, PATCH /posts/{id}, DELETE /posts/{id}
- POST /posts/{id}/reactions, POST /posts/{id}/comments
- GET /users/{id}, POST /users/{id}/follow, DELETE /users/{id}/follow
- POST /users/{id}/block, POST /reports
- Visibilité, propriétaire, blocage et confidentialité sont contrôlés côté serveur.

## Médias
- POST /media/upload-intents retourne une URL signée à durée courte et les contraintes.
- POST /media/{id}/complete lance validation et traitement asynchrones.
- GET /media/{id} vérifie les droits avant toute redirection CDN.
- Le serveur ne fait pas confiance au nom de fichier, au MIME déclaré ni aux métadonnées client.

## Messagerie et appels
- GET /conversations?cursor=, POST /conversations
- GET /conversations/{id}/messages?cursor=, POST /conversations/{id}/messages
- POST /calls, POST /calls/{id}/end
- WebSocket : message.created, message.received, presence.changed, call.offer, call.answer, call.ice, call.ended
- Chaque événement WebSocket revalide l'identité, l'appartenance et l'autorisation de la conversation.

## IA et traduction
- POST /ai/assist, POST /ai/translate, POST /ai/captions
- Les appels externes sont asynchrones si nécessaire, avec quotas, consentement et suppression des données non nécessaires.
- Les réponses IA sont non fiables par défaut et ne peuvent pas exécuter seules d'actions sensibles.

## Commerce et restaurants
- GET /businesses, GET /restaurants/{id}/menu
- POST /reservations/availability, POST /reservations
- POST /orders, GET /orders/{id}
- POST /payments/checkout, POST /webhooks/payments/{provider}
- Idempotency-Key obligatoire sur création de réservation, commande et paiement. Un créneau n'est confirmé que par une réponse vérifiée du prestataire.

## Conventions
- pagination par curseur opaque ; limite par défaut et maximale ;
- erreurs : { "error": { "code": "...", "message": "...", "requestId": "..." } } ;
- dates ISO 8601 UTC ;
- montants en unités mineures (centimes) + code ISO 4217 ;
- idempotence, validation de schéma et limites de débit documentées ;
- aucun secret, jeton ou contenu privé dans les URL.
