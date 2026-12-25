/* Ghost Bus NYX AI — World Music discovery foundation.
 * Discovery UI only: playback/catalogue requires licensed provider integration.
 */
(() => {
  'use strict';
  const regions = {
    'Afrique': ['Algérie','Maroc','Tunisie','Sénégal','Mali','Côte d’Ivoire','Nigeria','Ghana','Cameroun','Afrique du Sud','Éthiopie','Tanzanie','RD Congo'],
    'Asie': ['Chine','Thaïlande','Inde','Japon','Corée du Sud','Indonésie','Pakistan','Vietnam','Philippines','Mongolie'],
    'Europe': ['France','Russie','Tchétchénie','Espagne','Italie','Royaume-Uni','Allemagne','Turquie','Ukraine','Grèce'],
    'Amériques': ['États-Unis','Canada','Mexique','Brésil','Argentine','Colombie','Cuba','Jamaïque','Pérou'],
    'Moyen-Orient': ['Liban','Égypte','Maroc','Algérie','Tunisie','Arabie saoudite','Iran','Irak'],
    'Océanie': ['Australie','Nouvelle-Zélande','Fidji','Papouasie-Nouvelle-Guinée']
  };
  const genres = ['Tous les styles','Rap & hip-hop','Pop','Rock & metal','Électro & dance','Jazz & blues','Classique','Reggae & ska','R&B & soul','Raï','Chaâbi','Kabyle & amazigh','Gnawa','Mezoued','Malouf','Stambeli','Musique arabe','Musique chinoise','Musique thaïlandaise','Musique russe & tchétchène','Afrobeats','Highlife','Coupé-décalé','Mbalax','Musique traditionnelle & folklorique','Musique religieuse & chorale','Bandes originales'];
  function mount() {
    if (document.getElementById('world-music-panel')) return;
    const main=document.querySelector('main');
    if(!main) return;
    const panel=document.createElement('section');
    panel.className='panel'; panel.id='world-music-panel';
    panel.innerHTML=`
      <div class="eyebrow">NYX · WORLD MUSIC</div>
      <h2>La musique du monde entier</h2>
      <p style="color:var(--muted);font-size:13px">Un espace de découverte conçu pour couvrir les 195 pays : traditions, scènes locales, tous les styles et nouveautés 2025–2026.</p>
      <div class="grid">
        <article class="card"><div class="ico">🌍</div><h3>195 pays visés</h3><p>Afrique, Europe, Asie, Amériques, Moyen-Orient et Océanie.</p></article>
        <article class="card"><div class="ico">🎧</div><h3>Tous les genres</h3><p>Des musiques anciennes et traditionnelles aux tendances actuelles.</p></article>
      </div>
      <label for="wm-region">Région du monde</label>
      <select id="wm-region"><option value="">Toutes les régions</option>${Object.keys(regions).map(x=>'<option>'+x+'</option>').join('')}</select>
      <label for="wm-country">Pays</label>
      <select id="wm-country"><option value="">Choisir un pays</option></select>
      <label for="wm-genre">Style musical</label>
      <select id="wm-genre">${genres.map(x=>'<option>'+x+'</option>').join('')}</select>
      <label for="wm-search">Rechercher un artiste, un titre ou une musique</label>
      <input id="wm-search" placeholder="Ex. raï algérien, musique thaïlandaise, rap russe…">
      <div class="row"><button id="wm-search-btn">Rechercher dans le catalogue</button><button class="secondary" id="wm-reset">Réinitialiser</button></div>
      <p id="wm-status" class="notice" aria-live="polite">Catalogue de découverte préparé. Aucun morceau n'est encore diffusé : un fournisseur musical autorisé doit être connecté.</p>
      <div class="section-title"><h2>Exemples de scènes musicales</h2><small>Découverte</small></div>
      <div class="grid">
        <article class="card"><h3>🇩🇿 Algérie</h3><p>Raï, chaâbi, kabyle, staïfi, gnawa et rap.</p></article>
        <article class="card"><h3>🇲🇦 Maroc</h3><p>Chaâbi, amazigh, gnawa, aïta, andalou et rap.</p></article>
        <article class="card"><h3>🇹🇳 Tunisie</h3><p>Mezoued, malouf, stambeli, rap et pop.</p></article>
        <article class="card"><h3>🌏 Asie & monde</h3><p>Musiques chinoises, thaïlandaises, russes, tchétchènes et scènes de tous les continents.</p></article>
      </div>
      <p class="notice">Objectif catalogue : chansons anciennes et nouveautés 2025–2026, avec respect des droits d’auteur, des licences et des disponibilités par pays.</p>`;
    const selfie=document.getElementById('selfie-panel');
    main.insertBefore(panel,selfie||null);
    const region=panel.querySelector('#wm-region'), country=panel.querySelector('#wm-country');
    function updateCountries(){
      const selected=region.value;
      const names=selected?(regions[selected]||[]):Object.values(regions).flat();
      country.innerHTML='<option value="">Choisir un pays</option>'+[...new Set(names)].map(n=>'<option>'+n+'</option>').join('');
    }
    region.addEventListener('change',updateCountries);
    panel.querySelector('#wm-search-btn').addEventListener('click',()=>{
      const q=panel.querySelector('#wm-search').value.trim();
      const c=country.value, g=panel.querySelector('#wm-genre').value;
      const r=region.value;
      const query=[q,c,r,g].filter(Boolean).join(' · ');
      panel.querySelector('#wm-status').textContent=query
        ? 'Recherche préparée : '+query+'. Le catalogue et la lecture nécessitent encore la connexion d’un fournisseur musical sous licence.'
        : 'Choisis un pays, une région, un style ou un terme pour préparer ta recherche.';
    });
    panel.querySelector('#wm-reset').addEventListener('click',()=>{
      region.value=''; updateCountries(); panel.querySelector('#wm-genre').selectedIndex=0;
      panel.querySelector('#wm-search').value='';
      panel.querySelector('#wm-status').textContent='Catalogue de découverte préparé. Aucun morceau n’est encore diffusé : un fournisseur musical autorisé doit être connecté.';
    });
    updateCountries();
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',mount); else mount();
})();