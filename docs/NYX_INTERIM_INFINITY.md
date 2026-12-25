# NYX INTERIM INFINITY — Cahier des charges

## Objectif
Créer dans GHOST BUS NYX AI INFINITY un service national moderne qui aide les candidats à trouver des missions d'intérim et permet de découvrir les agences d'emploi en France. Le service doit agréger des sources autorisées et renvoyer vers le recruteur ou l'agence pour candidater. Il ne prétend pas être une agence de travail temporaire ni signer des contrats tant que les autorisations, partenariats et processus juridiques nécessaires ne sont pas en place.

## Périmètre fonctionnel

### 1. Annuaire des agences
- Recherche par nom, enseigne, spécialité, métier, ville, code postal, département, région et rayon GPS.
- Fiche agence : nom, adresse, téléphone, site officiel, horaires, secteurs, source et date de dernière vérification.
- Distinguer une entreprise, une marque/réseau et chacun de ses établissements physiques pour éviter les doubles comptes.
- Filtres : agences généralistes, spécialisées, indépendantes, réseaux nationaux et agences adhérentes à une organisation professionnelle.
- L'annuaire Prism'emploi est une source de départ pour les entreprises adhérentes ; il ne doit pas être présenté comme l'inventaire exhaustif de toutes les agences françaises.

### 2. Recherche de missions
- Types : missions de quelques heures/jours, missions courtes, missions longues, travail saisonnier, intérim spécialisé et CDI intérimaire.
- Filtres : métier et appellations, compétences, secteur, localisation, distance, durée, dates, horaires, rémunération, expérience, permis/certifications et mobilité.
- Carte et liste, tri par pertinence, distance et date.
- Chaque annonce affiche la source, la date de collecte, la date de publication si fournie, la date d'expiration si connue, le lien de candidature et un état de fraîcheur.
- Détection des doublons entre sources ; ne pas fusionner des offres qui diffèrent sur le lieu, les horaires ou les conditions.
- Les annonces expirées ou dont la disponibilité n'est plus confirmée sont masquées ou clairement signalées.

### 3. Espace candidat
- Profil facultatif, CV et compétences, métiers recherchés, mobilité, disponibilité et préférences de contrat.
- Favoris, alertes, historique des recherches et suivi des candidatures.
- Assistant NYX pour améliorer un CV, préparer une candidature et expliquer une annonce ; l'assistant ne doit jamais inventer d'expérience ou de qualification.
- Consentement explicite avant tout partage de données personnelles avec une agence ou un employeur.

### 4. Espace agence / employeur (phase ultérieure)
- Portail professionnel après vérification de l'organisation.
- Dépôt et gestion d'offres, réception des candidatures et messagerie.
- Contrôles de qualité, lutte contre les annonces frauduleuses et signalement.
- Ne pas proposer de signature de contrat, paie ou mise à disposition de salariés avant étude juridique et partenariats adaptés.

## Sources et intégrations à étudier
1. **France Travail — API Offres d'emploi** : source importante d'offres actives ; accès soumis à une demande et à une licence/validation. Conserver les conditions d'utilisation et les règles de réutilisation.
2. **Prism'emploi — annuaire des adhérents** : point de départ pour découvrir les entreprises adhérentes et leurs coordonnées publiques. Ne pas extrapoler cet annuaire à toutes les agences.
3. **La Bonne Boîte / France Travail** : piste pour identifier les entreprises susceptibles de recruter et soutenir les candidatures spontanées ; vérifier les modalités d'accès et les conditions d'usage.
4. **Sites carrières et flux des réseaux d'intérim** : intégration uniquement via API, flux, accord ou lien de redirection autorisé. Ne pas aspirer des sites en violation de leurs conditions.
5. **Autres plateformes et agences indépendantes** : partenariats ou flux autorisés, avec attribution claire de la source.

## Architecture technique proposée
- Connecteurs indépendants par source (API/flux/partenaire), avec gestion des clés et secrets côté serveur uniquement.
- Modèle canonique séparant `agency_company`, `agency_location`, `job_offer`, `source`, `candidate_profile`, `saved_search` et `application_tracking`.
- Identifiants externes et empreintes de dédoublonnage ; journalisation de la provenance et de la date de mise à jour.
- Tâches planifiées pour synchronisation, expiration et contrôle de fraîcheur.
- Recherche géographique à partir des communes et coordonnées ; géolocalisation uniquement après autorisation de l'utilisateur.
- Sécurité : contrôle d'accès, minimisation des données, chiffrement en transit, protection contre les abus, durée de conservation définie et suppression/export des données personnelles.
- Accessibilité mobile, interface responsive et langage clair.

## Parcours principal
1. Le candidat choisit un métier ou décrit ce qu'il sait faire.
2. Il indique une ville, un département, une région ou active la géolocalisation.
3. NYX affiche les agences et missions pertinentes issues des sources connectées.
4. Le candidat compare les conditions, vérifie la source et ouvre le lien officiel pour postuler.
5. Il peut enregistrer la recherche et activer une alerte.

## Statuts de confiance à afficher
- **Source officielle / partenaire** : flux reçu directement d'une source autorisée.
- **Lien externe** : annonce consultable chez le recruteur, disponibilité non confirmée par NYX.
- **À vérifier** : données partielles ou date de mise à jour trop ancienne.
- **Expirée** : date dépassée ou retrait confirmé.

## Plan de réalisation
- Étape 1 : annuaire des agences, recherche géographique et fiches sourcées.
- Étape 2 : recherche d'offres avec un premier connecteur autorisé (France Travail après obtention d'accès).
- Étape 3 : dédoublonnage, alertes, favoris et suivi des candidatures.
- Étape 4 : connecteurs partenaires des réseaux d'intérim et portails spécialisés.
- Étape 5 : espace professionnel, publication et gestion des candidatures après validation juridique et sécurité.

## Critères d'acceptation du premier prototype
- L'utilisateur peut rechercher une agence par ville ou code postal.
- Chaque fiche affiche une source et une date de vérification.
- Les établissements sont distingués des groupes pour limiter les doublons.
- Les missions affichées indiquent clairement leur source et renvoient vers le site autorisé pour candidater.
- Aucune annonce, agence, disponibilité, rémunération ou intégration n'est inventée.
- L'interface fonctionne sur téléphone Android et ordinateur.

## État
Cahier des charges initial enregistré. Les connecteurs, données réelles et fonctions de candidature restent à intégrer et tester ; ce document ne signifie pas que les agences ou offres sont déjà connectées.
