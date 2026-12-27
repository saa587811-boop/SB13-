# NYX RENCONTRES INFINITY — spécification fonctionnelle

Statut : spécification produit à implémenter et tester. Ce document ne signifie pas que les fonctions sont déjà opérationnelles.

## Intégration et identité
- Module intégré à l'application Android existante **NYX GO**.
- Assistant central : **NYX AI**.
- Ne pas créer une seconde application, un backend parallèle, une nouvelle URL d'API ou un identifiant Android différent.
- Conserver l'architecture et les services existants ; toute évolution de production doit être validée et testée avant déploiement.

## Public et intentions
- Service réservé aux personnes majeures (18 ans et plus), avec contrôle d'âge adapté.
- Rencontres amicales et amoureuses.
- Préférences de recherche explicites : femmes, hommes ou tous genres, selon les choix de l'utilisateur.
- Respect du consentement, de la diversité et des choix de chacun ; aucune mise en relation non sollicitée.

## Couverture géographique française
La recherche doit couvrir la France métropolitaine et les territoires ultramarins, sans se limiter aux grandes agglomérations.

### Les 18 régions
**Métropole :**
1. Auvergne-Rhône-Alpes
2. Bourgogne-Franche-Comté
3. Bretagne
4. Centre-Val de Loire
5. Corse
6. Grand Est
7. Hauts-de-France
8. Île-de-France
9. Normandie
10. Nouvelle-Aquitaine
11. Occitanie
12. Pays de la Loire
13. Provence-Alpes-Côte d'Azur

**Outre-mer :**
14. Guadeloupe
15. Martinique
16. Guyane
17. La Réunion
18. Mayotte

### Maillage territorial
- Tous les départements et collectivités concernés.
- Toutes les communes, villes, villages et codes postaux, y compris les petites communes et zones rurales.
- Recherche par région, département, commune, code postal ou rayon autour d'une position choisie.
- Recherche dans une autre ville ou dans toute la France, sans imposer la proximité.
- Carte facultative ; la position exacte d'une personne ne doit jamais être affichée publiquement.
- Alimenter et actualiser le référentiel territorial depuis des sources publiques officielles (notamment le Code officiel géographique de l'INSEE et les référentiels postaux officiels). Ne pas maintenir une liste statique incomplète dans le code.
- Prévoir les changements de codes, fusions et créations de communes ainsi que les particularités ultramarines.

## Six parties fonctionnelles

### 1. Profils et présentation
- Profil, prénom/pseudonyme, tranche d'âge ou âge affiché selon règles légales, description, centres d'intérêt et intentions.
- Photos facultatives, paramètres de visibilité et gestion du profil.
- Contrôles de contenu et mécanisme de vérification sans exposer de documents sensibles aux autres membres.

### 2. Rencontres et affinités
- Découverte et suggestions selon préférences, intérêts et distance approximative.
- Filtres d'âge, de localisation et d'intention.
- Choix de la zone de recherche : proximité, commune, département, région ou France entière.
- Favoris, likes et mise en relation réciproque ; pas de message privé imposé sans accord.

### 3. Chat et messages privés
- Messagerie privée après mise en relation ou consentement.
- Blocage, signalement, suppression et contrôle des médias.
- Protection contre spam, harcèlement, liens malveillants et usurpation.

### 4. Appels vidéo et rendez-vous
- Appels audio/vidéo déclenchés avec accord des deux personnes.
- Invitations et organisation de rendez-vous.
- Conseils de sécurité pour les premières rencontres ; ne pas révéler l'adresse personnelle ni la position précise.

### 5. Sécurité et confidentialité
- Vérification d'âge et outils de lutte contre faux profils, fraude, chantage et harcèlement.
- Blocage et signalement accessibles depuis chaque profil et conversation.
- Modération avec recours et traitement des signalements.
- Paramètres de visibilité, consentement, suppression/export des données et durées de conservation.
- Conformité RGPD : minimisation des données, base légale, transparence, sécurité, droits des personnes et protection renforcée des données de localisation.
- Ne jamais afficher la position GPS exacte d'un membre ni permettre de suivre quelqu'un en temps réel.

### 6. NYX AI
- Aide facultative à rédiger une présentation et à démarrer une conversation.
- Suggestions d'affinités explicables, sans prétendre garantir une compatibilité ou une relation.
- Assistance à la sécurité et orientation vers les outils de blocage/signalement.
- Ne pas envoyer de message, accepter un appel ou partager une donnée personnelle au nom du membre sans action explicite.

## Exigences techniques et validation
- Réutiliser l'authentification, les comptes, l'API et les services existants de NYX GO/NYX AI.
- Prévoir des contrôles d'accès côté serveur, validation des entrées, limitation de débit, journalisation de sécurité et tests automatisés.
- Tester la recherche dans les 18 régions, les départements, les petites communes, les codes postaux et les territoires ultramarins.
- Tester les permissions, le consentement, le blocage, le signalement, la suppression de compte et les droits RGPD.
- Ne présenter le module comme disponible qu'après implémentation, tests de sécurité, validation fonctionnelle et vérification sur Android.
