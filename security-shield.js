'use strict';
(() => {
  const install = () => {
    const menu = document.getElementById('sb13-menu-grid');
    const panel = document.getElementById('graphene-shield') ||
      document.getElementById('sb13-graphene-shield');

    // index.html already provides the Graphene Shield menu entry and main panel.
    // Avoid creating a second menu item or a duplicate security panel.
    if (!panel) return;

    const menuLink = menu?.querySelector('a[href="#graphene-shield"], a[href="#sb13-graphene-shield"]');
    if (menuLink) {
      menuLink.addEventListener('click', () => {
        setTimeout(() => panel.scrollIntoView({ behavior: 'smooth', block: 'start' }), 0);
      }, { once: true });
    }

    if (panel.querySelector('#sb13-shield-checks')) return;

    const card = document.createElement('div');
    card.className = 'v3-box';
    card.style.marginTop = '12px';

    const heading = document.createElement('h3');
    heading.textContent = 'Ma vérification de sécurité';
    card.append(heading);

    const note = document.createElement('p');
    note.className = 'small-note';
    note.textContent = 'Coche les réglages que tu as vérifiés sur ton téléphone. Ces coches sont un pense-bête local, pas un scan automatique.';
    card.append(note);

    const list = document.createElement('div');
    list.id = 'sb13-shield-checks';
    const items = [
      ['updates', 'Mon téléphone est à jour', 'Vérifier les mises à jour Android et de sécurité.'],
      ['screenlock', 'Verrouillage écran activé', 'Utiliser un code robuste et une méthode de verrouillage adaptée.'],
      ['permissions', 'Autorisations vérifiées', 'Contrôler caméra, micro, photos et localisation.'],
      ['notifications', 'Notifications sensibles masquées', 'Vérifier le contenu affiché sur l’écran verrouillé.'],
      ['password', 'Mot de passe unique utilisé', 'Ne pas réutiliser le mot de passe d’un autre site.']
    ];

    let saved = {};
    const storageKey = 'sb13-graphene-shield-checks-v1';
    try {
      saved = JSON.parse(localStorage.getItem(storageKey) || '{}') || {};
    } catch {
      saved = {};
    }

    const inputs = [];
    for (const [key, title, description] of items) {
      const label = document.createElement('label');
      label.className = 'privacy-row';

      const textWrap = document.createElement('span');
      const strong = document.createElement('strong');
      strong.textContent = title;
      const detail = document.createElement('span');
      detail.className = 'small-note';
      detail.textContent = description;
      textWrap.append(strong, detail);

      const input = document.createElement('input');
      input.type = 'checkbox';
      input.dataset.shieldCheck = key;
      input.checked = saved[key] === true;
      inputs.push(input);
      label.append(textWrap, input);
      list.append(label);
    }
    card.append(list);

    const status = document.createElement('p');
    status.id = 'sb13-shield-status';
    status.className = 'status';
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');
    card.append(status);

    const disclaimer = document.createElement('p');
    disclaimer.className = 'small-note';
    disclaimer.textContent = 'Ces vérifications ne certifient pas la sécurité du téléphone. SB13 ne peut pas activer les protections Android ni confirmer que GrapheneOS est installé.';
    card.append(disclaimer);

    const controls = panel.querySelector('.v3-box');
    if (controls) controls.insertAdjacentElement('afterend', card);
    else panel.append(card);

    const updateStatus = () => {
      const done = inputs.filter(input => input.checked).length;
      status.textContent = done + ' vérification(s) cochée(s) sur ' + inputs.length + '. Ce résultat ne certifie pas la sécurité du téléphone ou du compte.';
    };

    for (const input of inputs) {
      input.addEventListener('change', () => {
        const state = {};
        for (const checkbox of inputs) {
          state[checkbox.dataset.shieldCheck] = checkbox.checked;
        }
        try {
          localStorage.setItem(storageKey, JSON.stringify(state));
        } catch {
          // The checklist remains usable for this page session if storage is blocked.
        }
        updateStatus();
      });
    }
    updateStatus();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', install, { once: true });
  } else {
    install();
  }

  // Native Android diagnostics: real read-only values supplied by MainActivity.kt.
  const installNativeScanner = () => {
    const panel = document.getElementById('graphene-shield') ||
      document.getElementById('sb13-graphene-shield');
    if (!panel || panel.querySelector('#sb13-native-scan')) return;

    const card = document.createElement('section');
    card.id = 'sb13-native-scan';
    card.className = 'v3-box';
    card.style.marginTop = '14px';

    const title = document.createElement('h3');
    title.textContent = 'Scan réel du téléphone Android';
    const intro = document.createElement('p');
    intro.className = 'small-note';
    intro.textContent = 'Contrôle local des réglages Android accessibles à SB13. Aucune donnée personnelle n’est envoyée.';
    const button = document.createElement('button');
    button.type = 'button';
    button.id = 'sb13-native-scan-button';
    button.textContent = '🔥 Lancer le scan Android';
    const summary = document.createElement('p');
    summary.id = 'sb13-native-scan-summary';
    summary.className = 'status';
    summary.setAttribute('role', 'status');
    summary.setAttribute('aria-live', 'polite');
    const results = document.createElement('ul');
    results.id = 'sb13-native-scan-results';
    const disclaimer = document.createElement('p');
    disclaimer.className = 'small-note';
    disclaimer.textContent = 'Limites : ce contrôle ne fouille pas les données privées des autres applications et ne remplace pas un antivirus. Les indices de root ne sont pas une preuve.';

    card.append(title, intro, button, summary, results, disclaimer);
    panel.append(card);

    const addResult = (label, detail, state) => {
      const item = document.createElement('li');
      item.textContent = (state === 'ok' ? '✓ ' : state === 'warning' ? '⚠ ' : '• ') + label + ' : ' + detail;
      results.append(item);
    };
    const dateText = value => {
      if (!value || value === '0000-00-00') return 'non communiqué';
      const date = new Date(value + 'T00:00:00');
      return Number.isNaN(date.valueOf()) ? value : date.toLocaleDateString('fr-FR');
    };

    button.addEventListener('click', () => {
      results.replaceChildren();
      summary.textContent = 'Analyse en cours…';
      button.disabled = true;
      try {
        if (!window.SB13Security || typeof window.SB13Security.getDeviceSecurityReport !== 'function') {
          throw new Error('Scan natif disponible uniquement dans l’application Android SB13 à jour.');
        }
        const report = JSON.parse(window.SB13Security.getDeviceSecurityReport());
        if (!report.available) throw new Error(report.error || 'Diagnostic indisponible.');

        addResult('Version Android', report.androidRelease + ' (API ' + report.androidSdk + ')', 'ok');
        addResult('Correctif de sécurité', dateText(report.securityPatch),
          report.securityPatch && report.securityPatch !== '0000-00-00' ? 'ok' : 'unknown');
        addResult('Verrouillage écran', report.screenLock ? 'activé' : 'non détecté',
          report.screenLock ? 'ok' : 'warning');

        const encryption = {
          active: 'chiffrement actif',
          active_per_user: 'chiffrement actif par utilisateur',
          inactive: 'chiffrement inactif',
          activating: 'activation en cours',
          unsupported_or_unknown: 'non pris en charge ou statut inconnu',
          unknown: 'statut inconnu'
        }[report.encryption] || 'statut inconnu';
        addResult('Chiffrement', encryption,
          report.encryption === 'active' || report.encryption === 'active_per_user' ? 'ok' :
          report.encryption === 'inactive' ? 'warning' : 'unknown');

        addResult('Options développeur', report.developerOptions ? 'activées' : 'désactivées',
          report.developerOptions ? 'warning' : 'ok');
        addResult('Débogage USB (ADB)', report.adbEnabled ? 'activé' : 'désactivé',
          report.adbEnabled ? 'warning' : 'ok');
        addResult('Indices de root', report.rootIndicators ?
          'indice détecté (à vérifier, faux positifs possibles)' : 'aucun indice courant détecté',
          report.rootIndicators ? 'warning' : 'ok');
        addResult('Connexion réseau', report.networkValidated ? 'connectivité validée' :
          report.networkConnected ? 'réseau présent, validation indisponible' : 'pas de réseau validé',
          report.networkValidated ? 'ok' : 'warning');
        addResult('Version de l’application', report.appDebuggable ?
          'build de débogage détecté' : 'build non marqué débogable',
          report.appDebuggable ? 'warning' : 'ok');

        const warnings = [
          !report.screenLock,
          report.encryption === 'inactive',
          report.developerOptions,
          report.adbEnabled,
          report.rootIndicators,
          !report.networkValidated,
          report.appDebuggable
        ].filter(Boolean).length;
        summary.textContent = warnings === 0 ?
          'Contrôles terminés : aucun avertissement parmi les contrôles disponibles.' :
          'Contrôles terminés : ' + warnings + ' point(s) à vérifier. Consulte les détails ci-dessous.';
        const time = new Date(report.checkedAt).toLocaleString('fr-FR');
        const footer = document.createElement('li');
        footer.textContent = 'Analyse locale terminée le ' + time + '. ' + report.privacy;
        results.append(footer);
      } catch (error) {
        summary.textContent = error && error.message ? error.message : 'Impossible de lancer le diagnostic.';
        addResult('Disponibilité', summary.textContent, 'warning');
      } finally {
        button.disabled = false;
      }
    });
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', installNativeScanner, { once: true });
  } else {
    installNativeScanner();
  };


  // GRAPHENE SHIELD INFINITY — catalogue compact de 10 programmes.
  // Catalogue informatif : chaque capacité opérationnelle doit être implémentée et testée séparément.
  const installGraphenePrograms = () => {
    const panel = document.getElementById('graphene-shield') ||
      document.getElementById('sb13-graphene-shield');
    if (!panel || panel.querySelector('#nyx-graphene-programs')) return;

    const programs = [
      ['01', 'NYX DEVICE SHIELD', 'Appareils, Android, intégrité et diagnostic', [
        'Inventaire et état de l’appareil',
        'Mises à jour Android et correctifs',
        'Contrôles de configuration accessibles',
        'Compatibilité GrapheneOS (information, sans certification)'
      ]],
      ['02', 'NYX IDENTITY & ACCOUNT SHIELD', 'Identités, comptes et authentification', [
        'Conseils MFA et mots de passe uniques',
        'Gestion des sessions de l’application',
        'Alertes de connexion disponibles',
        'Prévention de l’usurpation d’identité'
      ]],
      ['03', 'NYX CYBER THREAT SHIELD', 'Malwares, logiciels espions et intrusions', [
        'Analyse des fichiers explicitement sélectionnés',
        'Vérification de réputation et de signatures',
        'Indicateurs de compromission',
        'Rapports avec limites et faux positifs'
      ]],
      ['04', 'NYX NETWORK & WEB SHIELD', 'Réseaux, navigation et hameçonnage', [
        'Vérification HTTPS et certificats visibles',
        'Analyse de liens et domaines suspects',
        'Conseils Wi-Fi, DNS et VPN',
        'Détection assistée des messages frauduleux'
      ]],
      ['05', 'NYX DATA & PRIVACY SHIELD', 'Données personnelles et confidentialité', [
        'Conseils de minimisation des données',
        'Protection et partage contrôlé des fichiers',
        'Chiffrement des données gérées par l’application',
        'Informations RGPD et durée de conservation'
      ]],
      ['06', 'NYX SENSOR & PERMISSION SHIELD', 'GPS, caméra, microphone et permissions', [
        'Guide de vérification des permissions Android',
        'Contrôle des accès exposés par les API système',
        'Historique local lorsque disponible',
        'Conseils pour révoquer les accès inutiles'
      ]],
      ['07', 'NYX SOCIAL & BANKING SHIELD', 'Ameli, Carte Vitale et prévention des fraudes', [
        'Détection des faux SMS et faux remboursements',
        'Vérification des liens vers les domaines officiels',
        'Protection des justificatifs sélectionnés',
        'Aucune connexion ni action au nom des organismes'
      ]],
      ['08', 'NYX CLOUD & API SHIELD', 'Cloud, stockage et connexions API', [
        'Contrôle des configurations d’accès',
        'Protection des jetons et secrets côté serveur',
        'Validation des échanges API',
        'Sauvegardes et synchronisation sécurisées'
      ]],
      ['09', 'NYX SECURITY INTELLIGENCE', 'Veille, audit et vulnérabilités', [
        'Veille sur les avis de sécurité officiels',
        'Analyse des dépendances et CVE',
        'Audit de configuration autorisé',
        'Priorisation des correctifs'
      ]],
      ['10', 'NYX SECURITY RESPONSE CENTER', 'Alertes, incidents et récupération', [
        'Alertes classées par gravité',
        'Procédures de réponse guidées',
        'Journal et rapports d’incident',
        'Sauvegarde et restauration vérifiables'
      ]]
    ];

    const section = document.createElement('section');
    section.id = 'nyx-graphene-programs';
    section.className = 'v3-box';
    section.style.marginTop = '14px';

    const heading = document.createElement('h3');
    heading.textContent = 'NYX AI — GRAPHENE SHIELD INFINITY';
    const intro = document.createElement('p');
    intro.className = 'small-note';
    intro.textContent = '10 programmes regroupés. Ouvre chaque programme pour consulter son périmètre. Les éléments ci-dessous décrivent le catalogue, pas des protections toutes déjà actives.';
    const list = document.createElement('div');
    list.className = 'nyx-graphene-program-list';

    for (const [number, name, description, modules] of programs) {
      const details = document.createElement('details');
      details.className = 'privacy-row';
      const summary = document.createElement('summary');
      summary.style.cursor = 'pointer';
      summary.textContent = number + ' — ' + name;
      const text = document.createElement('p');
      text.className = 'small-note';
      text.textContent = description;
      const ul = document.createElement('ul');
      ul.className = 'small-note';
      for (const module of modules) {
        const li = document.createElement('li');
        li.textContent = module;
        ul.append(li);
      }
      const state = document.createElement('p');
      state.className = 'small-note';
      state.textContent = 'Statut : catalogue défini · intégration et tests à réaliser selon les capacités Android disponibles.';
      details.append(summary, text, ul, state);
      list.append(details);
    }

    const footer = document.createElement('p');
    footer.className = 'small-note';
    footer.textContent = 'Limite importante : une application Android ordinaire ne peut pas inspecter librement les données privées des autres applications ni garantir une protection antivirus système complète.';
    const cyber = document.createElement('section');
    cyber.id = 'nyx-cyber-defense-stack';
    cyber.className = 'v3-box';
    cyber.style.marginTop = '14px';

    const cyberTitle = document.createElement('h3');
    cyberTitle.textContent = 'NYX CYBER DEFENSE STACK';
    const cyberIntro = document.createElement('p');
    cyberIntro.className = 'small-note';
    cyberIntro.textContent = 'Technologies réelles retenues pour les infrastructures administrées avec autorisation. Catalogue d’architecture : aucune protection serveur n’est déclarée active avant installation et test.';
    const cyberList = document.createElement('ul');
    cyberList.className = 'small-note';
    const cyberItems = [
      ['CrowdSec', 'Détection comportementale et remédiation des IP malveillantes — prévu, non connecté.'],
      ['Wazuh', 'Supervision SIEM/XDR des serveurs et hôtes équipés — prévu, non connecté.'],
      ['OPNsense', 'Pare-feu réseau principal retenu ; pfSense reste une alternative — prévu, non installé.'],
      ['SafeLine WAF', 'Protection Web/API principale à évaluer ; open-appsec reste une alternative — prévu, non installé.']
    ];
    for (const [name, description] of cyberItems) {
      const item = document.createElement('li');
      item.textContent = name + ' — ' + description;
      cyberList.append(item);
    }
    const cyberStatus = document.createElement('p');
    cyberStatus.className = 'small-note';
    cyberStatus.textContent = 'Statut global : architecture définie · installation, connexion et tests à réaliser sur une infrastructure dédiée.';
    const cyberDoc = document.createElement('p');
    cyberDoc.className = 'small-note';
    cyberDoc.textContent = 'Plan technique : docs/NYX-CYBER-DEFENSE-STACK.md';
    cyber.append(cyberTitle, cyberIntro, cyberList, cyberStatus, cyberDoc);

    section.append(cyber);
    section.append(heading, intro, list, footer);
    panel.append(section);
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', installGraphenePrograms, { once: true });
  } else {
    installGraphenePrograms();
  };


  // NYX BUNKER MODE — interface de protection d'écran.
  // La protection n'est déclarée active que si le pont Android natif confirme l'activation.
  const installNyxBunkerMode = () => {
    const panel = document.getElementById('graphene-shield') ||
      document.getElementById('sb13-graphene-shield');
    if (!panel || panel.querySelector('#nyx-bunker-mode')) return;

    const card = document.createElement('section');
    card.id = 'nyx-bunker-mode';
    card.className = 'v3-box';
    card.style.marginTop = '14px';

    const title = document.createElement('h3');
    title.textContent = 'NYX BUNKER MODE — Protection des contenus';
    const intro = document.createElement('p');
    intro.className = 'small-note';
    intro.textContent = 'Protège l’écran de cette application contre les captures et enregistrements pris en charge par Android. Le mode agit sur la fenêtre de l’application, pas sur le téléphone d’une autre personne.';
    const status = document.createElement('p');
    status.id = 'nyx-bunker-status';
    status.className = 'status';
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');
    status.textContent = 'Protection native non vérifiée — intégration Android requise.';
    const button = document.createElement('button');
    button.type = 'button';
    button.id = 'nyx-bunker-toggle';
    button.textContent = 'Activer le mode BUNKER';
    const details = document.createElement('p');
    details.className = 'small-note';
    details.textContent = 'Quand le pont natif sera intégré, Android FLAG_SECURE pourra empêcher les captures et certains enregistrements de la fenêtre protégée. Une capture bloquée peut apparaître noire ou être refusée selon l’appareil. Cela ne bloque pas une photo prise avec un autre appareil.';
    const detection = document.createElement('p');
    detection.className = 'small-note';
    detection.textContent = 'La détection des captures est distincte du blocage et dépend de la version Android et des API disponibles. Aucune tentative ne sera annoncée comme détectée sans signal système réel.';

    let enabled = false;
    button.addEventListener('click', () => {
      const bridge = window.SB13Security;
      if (!bridge || typeof bridge.setScreenCaptureProtection !== 'function') {
        status.textContent = 'Indisponible : le pont Android setScreenCaptureProtection() doit être ajouté et testé dans MainActivity.';
        return;
      }
      button.disabled = true;
      try {
        const raw = bridge.setScreenCaptureProtection(!enabled);
        const result = typeof raw === 'string' ? JSON.parse(raw) : raw;
        if (!result || result.success !== true) {
          throw new Error(result && result.message ? result.message : 'Android n’a pas confirmé le changement.');
        }
        enabled = !enabled;
        button.textContent = enabled ? 'Désactiver le mode BUNKER' : 'Activer le mode BUNKER';
        status.textContent = enabled
          ? 'Mode BUNKER activé et confirmé par Android pour cette fenêtre.'
          : 'Mode BUNKER désactivé et confirmé par Android.';
      } catch (error) {
        status.textContent = 'Échec de l’activation : ' + (error && error.message ? error.message : 'résultat natif invalide.');
      } finally {
        button.disabled = false;
      }
    });

    card.append(title, intro, status, button, details, detection);
    panel.append(card);
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', installNyxBunkerMode, { once: true });
  } else {
    installNyxBunkerMode();
  }

})();