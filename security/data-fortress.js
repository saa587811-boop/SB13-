'use strict';
const crypto = require('node:crypto');
const ALGORITHM = 'aes-256-gcm';
function loadEncryptionKey(value = process.env.NYX_DATA_ENCRYPTION_KEY) {
  if (typeof value !== 'string' || !value) throw new Error('NYX_DATA_ENCRYPTION_KEY est absent.');
  const key = Buffer.from(value, 'base64');
  if (key.length !== 32) throw new Error('NYX_DATA_ENCRYPTION_KEY doit être une clé base64 de 32 octets.');
  return key;
}
function encrypt(plaintext, key = loadEncryptionKey()) {
  if (!Buffer.isBuffer(key) || key.length !== 32) throw new TypeError('Clé AES-256 invalide.');
  if (typeof plaintext !== 'string') throw new TypeError('Le texte à chiffrer doit être une chaîne.');
  const iv = crypto.randomBytes(12), cipher = crypto.createCipheriv(ALGORITHM, key, iv);
  const ciphertext = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
  return { version: 1, algorithm: ALGORITHM, iv: iv.toString('base64'), tag: cipher.getAuthTag().toString('base64'), ciphertext: ciphertext.toString('base64') };
}
function decrypt(record, key = loadEncryptionKey()) {
  if (!Buffer.isBuffer(key) || key.length !== 32) throw new TypeError('Clé AES-256 invalide.');
  if (!record || record.version !== 1 || record.algorithm !== ALGORITHM) throw new TypeError('Format chiffré non pris en charge.');
  const iv = Buffer.from(record.iv || '', 'base64'), tag = Buffer.from(record.tag || '', 'base64'), ciphertext = Buffer.from(record.ciphertext || '', 'base64');
  if (iv.length !== 12 || tag.length !== 16) throw new TypeError('Enveloppe chiffrée invalide.');
  const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString('utf8');
}
module.exports = { loadEncryptionKey, encrypt, decrypt };
