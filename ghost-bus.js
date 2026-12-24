'use strict';
(function(){
 const $=id=>document.getElementById(id);
 const storageKey='ghostbus.reports.v1';
 const readReports=()=>{try{const x=JSON.parse(localStorage.getItem(storageKey)||'[]');return Array.isArray(x)?x.slice(0,100):[]}catch{return[]}};
 const writeReports=items=>{try{localStorage.setItem(storageKey,JSON.stringify(items.slice(0,100)));return true}catch{return false}};
 let currentPosition=null;
 $('locateBtn').addEventListener('click',()=>{
  const status=$('locationStatus');
  if(!navigator.geolocation){status.textContent='La géolocalisation n’est pas disponible sur cet appareil.';return}
  status.textContent='Demande de position…';
  navigator.geolocation.getCurrentPosition(pos=>{currentPosition={lat:pos.coords.latitude,lon:pos.coords.longitude};$('origin').value='Ma position';status.textContent='Position obtenue. Elle ne sera partagée que si tu l’ajoutes volontairement à un signalement.';},err=>{status.textContent=err.code===1?'Autorisation refusée. Tu peux saisir ton adresse manuellement.':'Position indisponible. Vérifie le GPS et réessaie.';},{enableHighAccuracy:false,timeout:12000,maximumAge:60000});
 });
 $('routeForm').addEventListener('submit',e=>{
  e.preventDefault();const from=$('origin').value.trim(),to=$('destination').value.trim(),mode=$('travelMode').value;
  if(!from||!to)return;
  const engine=mode==='pt'?'fossgis_osrm_car':mode==='walk'?'fossgis_osrm_foot':mode==='bike'?'fossgis_osrm_bike':'fossgis_osrm_car';
  const url='https://www.openstreetmap.org/directions?engine='+encodeURIComponent(engine)+'&route='+encodeURIComponent(from)+';'+encodeURIComponent(to);
  $('routeStatus').textContent='Ouverture du calculateur OpenStreetMap. Les résultats dépendent du service externe.';
  window.open(url,'_blank','noopener');
 });
 function renderReports(){
  const root=$('reportList'),items=readReports();root.replaceChildren();
  if(!items.length){const p=document.createElement('p');p.className='empty';p.textContent='Aucun signalement enregistré.';root.append(p);return}
  items.forEach(item=>{const card=document.createElement('article');card.className='report';const strong=document.createElement('strong');strong.textContent=item.line+' · '+item.stop;const detail=document.createElement('small');detail.textContent=item.network+' — '+item.planned+' — '+item.label+' — '+new Date(item.createdAt).toLocaleString('fr-FR');const note=document.createElement('p');note.textContent=item.details||'Aucune précision';card.append(strong,detail,note);root.append(card)});
 }
 const labels={absent:'Véhicule non arrivé',passed:'Véhicule passé',cancelled:'Course annoncée supprimée',display_mismatch:'Affichage incohérent'};
 $('ghostForm').addEventListener('submit',e=>{
  e.preventDefault();
  const item={id:crypto.randomUUID?crypto.randomUUID():String(Date.now()),network:$('networkName').value.trim(),line:$('lineName').value.trim(),stop:$('stopName').value.trim(),planned:$('plannedTime').value,observation:$('observation').value,label:labels[$('observation').value],details:$('ghostDetails').value.trim(),createdAt:new Date().toISOString()};
  if($('shareLocation').checked&&currentPosition)item.location=currentPosition;
  const items=readReports();items.unshift(item);
  if(!writeReports(items)){$('ghostStatus').textContent='Stockage local indisponible. Aucun signalement enregistré.';return}
  $('ghostStatus').textContent='Signalement enregistré sur cet appareil. Il n’est pas encore envoyé à un opérateur ni partagé avec la communauté.';
  $('ghostForm').reset();renderReports();
 });
 $('exportReports').addEventListener('click',()=>{
  const blob=new Blob([JSON.stringify(readReports(),null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='ghost-bus-signalements.json';a.click();URL.revokeObjectURL(url);
 });
 renderReports();
})();