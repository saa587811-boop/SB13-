'use strict';
/* SB13 CryptoVault — chiffrement local de texte avec Web Crypto.
   Le secret n'est jamais stocké ni envoyé au serveur. Export chiffré portable JSON. */
(() => {
  const menu = document.getElementById('sb13-menu-grid');
  const anchor = menu?.closest('section');
  if (!anchor || document.getElementById('sb13-cryptovault')) return;
  const style = document.createElement('style');
  style.textContent = '.sb13-vault{margin:16px 0;padding:16px;border:1px solid #6650a4;border-radius:16px;background:#171323;color:inherit}.sb13-vault textarea,.sb13-vault input{display:block;width:100%;box-sizing:border-box;margin:8px 0;padding:10px;border-radius:9px}.sb13-vault textarea{min-height:110px}.sb13-vault-actions{display:flex;gap:8px;flex-wrap:wrap}.sb13-vault-status{min-height:22px;font-size:13px}.sb13-vault small{opacity:.8}';
  document.head.append(style);
  const panel = document.createElement('section');
  panel.id = 'sb13-cryptovault';
  panel.className = 'sb13-vault';
  panel.innerHTML = '<h2>🔐 SB13 CryptoVault</h2><p>Chiffre et déchiffre un texte directement sur cet appareil avec AES-GCM et une clé dérivée par PBKDF2. Le mot de passe n’est ni enregistré ni envoyé.</p><label for="sb13-vault-secret">Mot de passe de chiffrement (12 caractères minimum)</label><input id="sb13-vault-secret" type="password" minlength="12" autocomplete="new-password" placeholder="Phrase secrète forte"><label for="sb13-vault-input">Texte à chiffrer ou paquet JSON à déchiffrer</label><textarea id="sb13-vault-input" maxlength="100000" placeholder="Ton texte ou colle ici un paquet chiffré SB13…"></textarea><div class="sb13-vault-actions"><button type="button" id="sb13-vault-encrypt">Chiffrer</button><button type="button" id="sb13-vault-decrypt">Déchiffrer</button><button type="button" id="sb13-vault-copy">Copier le résultat</button></div><label for="sb13-vault-output">Résultat</label><textarea id="sb13-vault-output" readonly aria-label="Résultat du chiffrement ou du déchiffrement"></textarea><p class="sb13-vault-status" id="sb13-vault-status" role="status" aria-live="polite"></p><small>Important : conserve une copie du paquet JSON et ton mot de passe. Si tu perds le mot de passe, SB13 ne peut pas récupérer le texte. Cette première version chiffre du texte, pas encore les pièces jointes ni les e-mails.</small>';
  anchor.insertAdjacentElement('afterend', panel);
  const $ = id => document.getElementById(id);
  const enc = new TextEncoder();
  const dec = new TextDecoder();
  const toB64 = bytes => {
    let binary = '';
    for (const byte of bytes) binary += String.fromCharCode(byte);
    return btoa(binary);
  };
  const fromB64 = value => Uint8Array.from(atob(value), c => c.charCodeAt(0));
  async function deriveKey(password, salt) {
    const material = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:310000,hash:'SHA-256'},material,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
  }
  async function encrypt() {
    const password = $('sb13-vault-secret').value;
    if (password.length < 12) throw new Error('Choisis une phrase secrète de 12 caractères minimum.');
    const text = $('sb13-vault-input').value;
    if (!text) throw new Error('Saisis un texte à chiffrer.');
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const key = await deriveKey(password, salt);
    const ciphertext = await crypto.subtle.encrypt({name:'AES-GCM',iv},key,enc.encode(text));
    $('sb13-vault-output').value = JSON.stringify({format:'SB13-CryptoVault',version:1,kdf:'PBKDF2-SHA-256',iterations:310000,cipher:'AES-256-GCM',salt:toB64(salt),iv:toB64(iv),data:toB64(new Uint8Array(ciphertext))},null,2);
    $('sb13-vault-status').textContent = 'Texte chiffré sur cet appareil. Copie et conserve le paquet JSON.';
  }
  async function decrypt() {
    const password = $('sb13-vault-secret').value;
    if (!password) throw new Error('Saisis le mot de passe de chiffrement.');
    let packet;
    try { packet = JSON.parse($('sb13-vault-input').value); } catch { throw new Error('Le paquet JSON est invalide.'); }
    if (packet.format !== 'SB13-CryptoVault' || packet.version !== 1 || packet.kdf !== 'PBKDF2-SHA-256' || packet.cipher !== 'AES-256-GCM' || packet.iterations !== 310000) throw new Error('Format CryptoVault non reconnu.');
    const salt=fromB64(packet.salt),iv=fromB64(packet.iv),data=fromB64(packet.data);
    if(salt.length!==16||iv.length!==12||data.length<16||data.length>200000) throw new Error('Paquet chiffré invalide ou trop volumineux.');
    const key=await deriveKey(password,salt);
    const plaintext=await crypto.subtle.decrypt({name:'AES-GCM',iv},key,data);
    $('sb13-vault-output').value=dec.decode(plaintext);
    $('sb13-vault-status').textContent='Déchiffrement réussi. Le texte reste dans cette page.';
  }
  $('sb13-vault-encrypt').addEventListener('click',async()=>{try{await encrypt();}catch(e){$('sb13-vault-status').textContent=e.message||'Chiffrement impossible.';}});
  $('sb13-vault-decrypt').addEventListener('click',async()=>{try{await decrypt();}catch(e){$('sb13-vault-status').textContent='Échec du déchiffrement : mot de passe incorrect ou paquet altéré.';}});
  $('sb13-vault-copy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText($('sb13-vault-output').value);$('sb13-vault-status').textContent='Résultat copié.';}catch{$('sb13-vault-status').textContent='Copie impossible : sélectionne le résultat manuellement.';}});
  if (menu && !menu.querySelector('[href="#sb13-cryptovault"]')) {
    const link=document.createElement('a');link.href='#sb13-cryptovault';link.className='sb13-menu-tile';
    const icon=document.createElement('span');icon.className='sb13-menu-icon';icon.textContent='🔐';
    const wrap=document.createElement('span');const strong=document.createElement('strong');strong.textContent='CryptoVault';const small=document.createElement('small');small.textContent='Chiffrement local AES-256-GCM';wrap.append(strong,small);
    const arrow=document.createElement('b');arrow.textContent='›';link.append(icon,wrap,arrow);menu.append(link);
  }
})();