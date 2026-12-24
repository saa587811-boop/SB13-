'use strict';
/* SB13 — catalogue central de tous les programmes existants et planifiés.
   Les états décrivent le code réellement disponible : ne pas confondre catalogue et livraison. */
(()=> {
  const menu=document.getElementById('sb13-menu-grid');
  const anchor=document.querySelector('.sb13-menu');
  if(!anchor || document.getElementById('sb13-world-programs')) return;
  const programs=[
    ['SB13 Music — catalogue audio et licences','Médias','present','sb13-music'],
    ['SB13 Video — recherche de vidéos libres','Médias','present','sb13-video'],
    ['SB13 System — diagnostic de service','Système','present','sb13-system'],
    ['Comptes, inscription et connexion','Social','partiel','auth-card'],
    ['Profils et confidentialité','Social','present','member-area'],
    ['Amis et demandes','Social','present','member-area'],
    ['Publications et fil d’actualité','Social','present','feed'],
    ['Photos, caméra et téléversement','Création','partiel','member-area'],
    ['Stories 24 h','Création','present','member-area'],
    ['Vidéos et Reels','Création','present','v3-reels'],
    ['Filtres photo et vidéo','Création','present','v3-filter'],
    ['Messagerie privée','Communication','partiel','member-area'],
    ['Messages vocaux','Communication','present','v3-voice-to'],
    ['Appels audio et vidéo WebRTC','Communication','partiel','v3-call-to'],
    ['Groupes et communautés','Communication','present','v3-groups'],
    ['Traduction automatique','Communication','partiel','v3-translate'],
    ['Albums privés','Création','present','v3-albums'],
    ['Découverte géolocalisée','Carte & mobilité','partiel','v3-map-results'],
    ['Actualités','Information','present','gg-news'],
    ['Tendances et hashtags','Information','present','gg-trends'],
    ['Recherche membres et publications','Information','present','gg-search'],
    ['Notifications','Communication','partiel','gg-notifications'],
    ['Thème clair et sombre','Personnalisation','present','sb13-v3'],
    ['PWA et service worker','Système','present','sb13-system'],
    ['Android / Capacitor','Système','partiel','sb13-system'],
    ['Graphene Shield','Sécurité','present','graphene-shield'],
    ['NYX — moteur local de diagnostic','Sécurité','present','graphene-shield'],
    ['NYX — pont de diagnostic Android','Sécurité','partiel','graphene-shield'],
    ['NYX — HTTPS et contexte sécurisé','Sécurité','present','graphene-shield'],
    ['NYX — surveillance réseau avancée','Sécurité','planned','graphene-shield'],
    ['NYX — analyse antivirus isolée','Sécurité','planned','graphene-shield'],
    ['NYX — protection serveur et détection','Sécurité','partiel','graphene-shield'],
    ['NYX — sécurité des comptes et MFA','Sécurité','planned','auth-card'],
    ['NYX — audit et rapports centralisés','Sécurité','partiel','graphene-shield'],
    ['SB13 Mail','Nouveaux programmes','partiel','sws-mail'],
    ['CryptoVault — coffre chiffré','Nouveaux programmes','partiel','sws-vault'],
    ['Commerce, boutiques et paiements','Nouveaux programmes','partiel','sws-shop'],
    ['Restaurants et réservations','Nouveaux programmes','partiel','sws-food'],
    ['Transport et itinéraires','Carte & mobilité','partiel','sws-gps'],
    ['GPS live avec consentement','Carte & mobilité','partiel','sws-gps'],
    ['Assistant IA avancé NYX','Intelligence artificielle','planned','sb13-world-programs'],
    ['NYX IA — analyse heuristique locale','Intelligence artificielle','partiel','sws-nyx'],
    ['NYX AI — enquête, questions et recherche de preuves publiques','Intelligence artificielle','partiel','sws-nyx-investigation'],
    ['Anti-spam et filtrage des appels','Sécurité','planned','sb13-world-programs'],
    ['Ghost Bus — détection d’anomalies','GHOST BUS WORLD INFINIT','planned','ghost-bus-world'],
    ['Bus ID WORLD — identification flotte','GHOST BUS WORLD INFINIT','planned','ghost-bus-world'],
    ['GPS HISTORY 360 — historique des positions','GHOST BUS WORLD INFINIT','planned','ghost-bus-world'],
    ['LINE TRACKER WORLD — lignes et itinéraires','GHOST BUS WORLD INFINIT','planned','ghost-bus-world'],
    ['STOP WATCHER — passages aux arrêts','GHOST BUS WORLD INFINIT','planned','ghost-bus-world'],
    ['GHOST AI PREDICT — prévision des anomalies','GHOST BUS WORLD INFINIT','planned','ghost-bus-world'],
    ['GHOST AI DETECT — détection de données manquantes','GHOST BUS WORLD INFINIT','planned','ghost-bus-world'],
    ['GHOST AI COMPARE — horaires et temps réel','GHOST BUS WORLD INFINIT','planned','ghost-bus-world'],
    ['GHOST AI REPORT — rapports d’événements','GHOST BUS WORLD INFINIT','planned','ghost-bus-world'],
    ['GHOST AI MEMORY — mémoire historique','GHOST BUS WORLD INFINIT','planned','ghost-bus-world'],
    ['INFINIT VAULT — archives sécurisées','GHOST BUS WORLD INFINIT','planned','ghost-bus-world'],
    ['PHOTO HISTORY — archives médias','GHOST BUS WORLD INFINIT','planned','ghost-bus-world'],
    ['EVENT TIMELINE — chronologie','GHOST BUS WORLD INFINIT','planned','ghost-bus-world'],
    ['GHOST EVIDENCE — intégrité des preuves','GHOST BUS WORLD INFINIT','planned','ghost-bus-world'],
    ['ARCHIVE SEARCH — recherche historique','GHOST BUS WORLD INFINIT','planned','ghost-bus-world'],
    ['FRANCE BUS 360','GHOST BUS WORLD INFINIT','planned','ghost-bus-world'],
    ['EUROPE BUS 360','GHOST BUS WORLD INFINIT','planned','ghost-bus-world'],
    ['WORLD BUS 360','GHOST BUS WORLD INFINIT','planned','ghost-bus-world'],
    ['CITY COMPARISON — comparaison des villes','GHOST BUS WORLD INFINIT','planned','ghost-bus-world'],
    ['LIVE WORLD MAP — carte mondiale','GHOST BUS WORLD INFINIT','planned','ghost-bus-world'],
    ['GLOBAL ALERT — alertes mondiales','GHOST BUS WORLD INFINIT','planned','ghost-bus-world'],
    ['NYX SEARCH INFINITY — recherche documentaire multi-sources','Recherche & intelligence','partiel','nyx-search-infinity'],
    ['NYX GEO INTELLIGENCE — 25 modules géographiques','Géographie','planned','nyx-search-infinity'],
    ['NYX DEEP SEARCH — 10 niveaux de recherche','Recherche & intelligence','planned','nyx-search-infinity'],
    ['NYX SEARCH — 50+ programmes spécialisés','Recherche & intelligence','planned','nyx-search-infinity'],
    ['NYX recherche — moteurs techniques et IA','Recherche & intelligence','planned','nyx-search-infinity']
  ];
  const section=document.createElement('section');
  section.id='sb13-world-programs';section.className='card sb13-program-hub';
  section.innerHTML='<div class="sb13-program-head"><div><span class="sb13-menu-kicker">SB13 · CENTRE DES PROGRAMMES</span><h2>Bibliothèque mondiale des programmes</h2><p class="small-note">Tous les modules recensés : fonctions existantes, fonctions à valider et nouveaux développements.</p></div><strong class="sb13-program-count"></strong></div><label for="sb13-program-search">Rechercher un programme</label><input id="sb13-program-search" type="search" placeholder="Ex. Ghost Bus, Mail, NYX, restaurants…"><div class="sb13-program-filters" role="group" aria-label="Filtrer les programmes"><button type="button" data-filter="all" class="ghost-button">Tous</button><button type="button" data-filter="present" class="ghost-button">Présents</button><button type="button" data-filter="partiel" class="ghost-button">À valider</button><button type="button" data-filter="planned" class="ghost-button">À développer</button></div><div id="sb13-program-list" class="sb13-program-list"></div><p class="small-note">Les programmes marqués « À développer » sont enregistrés dans le catalogue, mais ne sont pas encore des fonctions opérationnelles. Les connexions aux réseaux, API, données et services sont nécessaires avant toute mise en service.</p>';
  anchor.insertAdjacentElement('afterend',section);
  const ghost=document.createElement('section');ghost.id='ghost-bus-world';ghost.className='card sb13-program-hub';
  ghost.innerHTML='<span class="sb13-menu-kicker">SB13 · MOBILITÉ · MONDE</span><h2>👻 GHOST BUS WORLD INFINIT</h2><p class="small-note">Espace central réservé au suivi des anomalies de transport et aux archives à long terme. Les flux GPS/GTFS-RT et les API des opérateurs devront être connectés avant toute détection réelle.</p><div class="sb13-program-list" id="ghost-bus-modules"></div><p class="small-note">Les archives ne peuvent conserver que les données effectivement reçues. Pas de reconstitution de positions non collectées. Conservation limitée et sécurisée des données personnelles, avec statistiques anonymisées pour l’historique longue durée.</p>';
  section.insertAdjacentElement('afterend',ghost);
  const ghostList=ghost.querySelector('#ghost-bus-modules');
  for(const p of programs.filter(x=>x[1]==='GHOST BUS WORLD INFINIT')){const card=document.createElement('article');card.className='sb13-program-item';const name=document.createElement('strong');name.textContent=p[0];const state=document.createElement('span');state.className='sb13-program-status planned';state.textContent='À développer / connecter';card.append(name,state);ghostList.append(card);}
  const style=document.createElement('style');style.textContent='.sb13-program-hub{margin:18px 0}.sb13-program-head{display:flex;justify-content:space-between;gap:12px;align-items:flex-start}.sb13-program-head h2{margin:5px 0}.sb13-program-count{white-space:nowrap;border:1px solid #ffffff25;border-radius:12px;padding:8px}.sb13-program-filters{display:flex;flex-wrap:wrap;gap:7px;margin:12px 0}.sb13-program-filters button[aria-pressed=true]{outline:2px solid #ff5964}.sb13-program-list{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:8px;margin:12px 0}.sb13-program-item{border:1px solid #ffffff1b;border-radius:12px;padding:10px;background:#ffffff08;min-width:0}.sb13-program-item strong{display:block;font-size:13px}.sb13-program-item small{display:block;color:#b9aaac;margin-top:5px}.sb13-program-status{display:inline-block;font-size:10px;font-weight:800;border-radius:99px;padding:3px 8px;margin-top:7px;background:#ffffff12}.sb13-program-status.present{color:#8ee0ad}.sb13-program-status.partiel{color:#ffd27d}.sb13-program-status.planned{color:#bfcaff}';
  document.head.append(style);
  if(menu&&!menu.querySelector('[href="#sb13-world-programs"]')){
    const link=document.createElement('a');link.className='sb13-menu-tile';link.href='#sb13-world-programs';
    link.innerHTML='<span class="sb13-menu-icon">▦</span><span><strong>Tous les programmes</strong><small>Catalogue SB13 complet</small></span><b>›</b>';menu.append(link);
  }
  const list=section.querySelector('#sb13-program-list'),search=section.querySelector('#sb13-program-search'),count=section.querySelector('.sb13-program-count');
  let filter='all';
  const labels={present:'Présent dans le code',partiel:'Partiel · à valider',planned:'À développer'};
  function render(){
    const q=search.value.trim().toLocaleLowerCase('fr');
    const rows=programs.filter(p=>(filter==='all'||p[2]===filter)&&(!q||(p[0]+' '+p[1]).toLocaleLowerCase('fr').includes(q)));
    list.replaceChildren();count.textContent=programs.length+' programmes';
    for(const p of rows){const card=document.createElement('article');card.className='sb13-program-item';const name=document.createElement('strong');name.textContent=p[0];const meta=document.createElement('small');meta.textContent=p[1];const status=document.createElement('span');status.className='sb13-program-status '+p[2];status.textContent=labels[p[2]];card.append(name,meta,status);const target=document.getElementById(p[3]);if(target&&p[2]!=='planned'){card.tabIndex=0;card.setAttribute('role','link');card.addEventListener('click',()=>target.scrollIntoView({behavior:'smooth',block:'start'}));}list.append(card);}
    if(!rows.length){const empty=document.createElement('p');empty.className='small-note';empty.textContent='Aucun programme correspondant.';list.append(empty);}
  }
  search.addEventListener('input',render);
  section.querySelectorAll('[data-filter]').forEach(button=>button.addEventListener('click',()=>{filter=button.dataset.filter;section.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));render();}));
  section.querySelector('[data-filter="all"]').setAttribute('aria-pressed','true');render();
})();
