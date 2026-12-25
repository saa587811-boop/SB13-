# SB13 — Cahier des charges technique : plateforme sociale mondiale

Version : 1.0  
Périmètre : maximum technologique, toute la plateforme SB13  
Priorités : sécurité, IA, messagerie, vidéo, international, appels, commerce/restaurants et performances  
Statut : spécification cible. Les fonctions marquées existantes ont été repérées dans le dépôt ; les autres restent à développer et tester.

## 1. Objectif et principes

Faire évoluer SB13 en une plateforme intégrée : réseau social, communication privée, médias, communautés, assistants IA, découverte internationale, commerce et restaurants. L'application doit rester utilisable sur Android et sur le Web.

Principes non négociables :
- sécurité et protection des données dès la conception ;
- consentement explicite pour caméra, micro, localisation, contacts et notifications ;
- collecte minimale, finalités claires, export et suppression du compte ;
- accessibilité, faible consommation réseau et compatibilité mobile ;
- services indépendants derrière des API versionnées, sans microservices prématurés ;
- aucune fonction présentée comme active tant qu'elle n'est pas connectée, testée et supervisée.

## 2. État de départ constaté dans le dépôt

Le dépôt actuel est une application JavaScript Node.js, PWA et Android via Capacitor. Le serveur principal est un serveur HTTP Node natif et les données applicatives sont actuellement conservées dans un fichier JSON local sous un répertoire de stockage local.

Fonctions documentées ou visibles :
- comptes par pseudo/mot de passe et connexion Google optionnelle ;
- profils, profils privés, QR de profil, demandes d'amis ;
- publications texte, photos, vidéos, commentaires et stories ;
- groupes privés, messages vocaux et signalisation d'appels WebRTC ;
- fil vidéo, découverte, recherche, tendances et actualités ;
- traduction LibreTranslate configurable ;
- PWA, application Android Capacitor ;
- Graphene Shield et contrôles automatisés de sécurité en cours via PR dédiée.

Limites à traiter avant une mise en production à grande échelle :
- stockage JSON local non adapté à la concurrence, à la haute disponibilité et aux déploiements multi-instances ;
- sessions en mémoire perdues au redémarrage et non partagées entre instances ;
- stockage média local à remplacer par stockage objet privé ;
- appels WebRTC nécessitant une infrastructure TURN fiable et supervisée ;
- absence d'un socle complet de tests d'intégration/charge et d'observabilité de production ;
- la présence d'une route ou d'un écran ne prouve pas qu'un fournisseur externe, une notification push ou un flux de paiement est réellement opérationnel.

Les PR #15 (socle sécurité) et #33 (GPS/carte/confidentialité) sont des travaux séparés et ouverts au moment de la préparation de ce document. Cette évolution ne les fusionne pas et ne les remplace pas.

## 3. Architecture cible

### 3.1 Applications clientes
- Android : Capacitor, permissions demandées au moment d'utiliser caméra/micro/localisation.
- Web/PWA : interface responsive, clavier et lecteurs d'écran, cache limité aux ressources publiques.
- Bibliothèque cliente commune : API typée, validation des réponses, gestion de session, reprise réseau et télémétrie respectueuse de la vie privée.

### 3.2 Backend modulaire
Démarrer par un monolithe modulaire Node.js/TypeScript (ou migration progressive du serveur Node existant), déployable horizontalement. Séparer les domaines par modules et contrats internes avant de décider d'extraire certains services.

Domaines :
1. Identité, sessions, appareils et consentements.
2. Profils, relations, blocage et confidentialité.
3. Publications, commentaires, réactions, hashtags et fil.
4. Conversations, messages, pièces jointes et reçus.
5. Présence, notifications et événements temps réel.
6. Appels audio/vidéo et signalisation WebRTC.
7. Médias : téléversement, validation, transcodage, miniatures et diffusion.
8. Recherche, découverte et recommandations.
9. IA : assistant, traduction, modération assistée et outils créateurs.
10. Communautés, groupes, événements et pages.
11. Commerce, boutiques, catalogue, commandes et paiements via prestataires.
12. Restaurants : fiches, menus, disponibilité, réservation et commandes.
13. Administration, modération, audit et conformité.

### 3.3 Infrastructure
- PostgreSQL comme source de vérité relationnelle.
- Redis/Valkey pour cache, limitation de débit, présence et files courtes ; pas comme stockage permanent de messages.
- Stockage objet compatible S3 pour médias privés, avec URL signées et durée limitée.
- CDN pour les médias publics après contrôle d'accès.
- File de tâches (ex. BullMQ/Redis au début) pour transcodage, notifications, indexation et modération asynchrone.
- WebSocket pour événements temps réel, avec reprise et synchronisation.
- Service TURN géré et supervisé pour les appels.
- Recherche via PostgreSQL au début, puis moteur dédié si les volumes le justifient.
- Sauvegardes chiffrées, restauration testée, séparation environnements dev/staging/prod.

