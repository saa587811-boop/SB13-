# GHOST BUS NYX AI INFINITY — NYX CYBER DEFENSE STACK

## Objectif
Ajouter une couche de défense réelle à GRAPHENE SHIELD INFINITY pour les infrastructures que l'équipe possède ou est autorisée à administrer. Ces outils défendent les systèmes ; ils ne servent pas à pirater, perturber ou prendre le contrôle de tiers.

## Choix techniques retenus
- **CrowdSec** : détection comportementale à partir des journaux et signaux HTTP ; les composants de remédiation appliquent les décisions de blocage. L'intégration officielle OPNsense peut analyser ses journaux et bloquer du trafic en amont.
- **Wazuh** : supervision SIEM/XDR des hôtes équipés d'agents, collecte de journaux, inventaire, détection et alertes. Le manager, l'indexer et le dashboard sont hébergés sur une infrastructure serveur dédiée, pas dans l'application Android.
- **OPNsense** : pare-feu réseau principal retenu pour le premier déploiement. pfSense reste une alternative documentée, pas un deuxième pare-feu à déployer en parallèle au départ.
- **SafeLine WAF** : WAF principal à évaluer pour protéger les applications Web et API derrière un reverse proxy. open-appsec reste une alternative, pas un second WAF actif en parallèle.

## Répartition dans les 10 programmes
- **03 — NYX CYBER THREAT SHIELD** : CrowdSec, détection des comportements malveillants et décisions de remédiation.
- **04 — NYX NETWORK & WEB SHIELD** : OPNsense, filtrage réseau et protection du périmètre.
- **08 — NYX CLOUD & API SHIELD** : SafeLine WAF, protection des applications Web et API ; Wazuh surveille les serveurs.
- **09 — NYX SECURITY INTELLIGENCE** : corrélation des alertes, inventaire et priorisation des vulnérabilités via Wazuh et les journaux CrowdSec.
- **10 — NYX SECURITY RESPONSE CENTER** : tableau de bord des alertes, incidents, actions autorisées et preuves de test.

## Architecture cible

```text
Internet
   |
OPNsense (pare-feu réseau)
   |-----------------------------|
   |                             |
Applications Web/API        Serveurs et hôtes
   |                             |
SafeLine WAF                 Agents Wazuh
   |                             |
Journaux WAF / proxy         Wazuh Manager
   |                             |
CrowdSec (analyse)           Wazuh Indexer + Dashboard
   |                             |
Remediation / bouncer        Alertes et inventaire
   |_____________________________|
                 |
       NYX SECURITY CORE
       Normalisation, corrélation,
       journalisation et alertes
```

Le schéma représente une architecture cible, pas une infrastructure déjà installée. Les flux exacts, ports, certificats, règles et composants de remédiation seront définis à partir des serveurs réellement disponibles.

## Ordre de réalisation
1. **Inventaire et prérequis** : identifier les serveurs, systèmes, domaines, applications, réseaux, volumes de journaux et responsables autorisés. Ne jamais scanner un réseau tiers sans autorisation.
2. **Laboratoire isolé** : déployer OPNsense et CrowdSec dans un environnement de test ; vérifier les journaux, les alertes et les blocages avec des scénarios de test inoffensifs.
3. **Supervision** : installer les composants centraux Wazuh sur un serveur dédié ; enrôler uniquement les hôtes autorisés et vérifier TLS, authentification et contrôle d'accès.
4. **Protection Web** : placer SafeLine devant une application de test, commencer en mode observation/détection si disponible, mesurer les faux positifs, puis activer le blocage après validation.
5. **Connecteurs NYX** : créer des collecteurs côté serveur à privilèges minimaux. Normaliser les événements dans NYX SECURITY CORE sans exposer les consoles d'administration à Internet.
6. **Validation** : tests de détection, blocage, faux positifs, disponibilité, restauration et journalisation ; publier une preuve datée pour chaque capacité.

## Sécurité opérationnelle obligatoire
- Consoles d'administration accessibles uniquement via VPN ou réseau d'administration restreint.
- MFA, comptes nominatifs, rôles minimaux, TLS et rotation des secrets.
- Secrets conservés dans le gestionnaire de secrets de l'infrastructure ; aucun mot de passe, jeton ou clé privée dans Git, le JavaScript client ou l'APK.
- Pas de blocage automatique global avant période d'observation et liste d'exclusion contrôlée pour éviter de couper des utilisateurs légitimes.
- Journaliser les actions administratives et les changements de règles.
- Ne pas collecter de contenu personnel sans nécessité, base légale et information appropriée.

## Statuts honnêtes dans l'application
- **Prévu** : décrit dans le catalogue.
- **Configuré** : configuration écrite, non encore vérifiée en fonctionnement.
- **Connecté** : échange authentifié observé avec le service.
- **Testé** : test reproductible réussi, avec date et résultat.
- **En production** : surveillance continue, procédures de reprise et responsable identifiés.

Tant qu'aucune infrastructure n'est connectée, l'interface doit afficher **« Architecture définie — installation et connexion à réaliser »**. Ne jamais afficher « protégé », « bloqué » ou « actif » sur la seule base de la présence du module dans le catalogue.

## Références officielles
- CrowdSec : https://docs.crowdsec.net/docs/intro/
- CrowdSec sur OPNsense : https://docs.crowdsec.net/u/getting_started/installation/opnsense/
- Architecture Wazuh : https://documentation.wazuh.com/current/getting-started/architecture.html
- Agent Wazuh sur OPNsense : https://docs.opnsense.org/manual/wazuh-agent.html
- OPNsense : https://opnsense.org/
- pfSense (alternative) : https://www.pfsense.org/
- SafeLine : https://waf.chaitin.com/
- open-appsec (alternative) : https://www.openappsec.io/
