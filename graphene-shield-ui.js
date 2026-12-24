'use strict';
(() => {
  const install = () => {
    const panel = document.getElementById('graphene-shield') || document.getElementById('sb13-graphene-shield');
    const core = window.GrapheneShieldCore;
    if (!panel || !core || panel.querySelector('#graphene-shield-live-tools')) return;

    const card = document.createElement('section');
    card.id = 'graphene-shield-live-tools';
    card.className = 'v3-box';
    card.style.marginTop = '14px';

    const heading = document.createElement('h3');
    heading.textContent = 'Graphene Shield — contrôles actifs de l’application';
    const intro = document.createElement('p');
    intro.className = 'small-note';
    intro.textContent = 'Les contrôles ci-dessous restent dans l’application. Ils ne demandent jamais une permission sans ton action.';
    card.append(heading, intro);

    const urlLabel = document.createElement('label');
    urlLabel.htmlFor = 'graphene-url-input';
    urlLabel.textContent = 'Vérifier une adresse avant de l’ouvrir';
    const urlInput = document.createElement('input');
    urlInput.id = 'graphene-url-input';
    urlInput.type = 'url';
    urlInput.inputMode = 'url';
    urlInput.autocomplete = 'url';
    urlInput.placeholder = 'https://exemple.fr';
    const urlButton = document.createElement('button');
    urlButton.type = 'button';
    urlButton.textContent = 'Analyser le lien';
    const urlResult = document.createElement('p');
    urlResult.className = 'status';
    urlResult.setAttribute('role', 'status');
    urlResult.setAttribute('aria-live', 'polite');
    card.append(urlLabel, urlInput, urlButton, urlResult);

    const permissionTitle = document.createElement('h4');
    permissionTitle.textContent = 'Permissions du navigateur';
    const permissionButton = document.createElement('button');
    permissionButton.type = 'button';
    permissionButton.className = 'ghost-button';
    permissionButton.textContent = 'Vérifier caméra, micro, GPS et notifications';
    const permissionList = document.createElement('ul');
    permissionList.className = 'small-note';
    const permissionNote = document.createElement('p');
    permissionNote.className = 'small-note';
    permissionNote.textContent = 'Lecture seule : aucun accès à la caméra, au micro ou au GPS n’est déclenché par cette vérification.';
    card.append(permissionTitle, permissionButton, permissionList, permissionNote);

    const alertTitle = document.createElement('h4');
    alertTitle.textContent = 'Centre d’alertes local';
    const alertList = document.createElement('ul');
    alertList.className = 'small-note';
    const clearButton = document.createElement('button');
    clearButton.type = 'button';
    clearButton.className = 'ghost-button';
    clearButton.textContent = 'Effacer les alertes de cette session';
    card.append(alertTitle, alertList, clearButton);

    const context = core.sessionContext();
    const contextLine = document.createElement('p');
    contextLine.className = 'small-note';
    contextLine.textContent = 'Contexte : ' + (context.https && context.secureContext ? 'connexion sécurisée' : 'contexte non sécurisé') + ' · ' + (context.online ? 'en ligne' : 'hors ligne') + '.';
    card.append(contextLine);

    const alerts = core.createAlertCenter(20);
    const renderAlerts = () => {
      alertList.replaceChildren();
      const items = alerts.list();
      if (!items.length) {
        const li = document.createElement('li');
        li.textContent = 'Aucune alerte enregistrée pendant cette session.';
        alertList.append(li);
        return;
      }
      for (const alert of items) {
        const li = document.createElement('li');
        li.textContent = '[' + alert.severity.toUpperCase() + '] ' + alert.message;
        alertList.append(li);
      }
    };
    urlButton.addEventListener('click', () => {
      const result = core.inspectUrl(urlInput.value);
      urlResult.textContent = result.title + (result.host ? ' — ' + result.host : '') + (result.reasons.length ? ' : ' + result.reasons.join(' ') : '');
      if (result.status === 'blocked' || result.status === 'warning') {
        alerts.add('url', result.title + ' — ' + (result.host || 'adresse saisie'), result.status === 'blocked' ? 'critical' : 'warning');
        renderAlerts();
      }
    });
    permissionButton.addEventListener('click', async () => {
      permissionButton.disabled = true;
      permissionList.replaceChildren();
      const states = await core.readPermissionStates();
      for (const [name, value] of Object.entries(states)) {
        const li = document.createElement('li');
        li.textContent = name + ' : ' + value.detail;
        permissionList.append(li);
        if (value.state === 'denied') alerts.add('permission', 'Permission ' + name + ' refusée', 'info');
      }
      renderAlerts();
      permissionButton.disabled = false;
    });
    clearButton.addEventListener('click', () => { alerts.clear(); renderAlerts(); });
    window.addEventListener('sb13:nyx-report', event => {
      const findings = Array.isArray(event.detail?.findings) ? event.detail.findings : [];
      for (const finding of findings) {
        if (finding.severity === 'critical' || finding.severity === 'high') {
          alerts.add('NYX', finding.title + ' — ' + finding.detail, finding.severity === 'critical' ? 'critical' : 'warning');
        }
      }
      renderAlerts();
    });
    renderAlerts();
    panel.append(card);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', install, { once: true });
  else install();
})();
