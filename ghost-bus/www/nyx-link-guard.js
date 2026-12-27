'use strict';
(() => {
  const panelId = 'graphene-shield';
  const moduleId = 'nyx-link-guard';
  const el = (tag, text, className) => {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    if (className) node.className = className;
    return node;
  };

  function inspect(raw) {
    const findings = [];
    let url;
    try {
      url = new URL(raw.trim());
    } catch (_) {
      return { level: 'invalid', title: 'Adresse invalide', findings: ['Saisis une adresse complète, par exemple https://exemple.fr.'] };
    }

    if (!['https:', 'http:'].includes(url.protocol)) {
      findings.push('Protocole inhabituel : n’ouvre pas cette adresse depuis un message inattendu.');
    }
    if (url.protocol === 'http:') {
      findings.push('Connexion HTTP non chiffrée : les données échangées peuvent être exposées.');
    }
    if (url.username || url.password) {
      findings.push('L’adresse contient des identifiants intégrés avant le nom de domaine.');
    }
    const host = url.hostname.toLowerCase();
    if (host.startsWith('xn--') || host.includes('.xn--')) {
      findings.push('Le domaine utilise un encodage internationalisé : vérifie attentivement son orthographe.');
    }
    if (/^(\d{1,3}\.){3}\d{1,3}$/.test(host) || host.startsWith('[')) {
      findings.push('L’adresse utilise une adresse IP au lieu d’un nom de domaine habituel.');
    }
    if (host.split('.').length > 5) {
      findings.push('Le nom de domaine comporte de nombreux sous-domaines : vérifie le domaine principal.');
    }
    if (/(login|verify|verification|secure|account|password|wallet|bank|payment|gift|claim|urgent)/i.test(url.pathname + url.search)) {
      findings.push('Le chemin ou les paramètres contiennent des termes souvent utilisés dans des messages pressants ou des pages de connexion. Ce signal seul ne prouve pas une fraude.');
    }
    if (url.protocol === 'https:' && findings.length === 0) {
      return { level: 'no-local-indicator', title: 'Aucun indicateur évident détecté', findings: ['HTTPS est utilisé et aucun des signaux locaux simples n’a été relevé. Cela ne garantit pas que le site est fiable.'] };
    }
    return {
      level: findings.length ? 'review' : 'no-local-indicator',
      title: findings.length ? 'Vérification recommandée' : 'Aucun indicateur évident détecté',
      findings: findings.length ? findings : ['Aucun signal local simple détecté. La réputation du site n’a pas été vérifiée.']
    };
  }

  function install() {
    const panel = document.getElementById(panelId);
    if (!panel || document.getElementById(moduleId)) return;

    const card = el('section', undefined, 'v3-box');
    card.id = moduleId;
    card.style.marginTop = '14px';
    card.append(el('h3', 'NYX LINK GUARD — vérification de lien'));
    card.append(el('p', 'Analyse locale de l’adresse uniquement. NYX ne visite pas le site et ne consulte pas de base mondiale de réputation.'));
    const input = el('input');
    input.type = 'url';
    input.inputMode = 'url';
    input.autocomplete = 'off';
    input.spellcheck = false;
    input.placeholder = 'https://exemple.fr';
    input.setAttribute('aria-label', 'Adresse Internet à vérifier');
    const button = el('button', 'Analyser cette adresse');
    button.type = 'button';
    const result = el('div', 'Aucune analyse effectuée.', 'status');
    result.setAttribute('role', 'status');
    result.setAttribute('aria-live', 'polite');
    const list = el('ul');
    card.append(input, button, result, list);
    panel.append(card);

    button.addEventListener('click', () => {
      const report = inspect(input.value);
      result.textContent = report.title;
      result.dataset.level = report.level;
      list.replaceChildren();
      for (const finding of report.findings) list.append(el('li', finding));
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', install, { once: true });
  } else {
    install();
  }
  window.NYXLinkGuard = Object.freeze({ inspect });
})();