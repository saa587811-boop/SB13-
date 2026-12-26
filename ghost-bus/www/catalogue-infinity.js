/* NYX GO NYX AI INFINITY — catalogue visible dans l'application.
 * Identité publique de l'application : NYX GO NYX AI.
 * Les totaux officiels sont confirmés. Les noms manquants ne sont jamais inventés.
 */
(() => {
  'use strict';
  const families = [
    { name:'NYX AI INFINITY', count:16, desc:'Cerveau central NYX, assistantes, mémoire, voix, vision et intelligence.' },
    { name:'NYX GO', count:17, desc:'Mobilité, transports, itinéraires, données réseau et détection GHOST.' },
    { name:'GHOST SOCIAL', count:20, desc:'Réseau social, échanges, communautés et partage.' },
    { name:'GHOST CREATIVE STUDIO ULTIMATE', count:21, desc:'Création et transformation photo, vidéo, effets et univers 3D/4D.' },
    { name:'MODULES COMMUNS', count:15, desc:'Services partagés, stockage, cloud, API, sécurité et diagnostics.' }
  ];
  const programs = [
    ['NYX AI BRUNE','Assistante virtuelle NYX à apparence brune.'],
    ['NYX AI BLONDE','Assistante virtuelle NYX à apparence blonde.'],
    ['NYX GEO INTELLIGENCE','Recherche et analyse géographique.'],
    ['NYX DEEP SEARCH','Recherche approfondie et recoupement de sources.'],
    ['NYX SEARCH INFINITY','Recherche étendue multi-sources.'],
    ['NYX VOICE','Interaction et réponses vocales.'],
    ['NYX VISION','Analyse visuelle.'],
    ['NYX MEMORY','Mémoire contrôlable par l’utilisateur.'],
    ['NYX CODE ASSISTANT','Assistance au développement logiciel.'],
    ['NYX DIGITAL HUMAN 3D/4D','Avatar numérique et interactions animées.'],
    ['NYX ENGINE CENTER','Gestion et orchestration des moteurs compatibles.'],
    ['GRAPHENE SHIELD','Sécurité, confidentialité et protection.'],
    ['GHOST CLOUD','Synchronisation et services cloud.'],
    ['GHOST STORAGE','Stockage des contenus et données.'],
    ['GHOST API CENTER','Gestion des connexions et API.'],
    ['GHOST ENGINE CENTER','Gestion des moteurs et services communs.'],
    ['GHOST BACKUP','Sauvegardes et restauration.'],
    ['GHOST DIAGNOSTICS','Diagnostics et suivi technique.'],
    ['GHOST SETTINGS','Paramètres de l’écosystème.'],
    ['GHOST SPECIAL FX','Effets spéciaux du studio créatif.'],
    ['GHOST REALITY FX','Effets de réalité et transformations visuelles.'],
    ['GHOST FX 3D/4D WORLD','Création d’effets et univers 3D/4D.'],
    ['GHOST FX STUDIO','Studio indépendant d’effets visuels.']
  ];
  const tiers = [
    ['1–100','Fondations','Grandes familles et premiers programmes.'],
    ['101–1 000','Spécialisations','Modules spécialisés et sous-programmes.'],
    ['1 001–10 000','Expertises','Fonctions avancées, agents et outils.'],
    ['10 001–100 000','INFINITY','Capacités détaillées, automatisations et extensions.']
  ];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  function mount(){
    if(document.getElementById('infinity-catalogue')) return;
    const main=document.querySelector('main');
    if(!main) return;
    const style=document.createElement('style');
    style.textContent=`
      #infinity-catalogue{margin:18px 0 24px;padding:17px;border:1px solid #633039;border-radius:20px;background:linear-gradient(145deg,#170b0d,#101010);color:#fff}
      #infinity-catalogue h2{margin:0;font-size:22px}
      #infinity-catalogue .ic-sub{color:#c4b8b8;font-size:13px;margin:6px 0 14px}
      #infinity-catalogue .ic-stats{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px;margin:14px 0}
      #infinity-catalogue .ic-stat{padding:12px;border:1px solid #493036;border-radius:13px;background:#ffffff08}
      #infinity-catalogue .ic-stat strong{display:block;color:#f0c77b;font-size:23px}
      #infinity-catalogue .ic-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:9px}
      #infinity-catalogue .ic-family,#infinity-catalogue .ic-program{border:1px solid #493036;border-radius:13px;background:#ffffff08;padding:12px}
      #infinity-catalogue .ic-family h3,#infinity-catalogue .ic-program h3{font-size:14px;margin:0 0 5px}
      #infinity-catalogue .ic-family p,#infinity-catalogue .ic-program p{font-size:12px;color:#c4b8b8;margin:0}
      #infinity-catalogue .ic-count{display:inline-block;margin-top:8px;color:#f0c77b;font-size:11px}
      #infinity-catalogue input{margin:8px 0 12px}
      #infinity-catalogue .ic-tier{padding:10px 0;border-top:1px solid #493036}
      #infinity-catalogue .ic-tier strong{color:#f0c77b}
      #infinity-catalogue .ic-note{font-size:12px;color:#f0d9a8;background:#211b11;border:1px solid #5b4929;border-radius:11px;padding:11px;margin-top:13px}
      #infinity-catalogue .ic-muted{font-size:11px;color:#9f9494}
      #infinity-catalogue .ic-program[hidden]{display:none}
      @media(max-width:420px){#infinity-catalogue .ic-stats{grid-template-columns:1fr 1fr}}
    `;
    document.head.appendChild(style);
    const section=document.createElement('section');
    section.id='infinity-catalogue';
    section.innerHTML=`
      <div style="color:#f0c77b;font-size:10px;font-weight:800;letter-spacing:1.5px">CATALOGUE MAÎTRE · NYX AI</div>
      <h2>NYX GO NYX AI INFINITY</h2>
      <p class="ic-sub">Le catalogue général de ta création, regroupé dans l’application.</p>
      <div class="ic-stats">
        <div class="ic-stat"><strong>5</strong><span>familles officielles</span></div>
        <div class="ic-stat"><strong>89</strong><span>modules officiels annoncés</span></div>
        <div class="ic-stat"><strong>100 000</strong><span>capacités visées</span></div>
        <div class="ic-stat"><strong>${programs.length}</strong><span>programmes historiques nommés ici</span></div>
      </div>
      <h3 style="font-size:16px;margin:18px 0 10px">Les 5 familles officielles</h3>
      <div class="ic-grid" id="ic-families">${families.map(f=>`<article class="ic-family"><h3>${esc(f.name)}</h3><p>${esc(f.desc)}</p><span class="ic-count">${f.count} modules · noms individuels à réintégrer</span></article>`).join('')}</div>
      <h3 style="font-size:16px;margin:20px 0 5px">Programmes déjà identifiés</h3>
      <p class="ic-sub">Recherche par nom. Leur classement définitif dans les 89 modules reste à rapprocher de la liste complète d’origine.</p>
      <input id="ic-search" type="search" placeholder="Rechercher un programme…" aria-label="Rechercher un programme">
      <div class="ic-grid" id="ic-programs">${programs.map(([name,desc])=>`<article class="ic-program" data-name="${esc(name.toLowerCase())}"><h3>${esc(name)}</h3><p>${esc(desc)}</p><span class="ic-count">Prévu · état à auditer</span></article>`).join('')}</div>
      <h3 style="font-size:16px;margin:20px 0 8px">Plan de numérotation</h3>
      ${tiers.map(t=>`<div class="ic-tier"><strong>${t[0]} · ${t[1]}</strong><div class="ic-muted">${t[2]}</div></div>`).join('')}
      <div class="ic-note"><strong>Transparence :</strong> les 89 modules sont confirmés par famille, mais tous leurs noms individuels ne sont pas présents dans les éléments du dépôt consultés. Cette première version n’invente aucun nom et ne prétend pas que 100 000 capacités sont déjà développées. Les programmes affichés restent « Prévu » jusqu’à l’audit du code et des tests.</div>
    `;
    const hero=main.querySelector('.hero');
    if(hero) hero.insertAdjacentElement('afterend',section); else main.prepend(section);
    const search=section.querySelector('#ic-search');
    search.addEventListener('input',()=>{
      const q=search.value.trim().toLocaleLowerCase('fr');
      section.querySelectorAll('.ic-program').forEach(card=>{card.hidden=!card.dataset.name.includes(q);});
    });
    const header=main.querySelector('.top');
    if(header && !document.getElementById('ic-jump')){
      const jump=document.createElement('a');jump.id='ic-jump';jump.href='#infinity-catalogue';jump.textContent='Catalogue INFINITY';
      jump.style.cssText='color:#f0c77b;border:1px solid #633039;border-radius:99px;padding:7px 10px;text-decoration:none;font-size:11px;font-weight:700';
      header.appendChild(jump);
    }
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',mount); else mount();
})();
