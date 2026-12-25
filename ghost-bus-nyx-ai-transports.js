(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  if ($('ghostbus-transports')) return;

  const style = document.createElement('style');
  style.textContent = `
  #ghostbus-transports{background:linear-gradient(145deg,#160707,#090909);border:1px solid #571414;border-radius:20px;padding:17px;margin:18px 0;color:#f8eeee}
  #ghostbus-transports h2{margin:0 0 6px;font-size:22px}#ghostbus-transports p{color:#c9b8b8;font-size:13px}
  .ghostbus-tp-toolbar,.ghostbus-tp-filters{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:12px 0}
  #ghostbus-transports input,#ghostbus-transports select{background:#100d0d;color:#fff;border:1px solid #5b2929;border-radius:11px;padding:11px;min-width:0;flex:1}
  #ghostbus-transports button{margin:3px 4px 3px 0}.ghostbus-tp-lines{display:flex;gap:7px;flex-wrap:wrap;margin:12px 0}
  .ghostbus-tp-line{border:1px solid #ffffff24;border-radius:999px;padding:7px 11px;background:#ffffff0b;color:#fff;cursor:pointer}
  .ghostbus-tp-line[aria-pressed=true]{outline:2px solid #fff;outline-offset:1px}
  .ghostbus-tp-line i{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:6px}
  .ghostbus-tp-layout{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:12px}
  .ghostbus-tp-card{border:1px solid #ffffff20;background:#ffffff08;border-radius:14px;padding:12px;min-width:0}
  .ghostbus-tp-stop{display:flex;gap:10px;align-items:flex-start;padding:9px 2px;border-bottom:1px solid #ffffff12}
  .ghostbus-tp-dot{width:12px;height:12px;border:3px solid #ff3b9b;border-radius:50%;margin:4px 3px 0;flex:none}
  .ghostbus-tp-small{font-size:11px;color:#bfaeae}.ghostbus-tp-status{min-height:22px;font-size:12px;color:#ffd2df}
  .ghostbus-tp-pill{display:inline-block;border:1px solid #ffffff28;border-radius:99px;padding:3px 8px;font-size:11px;margin:2px}
  .ghostbus-tp-vehicle{padding:8px;border-bottom:1px solid #ffffff16;font-size:13px}
  .ghostbus-tp-map{display:block;color:#ffaaaa;margin-top:8px;overflow-wrap:anywhere}
  @media(max-width:420px){#ghostbus-transports{padding:13px}.ghostbus-tp-layout{grid-template-columns:1fr}}
  `;
  document.head.append(style);

  const menu = $('ghostbus-menu-grid');
  if (menu && !menu.querySelector('[href="#ghostbus-transports"]')) {
    const a=document.createElement('a');a.className='ghostbus-menu-tile';a.href='#ghostbus-transports';
    const icon=document.createElement('span');icon.className='ghostbus-menu-icon';icon.textContent='🚇';
    const wrap=document.createElement('span'),strong=document.createElement('strong'),small=document.createElement('small'),arrow=document.createElement('b');
    strong.textContent='Ghost Bus NYX AI';small.textContent='Bus, métro, tram et horaires';arrow.textContent='›';
    wrap.append(strong,small);a.append(icon,wrap,arrow);menu.append(a);
    const foot=menu.parentElement?.querySelector('.ghostbus-menu-foot');if(foot)foot.textContent='17 espaces pour partager, créer, découvrir, se déplacer et protéger ton univers.';
  }

  const panel=document.createElement('section');
  panel.id='ghostbus-transports';
  panel.innerHTML=`
    <div><span class="ghostbus-tp-pill">GHOST BUS · NYX AI</span><h2>🚍 Ghost Bus NYX AI</h2>
    <p>Recherche les lignes, arrêts et itinéraires. Les horaires et positions en direct ne s’affichent que lorsqu’un réseau fournit un flux exploitable.</p></div>
    <div class="ghostbus-tp-toolbar"><input id="ghostbus-tp-search" type="search" maxlength="100" placeholder="Ligne, arrêt, ville ou destination" aria-label="Rechercher une ligne ou un arrêt"><button type="button" id="ghostbus-tp-find">Rechercher</button></div>
    <div class="ghostbus-tp-filters"><select id="ghostbus-tp-mode" aria-label="Mode de transport"><option value="all">Tous les transports</option><option value="bus">Bus</option><option value="metro">Métro</option><option value="tram">Tramway</option><option value="train">Train et TER</option><option value="other">Autres</option></select><select id="ghostbus-tp-city" aria-label="Réseau"><option value="lyon">Lyon · TCL</option><option value="france">France entière · catalogue national</option></select></div>
    <div class="ghostbus-tp-lines" id="ghostbus-tp-lines" aria-label="Lignes de transport Ghost Bus NYX AI à Lyon"></div>
    <div class="ghostbus-tp-layout">
      <article class="ghostbus-tp-card"><strong id="ghostbus-tp-title">Ligne A · Vaulx-en-Velin La Soie → Perrache</strong><p class="ghostbus-tp-small" id="ghostbus-tp-desc">Stations de la ligne A de Lyon. Sélectionne un arrêt pour voir les informations disponibles.</p><div id="ghostbus-tp-stops"></div></article>
      <article class="ghostbus-tp-card"><strong>Prochains passages et véhicules</strong><div class="ghostbus-tp-status" id="ghostbus-tp-live-status" role="status" aria-live="polite">Aucun flux temps réel connecté : aucun horaire ni véhicule n’est simulé.</div><div id="ghostbus-tp-live"></div><button type="button" class="ghost-button" id="ghostbus-tp-gps">Me localiser</button><div class="ghostbus-tp-status" id="ghostbus-tp-gps-status" role="status" aria-live="polite"></div></article>
    </div>
    <article class="ghostbus-tp-card" style="margin-top:12px"><strong>Connecter les données d’un réseau</strong><p>Tu peux brancher une API JSON publique du réseau. Ghost Bus NYX AI n’invente pas les horaires : sans flux opérateur, les passages et positions restent indisponibles.</p><div class="ghostbus-tp-toolbar"><input id="ghostbus-tp-feed" type="url" maxlength="500" placeholder="URL HTTPS d’un flux JSON public" aria-label="URL du flux JSON"><button type="button" id="ghostbus-tp-connect">Connecter</button></div><div class="ghostbus-tp-small">Format attendu : JSON avec routes[], stops[], arrivals[] et vehicles[]. Les horaires réels nécessitent une source SIRI/SIRI-Lite ou GTFS-RT adaptée, éventuellement un adaptateur serveur.</div><div class="ghostbus-tp-status" id="ghostbus-tp-feed-status" role="status" aria-live="polite"></div><p><a class="ghostbus-tp-map" href="https://transport.data.gouv.fr/datasets?type=public-transit" target="_blank" rel="noopener noreferrer">Catalogue officiel des données de transport en France ↗</a></p></article>
  `;
  const anchor=$('ghostbus-menu-grid')?.closest('section');
  if(anchor) anchor.insertAdjacentElement('afterend',panel);
  else document.querySelector('main')?.prepend(panel);

  const lines=[
    {id:'A',name:'Métro A',color:'#e51b23',mode:'metro',stops:['Vaulx-en-Velin La Soie','Laurent Bonnevay','Cusset','Flachet - Alain Gilles','Gratte Ciel','République Villeurbanne','Charpennes Charles Hernu','Masséna','Foch','Hôtel de Ville L. Pradel','Cordeliers','Bellecour','Ampère - Victor Hugo','Perrache']},
    {id:'B',name:'Métro B',color:'#168acb',mode:'metro',stops:[]},
    {id:'C',name:'Métro C',color:'#f0a51b',mode:'metro',stops:[]},
    {id:'D',name:'Métro D',color:'#159c60',mode:'metro',stops:[]},
    ...['T1','T2','T3','T4','T5','T6','T7'].map((id,i)=>({id,name:'Tram '+id,color:['#00a89a','#00a89a','#00a89a','#00a89a','#00a89a','#00a89a','#00a89a'][i],mode:'tram',stops:[]})),
    {id:'C1',name:'Trolleybus C1',color:'#8d2b72',mode:'bus',stops:[]}
  ];
  let selected='A', feed=null, gpsWatch=null;
  const linesEl=$('ghostbus-tp-lines'),stopsEl=$('ghostbus-tp-stops'),liveEl=$('ghostbus-tp-live');
  function renderLines(filter=''){
    linesEl.replaceChildren();
    const q=filter.toLocaleLowerCase('fr');
    const mode=$('ghostbus-tp-mode')?.value||'all';
    const visible=lines.filter(x=>(mode==='all'||x.mode===mode)&&(x.id+' '+x.name+' '+x.stops.join(' ')).toLocaleLowerCase('fr').includes(q));
    visible.forEach(line=>{
      const b=document.createElement('button');b.type='button';b.className='ghostbus-tp-line';b.setAttribute('aria-pressed',String(selected===line.id));
      const dot=document.createElement('i');dot.style.background=line.color;b.append(dot,document.createTextNode(line.name));
      b.addEventListener('click',()=>{selected=line.id;renderLines($('ghostbus-tp-search').value);renderStops();});linesEl.append(b);
    });
  }
  function renderStops(){
    const line=lines.find(x=>x.id===selected);if(!line)return;
    $('ghostbus-tp-title').textContent=line.name+(line.stops.length?' · '+line.stops[0]+' → '+line.stops[line.stops.length-1]:'');
    $('ghostbus-tp-desc').textContent=line.stops.length?'Liste de stations issue du plan fourni. Les horaires ne sont pas inclus dans ce plan.':'Les stations détaillées seront chargées depuis le flux du réseau lorsqu’il sera connecté.';
    stopsEl.replaceChildren();
    if(!line.stops.length){const p=document.createElement('p');p.className='ghostbus-tp-small';p.textContent='Aucune liste d’arrêts locale pour cette ligne.';stopsEl.append(p);return;}
    line.stops.forEach((name,index)=>{
      const row=document.createElement('div');row.className='ghostbus-tp-stop';
      const dot=document.createElement('span');dot.className='ghostbus-tp-dot';dot.style.borderColor=line.color;
      const body=document.createElement('div'),strong=document.createElement('strong'),small=document.createElement('div'),map=document.createElement('a');
      strong.textContent=name;small.className='ghostbus-tp-small';small.textContent='Arrêt '+(index+1)+' / '+line.stops.length;
      map.className='ghostbus-tp-map';map.href='https://www.openstreetmap.org/search?query='+encodeURIComponent(name+' Lyon France');map.target='_blank';map.rel='noopener noreferrer';map.textContent='Voir sur la carte ↗';
      body.append(strong,small,map);row.append(dot,body);stopsEl.append(row);
    });
  }
  function renderFeed(data){
    feed=data;
    if(Array.isArray(data.routes)){
      linesEl.replaceChildren();
      data.routes.forEach(route=>{
        const b=document.createElement('button');b.type='button';b.className='ghostbus-tp-line';b.textContent=(route.short_name||route.id||'Ligne')+' '+(route.long_name||'');
        const color=String(route.color||'').replace('#','');if(/^[0-9a-f]{6}$/i.test(color)){b.style.borderColor='#'+color;b.style.color='#'+color;}
        b.addEventListener('click',()=>{selected=String(route.id);renderFeedStops(route);});linesEl.append(b);
      });
    }
    const arrivals=Array.isArray(data.arrivals)?data.arrivals:[];
    const vehicles=Array.isArray(data.vehicles)?data.vehicles:[];
    liveEl.replaceChildren();
    if(!arrivals.length&&!vehicles.length){$('ghostbus-tp-live-status').textContent='Flux chargé, mais aucune arrivée ni position véhicule fournie.';return;}
    $('ghostbus-tp-live-status').textContent='Données reçues du flux connecté · '+new Date().toLocaleTimeString();
    arrivals.slice(0,30).forEach(item=>{
      const row=document.createElement('div');row.className='ghostbus-tp-vehicle';
      const delay=Number(item.delay_seconds);const time=item.expected_time||item.scheduled_time||'Horaire non fourni';
      row.textContent=(item.route_id||'Ligne')+' · '+(item.headsign||'')+' · '+time+(Number.isFinite(delay)?' · '+(delay>0?'Retard '+Math.round(delay/60)+' min':delay<0?'Avance '+Math.round(-delay/60)+' min':'À l’heure'):'');
      liveEl.append(row);
    });
    vehicles.slice(0,30).forEach(v=>{
      const row=document.createElement('div');row.className='ghostbus-tp-vehicle';
      row.textContent='Véhicule '+(v.id||'')+' · ligne '+(v.route_id||'?')+' · '+(Number.isFinite(Number(v.lat))&&Number.isFinite(Number(v.lon))?'position GPS reçue':'position indisponible');
      if(Number.isFinite(Number(v.lat))&&Number.isFinite(Number(v.lon))){const a=document.createElement('a');a.className='ghostbus-tp-map';a.href='https://www.openstreetmap.org/?mlat='+encodeURIComponent(v.lat)+'&mlon='+encodeURIComponent(v.lon)+'#map=17/'+encodeURIComponent(v.lat)+'/'+encodeURIComponent(v.lon);a.target='_blank';a.rel='noopener noreferrer';a.textContent='Afficher la position ↗';row.append(a);}
      liveEl.append(row);
    });
  }
  function renderFeedStops(route){
    const stops=(feed?.stops||[]).filter(s=>!s.route_id||s.route_id===route.id);
    $('ghostbus-tp-title').textContent=(route.short_name||route.id)+' · '+(route.long_name||'');
    $('ghostbus-tp-desc').textContent='Arrêts fournis par la source connectée.';
    stopsEl.replaceChildren();
    stops.slice(0,250).forEach(s=>{const row=document.createElement('div');row.className='ghostbus-tp-stop';const name=document.createElement('strong');name.textContent=s.name||s.stop_name||s.id||'Arrêt';row.append(name);stopsEl.append(row);});
  }
  async function connectFeed(){
    const url=$('ghostbus-tp-feed').value.trim(),status=$('ghostbus-tp-feed-status');status.textContent='Connexion…';
    try{
      const parsed=new URL(url);if(parsed.protocol!=='https:'||!['transport.data.gouv.fr','proxy.transport.data.gouv.fr'].includes(parsed.hostname))throw new Error('Utilise une URL HTTPS du portail transport.data.gouv.fr ou de son proxy officiel.');
      const response=await fetch(parsed.href,{headers:{Accept:'application/json'},cache:'no-store'});
      if(!response.ok)throw new Error('Flux indisponible (HTTP '+response.status+').');
      const data=await response.json();if(!data||typeof data!=='object')throw new Error('Réponse JSON invalide.');
      renderFeed(data);status.textContent='Flux JSON connecté. Les données affichées proviennent de cette source.';
    }catch(error){status.textContent='Connexion impossible : '+error.message+' Vérifie aussi les règles CORS du fournisseur.';}
  }
  $('ghostbus-tp-connect').addEventListener('click',connectFeed);
  $('ghostbus-tp-find').addEventListener('click',()=>{
    const q=$('ghostbus-tp-search').value.trim();
    if($('ghostbus-tp-city').value==='france'){
      window.open('https://transport.data.gouv.fr/datasets?type=public-transit&query='+encodeURIComponent(q),'_blank','noopener,noreferrer');
      $('ghostbus-tp-live-status').textContent='Ouverture du catalogue national officiel. Les réseaux doivent fournir leurs propres données.';
    }else{
      const match=lines.find(x=>(x.id+' '+x.name+' '+x.stops.join(' ')).toLocaleLowerCase('fr').includes(q.toLocaleLowerCase('fr')));
      if(match){selected=match.id;renderLines(q);renderStops();$('ghostbus-tp-live-status').textContent='Ligne trouvée dans le plan local fourni.';}
      else{renderLines(q);$('ghostbus-tp-live-status').textContent='Aucun résultat local. Essaie le catalogue national ou connecte le flux TCL.';}
    }
  });
  $('ghostbus-tp-search').addEventListener('input',e=>renderLines(e.target.value));
  $('ghostbus-tp-mode').addEventListener('change',e=>{
    renderLines($('ghostbus-tp-search').value);
  });
  $('ghostbus-tp-city').addEventListener('change',e=>{if(e.target.value==='france')$('ghostbus-tp-live-status').textContent='Catalogue national : recherche des réseaux et de leurs flux publiés.';else $('ghostbus-tp-live-status').textContent='Réseau TCL sélectionné. Flux temps réel non connecté.';});
  $('ghostbus-tp-gps').addEventListener('click',()=>{
    const status=$('ghostbus-tp-gps-status');
    if(!navigator.geolocation){status.textContent='La géolocalisation n’est pas prise en charge.';return;}
    status.textContent='Demande de position…';
    navigator.geolocation.getCurrentPosition(pos=>{
      const {latitude,longitude,accuracy}=pos.coords;
      status.textContent='Position obtenue · précision environ '+Math.round(accuracy)+' m.';
      const a=document.createElement('a');a.className='ghostbus-tp-map';a.href='https://www.openstreetmap.org/?mlat='+latitude+'&mlon='+longitude+'#map=16/'+latitude+'/'+longitude;a.target='_blank';a.rel='noopener noreferrer';a.textContent='Voir ma position sur la carte ↗';status.append(a);
    },err=>{status.textContent=err.code===1?'Autorisation de localisation refusée.':'Position indisponible : '+err.message;},{enableHighAccuracy:false,timeout:12000,maximumAge:30000});
  });
  renderLines();renderStops();
})();
