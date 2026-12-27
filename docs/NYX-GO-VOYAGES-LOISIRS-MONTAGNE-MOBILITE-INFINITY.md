# NYX GO — Voyages, loisirs, montagne et mobilité INFINITY

> Cahier des charges fonctionnel ajouté à la branche de NYX GO. Ce document décrit le périmètre demandé ; il ne prétend pas que les API, réservations, horaires temps réel ou fonctions terrain sont déjà opérationnels.

## 1. Règles d'architecture non négociables

- Une seule application Android et PWA : **NYX GO**.
- Une seule assistante centrale : **NYX AI**.
- Conserver l'identifiant Android `com.nyxgonyxai`.
- Conserver le backend de production, les services, domaines, secrets et bases de données déjà utilisés.
- Ne créer aucun nouveau service de production, backend, projet Supabase, base ou application sans autorisation explicite.
- Ajouter les capacités comme modules de la même application et réutiliser l'authentification, les notifications, les cartes, le stockage et les composants communs.
- Ne jamais afficher une capacité comme opérationnelle sur la seule base d'une maquette ou d'une fiche catalogue.

## 2. Familles de premier niveau

1. **NYX VOYAGES & LOISIRS INFINITY** — voyages, séjours, sorties et activités.
2. **NYX NEIGE & MONTAGNE INFINITY** — neige, ski et activités hivernales.
3. **NYX MONTAGNE INFINITY** — montagne quatre saisons, sports, nature et tourisme.
4. **NYX CORRESPONDANCES INFINITY** — planification multimodale et changements.
5. **NYX MOBILITÉ UNIVERSELLE** — transports publics, privés, partagés et individuels.
6. **NYX HÉBERGEMENTS INFINITY** — hôtels, locations, campings et refuges.
7. **NYX FAMILLE & ANIMAUX** — services pour familles, enfants et animaux.
8. **NYX TRAVEL MANAGER INFINITY** — préparation, documents et carnet de voyage.
9. **NYX BUDGET & COMPARATEUR** — dépenses, devis et comparaison d'offres.
10. **NYX MÉTÉO, ALERTES & SÉCURITÉ** — conditions, risques et solutions de repli.
11. **NYX DÉCOUVERTES & CULTURE** — patrimoine, gastronomie et événements.
12. **NYX MAP 3D & OFFLINE** — cartographie, navigation et contenus hors connexion.
13. **NYX COMMUNAUTÉ & SOUVENIRS** — avis, partages et albums de voyage.
14. **NYX CONCIERGE AI** — orchestration des demandes de voyage par NYX AI.

## 3. NYX VOYAGES & LOISIRS INFINITY

### Destinations et séjours
- Toutes les régions, départements, villes, communes et villages de France ; extension progressive à l'Europe et au monde.
- Mer, campagne, villes, nature, lacs, îles, parcs naturels et destinations de montagne.
- Vacances en famille, en couple, entre amis, en groupe, seniors, séjours accessibles et voyages professionnels.
- Week-ends, courts séjours, longs séjours, dernière minute, petit budget, tout compris et haut de gamme.
- Voyages organisés, circuits, road trips, séjours thématiques et voyages sur mesure.

### Loisirs et sorties
- Parcs d'attractions, parcs aquatiques, zoos, aquariums et fermes pédagogiques.
- Musées, châteaux, monuments, expositions, spectacles, concerts et festivals.
- Randonnées, vélo, baignade, sports nautiques, activités indoor et sorties par temps de pluie.
- Activités gratuites, bons plans, marchés, fêtes locales et événements saisonniers.

### Réservation et préparation
- Recherche et comparaison des hébergements, transports, billets, activités et forfaits.
- Filtres par date, budget, âge, accessibilité, animaux acceptés, distance et disponibilité.
- Liens vers les vendeurs et opérateurs ; réservation directe uniquement via intégration autorisée et confirmée.
- Conditions d'annulation, remboursement, frais et inclusions affichés clairement.

## 4. NYX NEIGE & MONTAGNE INFINITY

