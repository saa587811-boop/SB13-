'use strict';
(() => {
  const DATA_URL = 'https://data.grandlyon.com/geoserver/metropole-de-lyon/ows?service=WFS&version=2.0.0&request=GetFeature&typeNames=pvo_patrimoine_voirie.pvocameracriter&outputFormat=application%2Fjson&srsName=EPSG%3A4326&count=100';
  const DATASET_URL = 'https://data.grandlyon.com/portail/fr/jeux-de-donnees/cameras-web-criter-metropole-lyon/donnees';
  const $ = id => document.getElementById(id);
  const state = { map: null, cameras: [], markers: [], selected: null };
  const lyon = [4.8357, 45.7640];
  const text = (value, fallback='Non renseigné') => value === undefined || value === null || value === '' ? fallback : String(value);
  const prop = (p, keys) => { for (const key of keys) if (p && p[key] !== undefined && p[key] !== null && p[key] !== '') return p[key]; return ''; };
  const safeImageUrl = value => { try { const u = new URL(value); return u.protocol === 'https:' && u.hostname === 'download.data.grandlyon.com' ? u.href : ''; } catch (_) { return ''; } };
  function setStatus(message) { $('status').textContent = message; }
  function mapReady() {
    if (!window.maplibregl) { setStatus('La bibliothèque cartographique ne s’est pas chargée. Vérifie la connexion Internet.'); return; }
    state.map = new maplibregl.Map({ container:'map', style:'https://tiles.openfreemap.org/styles/liberty', center:lyon, zoom:12.2, pitch:58, bearing:-18, maxPitch:70, attributionControl:true });
    state.map.addControl(new maplibregl.NavigationControl({ visualizePitch:true }), 'top-right');
    state.map.on('load', () => {
      const style = state.map.getStyle();
      const buildingLayer = (style.layers || []).find(layer => layer['source-layer'] === 'building' && layer.type === 'fill');
      const sourceName = buildingLayer && buildingLayer.source ? buildingLayer.source : Object.keys(style.sources || {}).find(name => style.sources[name].type === 'vector');
      if (sourceName && !state.map.getLayer('nyx-3d-buildings')) {
        try { state.map.addLayer({ id:'nyx-3d-buildings', source:sourceName, 'source-layer':buildingLayer ? buildingLayer['source-layer'] : 'building', type:'fill-extrusion', minzoom:14, filter:['all',['!=',['get','hide_3d'],'true']], paint:{ 'fill-extrusion-color':'#7f6268', 'fill-extrusion-height':['coalesce',['get','render_height'],['get','height'],12], 'fill-extrusion-base':['coalesce',['get','render_min_height'],['get','min_height'],0], 'fill-extrusion-opacity':0.78 } }); }
        catch (_) { setStatus('Carte chargée. Le relief 3D détaillé dépend des bâtiments disponibles dans les tuiles.'); }
      }
      loadCameras();
    });
    state.map.on('error', event => { if (event && event.error) setStatus('Carte : certaines tuiles ne répondent pas. Les autres couches restent disponibles si elles chargent.'); });
  }
  function markerColor(camera) { return camera.status === 'accessible' ? '#25c56b' : camera.status === 'unknown' ? '#f0a53a' : '#4b9cff'; }
  function makeMarker(camera) {
    const el = document.createElement('button'); el.type='button'; el.setAttribute('aria-label','Afficher '+camera.name);
    el.style.cssText='width:18px;height:18px;border-radius:50%;padding:0;border:3px solid #fff;box-shadow:0 0 0 3px #111,0 0 16px #000;background:'+markerColor(camera);
    el.addEventListener('click', () => selectCamera(camera));
    const marker = new maplibregl.Marker({ element:el, anchor:'center' }).setLngLat(camera.coordinates).addTo(state.map); state.markers.push(marker);
  }
  function normalizeFeature(feature, index) {
    const p=feature.properties||{}, coordinates=feature.geometry&&feature.geometry.type==='Point'?feature.geometry.coordinates:null;
    if(!coordinates||coordinates.length<2||!Number.isFinite(Number(coordinates[0]))||!Number.isFinite(Number(coordinates[1])))return null;
    const url=safeImageUrl(prop(p,['url','URL','Url']));
    return { id:text(prop(p,['numeromaintenance','identifiant','id']),'camera-'+index), name:text(prop(p,['nom','name','libelle']),'Caméra CRITER'), address:text(prop(p,['libellelong','adresse','address'])), direction:text(prop(p,['observation','direction'])), provider:text(prop(p,['fournisseur','provider']),'Métropole de Lyon / CRITER'), type:text(prop(p,['typecamera','type']),'Web'), updated:text(prop(p,['last_update','lastupdate','date_maj'])), url, coordinates:[Number(coordinates[0]),Number(coordinates[1])], status:url?'listed':'unknown' };
  }
  async function loadCameras() {
    $('refresh').disabled=true; setStatus('Téléchargement des points depuis le catalogue CRITER officiel…');
    try {
      const response=await fetch(DATA_URL,{headers:{Accept:'application/geo+json, application/json'},cache:'no-store'}); if(!response.ok)throw new Error('HTTP '+response.status);
      const data=await response.json(), features=Array.isArray(data.features)?data.features:[];
      const cameras=features.map(normalizeFeature).filter(Boolean); if(!cameras.length)throw new Error('Aucun point géographique exploitable');
      state.cameras=cameras; state.markers.forEach(marker=>marker.remove()); state.markers=[]; cameras.forEach(makeMarker); renderList(cameras);
      $('summary').textContent=cameras.length+' caméras Web CRITER répertoriées dans le jeu de données officiel. Ce catalogue ne couvre pas toutes les caméras de la ville.';
      setStatus('Catalogue reçu : '+cameras.length+' points. Les flux sont répertoriés, mais pas encore testés.');
    } catch(error) {
      $('summary').textContent='Le catalogue n’a pas pu être chargé. Aucun point fictif ne sera affiché.';
      setStatus('Source officielle momentanément inaccessible ('+text(error.message,'erreur')+'). Réessaie plus tard ou ouvre le catalogue officiel.');
      $('camera-list').replaceChildren(); const link=document.createElement('a'); link.href=DATASET_URL; link.target='_blank'; link.rel='noopener'; link.textContent='Consulter le catalogue officiel'; $('camera-list').append(link);
    } finally { $('refresh').disabled=false; }
  }
  function renderList(cameras) {
    const list=$('camera-list'); list.replaceChildren();
    cameras.forEach(camera=>{ const card=document.createElement('article'); card.className='camera'; const title=document.createElement('strong'); title.textContent=camera.name; const address=document.createElement('small'); address.textContent=camera.address; const meta=document.createElement('small'); meta.textContent=camera.status==='accessible'?'Flux public accessible':camera.status==='unknown'?'État inconnu':'Répertoriée · flux non testé'; const button=document.createElement('button'); button.type='button'; button.className='secondary'; button.textContent='Voir sur la carte'; button.addEventListener('click',()=>selectCamera(camera)); card.append(title,address,meta,button); list.append(card); });
  }
  function selectCamera(camera) {
    state.selected=camera; state.map.flyTo({center:camera.coordinates,zoom:Math.max(state.map.getZoom(),15),pitch:62,duration:700});
    const panel=$('detail'); panel.hidden=false; panel.replaceChildren();
    const heading=document.createElement('h2'); heading.textContent=camera.name;
    const p1=document.createElement('p'); p1.textContent=camera.address;
    const p2=document.createElement('p'); p2.textContent='Type : '+camera.type+' · Fournisseur : '+camera.provider;
    const p3=document.createElement('p'); p3.textContent='Dernière mise à jour source : '+camera.updated;
    const p4=document.createElement('p'); p4.textContent='État : '+(camera.status==='accessible'?'flux public accessible':camera.status==='unknown'?'inconnu / non vérifié':'caméra répertoriée, flux non testé');
    const actions=document.createElement('div'); actions.className='actions'; const check=document.createElement('button'); check.type='button'; check.textContent=camera.status==='accessible'?'Retester le flux public':'Tester le flux public'; check.addEventListener('click',()=>checkCamera(camera,p4,check)); actions.append(check);
    if(camera.url){const source=document.createElement('a'); source.href=camera.url; source.target='_blank'; source.rel='noopener noreferrer'; source.textContent='Ouvrir la source publique'; actions.append(source);}
    const sourceLine=document.createElement('p'); sourceLine.textContent='Source catalogue : Métropole de Lyon / CRITER. Coordonnées fournies par le service géographique public.';
    panel.append(heading,p1,p2,p3,p4,actions,sourceLine);
  }
  function checkCamera(camera,statusNode,button) {
    if(!camera.url){camera.status='unknown';statusNode.textContent='État inconnu : aucune URL publique fournie.';return;}
    button.disabled=true;button.textContent='Vérification…';const image=new Image();image.referrerPolicy='no-referrer';
    image.onload=()=>{camera.status='accessible';statusNode.textContent='État : flux public accessible (image reçue) · vérifié à '+new Date().toLocaleString('fr-FR');button.disabled=false;button.textContent='Retester le flux public';updateMarker(camera);renderList(state.cameras);};
    image.onerror=()=>{camera.status='unknown';statusNode.textContent='État : inconnu — le flux n’a pas répondu. Cela ne prouve pas que la caméra est éteinte. · vérifié à '+new Date().toLocaleString('fr-FR');button.disabled=false;button.textContent='Réessayer le test';updateMarker(camera);renderList(state.cameras);};
    image.src=camera.url+(camera.url.includes('?')?'&':'?')+'nyx_check='+Date.now();
  }
  function updateMarker(camera) { const index=state.cameras.indexOf(camera); if(index<0||!state.markers[index])return; state.markers[index].getElement().style.background=markerColor(camera); }
  async function searchPlace(query) {
    const normalized=query.trim().toLocaleLowerCase('fr');if(!normalized)return;
    const camera=state.cameras.find(item=>(item.name+' '+item.address+' '+item.direction).toLocaleLowerCase('fr').includes(normalized));if(camera){selectCamera(camera);return;}
    setStatus('Recherche de l’adresse dans Lyon…');
    try { const url='https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&country=France&city=Lyon&q='+encodeURIComponent(query+', Lyon, France');const response=await fetch(url,{headers:{Accept:'application/json'}});if(!response.ok)throw new Error('Recherche indisponible');const results=await response.json();if(!results.length){setStatus('Adresse non trouvée. Essaie avec le nom de la rue et Lyon.');return;}const result=results[0];state.map.flyTo({center:[Number(result.lon),Number(result.lat)],zoom:16,pitch:62,duration:800});setStatus('Adresse trouvée : '+result.display_name); }
    catch(_){setStatus('Recherche d’adresse indisponible. Tu peux déplacer et zoomer la carte manuellement.');}
  }
  $('search-form').addEventListener('submit',event=>{event.preventDefault();searchPlace($('search').value);});
  $('refresh').addEventListener('click',loadCameras);
  $('all').addEventListener('click',()=>{if(!state.cameras.length)return;const bounds=new maplibregl.LngLatBounds();state.cameras.forEach(camera=>bounds.extend(camera.coordinates));state.map.fitBounds(bounds,{padding:55,maxZoom:13.5,duration:700});});
  $('back').addEventListener('click',()=>{if(history.length>1)history.back();else location.href='./index.html';});
  mapReady();
})();