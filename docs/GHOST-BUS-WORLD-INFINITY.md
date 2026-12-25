# GHOST BUS — SB13 NYX Saison 5 / World Infinity

## Décision produit
Ghost Bus est le système anti-bus-fantômes de SB13 : il compare des relevés successifs de transport pour détecter les arrivées qui disparaissent, les sauts d'ETA, les pertes GPS et les courses potentiellement non effectuées. Une anomalie de flux n'est jamais présentée comme une preuve certaine qu'un bus n'est pas passé.

## Périmètre fonctionnel cible

1. **World Transit Map** — réseaux, lignes et numéros, arrêts, terminus, correspondances, itinéraires et véhicules, selon les données publiées par chaque opérateur.
2. **Live Transit** — horaires théoriques, temps réel, avance/retard, perturbations et positions véhicule quand un flux officiel existe.
3. **Ghost Detector** — disparition d'arrivée, saut d'ETA, GPS perdu, course annulée et candidat no-show.
4. **Road Intelligence** — accidents, travaux, bouchons, routes barrées, déviations, feux et signalements routiers. Séparer données historiques, événements en direct et contributions citoyennes.
5. **Strike Radar** — grèves et manifestations avec zone, période, source, heure de vérification et lignes touchées.
6. **Ghost Social** — signalements, stories photo/vidéo, commentaires et confirmations de voyageurs, liés à un arrêt/une ligne/une heure.
7. **NYX AI** — aide à la recherche, résumé des perturbations et itinéraires alternatifs. Les prédictions restent probabilistes et explicables.
8. **Safety Center** — SOS, partage de trajet volontaire, modération, signalement d'abus et protection des données.
9. **Smart Router** — alternatives multimodales à partir d'horaires et de perturbations réellement disponibles.
10. **World Admin & Analytics** — gestion des sources, qualité des flux, statistiques, audit et supervision.

## Légende cartographique produit
- Rouge foncé : route totalement fermée (seulement si fermeture confirmée par une source fiable).
- Rouge : trafic très perturbé / congestion sévère.
- Orange : travaux en cours.
- Jaune : ralentissement, voie réduite ou circulation alternée.
- Bleu : déviation.
- Vert : circulation rétablie.
- Gris : information inconnue ou périmée.

Ces couleurs sont une convention d'interface SB13, pas une codification réglementaire universelle. Les pictogrammes et libellés accompagnent toujours la couleur.

## Détection anti-bus-fantômes : règles de confiance
- Comparer deux snapshots du même fournisseur, avec horodatages valides et ordre chronologique.
- Refuser les snapshots périmés, incohérents ou provenant de sources différentes.
- Une arrivée proche qui disparaît devient **GHOST_SUSPECTED**, jamais « bus absent confirmé » sur ce seul indice.
- Un ETA qui recule fortement devient **TIME_JUMP**.
- Un véhicule absent du flux devient **GPS_SIGNAL_LOST**, pas automatiquement une course annulée.
- **NO_SHOW_CANDIDATE** exige un flux explicitement complet, l'heure théorique dépassée et l'absence du véhicule/de l'arrivée. La confirmation nécessite une preuve opérateur ou des éléments indépendants.
- Afficher la source, l'heure du dernier relevé, le niveau de confiance et le statut confirmé/non confirmé.

## Données et intégrations
- Import statique : GTFS (réseaux, lignes, arrêts, trajets, horaires, calendriers).
- Temps réel : GTFS-Realtime (Trip Updates, Vehicle Positions, Service Alerts) et SIRI/SIRI-Lite selon les opérateurs.
- Routage et fonds de carte : fournisseurs compatibles, licences et attribution vérifiées.
- Routes/travaux : sources officielles nationales et locales, avec fraîcheur et géographie.
- Grèves : opérateurs, autorités organisatrices et sources publiques vérifiables.
- Aucun horaire, véhicule, accident, chantier, grève ou disponibilité n'est inventé pour combler une donnée absente.

La couverture mondiale est un objectif d'agrégation progressive : il n'existe pas un flux universel garantissant tous les réseaux et toutes les positions GPS. Chaque opérateur nécessite une source, un adaptateur, des droits d'utilisation et des tests de qualité.

## Social, médias et sécurité
- Authentification obligatoire pour publier ; contrôle d'accès côté serveur.
- Métadonnées de signalement : ligne, arrêt, heure prévue, heure observée, type, source et statut.
- Photos/vidéos : validation du type réel, taille, analyse, stockage privé, URLs temporaires et suppression selon la rétention.
- Flouter/éviter les visages et plaques ; ne pas encourager la captation ciblée de personnes.
- Géolocalisation précise facultative, consentement au moment de publier, précision réduite par défaut et suppression des EXIF.
- Les confirmations communautaires augmentent la confiance mais ne deviennent pas une preuve officielle.
- Modération, signalement, blocage, anti-spam, limitation de débit et journal d'audit minimisé.
- Stories expirables, suppression par l'auteur et mécanisme de contestation.

## Architecture cible
- Client PWA + Android Capacitor, avec modules web existants réutilisés.
- Backend Node.js versionné, adaptateurs de flux isolés et validation stricte des schémas.
- PostgreSQL pour les réseaux, arrêts, trajets, snapshots, alertes et signalements ; index géospatial PostGIS à évaluer.
- Redis/Valkey pour cache, quotas et diffusion ; workers pour ingestion et médias.
- WebSocket/SSE pour les mises à jour ; notifications push sur consentement.
- Stockage objet privé pour médias.
- Fournisseurs IA interchangeables côté serveur, sans envoyer de données personnelles inutiles.
- Observabilité, métriques de fraîcheur, journalisation sans secrets et tests de charge.

## Lots de livraison

- **Lot 0 — Base existante** : conserver le module Transports de la PR #34 comme point de départ ; éviter les doublons avec GPS Live PR #33 et NYX PR #37/#40.
- **Lot 1 — Moteur Ghost déterministe** : snapshots normalisés, règles testées, score de confiance, états non confirmés.
- **Lot 2 — Adaptateurs transports** : GTFS statique, GTFS-RT et SIRI ; catalogue des sources et état de fraîcheur.
- **Lot 3 — Carte complète** : lignes, arrêts, numéros, trajets, véhicules et filtres ; couverture réelle par opérateur.
- **Lot 4 — Perturbations routières et grèves** : incidents, travaux, fermetures, déviations, grèves et recherches.
- **Lot 5 — Social & preuves** : signalements, photos/vidéos/stories, modération et vérification.
- **Lot 6 — NYX AI & routage** : résumés, prédiction calibrée et itinéraires alternatifs.
- **Lot 7 — Production mondiale** : PostgreSQL/PostGIS, files, push, observabilité, RGPD, tests multi-réseaux et déploiement progressif.

## Critères de sortie avant production
- Chaque flux a une provenance, une licence, une date de fraîcheur et un adaptateur testé.
- Aucun faux positif « confirmé » basé uniquement sur une perte GPS ou un témoignage isolé.
- Tests de sécurité d'API et de médias, consentement géolocalisation, suppression/export RGPD.
- Tests PWA et Android réels, accessibilité et charge.
- Indicateurs de couverture : réseaux intégrés, arrêts géocodés, fraîcheur et taux d'erreur, plutôt qu'une promesse « tous les bus du monde » non vérifiable.

## État de cette première livraison
Le moteur JavaScript déterministe et ses tests constituent une première brique locale. Les adaptateurs opérateurs, le stockage durable, la carte mondiale complète, les publications et les connexions temps réel restent à livrer et à valider séparément.