### Domaines et sports d'hiver
- Ski alpin, ski de fond, ski nordique, ski de randonnée, snowboard, freestyle et snowparks.
- Luge, luge sur rail, bouées sur neige, raquettes, biathlon et patinage.
- Jardins des neiges, cours et écoles de ski, activités débutants et parcours confirmés.
- Promenades en chiens de traîneau, traîneaux, activités nordiques et expériences hivernales encadrées.
- Jeux de neige, bonhommes de neige, igloos et animations familiales.
- Activités motorisées uniquement lorsque légales, autorisées, assurées et encadrées ; âge minimum et règles locales obligatoirement affichés.

### Conditions et services neige
- Hauteur et qualité de neige, neige fraîche, températures, vent, visibilité et prévisions.
- Pistes ouvertes/fermées, remontées mécaniques, horaires et tarifs des forfaits.
- Webcams officielles, bulletins neige et liens des stations.
- Location de skis, snowboards, chaussures, casques, vêtements et équipements.
- Navettes, parkings, routes d'accès, équipements hivernaux et fermetures.

## 5. NYX MONTAGNE INFINITY — quatre saisons

### Été et activités nature
- Randonnée, trekking, GR, marche nordique, trail et orientation.
- VTT, vélo électrique, descente, cyclotourisme et parcours familiaux.
- Escalade, via ferrata, alpinisme, canyoning, rafting, kayak, canoë, paddle et pêche réglementée.
- Parapente biplace, deltaplane, tyroliennes, accrobranche, équitation et activités aériennes encadrées.
- Lacs, plages autorisées, cascades, grottes, glaciers et sites géologiques.
- Camping, bivouac uniquement là où il est autorisé, refuges et itinéraires de grande randonnée.

### Expériences et tourisme
- Villages, stations, cols, trains touristiques, téléphériques, funiculaires et panoramas.
- Fermes, animaux, produits locaux, fromageries, marchés, musées et patrimoine.
- Observation de la faune, flore, étoiles et paysages avec respect des espaces protégés.
- Parcs aventure, luges d'été, mini-golf, escape games et loisirs familiaux.
- Expériences insolites et vols panoramiques uniquement auprès de prestataires autorisés.

### Professionnels
- Guides, accompagnateurs, moniteurs, écoles, loueurs, hébergeurs, restaurateurs et organisateurs.
- Annuaire, demande de devis, qualifications, assurances et conditions de prestation à vérifier.
- Calendrier des compétitions, événements, inscriptions et résultats lorsque les sources officielles existent.

## 6. NYX CORRESPONDANCES INFINITY & MOBILITÉ UNIVERSELLE

### Modes de transport
- TGV, OUIGO, TER, Intercités, trains régionaux, trains de nuit et trains touristiques.
- Métro, tramway, bus, trolleybus, autocars, navettes et transport à la demande.
- Avion, ferry, bateau fluvial, navires et liaisons lacustres.
- Taxi, VTC, covoiturage, autopartage, location de voiture, moto, scooter et vélo.
- Camping-car, van, marche et vélo ; téléphériques, télécabines, télésièges et funiculaires lorsque leur usage est pertinent.

### Chaînes de correspondances
- Combiner plusieurs modes et plusieurs opérateurs sur un seul itinéraire.
- Afficher gares, arrêts, terminaux, quais et voies uniquement lorsque confirmés par la source.
- Temps de transfert, distance à pied, accessibilité, marge de sécurité et risque de correspondance manquée.
- Itinéraires alternatifs en cas de retard, suppression, grève, fermeture ou interruption.
- Dernier kilomètre vers hôtel, chalet, village, station, refuge ou activité.
- Billets séparés et garanties de correspondance clairement distingués.

### Comparateurs
- Plus rapide, moins cher, moins de changements, moins de marche, plus accessible, plus confortable ou moins émetteur.
- Coût total estimé : billets, transferts, stationnement, péages et éventuels frais.
- Filtres poussette, fauteuil roulant, bagages, vélo, matériel de ski, animaux et enfants.

## 7. NYX HÉBERGEMENTS INFINITY

- Hôtels, auberges, résidences, appartements, maisons et chalets.
- Campings, caravanes, mobil-homes, vans, aires de camping-car et emplacements.
- Gîtes, chambres d'hôtes, refuges, villages vacances et hébergements insolites.
- Logements familiaux, romantiques, groupes, accessibles, avec cuisine, piscine, spa ou animaux acceptés.
- Comparaison du prix total, taxes, frais, dépôt, annulation, équipements et distance des transports/activités.