## 4. Exigences fonctionnelles

### Réseau social
- profils publics/privés, pseudonyme, avatar, bio, préférences et vérification de compte ;
- publications texte, image, album, vidéo, sondage et contenu programmé ;
- réactions, commentaires, réponses, mentions, hashtags, partage et signalement ;
- fil chronologique sélectionnable et fil recommandé explicable ;
- abonnements/amis, listes, blocage, sourdine et contrôle d'audience ;
- stories avec expiration et contrôles d'audience ;
- communautés publiques/privées, rôles, invitations et règles ;
- pages créateurs/entreprises, événements et annonces.

### Messagerie
- conversations individuelles et groupes ;
- messages texte, réactions, réponses, pièces jointes, audio et partage de médias ;
- états envoyé/reçu/lu configurables, présence facultative ;
- blocage, signalement, anti-spam, limites et récupération multi-appareil ;
- chiffrement de bout en bout pour les conversations compatibles, avec protocole audité et gestion des clés par appareil ; ne pas inventer de cryptographie maison ;
- sauvegarde chiffrée facultative avec phrase/clés contrôlées par l'utilisateur ; avertissement clair sur les limites de récupération.

### Audio et vidéo
- appels individuels puis groupes ;
- WebRTC, ICE, STUN/TURN, adaptation de débit et bascule audio ;
- permissions explicites, indicateurs caméra/micro, écran de confirmation ;
- signalisation authentifiée, autorisation par conversation, expiration des offres/candidats ;
- tests sur Wi-Fi, réseaux mobiles, NAT strict et appareils Android variés ;
- ne jamais enregistrer un appel sans consentement explicite de tous les participants et cadre légal.

### Vidéos et médias
- téléversement direct vers stockage objet par URL signée ;
- vérification MIME réelle, taille, durée, codec et analyse anti-malware ;
- transcodage asynchrone en profils adaptatifs, miniatures et sous-titres ;
- diffusion HLS/DASH via CDN, quotas et protection contre abus ;
- contrôle d'accès identique entre métadonnées et fichiers ;
- suppression des métadonnées EXIF sensibles lorsque pertinent.

### IA
- assistant de rédaction, résumé, traduction, sous-titres et recherche sémantique ;
- modération assistée pour spam, arnaques, harcèlement et contenus illicites, avec décision humaine pour les cas sensibles ;
- recommandations réglables, avec explication et option fil chronologique ;
- aucun entraînement sur messages privés sans consentement distinct, explicite et révocable ;
- minimisation/pseudonymisation des données envoyées aux fournisseurs IA ;
- filtres contre prompt injection et exfiltration ; les sorties IA ne deviennent jamais des actions privilégiées sans confirmation utilisateur ;
- journalisation limitée, durée de conservation documentée et mécanisme de désactivation.

### International
- interface traduisible avec catalogue de langues et formats locaux ;
- traduction des contenus à la demande, texte original toujours consultable ;
- fuseaux horaires, devises, unités et formats régionaux ;
- modération adaptée aux langues et mécanisme de signalement local ;
- localisation GPS facultative, précise seulement quand nécessaire, jamais activée en arrière-plan par défaut.

### Commerce et restaurants
- pages professionnelles, catalogue, horaires, menus, prix, allergènes et informations de livraison ;
- panier, commande, statut et historique ;
- réservations avec créneau confirmé par le fournisseur/restaurant ; pas de fausse confirmation ;
- paiement délégué à un prestataire conforme, tokenisation et webhooks signés ;
- SB13 ne stocke jamais les numéros complets de carte ni les codes de sécurité ;
- remboursements, annulations, litiges, factures et journal d'audit ;
- avis liés à une expérience vérifiable, lutte contre faux avis et transparence des contenus sponsorisés.

## 5. Sécurité et conformité

- TLS partout, HSTS en production, CSP stricte et politique CORS restrictive.
- Mots de passe hachés avec Argon2id (ou scrypt existant en transition), paramètres calibrés et migration progressive.
- Sessions persistantes et révocables, cookies HttpOnly/Secure/SameSite, rotation d'identifiants, protection CSRF et détection de réutilisation.
- Passkeys/WebAuthn et MFA ; récupération de compte résistante à l'usurpation.
- Autorisation côté serveur sur chaque objet : propriétaire, destinataire, groupe, visibilité et blocage.
- Limitation de débit distribuée, anti-bruteforce, quotas d'upload, validation stricte et protection SSRF.
- Secrets uniquement dans le gestionnaire de secrets de l'hébergeur, jamais dans Git ou le client.
- journaux d'audit sans mots de passe, jetons, contenu privé ni coordonnées exactes inutiles.
- scans CodeQL, Gitleaks, dépendances, SBOM, mises à jour et tests de sécurité en CI.
- RGPD : registre des traitements, base légale, minimisation, durée de conservation, export, rectification, suppression, gestion des sous-traitants et procédure de violation.
- revue de sécurité externe avant ouverture publique ; les contrôles CI ne constituent pas une certification.

