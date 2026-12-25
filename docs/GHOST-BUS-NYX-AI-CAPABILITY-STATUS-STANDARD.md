# GHOST BUS NYX AI — Référentiel de suivi des capacités

## Objectif

Construire un catalogue central pouvant atteindre **100 000 capacités**, organisé par familles fonctionnelles, tout en conservant une seule application cohérente : **GHOST BUS NYX AI**.

Le nombre de capacités est un objectif de catalogue et de développement. Il ne signifie pas que ces capacités existent déjà, sont connectées ou sont opérationnelles.

## Statuts obligatoires

Chaque capacité, sans exception, possède un statut explicite parmi les quatre états suivants :

| Statut | Définition | Condition d'attribution |
|---|---|---|
| **Prévu** | La capacité est inscrite au catalogue. | Son objectif, sa famille et son périmètre sont décrits. |
| **Développé** | Le code de la capacité existe. | Une implémentation identifiable est présente dans le dépôt. Cela ne prouve pas qu'elle fonctionne ni qu'elle est connectée. |
| **Connecté** | La capacité communique avec les services nécessaires. | Les intégrations, API, données, permissions ou services requis sont effectivement configurés et joignables. |
| **Testé** | Le fonctionnement de la capacité a été vérifié. | Des tests pertinents ont été exécutés et leurs résultats sont enregistrés. |

Les statuts ne doivent pas être déduits de la seule présence d'un écran, d'un bouton, d'une maquette, d'une mention dans une documentation ou d'un nom de module.

## Règle de vérité produit

**Une fonction ne doit jamais être déclarée opérationnelle simplement parce qu'elle apparaît dans un écran.**

- Une interface ou une maquette seule reste **Prévu**.
- Du code présent, mais sans preuve d'intégration, peut être **Développé**.
- Une connexion configurée sans vérification de fonctionnement ne suffit pas à déclarer la capacité **Testé**.
- Le statut **Testé** exige une preuve datée : test automatisé ou manuel, résultat, environnement et version/commit concernés.
- En cas d'échec, de preuve absente ou de doute, ne pas annoncer la capacité comme opérationnelle. Conserver le dernier statut prouvé et signaler le blocage.
- Les statuts doivent être mis à jour capacité par capacité ; la réussite d'un workflow global ne valide pas automatiquement toutes les fonctions du produit.

## Fiche obligatoire pour chaque capacité

Chaque entrée du catalogue doit au minimum contenir :

1. Identifiant unique et nom stable.
2. Famille et sous-famille.
3. Description, objectif et périmètre fonctionnel.
4. Statut actuel : Prévu, Développé, Connecté ou Testé.
5. Dépendances : API, moteur IA, service externe, données, permissions ou matériel requis.
6. Références de réalisation : fichiers, composants, commit ou pull request.
7. Preuves de connexion, si le statut l'exige.
8. Tests effectués, date, environnement, version et résultat, si le statut l'exige.
9. Limites connues, éléments non pris en charge et prochaines étapes.

Une capacité peut également porter des notes de blocage et une date de dernière vérification. Les preuves doivent être consultables et liées à la bonne capacité.

## Catalogue central et familles

- Maintenir un registre unique des capacités, avec identifiants uniques et classement par familles/sous-familles.
- Éviter les doublons : une capacité commune doit être référencée ou réutilisée plutôt que recréée sous plusieurs noms.
- Relier les modules entre eux par des dépendances explicites, sans transformer l'application en plusieurs applications incohérentes.
- Toute nouvelle capacité doit être ajoutée au registre avant d'être présentée comme une fonction livrée.
- Préserver les familles fonctionnelles existantes et permettre d'en ajouter sans casser la numérotation ni les identifiants déjà attribués.
- Afficher séparément le nombre de capacités prévues, développées, connectées et testées. Ne jamais confondre le total du catalogue avec le nombre de fonctions opérationnelles.

## Règle de communication

Dans l'interface, les tableaux de bord, les rapports et la documentation, afficher le statut réel de chaque capacité. Employer « opérationnelle » uniquement lorsque les conditions de connexion et de test sont satisfaites et que les preuves correspondantes sont disponibles. Sinon, indiquer clairement le statut et ce qui reste à faire.

Ce référentiel s'applique à **toutes les familles, tous les modules et toutes les capacités** de GHOST BUS NYX AI, y compris les futures entrées du catalogue jusqu'à l'objectif de 100 000 capacités.