## 8. NYX FAMILLE & ANIMAUX

- Recherche par âge des enfants, équipements bébé, poussette, garde, clubs et écoles.
- Activités adaptées aux enfants, adolescents, parents et grands-parents.
- Aires de jeux, toilettes, tables à langer, menus et pauses familiales.
- Besoins d'accessibilité et handisport ; vérifier les caractéristiques réelles de chaque site.
- Hébergements, transports, restaurants et activités acceptant les animaux.
- Formalités, vaccination et documents de voyage pour animaux, sans remplacer un vétérinaire ou une autorité officielle.

## 9. NYX TRAVEL MANAGER INFINITY

- Itinéraire, calendrier, réservations, billets et confirmations centralisés.
- Passeports, cartes d'identité, visas, autorisations, formalités et exigences d'entrée à vérifier auprès des autorités officielles.
- Assurance voyage, annulation, santé, ski et sports ; comparaison des garanties, sans conseil juridique ou médical personnalisé.
- Liste de bagages selon destination, saison, météo, durée et activités.
- Rappels d'enregistrement, départ, correspondance, check-in/check-out et échéances.
- Carnet de voyage, contacts utiles, documents accessibles hors connexion et partage sélectif avec les proches.
- Informations sur droits des voyageurs, retards, annulations, réclamations et remboursements à partir des autorités compétentes.

## 10. NYX BUDGET & COMPARATEUR

- Budget global, par personne, par jour et par catégorie.
- Transport, hébergement, repas, activités, forfaits, matériel, carburant, péages et stationnement.
- Comparaison du coût total, frais obligatoires et conditions.
- Conversion monétaire avec date et source du taux.
- Suivi des dépenses et reçus avec consentement ; partage des frais entre voyageurs.
- Alertes de dépassement et scénarios économiques.
- Aucun paiement ou achat sans action et confirmation explicites de l'utilisateur.

## 11. NYX MÉTÉO, ALERTES & SÉCURITÉ

- Prévisions météo, alertes officielles, vigilance, neige, vent, orages, chaleur, incendies et inondations.
- Bulletins avalanche officiels, fermetures de pistes, sentiers, routes, cols et remontées.
- Numéros d'urgence, secours en montagne, refuges, pharmacies, services médicaux et consulats.
- Conseils de préparation et équipement adaptés au contexte, sans garantir l'absence de risque.
- Partage de position uniquement avec permission explicite, temporaire et révocable.
- Détection de perturbation et proposition d'alternatives ; ne pas présenter une alerte communautaire comme un fait confirmé.

## 12. NYX DÉCOUVERTES & CULTURE

- Patrimoine, châteaux, monuments, musées, sites naturels et visites guidées.
- Gastronomie, marchés, produits locaux, restaurants, fermes et routes thématiques.
- Concerts, spectacles, expositions, festivals, fêtes et événements.
- Horaires, tarifs, accessibilité, réservation et source officielle.

## 13. NYX MAP 3D & OFFLINE

- Carte 2D/3D, relief, satellite lorsque la licence le permet, rues, sentiers, pistes, arrêts et points d'intérêt.
- Itinéraires piétons, cyclables, routiers, transport public et montagne.
- Distance, dénivelé, difficulté, durée estimée et points d'eau/refuges lorsque documentés.
- Téléchargement de zones et contenus pour consultation hors connexion ; date de mise à jour visible.
- Navigation GPS avec consentement, économie de batterie et avertissement sur les limites de couverture.
- Respect des licences cartographiques et des restrictions des espaces protégés.

## 14. NYX COMMUNAUTÉ & SOUVENIRS

- Avis, photos, récits, recommandations et signalements communautaires.
- Groupes de sorties, familles, randonnée, ski et activités.
- Modération, signalement d'abus, lutte contre les faux avis et protection contre les arnaques.
- Albums, cartes des voyages, souvenirs, carnets et exports personnels.
- Consentement avant publication de photos, position ou informations concernant des mineurs.

## 15. NYX CONCIERGE AI — orchestration

