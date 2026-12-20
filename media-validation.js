'use strict';

/**
 * Compare the declared media type with a small, format-specific file signature.
 * This is a defensive first gate, not a malware scan or full media decoder.
 */
function matchesMediaSignature(buffer, contentType) {
  if (!Buffer.isBuffer(buffer)) return false;

  switch (contentType) {
    case 'image/jpeg':
      return buffer.length >= 3 &&
        buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
    case 'image/png':
      return buffer.length >= 8 &&
        buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
    case 'image/webp':
      return buffer.length >= 12 &&
        buffer.toString('ascii', 0, 4) === 'RIFF' &&
        buffer.toString('ascii', 8, 12) === 'WEBP';
    case 'video/mp4':
    case 'audio/mp4':
      return buffer.length >= 12 && buffer.toString('ascii', 4, 8) === 'ftyp';
    case 'video/webm':
    case 'audio/webm':
      return buffer.length >= 4 &&
        buffer.subarray(0, 4).equals(Buffer.from([0x1a, 0x45, 0xdf, 0xa3]));
    case 'audio/ogg':
      return buffer.length >= 4 && buffer.toString('ascii', 0, 4) === 'OggS';
    default:
      return false;
  }
}

module.exports = { matchesMediaSignature };
