# NYX GO — deux avatars photoréalistes 3D

## Décision produit
NYX GO propose deux apparences sélectionnables pour la même assistante NYX AI :
- **NYX Blonde** : personnage féminin synthétique original, photoréaliste.
- **NYX Brune** : personnage féminin synthétique original, photoréaliste.

Les deux avatars partagent le même cerveau NYX, la même mémoire autorisée par compte, les mêmes outils et la même voix française configurable. Le choix d'apparence ne crée ni second assistant ni second compte.

## Exigence visuelle et animation
Il ne s'agit pas de portraits fixes ni de vidéos préenregistrées. Chaque apparence doit être un véritable modèle 3D riggé, affiché et animé en temps réel :
- visage détaillé, cheveux, peau et éclairage réalistes ;
- rig facial/blendshapes : clignement, regard, sourcils, sourire et phonèmes ;
- synchronisation labiale avec l'audio effectivement diffusé ;
- rig corps complet avec cycles de marche, arrêt, demi-tour, gestes, posture debout et assise ;
- transitions naturelles entre repos, écoute, réflexion, parole et déplacement ;
- caméra cadrée en portrait sur Android, avec option plein écran.

## Architecture technique proposée
- Rendu 3D temps réel dans la PWA/Capacitor avec Three.js et modèles glTF/GLB ou VRM compatibles.
- Deux fichiers de modèles distincts, optimisés mobile, avec licences et droits d'utilisation vérifiés.
- Un contrôleur d'animation commun pilote les états et les clips; un contrôleur facial commun pilote les expressions et le lip-sync.
- NYX CENTRAL BRAIN reste l'unique source de conversation et de décision.
- Le moteur vocal existant peut fournir l'audio; le système de lip-sync reçoit les phonèmes/visèmes ou analyse l'audio localement selon la solution retenue.
- Aucun secret fournisseur dans l'APK. Tout service distant passe par le backend existant après authentification.

## Parcours utilisateur
1. Ouvrir « NYX AI » dans NYX GO.
2. Choisir « Blonde » ou « Brune »; mémoriser le choix localement par appareil, avec possibilité de le changer.
3. Appuyer sur « Démarrer » pour lancer la conversation. Le micro reste fermé avant autorisation explicite.
4. NYX regarde l'utilisateur, écoute, réfléchit, répond et anime le visage en synchronisation.
5. Les commandes « Couper le micro », « Couper le son » et « Terminer » restent toujours accessibles.
6. L'utilisateur peut demander « viens », « avance », « tourne-toi », « assieds-toi » ou « reviens »; l'avatar exécute uniquement les animations disponibles et indique clairement toute limite.

## Découpage de réalisation
### Phase 1 — socle 3D
- Intégrer le rendu Three.js dans un écran isolé.
- Charger un modèle temporaire de test sous licence compatible.
- Tester performances, mémoire, température et fluidité sur Android milieu de gamme.
- Ajouter sélection Blonde/Brune et états d'animation.

### Phase 2 — personnages finaux
- Obtenir/créer deux modèles originaux photoréalistes avec droits commerciaux documentés.
- Vérifier les rigs corps, visages, cheveux, visèmes et clips de locomotion.
- Optimiser textures, géométrie, niveaux de détail et chargement différé.

### Phase 3 — voix et cerveau
- Connecter l'audio de NYX AI au contrôleur de lip-sync.
- Synchroniser états d'écoute/réflexion/parole avec la conversation réelle.
- Conserver le chat texte si le moteur vocal ou 3D est indisponible.

### Phase 4 — validation
- Tests Android réels : installation, démarrage, changement d'avatar, marche, interruption vocale, perte réseau, reprise, arrêt des ressources.
- Mesurer FPS, consommation mémoire/batterie et latence audio-lèvres.
- Ne déclarer le module opérationnel qu'après tests sur appareil.

## Confidentialité et sécurité
- Microphone désactivé jusqu'à une action et permission explicites.
- Caméra de l'utilisateur désactivée par défaut; aucun suivi du visage sans consentement distinct.
- Indiquer clairement que les deux personnages sont des avatars IA.
- Pas d'enregistrement audio/vidéo par défaut.
- Ne pas reproduire l'apparence ou la voix d'une personne réelle sans autorisation et droits vérifiables.

## Limites à ne pas masquer
Une image générée sert de référence artistique, pas de modèle 3D animé. Un service d'avatar vidéo/lip-sync peut fournir une tête parlante, mais ne garantit pas un corps 3D libre qui marche et se déplace dans la scène. Pour respecter la demande « tout en 3D » et la marche, le parcours principal est un moteur 3D temps réel avec modèles riggés et clips de locomotion. Les modèles finaux et leurs licences doivent être fournis ou acquis avant de prétendre que les deux personnages sont terminés.

## Critères d'acceptation
- Les deux apparences sont sélectionnables dans une seule application NYX GO.
- Chaque personnage est un modèle 3D temps réel, pas une image statique.
- Le visage réagit et les lèvres suivent la voix.
- Le corps peut marcher, s'arrêter, tourner et faire des gestes avec des transitions crédibles.
- Les deux personnages répondent avec le même NYX AI.
- Le microphone se coupe immédiatement et l'écran reste utilisable en mode texte.
- Le build Android et les tests de performances réussissent avant publication.