- Comprendre une demande en langage naturel ou vocal.
- Préparer plusieurs scénarios de voyage et comparer leurs compromis.
- Réutiliser les préférences et contraintes communiquées par l'utilisateur, avec contrôle et confidentialité.
- Interroger les sources officielles et partenaires connectés ; citer la source et l'heure de consultation.
- Distinguer données prévues, temps réel, estimations, avis utilisateurs et informations non vérifiées.
- Signaler clairement l'absence de données, les tarifs non confirmés et les réservations non effectuées.
- Demander confirmation avant toute réservation, paiement, partage de position ou action engageante.

## 16. Données, intégrations et qualité

Sources à intégrer progressivement, selon disponibilité, licence, autorisation et conditions d'utilisation :
- Opérateurs et autorités de transport, GTFS/GTFS-RT, SIRI, horaires et perturbations officiels.
- SNCF et réseaux régionaux/urbains, aéroports, ports, compagnies et services de mobilité.
- Stations, offices de tourisme, remontées mécaniques, bulletins neige et webcams officielles.
- Météo et vigilance, bulletins avalanche et autorités de sécurité.
- Hébergeurs, billetteries, activités et fournisseurs de réservation via API ou liens autorisés.
- Cartographie et données publiques ouvertes avec attribution et respect des licences.
- Sources locales des communes, départements, régions et offices de tourisme.

Chaque donnée doit porter si possible : source, horodatage, période de validité, zone couverte, licence, fraîcheur et niveau de confiance. Les données temps réel ne sont jamais simulées ni inventées.

## 17. Confidentialité, sécurité et accessibilité

- Réutiliser l'authentification et les contrôles de sécurité existants de NYX GO.
- Minimisation des données, permissions au moment utile, consentement clair et révocation.
- Chiffrement en transit et au repos selon les capacités de l'infrastructure existante.
- Ne pas stocker les données de paiement ; utiliser des prestataires conformes et leurs flux sécurisés.
- Protection des mineurs, contrôle des publications et partage familial volontaire.
- Accessibilité de l'interface, navigation clavier/lecteur d'écran, contrastes et tailles de texte.
- Journalisation minimale, durée de conservation définie et suppression/export des données personnelles.

## 18. Statuts obligatoires et phases de livraison

Chaque capacité doit être enregistrée avec les statuts du référentiel NYX GO : **Prévu**, **Développé**, **Connecté** ou **Testé**. Le statut Testé exige une preuve datée et reproductible.

Ordre de réalisation recommandé :
1. **Fondations** : catalogue, recherche, destinations, favoris, profil de voyage et interface mobile accessible.
2. **Transport** : itinéraires multimodaux, horaires officiels, correspondances et alternatives.
3. **Tourisme** : activités, hébergements, montagne, neige et services familiaux.
4. **Planification** : budget, documents, carnet, alertes et partage.
5. **Temps réel** : flux opérateurs, météo, neige, fermetures et notifications.
6. **Partenariats** : disponibilités, réservation et paiement via intégrations autorisées.
7. **Extension internationale** : langues, monnaies, formalités, réseaux et sources locales.
8. **Optimisation** : cartes hors ligne, recommandations, accessibilité, qualité et performance.

## 19. Critères d'acceptation

- Le module fonctionne dans l'application NYX GO existante, sans application ou backend parallèle.
- L'interface n'affiche pas de faux horaires, prix, disponibilités, avis ou réservations.
- Chaque itinéraire expose ses étapes, changements, marges et limites de données.
- Une destination ou activité peut être filtrée par région, date, budget, public et accessibilité.
- Les erreurs de source, données périmées et absences de couverture sont signalées.
- Les permissions de localisation et de partage sont facultatives, explicites et révocables.
- Tests automatisés et tests Android réels documentés avant annonce de disponibilité.
- Les intégrations externes ne sont activées qu'après validation de leurs conditions, clés et droits d'accès.

## 20. Hors périmètre sans autorisation explicite

- Création d'une deuxième application ou d'un autre identifiant Android.
- Création d'un nouveau backend, projet de base de données ou service de production.
- Déploiement, migration ou modification des services de production existants.
- Achat, réservation, paiement, abonnement ou partage de données au nom de l'utilisateur.
- Scraping ou réutilisation de données en violation des licences et conditions des fournisseurs.
