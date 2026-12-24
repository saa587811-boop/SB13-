'use strict';
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.GrapheneShieldCore = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const TRUSTED_HOST = 'sb13-app.onrender.com';
  const SHORTENERS = new Set(['bit.ly', 'tinyurl.com', 't.co', 'goo.gl', 'ow.ly', 'is.gd', 'cutt.ly']);
  const PERMISSIONS = ['camera', 'microphone', 'geolocation', 'notifications'];

  function inspectUrl(value) {
    const raw = String(value || '').trim();
    if (!raw) return { status: 'invalid', safe: false, title: 'Adresse manquante', reasons: ['Saisis une adresse complète.'] };
    let url;
    try { url = new URL(raw); } catch {
      return { status: 'blocked', safe: false, title: 'Adresse invalide', reasons: ['Le format de cette adresse ne peut pas être vérifié.'] };
    }
    const host = url.hostname.toLowerCase().replace(/\.$/, '');
    const reasons = [];
    if (url.protocol !== 'https:') reasons.push('Seules les adresses HTTPS sont acceptées par le contrôle.');
    if (url.username || url.password) reasons.push('L’adresse contient des identifiants intégrés.');
    if (!host || host === 'localhost' || host.endsWith('.local') || /^\d{1,3}(\.\d{1,3}){3}$/.test(host) || host.startsWith('[')) {
      reasons.push('L’hôte est local ou utilise une adresse IP directe.');
    }
    if (host.startsWith('xn--') || /[^\x00-\x7F]/.test(host)) reasons.push('Le nom de domaine contient des caractères internationaux : vérifie chaque caractère.');
    if (SHORTENERS.has(host)) reasons.push('Un raccourcisseur masque la destination finale.');
    if (url.protocol === 'https:' && host === TRUSTED_HOST && (!url.port || url.port === '443') && !url.username && !url.password) {
      return { status: 'trusted', safe: true, title: 'Domaine officiel de l’application', host, reasons: [] };
    }
    if (reasons.some(x => x.startsWith('Seules') || x.startsWith('L’adresse contient'))) {
      return { status: 'blocked', safe: false, title: 'Adresse à ne pas ouvrir depuis l’application', host, reasons };
    }
    if (reasons.length) return { status: 'warning', safe: false, title: 'Adresse à vérifier manuellement', host, reasons };
    return { status: 'unknown', safe: false, title: 'Domaine externe non vérifié', host, reasons: ['HTTPS protège le transport, mais ne garantit pas que le site soit légitime. Vérifie le domaine et l’expéditeur.'] };
  }

  async function readPermissionStates(permissionApi) {
    const api = permissionApi || (typeof navigator !== 'undefined' ? navigator.permissions : null);
    const result = {};
    for (const name of PERMISSIONS) {
      if (!api || typeof api.query !== 'function') {
        result[name] = { state: 'unsupported', detail: 'État non exposé par ce navigateur.' };
        continue;
      }
      try {
        const item = await api.query({ name });
        result[name] = { state: item.state, detail: item.state === 'granted' ? 'Autorisation accordée' : item.state === 'denied' ? 'Autorisation refusée' : 'Autorisation non accordée' };
      } catch {
        result[name] = { state: 'unsupported', detail: 'Vérification non prise en charge ; aucune demande n’a été faite.' };
      }
    }
    return result;
  }

  function createAlertCenter(limit = 30) {
    const entries = [];
    const cap = Math.max(1, Math.min(100, Number(limit) || 30));
    return Object.freeze({
      add(type, message, severity = 'info') {
        const entry = Object.freeze({
          id: 'GS-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8),
          type: String(type || 'security').slice(0, 40),
          message: String(message || '').slice(0, 240),
          severity: ['info', 'warning', 'critical'].includes(severity) ? severity : 'info',
          createdAt: new Date().toISOString()
        });
        entries.unshift(entry);
        if (entries.length > cap) entries.length = cap;
        return entry;
      },
      list() { return entries.slice(); },
      clear() { entries.length = 0; }
    });
  }

  function sessionContext() {
    return Object.freeze({
      secureContext: typeof isSecureContext === 'boolean' && isSecureContext,
      https: typeof location !== 'undefined' && location.protocol === 'https:',
      online: typeof navigator !== 'undefined' && navigator.onLine === true,
      cookieAccess: typeof navigator !== 'undefined' && navigator.cookieEnabled === true,
      checkedAt: new Date().toISOString()
    });
  }

  return Object.freeze({ inspectUrl, readPermissionStates, createAlertCenter, sessionContext, version: '1.0.0' });
});
