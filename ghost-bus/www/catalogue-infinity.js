/* GHOST BUS NYX AI INFINITY — registre universel extensible.
 * Objectif initial : 100 000 entrées réelles, hiérarchisées et traçables.
 * Cette fondation ne prétend pas que 100 000 entrées sont déjà remplies.
 */
(function () {
  'use strict';
  var VERSION=1, TARGET=100000, STORE='ghostbus.infinity.catalogue.v1';
  var families=[
    {name:'NYX AI INFINITY',count:16,desc:'Cerveau central, assistantes, mémoire, voix, vision et recherche.'},
    {name:'GHOST BUS',count:17,desc:'Mobilité, transports, itinéraires et détection GHOST.'},
    {name:'GHOST SOCIAL',count:20,desc:'Réseau social, échanges, communautés et partage.'},
    {name:'GHOST CREATIVE STUDIO ULTIMATE',count:21,desc:'Création photo, vidéo, effets et univers 3D/4D.'},
    {name:'MODULES COMMUNS',count:15,desc:'Cloud, stockage, API, sécurité, sauvegardes et diagnostics.'}
  ];
  var domains={
    'Technologie':['Informatique','Intelligence artificielle','Robotique','Smartphones','Ordinateurs','Logiciels','Applications mobiles','Cybersécurité','Réseaux et télécommunications','Électronique','Semi-conducteurs','Cloud computing','Bases de données','Internet des objets','Domotique','Réalité virtuelle','Réalité augmentée','Impression 3D','Drones','Technologies spatiales'],
    'Sciences et recherche':['Mathématiques','Physique','Chimie','Biologie','Astronomie','Astrophysique','Géologie','Océanographie','Météorologie','Climatologie','Neurosciences','Génétique','Archéologie','Anthropologie'],
    'Santé et bien-être':['Médecine générale','Spécialités médicales','Prévention','Soins infirmiers','Pharmacie','Dentisterie','Optique','Santé mentale','Nutrition','Sommeil','Rééducation','Télésanté'],
    'Alimentation et restauration':['Restaurants','Cuisine du monde','Fast-food','Pizzerias','Boulangeries','Pâtisseries','Cafés','Traiteurs','Livraison de repas','Recettes','Produits alimentaires','Agriculture alimentaire'],
    'Commerce et shopping':['Magasins','Vêtements','Chaussures','Accessoires','Électronique grand public','Électroménager','Meubles','Décoration','Beauté','Jouets','Livres','Courses alimentaires','Marketplaces','Comparateurs de prix'],
    'Jeux et gaming':['Jeux vidéo','Jeux mobiles','Jeux PC','Jeux console','Jeux de société','Arcade','Jeux éducatifs','Quiz','Jeux multijoueurs','Esport','Réalité virtuelle ludique'],
    'Voyages et tourisme':['Destinations','Hôtels','Hébergements','Vols','Trains touristiques','Croisières','Locations de véhicules','Guides touristiques','Sites culturels','Activités','Tourisme durable'],
    'Transports et mobilité':['Bus','Métro','Tramway','Train','Autocar','Bateau','Avion','Taxi','VTC','Vélo','Trottinette','Covoiturage','Logistique','Fret','Mobilité accessible'],
    'Éducation et formation':['Écoles','Universités','Formations professionnelles','Cours en ligne','Langues','Tutoriels','Bibliothèques','Recherche académique','Orientation'],
    'Sports et loisirs':['Football','Basketball','Tennis','Rugby','Cyclisme','Natation','Athlétisme','Sports de combat','Fitness','Randonnée','Sports mécaniques','Sports nautiques'],
    'Finance et économie':['Banque','Paiements','Budget personnel','Comptabilité','Fiscalité','Assurance','Économie','Commerce international','Fintech','Épargne et investissement'],
    'Immobilier et habitat':['Achat immobilier','Location','Vente','Gestion locative','Construction','Architecture','Rénovation','Plomberie','Électricité','Chauffage','Énergie domestique','Jardinage','Déménagement'],
    'Industrie et fabrication':['Aéronautique','Automobile','Métallurgie','Textile','Agro-industrie','Chimie industrielle','Énergie','Automatisation','Maintenance','Contrôle qualité'],
    'Environnement et nature':['Biodiversité','Animaux','Végétaux','Forêts','Océans','Eau','Recyclage','Déchets','Énergies renouvelables','Protection des milieux'],
    'Culture et patrimoine':['Histoire','Géographie','Musées','Monuments','Patrimoine','Littérature','Langues et cultures','Traditions','Arts populaires'],
    'Médias et divertissement':['Cinéma','Télévision','Séries','Streaming','Presse','Actualités','Radio','Podcasts','Spectacles','Événements','Humour'],
    'Musique et audio':['Genres musicaux','Instruments','Production musicale','Enregistrement','Mixage','Audio spatial','Livres audio','Concerts','Éducation musicale'],
    'Création et design':['Photographie','Vidéo','Montage','Animation','Illustration','Graphisme','Design produit','Mode','Architecture visuelle','Effets spéciaux','3D et 4D'],
    'Services et métiers':['Artisans','Dépannage','Services à domicile','Juridique','Conseil','Ressources humaines','Recrutement','Comptabilité professionnelle','Traduction','Événementiel','Services publics'],
    'Géographie et monde':['Pays','Régions','Départements','Villes','Villages','Cartographie','Adresses et lieux','Frontières','Données géographiques','Météo locale','Données satellitaires'],
    'Sécurité et résilience':['Sécurité numérique','Protection des données','Sécurité domestique','Prévention des risques','Secours','Continuité d’activité','Gestion de crise','Sécurité des transports'],
    'Droit et citoyenneté':['Droit civil','Droit du travail','Droit commercial','Droits des consommateurs','Démarches administratives','Citoyenneté','Institutions','Médiation'],
    'Famille et vie quotidienne':['Parentalité','Petite enfance','Vie étudiante','Vie pratique','Organisation personnelle','Accessibilité','Aide aux personnes','Associations'],
    'Agriculture et alimentation durable':['Cultures','Élevage','Aquaculture','Agroécologie','Matériel agricole','Irrigation','Circuits courts','Marchés agricoles'],
    'Espace et aéronautique':['Astronautique','Satellites','Observation terrestre','Lanceurs','Stations spatiales','Exploration planétaire','Aviation','Navigation aérienne'],
    'Domaines émergents et idées nouvelles':['Technologies émergentes','Prototypes','Inventions','Concepts expérimentaux','Scénarios prospectifs','Idées à étudier','Domaines interdisciplinaires']
  };
  var programs=[
    ['NYX AI BRUNE','Assistante virtuelle NYX à apparence brune.'],['NYX AI BLONDE','Assistante virtuelle NYX à apparence blonde.'],
    ['NYX GEO INTELLIGENCE','Recherche et analyse géographique.'],['NYX DEEP SEARCH','Recherche approfondie et recoupement de sources.'],
    ['NYX SEARCH INFINITY','Recherche étendue multi-sources.'],['NYX VOICE','Interaction et réponses vocales.'],
    ['NYX VISION','Analyse visuelle.'],['NYX MEMORY','Mémoire contrôlable par l’utilisateur.'],
    ['NYX CODE ASSISTANT','Assistance au développement logiciel.'],['NYX DIGITAL HUMAN 3D/4D','Avatar numérique et interactions animées.'],
    ['NYX ENGINE CENTER','Gestion des moteurs compatibles.'],['GRAPHENE SHIELD','Sécurité, confidentialité et protection.'],
    ['GHOST CLOUD','Synchronisation et services cloud.'],['GHOST STORAGE','Stockage des contenus et données.'],
    ['GHOST API CENTER','Gestion des connexions et API.'],['GHOST ENGINE CENTER','Gestion des moteurs et services communs.'],
    ['GHOST BACKUP','Sauvegardes et restauration.'],['GHOST DIAGNOSTICS','Diagnostics et suivi technique.'],
    ['GHOST SETTINGS','Paramètres de l’écosystème.'],['GHOST SPECIAL FX','Effets spéciaux du studio créatif.'],
    ['GHOST REALITY FX','Effets de réalité et transformations visuelles.'],['GHOST FX 3D/4D WORLD','Création d’effets et univers 3D/4D.'],
    ['GHOST FX STUDIO','Studio indépendant d’effets visuels.']
  ];
  function slug(s){return String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');}
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function date(){return new Date().toISOString();}
  var seed=[];
  Object.keys(domains).forEach(function(domain){
    var pid='domain-'+slug(domain);
    seed.push({id:pid,name:domain,parentId:null,type:'domaine',status:'prévu',evidence:[],notes:'Domaine initial à documenter.',createdAt:'2026-12-25T00:00:00.000Z'});
    domains[domain].forEach(function(child){seed.push({id:pid+'-'+slug(child),name:child,parentId:pid,type:'catégorie',status:'prévu',evidence:[],notes:'Catégorie initiale à documenter.',createdAt:'2026-12-25T00:00:00.000Z'});});
  });
  programs.forEach(function(p){seed.push({id:'program-'+slug(p[0]),name:p[0],parentId:null,type:'programme historique',status:'à vérifier',evidence:[],notes:p[1],createdAt:'2026-12-25T00:00:00.000Z'});});
  var statuses=['prévu','existe','à vérifier','à créer','développé','testé','opérationnel'];
  function load(){
    try{
      var saved=JSON.parse(localStorage.getItem(STORE)||'null');
      if(saved&&saved.version===VERSION&&Array.isArray(saved.entries)){
        var ids={};saved.entries.forEach(function(x){ids[x.id]=true;});
        return saved.entries.concat(seed.filter(function(x){return !ids[x.id];})).slice(0,TARGET);
      }
    }catch(e){}
    return seed.slice(0,TARGET);
  }
  var entries=load();
  function save(){localStorage.setItem(STORE,JSON.stringify({version:VERSION,target:TARGET,updatedAt:date(),entries:entries}));}
  function add(name,parentId,status,notes){
    name=String(name||'').trim();
    if(!name)throw new Error('Donne un nom à la nouvelle entrée.');
    if(entries.length>=TARGET)throw new Error('La capacité de 100 000 entrées est atteinte.');
    if(entries.some(function(x){return x.name.toLowerCase()===name.toLowerCase()&&x.parentId===(parentId||null);}))throw new Error('Cette entrée existe déjà dans cette catégorie.');
    var item={id:'custom-'+slug(name)+'-'+Date.now().toString(36),name:name,parentId:parentId||null,type:'catégorie',status:status||'prévu',evidence:[],notes:String(notes||''),createdAt:date()};
    entries.push(item);save();render();return item;
  }
  function render(){
    var root=document.getElementById('infinity-catalogue');if(!root)return;
    root.querySelector('#ic-total').textContent=entries.length.toLocaleString('fr-FR');
    root.querySelector('#ic-progress').textContent=(entries.length/TARGET*100).toLocaleString('fr-FR',{maximumFractionDigits:2})+' %';
    root.querySelector('#ic-statuses').innerHTML=statuses.map(function(s){return '<span class="ic-chip">'+esc(s)+' : '+entries.filter(function(x){return x.status===s;}).length+'</span>';}).join('');
    root.querySelector('#ic-domains').innerHTML=Object.keys(domains).map(function(name){var id='domain-'+slug(name);return '<article class="ic-card"><h3>'+esc(name)+'</h3><p>'+domains[name].length+' sous-catégories de départ</p><button type="button" data-domain="'+esc(id)+'">Explorer</button></article>';}).join('');
    var q=root.querySelector('#ic-search').value.trim().toLocaleLowerCase('fr'),filter=root.querySelector('#ic-filter').value;
    var found=entries.filter(function(x){return (!q||(x.name+' '+x.type+' '+x.notes).toLocaleLowerCase('fr').indexOf(q)>=0)&&(filter==='tous'||x.status===filter);}).slice(0,250);
    root.querySelector('#ic-results').innerHTML=found.map(function(x){return '<article class="ic-result"><div><strong>'+esc(x.name)+'</strong><small>'+esc(x.type)+' · '+esc(x.status)+'</small></div><select aria-label="Statut de '+esc(x.name)+'" data-status="'+esc(x.id)+'">'+statuses.map(function(s){return '<option value="'+s+'" '+(x.status===s?'selected':'')+'>'+esc(s)+'</option>';}).join('')+'</select></article>';}).join('')||'<p class="ic-muted">Aucun résultat.</p>';
    root.querySelector('#ic-result-count').textContent=found.length+' résultat(s) affiché(s) · '+entries.length.toLocaleString('fr-FR')+' entrée(s) au total';
    root.querySelectorAll('[data-status]').forEach(function(el){el.addEventListener('change',function(){var item=entries.find(function(x){return x.id===el.dataset.status;});if(item){item.status=el.value;save();render();}});});
    root.querySelectorAll('[data-domain]').forEach(function(el){el.addEventListener('click',function(){var item=entries.find(function(x){return x.id===el.dataset.domain;});root.querySelector('#ic-search').value=item?item.name:'';root.querySelector('#ic-filter').value='tous';render();});});
  }
  function mount(){
    var main=document.querySelector('main');if(!main||document.getElementById('infinity-catalogue'))return;
    var style=document.createElement('style');
    style.textContent='#infinity-catalogue{margin:18px 0;padding:17px;border:1px solid #633039;border-radius:20px;background:linear-gradient(145deg,#170b0d,#101010);color:#fff}#infinity-catalogue h2{margin:0;font-size:22px}#infinity-catalogue h3{font-size:15px;margin:0 0 6px}#infinity-catalogue p{color:#c4b8b8;font-size:12px}#infinity-catalogue .ic-stats,#infinity-catalogue .ic-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:9px;margin:13px 0}#infinity-catalogue .ic-stat,#infinity-catalogue .ic-card,#infinity-catalogue .ic-result{padding:12px;border:1px solid #493036;border-radius:13px;background:#ffffff08}#infinity-catalogue .ic-stat strong{display:block;color:#f0c77b;font-size:22px}#infinity-catalogue .ic-sub{color:#c4b8b8;font-size:13px}#infinity-catalogue input,#infinity-catalogue select{width:100%;background:#090909;color:#fff;border:1px solid #553039;border-radius:10px;padding:10px;margin:6px 0}#infinity-catalogue button{background:linear-gradient(100deg,#ed243b,#a90d27);color:#fff;border:0;border-radius:10px;padding:9px 12px;font-weight:700}#infinity-catalogue .ic-row{display:flex;gap:8px;flex-wrap:wrap}#infinity-catalogue .ic-result{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:7px 0}#infinity-catalogue .ic-result small{display:block;color:#c4b8b8;font-size:11px}#infinity-catalogue .ic-result select{max-width:145px}#infinity-catalogue .ic-chip{display:inline-block;border:1px solid #493036;border-radius:99px;padding:5px 8px;margin:3px;font-size:10px;color:#f0d9a8}#infinity-catalogue .ic-note{font-size:12px;color:#f0d9a8;background:#211b11;border:1px solid #5b4929;border-radius:11px;padding:11px;margin-top:13px}';
    document.head.appendChild(style);
    var section=document.createElement('section');section.id='infinity-catalogue';
    section.innerHTML='<div style="color:#f0c77b;font-size:10px;font-weight:800;letter-spacing:1.5px">CATALOGUE MAÎTRE · NYX AI</div><h2>GHOST INFINITY UNIVERSE</h2><p class="ic-sub">Catalogue universel évolutif : domaines, catégories, spécialités et idées à créer.</p><div class="ic-stats"><div class="ic-stat"><strong id="ic-total">0</strong><span>entrées inscrites</span></div><div class="ic-stat"><strong>100 000</strong><span>objectif initial</span></div><div class="ic-stat"><strong id="ic-progress">0 %</strong><span>progression</span></div><div class="ic-stat"><strong>5 familles · 89 modules</strong><span>catalogue historique conservé</span></div></div><h3>Statuts de suivi</h3><div id="ic-statuses"></div><h3 style="margin-top:20px">Grands domaines de départ</h3><div class="ic-grid" id="ic-domains"></div><h3 style="margin-top:20px">Rechercher dans le catalogue</h3><input id="ic-search" type="search" placeholder="Technologie, jeux, restaurant, médecine, espace…"><select id="ic-filter"><option value="tous">Tous les statuts</option>'+statuses.map(function(s){return '<option value="'+s+'">'+s+'</option>';}).join('')+'</select><p id="ic-result-count"></p><div id="ic-results"></div><h3 style="margin-top:20px">Ajouter une catégorie ou une idée</h3><input id="ic-new-name" placeholder="Nom de la nouvelle entrée"><select id="ic-new-parent"><option value="">Sans parent · nouvelle famille ou domaine</option>'+Object.keys(domains).map(function(n){return '<option value="domain-'+slug(n)+'">'+esc(n)+'</option>';}).join('')+'</select><select id="ic-new-status">'+statuses.map(function(s){return '<option value="'+s+'">'+s+'</option>';}).join('')+'</select><input id="ic-new-notes" placeholder="Description ou note (facultatif)"><div class="ic-row"><button type="button" id="ic-add">Ajouter au catalogue</button><button type="button" id="ic-export">Exporter le catalogue JSON</button></div><div class="ic-note"><strong>Transparence :</strong> les catégories initiales sont « prévues », pas vérifiées. Le registre local accepte jusqu’à 100 000 entrées. La synchronisation, la recherche automatique sur le web et le remplissage exhaustif restent à connecter au serveur NYX.</div>';
    var hero=main.querySelector('.hero');if(hero)hero.insertAdjacentElement('afterend',section);else main.prepend(section);
    section.querySelector('#ic-search').addEventListener('input',render);section.querySelector('#ic-filter').addEventListener('change',render);
    section.querySelector('#ic-add').addEventListener('click',function(){try{add(section.querySelector('#ic-new-name').value,section.querySelector('#ic-new-parent').value,section.querySelector('#ic-new-status').value,section.querySelector('#ic-new-notes').value);section.querySelector('#ic-new-name').value='';section.querySelector('#ic-new-notes').value='';}catch(e){alert(e.message);}});
    section.querySelector('#ic-export').addEventListener('click',function(){var blob=new Blob([JSON.stringify({version:VERSION,target:TARGET,exportedAt:date(),entries:entries},null,2)],{type:'application/json'});var url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='ghost-infinity-catalogue.json';a.click();URL.revokeObjectURL(url);});
    render();
  }
  window.GhostInfinityCatalogue={target:TARGET,list:function(){return entries.slice();},add:add,export:function(){return JSON.stringify({version:VERSION,target:TARGET,entries:entries},null,2);},families:families};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount);else mount();
})();