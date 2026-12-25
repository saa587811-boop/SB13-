'use strict';
const crypto = require('node:crypto');
const { promisify } = require('node:util');
const scrypt = promisify(crypto.scrypt);
const BASE32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
function validatePassword(password) {
  if (typeof password !== 'string' || password.length < 12 || password.length > 200) return { valid: false, reason: 'Le mot de passe doit contenir entre 12 et 200 caractères.' };
  if (!/[a-z]/.test(password) || !/[A-Z]/.test(password) || !/[0-9]/.test(password)) return { valid: false, reason: 'Utilise au moins une minuscule, une majuscule et un chiffre.' };
  return { valid: true };
}
async function hashPassword(password) {
  const policy = validatePassword(password);
  if (!policy.valid) throw new TypeError(policy.reason);
  const salt = crypto.randomBytes(16);
  const derived = await scrypt(password, salt, 64, { N: 16384, r: 8, p: 1, maxmem: 64 * 1024 * 1024 });
  return { algorithm: 'scrypt', salt: salt.toString('base64url'), hash: derived.toString('base64url'), version: 1 };
}
async function verifyPassword(password, record) {
  if (typeof password !== 'string' || !record || record.algorithm !== 'scrypt' || record.version !== 1) return false;
  try {
    const salt = Buffer.from(record.salt, 'base64url'), expected = Buffer.from(record.hash, 'base64url');
    if (salt.length !== 16 || expected.length !== 64) return false;
    const actual = await scrypt(password, salt, 64, { N: 16384, r: 8, p: 1, maxmem: 64 * 1024 * 1024 });
    return crypto.timingSafeEqual(actual, expected);
  } catch { return false; }
}
function encodeBase32(buffer) {
  let bits = '';
  for (const byte of buffer) bits += byte.toString(2).padStart(8, '0');
  let output = '';
  for (let i = 0; i < bits.length; i += 5) output += BASE32[parseInt(bits.slice(i, i + 5).padEnd(5, '0'), 2)];
  return output;
}
function generateTotpSecret() { return encodeBase32(crypto.randomBytes(20)); }
function base32Decode(input) {
  let bits = '';
  for (const char of String(input).replace(/=+$/,'').toUpperCase()) {
    const value = BASE32.indexOf(char);
    if (value < 0) throw new TypeError('Secret TOTP invalide.');
    bits += value.toString(2).padStart(5, '0');
  }
  const bytes = [];
  for (let i = 0; i + 8 <= bits.length; i += 8) bytes.push(parseInt(bits.slice(i, i + 8), 2));
  return Buffer.from(bytes);
}
function totpAt(secret, counter) {
  const key = base32Decode(secret), msg = Buffer.alloc(8);
  msg.writeBigUInt64BE(BigInt(counter));
  const digest = crypto.createHmac('sha1', key).update(msg).digest();
  const index = digest[digest.length - 1] & 0x0f;
  return String((digest.readUInt32BE(index) & 0x7fffffff) % 1000000).padStart(6, '0');
}
function verifyTotp(secret, token, { now = Date.now(), window = 1 } = {}) {
  if (!/^\d{6}$/.test(String(token)) || !Number.isInteger(window) || window < 0 || window > 2) return false;
  let key;
  try { key = base32Decode(secret); } catch { return false; }
  if (key.length < 16) return false;
  const counter = Math.floor(now / 30000);
  for (let offset = -window; offset <= window; offset++) {
    const candidate = totpAt(secret, counter + offset);
    if (crypto.timingSafeEqual(Buffer.from(candidate), Buffer.from(String(token)))) return true;
  }
  return false;
}
function createRecoveryCodes(count = 8) {
  if (!Number.isInteger(count) || count < 1 || count > 20) throw new RangeError('Nombre de codes invalide.');
  return Array.from({ length: count }, () => crypto.randomBytes(8).toString('hex').toUpperCase());
}
function hashRecoveryCode(code) {
  return crypto.createHash('sha256').update(String(code).replace(/[^a-f0-9]/gi,'').toUpperCase()).digest('hex');
}
module.exports = { validatePassword, hashPassword, verifyPassword, generateTotpSecret, verifyTotp, createRecoveryCodes, hashRecoveryCode };
