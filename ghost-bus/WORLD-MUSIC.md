# Ghost Bus NYX AI — intégration World Music

## Objectif
Créer un espace de découverte musicale international visant les 195 pays (193 États membres de l'ONU, plus le Saint-Siège et l'État de Palestine).

## Périmètre
- Musiques traditionnelles, folkloriques, anciennes, classiques et contemporaines.
- Tous les grands genres et scènes locales : rap, pop, rock, électro, jazz, blues, reggae, R&B, musiques classiques et régionales.
- Recherche par région, pays, style, artiste ou titre.
- Couverture visée des nouveautés 2025–2026 et des archives musicales anciennes.
- Exemples de scènes à couvrir : Algérie (raï, chaâbi, kabyle, staïfi, gnawa, rap), Maroc (chaâbi, amazigh, gnawa, aïta, andalou, rap), Tunisie (mezoued, malouf, stambeli, rap, pop), ainsi que Chine, Thaïlande, Russie et Tchétchénie.

## Ambition de catalogue
Viser à terme un catalogue très vaste pouvant atteindre plusieurs millions de titres si les fournisseurs sous licence et les droits territoriaux le permettent. Ce volume est un objectif, pas un nombre de morceaux actuellement disponibles ou garanti.

## État de cette phase
- Interface de découverte et filtres région/pays/style : intégrés dans la branche.
- Catalogue réel, recherche de titres, lecture audio et nombre de morceaux disponibles : non connectés.
- Ne pas afficher un nombre de chansons comme s'il était déjà disponible.
- La lecture devra passer par un fournisseur ou catalogue disposant des droits/licences nécessaires dans les pays concernés.
- Les clés et jetons du fournisseur doivent rester côté serveur, jamais dans l'APK ou le JavaScript client.

## Prochaines intégrations
1. Choisir un fournisseur musical autorisé couvrant le plus grand nombre de territoires.
2. Connecter recherche, métadonnées, pochettes, liens d'écoute et disponibilité régionale via un backend sécurisé.
3. Afficher clairement les pays/styles couverts et les titres indisponibles.
4. Ajouter playlists, favoris et recommandations uniquement selon les droits et API du fournisseur.
