(() => {
'use strict';
const $=id=>document.getElementById(id);
let modules=[];
const labels=[['planned','Prévu'],['developed','Développé'],['connected','Connecté'],['tested','Testé']];
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function token(){return window.GhostBusNYX?.getAccessToken?.();}
function apiBase(){return String(window.GHOST_BUS_SUPABASE_CONFIG?.apiBase||'').replace(/\/$/,'');}
function updateStats(){
 const counts=[modules.length,...labels.slice(1).map(([key])=>modules.filter(m=>m[key]).length)];
 $('stats').innerHTML=counts.map((n,i)=>'<div class="stat"><strong>'+n+'</strong><span>'+['Catalogue','Développés','Connectés','Testés'][i]+'</span></div>').join('');
}
function stageOf(m){let stage='planned';for(const [key] of labels){if(m[key])stage=key;else break;}return stage;}
function render(){
 const q=$('filter').value.trim().toLocaleLowerCase('fr');
 const visible=modules.filter(m=>[m.module_code,m.name,m.domain,m.description].join(' ').toLocaleLowerCase('fr').includes(q));
 $('modules').innerHTML=visible.map(m=>{
  const badges=labels.map(([key,label])=>'<span class="badge '+(m[key]?'on':'off')+'">'+label+' : '+(m[key]?'Oui':'Non')+'</span>').join('');
  const options=labels.map(([key,label])=>'<option value="'+key+'" '+(stageOf(m)===key?'selected':'')+'>'+label+'</option>').join('');
  return '<article class="module"><div class="module-head"><div><div class="code">'+esc(m.module_code)+' · '+esc(m.domain)+'</div><h2>'+esc(m.name)+'</h2></div></div><p>'+esc(m.description||'Aucune description.')+'</p><div class="badges">'+badges+'</div><small>Dernière mise à jour : '+(m.updated_at?new Date(m.updated_at).toLocaleString('fr-FR'):'Non renseignée')+'</small><div class="module-controls"><select aria-label="Niveau pour '+esc(m.name)+'" data-stage="'+esc(m.module_code)+'">'+options+'</select><button data-save="'+esc(m.module_code)+'">Enregistrer le statut</button></div></article>';
 }).join('')||'<p class="muted">Aucun module correspondant.</p>';
}
async function load(){
 $('status').className='notice';$('status').textContent='Chargement du registre…';
 try{
  const access=await token();if(!access)throw new Error('Connecte-toi à ton compte Ghost Bus pour consulter le registre.');
  const response=await fetch(apiBase()+'/api/nyx/modules',{headers:{Authorization:'Bearer '+access},cache:'no-store'});
  const data=await response.json();if(!response.ok)throw new Error(data.error||'Registre indisponible.');
  modules=Array.isArray(data.modules)?data.modules:[];
  updateStats();render();$('status').textContent=modules.length+' module(s) chargés. Le registre affiche au maximum 500 entrées par appel.';
 }catch(error){$('status').className='notice error';$('status').textContent=error.message||'Impossible de charger le registre.';}
}
async function save(code){
 const select=document.querySelector('[data-stage="'+CSS.escape(code)+'"]');if(!select)return;
 const stage=select.value,order=labels.map(([key])=>key),index=order.indexOf(stage);
 const status=Object.fromEntries(order.map((key,i)=>[key,i<=index]));
 try{
  const access=await token();if(!access)throw new Error('Connexion requise.');
  const response=await fetch(apiBase()+'/api/nyx/modules',{method:'PATCH',headers:{'Content-Type':'application/json',Authorization:'Bearer '+access},body:JSON.stringify({moduleCode:code,status})});
  const data=await response.json();if(!response.ok)throw new Error(data.error||'Mise à jour refusée.');
  const i=modules.findIndex(m=>m.module_code===code);if(i>=0)modules[i]={...modules[i],...data.module};
  updateStats();render();$('status').className='notice';$('status').textContent='Statut enregistré pour '+code+'.';
 }catch(error){$('status').className='notice error';$('status').textContent=error.message||'Mise à jour impossible.';}
}
$('modules').addEventListener('click',event=>{const button=event.target.closest('[data-save]');if(button)save(button.dataset.save);});
$('filter').addEventListener('input',render);$('refresh').addEventListener('click',load);
window.addEventListener('ghostbus:auth-state',load);load();
})();