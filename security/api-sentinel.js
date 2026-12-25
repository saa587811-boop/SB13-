'use strict';
class ApiRateLimiter {
  constructor({ limit = 120, windowMs = 60_000, now = Date.now, maxKeys = 10_000 } = {}) {
    if (!Number.isInteger(limit) || limit < 1 || !Number.isSafeInteger(windowMs) || windowMs < 1000) throw new TypeError('Configuration de limitation invalide.');
    this.limit = limit; this.windowMs = windowMs; this.now = now; this.maxKeys = maxKeys; this.entries = new Map();
  }
  check(key) {
    const id = String(key || 'unknown').slice(0, 200), now = this.now();
    let entry = this.entries.get(id);
    if (!entry || entry.resetAt <= now) entry = { count: 0, resetAt: now + this.windowMs };
    entry.count += 1; this.entries.delete(id); this.entries.set(id, entry);
    while (this.entries.size > this.maxKeys) this.entries.delete(this.entries.keys().next().value);
    return { allowed: entry.count <= this.limit, remaining: Math.max(0, this.limit - entry.count), resetAt: entry.resetAt, retryAfterSeconds: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)) };
  }
  prune() {
    const now = this.now(); let removed = 0;
    for (const [key, entry] of this.entries) if (entry.resetAt <= now) { this.entries.delete(key); removed++; }
    return removed;
  }
}
function validateJsonContentType(contentType) { return typeof contentType === 'string' && /^application\/json(?:\s*;|$)/i.test(contentType); }
function validateContentLength(value, maxBytes = 20 * 1024) {
  if (value === undefined) return true;
  const size = Number(value);
  return Number.isSafeInteger(size) && size >= 0 && size <= maxBytes;
}
module.exports = { ApiRateLimiter, validateJsonContentType, validateContentLength };