## 6. Modèle de données cible

Entités principales : users, user_devices, sessions, consent_records, profiles, follows, friendships, blocks, posts, post_media, comments, reactions, hashtags, stories, groups, group_members, conversations, conversation_members, messages, message_receipts, calls, call_participants, media_assets, reports, moderation_actions, notifications, businesses, restaurants, menus, menu_items, reservations, orders, payments, ai_jobs, audit_events.

Chaque objet privé doit porter un propriétaire ou un périmètre d'accès explicite. Les suppressions doivent respecter les obligations légales, les dépendances et les délais de conservation.

## 7. API et événements

- API REST versionnée sous /api/v1.
- JSON avec schémas validés, erreurs stables et pagination par curseur.
- WebSocket authentifié pour messages, présence et appels ; chaque événement vérifie l'appartenance à la conversation.
- idempotency keys pour commandes, paiements et réservations.
- webhooks prestataires signés, horodatés et anti-rejeu.
- OpenAPI généré et versionné.
- aucune donnée sensible dans les URL, logs ou notifications push.

## 8. Performance, disponibilité et observabilité

Objectifs initiaux à confirmer par tests :
- API lecture p95 < 300 ms hors appels externes ;
- API écriture p95 < 500 ms hors médias et prestataires ;
- disponibilité cible 99,9 % après mise en place de redondance et astreinte ;
- reprise d'un déploiement sans perte de données ;
- pagination et indexation sur tous les flux volumineux ;
- cache contrôlé avec invalidation explicite ;
- budgets de taille JS, images responsives et chargement différé ;
- métriques, logs structurés et traces corrélées sans contenu privé ;
- alertes sur erreurs, latence, saturation, files bloquées, coûts et échecs de sauvegarde ;
- tests de charge progressifs, tests de panne et exercices de restauration.

## 9. Qualité et tests obligatoires

- tests unitaires des règles d'accès, confidentialité, paiements et modération ;
- tests d'intégration API + PostgreSQL + Redis ;
- tests E2E Android et Web ;
- tests multi-utilisateurs pour messages, groupes, appels et permissions ;
- tests de charge et de montée en charge ;
- tests de restauration et de migration ;
- analyse statique, dépendances, secrets et scans conteneurs ;
- critères d'acceptation : aucun accès non autorisé, aucune fuite de média privé, aucune commande/paiement dupliqué, aucune réservation annoncée sans confirmation du fournisseur.

## 10. Plan de livraison par étapes

### Phase 0 — Fondation (première livraison)
- documentation d'architecture et contrats API ;
- inventaire des fonctionnalités existantes et limites ;
- tests automatisés du comportement actuel ;
- modèle PostgreSQL et stratégie de migration sans perte ;
- environnements et gestion des secrets.

### Phase 1 — Sécurité et données
- PostgreSQL, migrations, sessions partagées et révocation ;
- stockage objet privé et autorisation média ;
- rate limiting distribué, audit, sauvegardes et restauration ;
- tests d'accès et revue de sécurité.

### Phase 2 — Social et temps réel
- API v1 pour profils, publications, commentaires, relations et notifications ;
- WebSocket et présence ;
- messagerie fiable, synchronisation multi-appareil et chiffrement E2EE audité ;
- appels audio/vidéo avec TURN.

### Phase 3 — Médias et international
- pipeline vidéo, HLS/DASH, CDN, sous-titres ;
- traduction, recherche et accessibilité multilingue ;
- recommandations réglables et modération assistée.

### Phase 4 — IA, commerce et restaurants
- assistants avec garde-fous et consentement ;
- pages professionnelles, catalogue, menus et allergènes ;
- réservations confirmées par fournisseur ;
- commandes, paiement externe, webhooks, remboursements et audit.

### Phase 5 — Échelle et lancement
- tests de charge, haute disponibilité, plan de reprise ;
- audit externe, RGPD, documentation support et modération ;
- déploiement progressif, canary, rollback et suivi des indicateurs.

## 11. Conditions de mise en production

Aucune ouverture publique tant que les tests d'accès, sauvegarde/restauration, sécurité, modération, paiement, suppression de compte, observabilité et tests de charge ne sont pas validés. Les fonctionnalités dépendant d'un prestataire restent désactivées tant que ses identifiants, contrats, webhooks et tests ne sont pas configurés.

## 12. Décisions techniques à confirmer lors de l'implémentation

- hébergeur et régions de données ;
- prestataire de paiement et de réservation ;
- fournisseur IA et politique de traitement des données ;
- fournisseur TURN et politique de rétention des appels ;
- choix final du protocole E2EE après revue cryptographique ;
- objectifs de trafic, budget et niveau de disponibilité.

Règle de vérité produit : chaque fonctionnalité doit afficher son état réel (disponible, bêta, non configurée ou planifiée). Une maquette ou un bouton ne constitue pas une fonctionnalité livrée.
