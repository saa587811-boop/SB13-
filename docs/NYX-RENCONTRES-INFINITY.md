# NYX RENCONTRES INFINITY — spécification fonctionnelle

Statut : spécification produit à implémenter et tester. Ce document ne signifie pas que les fonctions sont déjà opérationnelles.

## Intégration
- Module intégré à l'application Android existante **NYX GO**, avec **NYX AI** comme assistante centrale.
- Ne pas créer une seconde application, un backend parallèle, une nouvelle URL d'API ou un nouvel identifiant Android.
- Réutiliser l'architecture et les services existants ; aucune modification de production sans validation et tests.

## Public et intentions
- Réservé aux personnes majeures (18 ans et plus), avec contrôle d'âge adapté.
- Rencontres amicales et amoureuses.
- Préférences explicites : rechercher des femmes, des hommes ou tous genres, selon le choix du membre.
- Respect du consentement ; aucune mise en relation ni communication non sollicitée.

## Couverture géographique française
Couverture de la France métropolitaine et des territoires ultramarins, sans se limiter aux grandes villes.

### Les 18 régions
**Métropole :** Auvergne-Rhône-Alpes ; Bourgogne-Franche-Comté ; Bretagne ; Centre-Val de Loire ; Corse ; Grand Est ; Hauts-de-France ; Île-de-France ; Normandie ; Nouvelle-Aquitaine ; Occitanie ; Pays de la Loire ; Provence-Alpes-Côte d'Azur.

**Outre-mer :** Guadeloupe ; Martinique ; Guyane ; La Réunion ; Mayotte.

### Maillage territorial
- Tous les départements et collectivités concernés.
- Toutes les communes, villes, villages et codes postaux, y compris les petites communes et zones rurales.
- Recherche par région, département, commune, code postal ou rayon autour d'une position choisie.
- Recherche dans une autre ville ou dans toute la France, sans imposer la proximité.
- Carte facultative ; aucune position exacte d'un membre ne doit être affichée publiquement.
- Alimenter et actualiser le référentiel depuis des sources publiques officielles, notamment le Code officiel géographique de l'INSEE et les référentiels postaux officiels. Ne pas coder une liste statique incomplète.
- Gérer les changements de codes, fusions/créations de communes et particularités ultramarines.

## Les six parties fonctionnelles

### 1. Profils et présentation
Profil, prénom/pseudonyme, âge selon règles légales, description, centres d'intérêt, intentions, photos facultatives, visibilité et gestion du profil. Vérification sans exposer de documents sensibles aux autres membres.

### 2. Rencontres et affinités
Suggestions selon préférences, intérêts et distance approximative ; filtres d'âge, localisation et intention ; choix de zone (proximité, commune, département, région ou France entière) ; favoris et likes ; mise en relation réciproque.

### 3. Chat et messages privés
Messagerie après mise en relation ou consentement ; blocage, signalement, suppression et contrôle des médias ; protections contre spam, harcèlement, liens malveillants et usurpation.

### 4. Appels vidéo et rendez-vous
Appels audio/vidéo avec accord des deux personnes ; invitations et organisation de rendez-vous ; conseils de sécurité pour les premières rencontres. Ne jamais révéler l'adresse personnelle ou la position précise.

### 5. Sécurité et confidentialité
Vérification d'âge ; lutte contre faux profils, fraude, chantage et harcèlement ; blocage et signalement accessibles ; modération avec recours ; réglages de visibilité, suppression/export et durées de conservation ; conformité RGPD (minimisation, transparence, sécurité et droits des personnes). Pas de suivi GPS en direct ni de position exacte publique.

### 6. NYX AI
Aide facultative à rédiger une présentation et démarrer une conversation ; suggestions d'affinités explicables sans promettre une compatibilité ; assistance sécurité et orientation vers blocage/signalement. NYX AI n'envoie aucun message, n'accepte aucun appel et ne partage aucune donnée personnelle sans action explicite du membre.

## Exigences techniques et validation
- Réutiliser l'authentification, les comptes, l'API et les services existants de NYX GO/NYX AI.
- Contrôles d'accès côté serveur, validation des entrées, limitation de débit, journalisation de sécurité et tests automatisés.
- Tester la recherche dans les 18 régions, les départements, petites communes, codes postaux et territoires ultramarins.
- Tester consentement, permissions, blocage, signalement, suppression de compte et droits RGPD.
- Ne présenter le module comme disponible qu'après implémentation, tests de sécurité, validation fonctionnelle et vérification Android.
