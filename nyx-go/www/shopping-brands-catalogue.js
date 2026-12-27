/* NYX GO — NYX MAGASINS INFINITY / NYX ALL BRANDS INFINITY.
 * Catalogue de familles et structure de recherche. Aucun annuaire exhaustif n'est simulé.
 */
(() => {
  'use strict';
  const families = [
    ['Mode & vêtements','Vêtements femme, homme, enfant, bébé, lingerie, manteaux et tenues spécialisées.'],
    ['Chaussures','Ville, sport, randonnée, montagne, sécurité, enfants et accessoires.'],
    ['Sacs & maroquinerie','Sacs à main, sacs à dos, bagages, portefeuilles et ceintures.'],
    ['Bijoux, montres & accessoires','Joaillerie, bijoux fantaisie, horlogerie, lunettes et accessoires.'],
    ['Beauté & parfumerie','Parfums, maquillage, soins, cheveux, hygiène et cosmétiques.'],
    ['Électronique & téléphonie','Smartphones, ordinateurs, tablettes, TV, audio, photo et objets connectés.'],
    ['Électroménager & maison connectée','Cuisine, entretien, chauffage, domotique et équipements.'],
    ['Maison, décoration & mobilier','Meubles, literie, luminaires, décoration et rangement.'],
    ['Bricolage & jardin','Outillage, peinture, matériaux, plantes, jardin et piscines.'],
    ['Sport, fitness & outdoor','Cycles, camping, randonnée, sports collectifs, nautisme et équipements.'],
    ['Ski, neige & montagne','Skis, snowboards, casques, textiles techniques, accessoires et location.'],
    ['Jouets, jeux & loisirs créatifs','Jouets, jeux de société, jeux éducatifs, modélisme et loisirs créatifs.'],
    ['Bébé & puériculture','Poussettes, sièges auto, mobilier bébé, alimentation et accessoires.'],
    ['Livres, musique & jeux vidéo','Librairies, papeterie, instruments, disques, consoles et jeux.'],
    ['Alimentation & commerces de bouche','Supermarchés, proximité, épiceries, bio, surgelés, marchés et spécialités.'],
    ['Santé, optique & parapharmacie','Opticiens, audition, matériel et parapharmacie.'],
    ['Automobile, moto & mobilité','Véhicules, pièces, pneus, accessoires, entretien et recharge.'],
    ['Animaux','Alimentation, accessoires, toilettage et animaleries.'],
    ['Voyage & bagagerie','Valises, accessoires, équipements et boutiques de transport.'],
    ['Discount, seconde main & reconditionné','Déstockage, friperies, dépôts-vente et produits remis à neuf.'],
    ['Luxe & créateurs','Maisons de luxe, designers, ateliers et concept stores.'],
    ['Services & commerces locaux','Réparation, cordonnerie, retouches, pressing et location.']
  ];
  const esc = s => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function mount(){
    if(document.getElementById('nyx-shopping-infinity')) return;
    const main=document.querySelector('main'); if(!main) return;
    const style=document.createElement('style');
    style.textContent=`
      #nyx-shopping-infinity{margin:18px 0;padding:16px;border:1px solid #633039;border-radius:20px;background:linear-gradient(145deg,#170b0d,#101010);color:#fff}
      #nyx-shopping-infinity h2{margin:4px 0;font-size:22px}
      #nyx-shopping-infinity .nsi-sub{color:#c4b8b8;font-size:13px;margin:6px 0 12px}
      #nyx-shopping-infinity .nsi-kicker{color:#e5bd70;font-size:10px;font-weight:800;letter-spacing:1.4px}
      #nyx-shopping-infinity .nsi-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(205px,1fr));gap:9px}
      #nyx-shopping-infinity .nsi-card{padding:11px;border:1px solid #493036;border-radius:13px;background:#ffffff08}
      #nyx-shopping-infinity .nsi-card h3{font-size:13px;margin:0 0 5px}
      #nyx-shopping-infinity .nsi-card p{font-size:12px;color:#c4b8b8;margin:0}
      #nyx-shopping-infinity .nsi-pill{display:inline-block;margin-top:8px;padding:3px 8px;border:1px solid #6a542d;border-radius:99px;color:#ffe0a2;font-size:10px}
      #nyx-shopping-infinity input,#nyx-shopping-infinity select{width:100%;margin:5px 0 10px;padding:11px;border:1px solid #553039;border-radius:10px;background:#090909;color:#fff}
      #nyx-shopping-infinity .nsi-note{margin-top:12px;padding:11px;border:1px solid #5b4929;border-radius:11px;background:#241d11;color:#f3d9a1;font-size:12px}
      #nyx-shopping-infinity .nsi-card[hidden]{display:none}
    `;
    document.head.appendChild(style);
    const section=document.createElement('section');section.id='nyx-shopping-infinity';
    section.innerHTML=`
      <div class="nsi-kicker">COMMERCE · MAGASINS · MARQUES · SHOPPING MONDIAL</div>
      <h2>NYX MAGASINS & ALL BRANDS INFINITY</h2>
      <p class="nsi-sub">Toutes les familles de magasins et de marques, organisées par catégories. Recherche locale et annuaire mondial à connecter à des sources vérifiées.</p>
      <label for="nsi-search">Rechercher une famille ou un type de produit</label>
      <input id="nsi-search" type="search" placeholder="Ex. vêtements, chaussures, téléphone, ski…">
      <div class="nsi-grid" id="nsi-families">${families.map(([name,desc])=>`<article class="nsi-card" data-search="${esc((name+' '+desc).toLocaleLowerCase('fr'))}"><h3>${esc(name)}</h3><p>${esc(desc)}</p><span class="nsi-pill">Famille · marques à référencer</span></article>`).join('')}</div>
      <div class="nsi-note"><strong>Univers prévus :</strong> NYX ALL BRANDS INFINITY (répertoire des marques), NYX MAGASINS INFINITY (boutiques physiques et en ligne), NYX SHOPPING WORLDWIDE (produits, comparaisons et vendeurs) et NYX MODE & VÊTEMENTS FRANCE INFINITY. Les marques, adresses, horaires, prix et stocks ne seront affichés comme vérifiés qu'après connexion à des sources fiables.</div>
    `;
    const hero=main.querySelector('.hero');if(hero)hero.insertAdjacentElement('afterend',section);else main.prepend(section);
    section.querySelector('#nsi-search').addEventListener('input',e=>{
      const q=e.target.value.trim().toLocaleLowerCase('fr');
      section.querySelectorAll('.nsi-card').forEach(card=>card.hidden=!card.dataset.search.includes(q));
    });
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount);else mount();
})();
