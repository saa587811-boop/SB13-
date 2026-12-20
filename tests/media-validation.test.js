'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { matchesMediaSignature } = require('../media-validation');

const signatures = [
  ['image/jpeg', Buffer.from([0xff, 0xd8, 0xff, 0x00])],
  ['image/png', Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])],
  ['image/webp', Buffer.from('RIFF0000WEBP')],
  ['video/mp4', Buffer.from('0000ftypisom')],
  ['audio/mp4', Buffer.from('0000ftypM4A ')],
  ['video/webm', Buffer.from([0x1a, 0x45, 0xdf, 0xa3, 0x00])],
  ['audio/webm', Buffer.from([0x1a, 0x45, 0xdf, 0xa3, 0x00])],
  ['audio/ogg', Buffer.from('OggS0000')]
];

for (const [type, bytes] of signatures) {
  test('accepts expected signature for ' + type, () => {
    assert.equal(matchesMediaSignature(bytes, type), true);
  });
}

test('rejects a declared type that does not match the file bytes', () => {
  assert.equal(matchesMediaSignature(Buffer.from('<script>alert(1)</script>'), 'image/png'), false);
  assert.equal(matchesMediaSignature(Buffer.from('OggS0000'), 'audio/webm'), false);
});

test('rejects unsupported types and non-buffer input', () => {
  assert.equal(matchesMediaSignature(Buffer.from('anything'), 'application/octet-stream'), false);
  assert.equal(matchesMediaSignature('not a buffer', 'image/jpeg'), false);
  assert.equal(matchesMediaSignature(Buffer.alloc(0), 'image/jpeg'), false);
});
