# NYX CENTRAL BRAIN — fondation phase 1

NYX AI reste l'identité unique de l'assistant et l'autorité de routage. OpenAI, Anthropic et Google restent des moteurs techniques interchangeables.

## Livré dans cette fondation
- Registre initial de 12 familles de modules, avec identifiants uniques et statuts explicites.
- Routage préparatoire d'une demande vers une famille, avec alternatives éventuelles.
- Marquage des demandes nécessitant une confirmation humaine avant toute action externe.
- Marquage des demandes qui exigent une source temps réel vérifiée.
- Aucun appel téléphonique, achat, publication, partage ou autre action externe n'est exécuté par ce planificateur.

## Limites
- Le registre ne prouve pas que les modules listés sont intégrés.
- Les modules indiqués « prévu » restent à développer.
- Cette première fondation expose une fonction de planification côté serveur ; le branchement complet au chat, à la mémoire persistante et aux agents spécialisés sera fait dans les étapes suivantes.
- Aucun secret fournisseur ni jeton utilisateur n'est stocké dans ce module.

## Tests
Exécuter `npm test --prefix ghost-bus/backend`.
