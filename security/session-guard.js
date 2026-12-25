'use strict';
const crypto = require('node:crypto');
function digestSessionId(id) {
  if (typeof id !== 'string' || !/^[a-f0-9]{64}$/i.test(id)) return null;
  return crypto.createHash('sha256').update(id).digest('hex');
}
function createSessionId() { return crypto.randomBytes(32).toString('hex'); }
function parseCookies(header = '') {
  const result = Object.create(null);
  for (const part of String(header).split(';')) {
    const index = part.indexOf('=');
    if (index <= 0) continue;
    const key = part.slice(0, index).trim(), raw = part.slice(index + 1).trim();
    if (!key || Object.hasOwn(result, key)) continue;
    try { result[key] = decodeURIComponent(raw); } catch { /* malformed cookie ignored */ }
  }
  return result;
}
class SessionGuard {
  constructor({ ttlMs = 7 * 24 * 60 * 60 * 1000, now = Date.now } = {}) {
    if (!Number.isSafeInteger(ttlMs) || ttlMs < 1000) throw new TypeError('Durée de session invalide.');
    this.ttlMs = ttlMs; this.now = now; this.sessions = new Map();
  }
  issue(userId) {
    if (typeof userId !== 'string' || !userId) throw new TypeError('Identifiant utilisateur requis.');
    const id = createSessionId();
    this.sessions.set(digestSessionId(id), { userId, expiresAt: this.now() + this.ttlMs, createdAt: this.now() });
    return id;
  }
  verify(id) {
    const digest = digestSessionId(id);
    if (!digest) return null;
    const session = this.sessions.get(digest);
    if (!session) return null;
    if (session.expiresAt <= this.now()) { this.sessions.delete(digest); return null; }
    return { userId: session.userId, expiresAt: session.expiresAt };
  }
  revoke(id) { const digest = digestSessionId(id); return digest ? this.sessions.delete(digest) : false; }
  revokeUser(userId) {
    let count = 0;
    for (const [digest, session] of this.sessions) if (session.userId === userId) { this.sessions.delete(digest); count++; }
    return count;
  }
  prune() {
    let count = 0;
    for (const [digest, session] of this.sessions) if (session.expiresAt <= this.now()) { this.sessions.delete(digest); count++; }
    return count;
  }
}
module.exports = { SessionGuard, parseCookies, createSessionId, digestSessionId };
