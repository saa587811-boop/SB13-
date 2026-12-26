(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const create = (tag, cls, value) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (value !== undefined) node.textContent = value;
    return node;
  };
  const style = document.createElement('style');
  style.textContent = '.nyxgo-suite-panel{background:linear-gradient(145deg,#160707,#0c0c0c);border:1px solid #571414;border-radius:18px;padding:17px;margin:16px 0;color:#f7eeee}.nyxgo-suite-panel h2{margin:0 0 6px;font-size:21px}.nyxgo-suite-panel p{color:#c4adad;font-size:13px}.nyxgo-suite-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.nyxgo-suite-row input{flex:1;min-width:160px}.nyxgo-suite-result{border-top:1px solid #4a2222;padding:12px 0;overflow-wrap:anywhere}.nyxgo-suite-result audio,.nyxgo-suite-result video{display:block;width:100%;max-height:300px;margin:8px 0}.nyxgo-suite-result a{color:#ff8585}.nyxgo-suite-status{font-size:13px;color:#d7bebe;min-height:20px}.nyxgo-suite-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:10px}.nyxgo-suite-mini{border:1px solid #4a2222;border-radius:13px;padding:12px;background:#ffffff08}.nyxgo-suite-mini strong{display:block}.nyxgo-suite-panel button{margin:4px 4px 4px 0}';
  document.head.append(style);
  const menu = $('nyxgo-menu-grid');
  if (menu && !menu.querySelector('[href="#nyxgo-music"]')) {
    const entries = [
      ['♫','NYX GO Music','Musique libre et sous licence','#nyxgo-music'],
      ['▣','NYX GO Video','Vidéos et médias','#nyxgo-video'],
      ['⌁','NYX GO System','État du service et diagnostic','#nyxgo-system']
    ];
    for (const [icon,title,sub,href] of entries) {
      const a=create('a','nyxgo-menu-tile'); a.href=href;
      const ico=create('span','nyxgo-menu-icon',icon), wrap=create('span');
      wrap.append(create('strong','',title),create('small','',sub));
      a.append(ico,wrap,create('b','','›')); menu.append(a);
    }
    const foot=menu.parentElement?.querySelector('.nyxgo-menu-foot');
    if(foot) foot.textContent='16 espaces pour partager, créer, découvrir et protéger ton univers.';
  }
  const menuSection=menu?.closest('section');
  if(!menuSection || $('nyxgo-music')) return;
  const panels=document.createElement('div');
  panels.innerHTML='<section class="nyxgo-suite-panel" id="nyxgo-music"><h2>♫ NYX GO Music</h2><p>Recherche des fichiers audio publiés sur Wikimedia Commons. Consulte la licence et les conditions d’attribution avant toute réutilisation.</p><form class="nyxgo-suite-row" id="nyxgo-music-form"><input id="nyxgo-music-query" type="search" placeholder="Artiste, titre ou style musical" required maxlength="100"><button>Rechercher</button></form><div class="nyxgo-suite-status" id="nyxgo-music-status" role="status" aria-live="polite"></div><div id="nyxgo-music-results"></div></section><section class="nyxgo-suite-panel" id="nyxgo-video"><h2>▣ NYX GO Video</h2><p>Recherche et lecture de vidéos disponibles sur Wikimedia Commons. Vérifie les droits de chaque fichier avant de le republier.</p><form class="nyxgo-suite-row" id="nyxgo-video-form"><input id="nyxgo-video-query" type="search" placeholder="Rechercher une vidéo" required maxlength="100"><button>Rechercher</button></form><div class="nyxgo-suite-status" id="nyxgo-video-status" role="status" aria-live="polite"></div><div id="nyxgo-video-results"></div></section><section class="nyxgo-suite-panel" id="nyxgo-system"><h2>⌁ NYX GO System</h2><p>État du serveur et contrôles accessibles depuis ce navigateur. Ce diagnostic ne remplace pas un audit de sécurité.</p><div class="nyxgo-suite-grid"><div class="nyxgo-suite-mini"><strong>Serveur NYX GO</strong><span id="nyxgo-system-server">Vérification en attente…</span></div><div class="nyxgo-suite-mini"><strong>Connexion</strong><span id="nyxgo-system-connection">—</span></div><div class="nyxgo-suite-mini"><strong>HTTPS</strong><span id="nyxgo-system-https">—</span></div><div class="nyxgo-suite-mini"><strong>Stockage navigateur</strong><span id="nyxgo-system-storage">—</span></div></div><p class="nyxgo-suite-status" id="nyxgo-system-status" role="status" aria-live="polite"></p><button type="button" id="nyxgo-system-refresh">Actualiser le diagnostic</button></section>';
  menuSection.insertAdjacentElement('afterend',panels);
  function externalSearch(q,engine){
    const urls={Google:'https://www.google.com/search?q=',DuckDuckGo:'https://duckduckgo.com/?q=',Bing:'https://www.bing.com/search?q='};
    window.open(urls[engine]+encodeURIComponent(q),'_blank','noopener,noreferrer');
  }
  const searchPanel=$('gg-search');
  if(searchPanel && !searchPanel.querySelector('[data-nyxgo-web-search]')){
    const box=create('div','v3-box');box.append(create('h3','','Recherche Internet'));
    const form=create('form','nyxgo-suite-row'),input=create('input');
    input.type='search';input.placeholder='Rechercher sur Internet';input.maxLength=180;input.required=true;
    const select=create('select');select.setAttribute('aria-label','Moteur de recherche');
    for(const name of ['Google','DuckDuckGo','Bing']){const o=create('option','',name);o.value=name;select.append(o);}
    const btn=create('button','','Rechercher');form.append(input,select,btn);
    form.addEventListener('submit',e=>{e.preventDefault();externalSearch(input.value.trim(),select.value);});
    box.append(form,create('p','small-note','La recherche s’ouvre sur le moteur choisi. NYX GO ne contourne pas les accès privés et ne collecte pas les données des sites.'));
    searchPanel.append(box);
  }
  async function searchCommons(query,kind,resultsId,statusId){
    const status=$(statusId),results=$(resultsId);results.replaceChildren();status.textContent='Recherche en cours…';
    const mediaType=kind==='audio'?'audio':'video';
    const params=new URLSearchParams({action:'query',format:'json',origin:'*',generator:'search',gsrsearch:'filetype:'+mediaType+' '+query,gsrnamespace:'6',gsrlimit:'8',prop:'imageinfo',iiprop:'url|extmetadata'});
    try{
      const response=await fetch('https://commons.wikimedia.org/w/api.php?'+params.toString());
      if(!response.ok)throw new Error('Le catalogue multimédia ne répond pas.');
      const data=await response.json(),pages=Object.values(data.query?.pages||{});
      if(!pages.length){status.textContent='Aucun résultat trouvé. Essaie un autre terme.';return;}
      for(const page of pages){
        const info=page.imageinfo?.[0];if(!info?.url)continue;
        const card=create('article','nyxgo-suite-result');
        card.append(create('strong','',page.title.replace(/^File:/,'')));
        const license=info.extmetadata?.LicenseShortName?.value||'Licence non précisée';
         const author=info.extmetadata?.Artist?.value||'Auteur non précisé';
         const authorText=new DOMParser().parseFromString(String(author),'text/html').body.textContent||'';
         card.append(create('p','small-note','Licence : '+license+' · Auteur : '+authorText.slice(0,160)));
        if(kind==='audio'){const player=create('audio');player.controls=true;player.preload='none';player.src=info.url;card.append(player);}
        else{const player=create('video');player.controls=true;player.preload='none';player.playsInline=true;player.src=info.url;card.append(player);}
        const link=create('a');link.href=page.fullurl||('https://commons.wikimedia.org/wiki/'+encodeURIComponent(page.title));link.target='_blank';link.rel='noopener noreferrer';link.textContent='Voir la fiche et les conditions de licence';card.append(link);results.append(card);
      }
      status.textContent=results.children.length+' résultat(s). Les licences doivent être vérifiées individuellement.';
    }catch(error){status.textContent=error.message+' Vérifie ta connexion puis réessaie.';}
  }
  $('nyxgo-music-form')?.addEventListener('submit',e=>{e.preventDefault();searchCommons($('nyxgo-music-query').value.trim(),'audio','nyxgo-music-results','nyxgo-music-status');});
  $('nyxgo-video-form')?.addEventListener('submit',e=>{e.preventDefault();searchCommons($('nyxgo-video-query').value.trim(),'video','nyxgo-video-results','nyxgo-video-status');});
  async function systemCheck(){
    $('nyxgo-system-server').textContent='Test en cours…';
    $('nyxgo-system-connection').textContent=navigator.onLine?'En ligne':'Hors ligne';
    $('nyxgo-system-https').textContent=location.protocol==='https:'?'HTTPS actif':'HTTPS absent';
    try{const r=await fetch('/api/health',{cache:'no-store',credentials:'same-origin'}),data=await r.json();$('nyxgo-system-server').textContent=r.ok&&data.ok?'Disponible':'Réponse inattendue';$('nyxgo-system-status').textContent='Contrôle effectué : '+new Date().toLocaleString();}
    catch{$('nyxgo-system-server').textContent='Injoignable';$('nyxgo-system-status').textContent='Impossible de joindre /api/health. Vérifie le déploiement.';}
    try{const estimate=await navigator.storage?.estimate?.();$('nyxgo-system-storage').textContent=estimate?.quota?Math.round(estimate.usage/1024/1024)+' Mo utilisés sur '+Math.round(estimate.quota/1024/1024)+' Mo':'Non disponible';}
    catch{$('nyxgo-system-storage').textContent='Non disponible';}
  }
  $('nyxgo-system-refresh')?.addEventListener('click',systemCheck);systemCheck();
})();