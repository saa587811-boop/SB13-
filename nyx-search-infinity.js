'use strict';
/* NYX SEARCH INFINITY — catalogue et recherche publique multi-sources.
   Les connecteurs indiqués « disponibles » utilisent des API publiques sans clé.
   Les autres outils sont des intégrations planifiées, jamais présentées comme actives. */
(()=> {
 if(document.getElementById('nyx-search-infinity')) return;
 const sources=[
  {name:'OpenAlex',kind:'Science',url:'https://openalex.org/',api:'https://api.openalex.org/works',live:true,desc:'Publications, auteurs, institutions et citations.'},
  {name:'Crossref',kind:'Science',url:'https://www.crossref.org/',api:'https://api.crossref.org/works',live:true,desc:'Métadonnées bibliographiques et DOI.'},
  {name:'Open Library',kind:'Livres',url:'https://openlibrary.org/',api:'https://openlibrary.org/search.json',live:true,desc:'Catalogue mondial de livres.'},
  {name:'Internet Archive',kind:'Archives',url:'https://archive.org/',api:'https://archive.org/advancedsearch.php',live:true,desc:'Archives et collections numériques consultables.'},
  {name:'Europeana',kind:'Archives',url:'https://www.europeana.eu/',api:'https://api.europeana.eu/record/v2/search.json',live:false,desc:'Patrimoine culturel européen ; clé API à configurer.'},
  {name:'Gallica BnF',kind:'Archives',url:'https://gallica.bnf.fr/',live:false,desc:'Livres, journaux, cartes et manuscrits.'},
  {name:'Wayback Machine',kind:'Archives',url:'https://web.archive.org/',live:false,desc:'Versions archivées de sites publics.'},
  {name:'Library of Congress',kind:'Archives',url:'https://www.loc.gov/',live:false,desc:'Collections historiques, cartes et photographies.'},
  {name:'HathiTrust',kind:'Livres',url:'https://www.hathitrust.org/',live:false,desc:'Collections de bibliothèques universitaires.'},
  {name:'CORE',kind:'Science',url:'https://core.ac.uk/',live:false,desc:'Articles scientifiques en accès ouvert.'},
  {name:'Semantic Scholar',kind:'Science',url:'https://www.semanticscholar.org/',live:false,desc:'Recherche scientifique assistée par IA.'},
  {name:'arXiv',kind:'Science',url:'https://arxiv.org/',live:false,desc:'Prépublications scientifiques.'},
  {name:'PubMed',kind:'Science',url:'https://pubmed.ncbi.nlm.nih.gov/',live:false,desc:'Littérature biomédicale.'},
  {name:'Europe PMC',kind:'Science',url:'https://europepmc.org/',live:false,desc:'Publications et données biomédicales.'},
  {name:'DOAJ',kind:'Science',url:'https://doaj.org/',live:false,desc:'Revues scientifiques ouvertes.'},
  {name:'Zenodo',kind:'Données',url:'https://zenodo.org/',live:false,desc:'Publications, logiciels et jeux de données.'},
  {name:'OpenAIRE',kind:'Science',url:'https://www.openaire.eu/',live:false,desc:'Recherche et publications européennes.'},
  {name:'OpenCitations',kind:'Science',url:'https://opencitations.net/',live:false,desc:'Réseaux de citations ouvertes.'},
  {name:'Lens',kind:'Brevets',url:'https://www.lens.org/',live:false,desc:'Recherche scientifique et brevets.'},
  {name:'Google Books',kind:'Livres',url:'https://books.google.com/',live:false,desc:'Recherche bibliographique.'},
  {name:'WorldCat',kind:'Livres',url:'https://www.worldcat.org/',live:false,desc:'Catalogue collectif de bibliothèques.'},
  {name:'Common Crawl',kind:'Archives',url:'https://commoncrawl.org/',live:false,desc:'Corpus et index de pages Web archivées.'},
  {name:'Wikimedia Commons',kind:'Images',url:'https://commons.wikimedia.org/',live:false,desc:'Médias librement réutilisables selon licence.'},
  {name:'OpenStreetMap',kind:'Géo',url:'https://www.openstreetmap.org/',live:false,desc:'Données cartographiques ouvertes.'},
  {name:'Copernicus Data Space',kind:'Géo',url:'https://dataspace.copernicus.eu/',live:false,desc:'Données satellites Sentinel.'},
  {name:'NASA Earthdata',kind:'Géo',url:'https://earthdata.nasa.gov/',live:false,desc:'Observation de la Terre et climat.'}
 ];
 const engines=[
  ['Vespa','Recherche distribuée et classement avancé','https://vespa.ai/'],
  ['OpenSearch','Indexation et recherche distribuée','https://opensearch.org/'],
  ['Elasticsearch','Recherche textuelle et analytique','https://www.elastic.co/elasticsearch'],
  ['Apache Lucene','Bibliothèque de moteur de recherche','https://lucene.apache.org/'],
  ['Apache Solr','Serveur de recherche documentaire','https://solr.apache.org/'],
  ['Meilisearch','Recherche instantanée','https://www.meilisearch.com/'],
  ['Typesense','Recherche rapide et tolérante aux fautes','https://typesense.org/'],
  ['Qdrant','Base vectorielle','https://qdrant.tech/'],
  ['Weaviate','Recherche vectorielle et hybride','https://weaviate.io/'],
  ['Milvus','Recherche vectorielle à grande échelle','https://milvus.io/']
 ];
 const ai=[
  ['LlamaIndex','Connexion des modèles IA aux documents','https://www.llamaindex.ai/'],
  ['Haystack','Pipelines de recherche et RAG','https://haystack.deepset.ai/'],
  ['LangChain','Orchestration des outils et agents','https://www.langchain.com/'],
  ['Elicit','Recherche et synthèse scientifique','https://elicit.com/'],
  ['ResearchRabbit','Découverte de publications liées','https://www.researchrabbit.ai/'],
  ['Inciteful','Exploration des réseaux de citations','https://inciteful.xyz/'],
  ['Perplexity','Recherche Web assistée par IA','https://www.perplexity.ai/']
 ];
 const geo=[
 'NYX GEO MAP','NYX GEO 3D','NYX SATELLITE','NYX SATELLITE HISTORY','NYX TERRITORY',
 'NYX BUILDINGS','NYX ROADS','NYX ELEVATION','NYX LIDAR','NYX LAND COVER',
 'NYX FOREST','NYX WATER','NYX CLIMATE','NYX FLOOD','NYX FIRE','NYX EARTHQUAKE',
 'NYX AGRICULTURE','NYX ENVIRONMENT','NYX BIODIVERSITY','NYX POPULATION',
 'NYX URBAN','NYX TRANSPORT GEO','NYX GEO ROUTING','NYX GEO ALERT','NYX GEO REPORT'
 ];
 const deep=[
 ['V10','NYX GODMODE','Orchestration de toutes les sources et analyses disponibles'],
 ['V9','NYX OMEGA','Recherche mondiale multi-sources approfondie'],
 ['V8','NYX HYPER','Recherche distribuée à grande échelle'],
 ['V7','NYX QUANTUM','Recherche hybride et analyse de relations'],
 ['V6','NYX TITAN','Archives et corpus volumineux'],
 ['V5','NYX PHANTOM','Recherche spécialisée dans les collections difficiles à explorer'],
 ['V4','NYX DEEP INTELLIGENCE','Analyse documentaire assistée par IA'],
 ['V3','NYX PROFESSIONAL','Recherche scientifique et technique'],
 ['V2','NYX ADVANCED','Recherche multi-moteurs et filtres'],
 ['V1','NYX BASIC','Recherche par mots-clés']
 ];
 const exceptional=[
 'NYX GLOBAL ARCHIVE','NYX DEEP SCIENCE','NYX DOCUMENT INTELLIGENCE','NYX SOURCE VERIFICATION',
 'NYX KNOWLEDGE GRAPH','NYX HISTORICAL SEARCH','NYX PATENT INTELLIGENCE','NYX DATA INTELLIGENCE',
 'NYX MULTI-LANGUAGE','NYX FORENSIC DOCUMENT','NYX LIVE DISCOVERY','NYX REPORT FACTORY'
 ];
 const specialized=[
 'NYX OSINT PUBLIC','NYX DEEP WEB PUBLIC','NYX NEWS LIVE','NYX FACT CHECK','NYX SOURCE TRACE',
 'NYX DUPLICATE','NYX DOCUMENTS','NYX BOOKS','NYX PATENTS','NYX CODE SEARCH','NYX API FINDER',
 'NYX DATABASE','NYX MAP WORLD','NYX SATELLITE DATA','NYX TRANSPORT WORLD','NYX BUSINESS',
 'NYX MARKET','NYX PRICE TRACKER','NYX JOBS','NYX EDUCATION','NYX LANGUAGE','NYX IMAGE SCAN',
 'NYX VIDEO SCAN','NYX AUDIO SCAN','NYX SOCIAL PUBLIC','NYX TREND RADAR','NYX DATA MINING',
 'NYX TIMELINE','NYX KNOWLEDGE GRAPH','NYX PREDICT','NYX REPORT MAKER','NYX ARCHIVES',
 'NYX SCIENCE','NYX ACADEMIC','NYX THESIS','NYX GOVERNMENT DATA','NYX LEGAL PUBLIC',
 'NYX PDF INTELLIGENCE','NYX OCR','NYX MANUSCRIPT','NYX NEWSPAPER','NYX CITATION GRAPH',
 'NYX SEMANTIC SEARCH','NYX VECTOR SEARCH','NYX HYBRID SEARCH','NYX SMART INDEX',
 'NYX INSTANT SEARCH','NYX PARALLEL SEARCH','NYX CACHE ENGINE','NYX DOCUMENT COMPARE',
 'NYX SOURCE EXPORT','NYX RESEARCH HISTORY'
 ];
 const extra=[
 ['Apache Tika','Extraction de texte et métadonnées','https://tika.apache.org/'],
 ['Tesseract OCR','Reconnaissance optique de caractères','https://github.com/tesseract-ocr/tesseract'],
 ['OCRmyPDF','PDF scannés recherchables','https://ocrmypdf.readthedocs.io/'],
 ['GROBID','Extraction structurée d’articles scientifiques','https://grobid.readthedocs.io/'],
 ['Docling','Conversion et compréhension de documents','https://docling-project.github.io/docling/'],
 ['Unstructured','Préparation de contenus documentaires','https://unstructured.io/'],
 ['GDAL','Traitement de données géospatiales','https://gdal.org/'],
 ['QGIS','Système d’information géographique','https://qgis.org/'],
 ['PostGIS','Base de données spatiales','https://postgis.net/'],
 ['GeoServer','Publication de cartes et données','https://geoserver.org/'],
 ['MapLibre','Cartes interactives','https://maplibre.org/'],
 ['OpenLayers','Cartographie Web','https://openlayers.org/'],
 ['CesiumJS','Globe et visualisation 3D','https://cesium.com/platform/cesiumjs/'],
 ['GeoNode','Gestion de données géospatiales','https://geonode.org/'],
 ['OpenTopography','Relief et topographie','https://opentopography.org/']
 ];
 const section=document.createElement('section');section.id='nyx-search-infinity';section.className='card nyx-search-hub';
 section.innerHTML='<span class="sb13-menu-kicker">SB13 · NYX AI · RECHERCHE MONDIALE</span><h2>🔎 NYX SEARCH INFINITY</h2><p class="small-note">Centre de recherche documentaire, scientifique, historique et géographique. Les API publiques actives sont interrogées en direct ; les autres connecteurs sont identifiés comme à configurer.</p>'+
 '<div class="nyx-search-box"><label for="nyx-search-query">Que veux-tu rechercher ?</label><input id="nyx-search-query" type="search" maxlength="240" placeholder="Titre, sujet, auteur, document, mot-clé…"><div class="nyx-search-actions"><button type="button" id="nyx-search-run">Rechercher dans les sources connectées</button><button type="button" class="ghost-button" id="nyx-search-clear">Effacer</button></div><p id="nyx-search-status" class="small-note" role="status" aria-live="polite">Sources directes : OpenAlex, Crossref, Open Library et Internet Archive.</p><div id="nyx-search-results" class="nyx-search-results" aria-live="polite"></div></div>'+
 '<div class="nyx-search-tabs" role="group" aria-label="Familles de programmes"><button type="button" data-tab="sources" aria-pressed="true">Sources</button><button type="button" data-tab="versions">10 versions</button><button type="button" data-tab="programs">50+ programmes</button><button type="button" data-tab="geo">25 modules GEO</button><button type="button" data-tab="engines">Moteurs techniques</button><button type="button" data-tab="ai">IA de recherche</button></div><div id="nyx-search-catalog"></div>'+
 '<p class="small-note">Les recherches directes dépendent de la disponibilité des API, de leurs quotas et de la connexion Internet. Les résultats renvoient vers leurs sources originales. Aucun accès aux comptes privés, documents protégés ou systèmes fermés.</p>';
 const anchor=document.getElementById('sb13-world-programs')||document.getElementById('ghost-bus-world')||document.querySelector('.sb13-menu');if(anchor)anchor.insertAdjacentElement('afterend',section);
 const menu=document.getElementById('sb13-menu-grid');if(menu&&!menu.querySelector('[href="#nyx-search-infinity"]')){const a=document.createElement('a');a.className='sb13-menu-tile';a.href='#nyx-search-infinity';a.innerHTML='<span class="sb13-menu-icon">⌕</span><span><strong>NYX SEARCH INFINITY</strong><small>Recherche mondiale avancée</small></span><b>›</b>';menu.append(a);}
 const style=document.createElement('style');style.textContent='.nyx-search-hub{margin:18px 0}.nyx-search-box{border:1px solid #ffffff25;border-radius:14px;padding:14px;margin:12px 0}.nyx-search-box label{display:block;margin-bottom:6px}.nyx-search-box input{width:100%;padding:12px;border-radius:9px;border:1px solid #9996;background:transparent;color:inherit}.nyx-search-actions,.nyx-search-tabs{display:flex;flex-wrap:wrap;gap:7px;margin:10px 0}.nyx-search-tabs button{border:1px solid #ffffff35;border-radius:18px;padding:8px 11px;background:transparent;color:inherit}.nyx-search-tabs button[aria-pressed=true]{outline:2px solid #6f9cff}.nyx-search-results,.nyx-catalog-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:9px;margin:12px 0}.nyx-result,.nyx-catalog-item{border:1px solid #ffffff25;border-radius:11px;padding:11px;min-width:0}.nyx-result a,.nyx-catalog-item a{overflow-wrap:anywhere}.nyx-result p,.nyx-catalog-item p{font-size:12px;color:inherit;opacity:.78;margin:6px 0}.nyx-state{font-size:10px;border-radius:20px;padding:3px 8px;background:#ffffff16;display:inline-block;margin-top:6px}.nyx-state.live{color:#8ee0ad}.nyx-state.plan{color:#ffd27d}';document.head.append(style);
 const $=id=>document.getElementById(id),catalog=$('nyx-search-catalog');
 function card(title,desc,url,status){const el=document.createElement('article');el.className='nyx-catalog-item';const h=document.createElement('strong');h.textContent=title;const p=document.createElement('p');p.textContent=desc||'';el.append(h,p);if(url){const a=document.createElement('a');a.href=url;a.target='_blank';a.rel='noopener noreferrer';a.textContent='Site officiel ↗';el.append(a);}if(status){const s=document.createElement('span');s.className='nyx-state '+(status==='API directe'?'live':'plan');s.textContent=status;el.append(s);}return el;}
 function renderTab(tab){
  catalog.replaceChildren();const grid=document.createElement('div');grid.className='nyx-catalog-grid';
  if(tab==='sources')sources.forEach(s=>grid.append(card(s.name,s.desc,s.url,s.live?'API directe':'Connecteur à configurer')));
  if(tab==='versions')deep.forEach(v=>grid.append(card(v[0]+' · '+v[1],v[2],null,'Niveau de service prévu')));
  if(tab==='programs'){specialized.forEach(n=>grid.append(card(n,'Module spécialisé du catalogue NYX SEARCH.',null,'À développer / connecter')));exceptional.forEach(n=>grid.append(card(n,'Programme exceptionnel complémentaire.',null,'À développer / connecter')));}
  if(tab==='geo'){geo.forEach(n=>grid.append(card(n,'Module géographique spécialisé. Connecteur de données à configurer selon la zone et la licence.',null,'À développer / connecter')));extra.slice(6).forEach(x=>grid.append(card(x[0],x[1],x[2],'Outil à intégrer')));}
  if(tab==='engines')engines.forEach(x=>grid.append(card(x[0],x[1],x[2],'Moteur à déployer')));
  if(tab==='ai'){ai.forEach(x=>grid.append(card(x[0],x[1],x[2],'Outil à intégrer')));extra.slice(0,6).forEach(x=>grid.append(card(x[0],x[1],x[2],'Outil à intégrer')));}
  catalog.append(grid);
 }
 section.querySelectorAll('[data-tab]').forEach(b=>b.addEventListener('click',()=>{section.querySelectorAll('[data-tab]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));renderTab(b.dataset.tab);}));
 renderTab('sources');
 const timeout=(ms)=>new Promise((_,reject)=>setTimeout(()=>reject(new Error('Délai dépassé')),ms));
 async function getJSON(url){const response=await Promise.race([fetch(url,{headers:{Accept:'application/json'}}),timeout(12000)]);if(!response.ok)throw new Error('HTTP '+response.status);return response.json();}
 function resultCard(item){const el=document.createElement('article');el.className='nyx-result';const h=document.createElement('strong');h.textContent=item.title||'Résultat sans titre';const p=document.createElement('p');p.textContent=item.description||item.meta||'Métadonnées disponibles sur la source.';const a=document.createElement('a');a.href=item.url;a.target='_blank';a.rel='noopener noreferrer';a.textContent='Consulter la source ↗';el.append(h,p,a);return el;}
 async function search(){
  const q=$('nyx-search-query').value.trim();if(q.length<2){$('nyx-search-status').textContent='Saisis au moins deux caractères.';return;}
  const btn=$('nyx-search-run'),out=$('nyx-search-results');btn.disabled=true;out.replaceChildren();$('nyx-search-status').textContent='Recherche parallèle dans OpenAlex, Crossref, Open Library et Internet Archive…';
  const enc=encodeURIComponent(q),tasks=[
   getJSON('https://api.openalex.org/works?search='+enc+'&per-page=8').then(d=>(d.results||[]).map(x=>({title:x.display_name,description:(x.publication_year||'')+' · '+(x.authorships||[]).slice(0,3).map(a=>a.author.display_name).join(', '),url:x.doi||x.id}))),
   getJSON('https://api.crossref.org/works?query='+enc+'&rows=8').then(d=>(d.message.items||[]).map(x=>({title:(x.title||[])[0],description:(x.published?.['date-parts']?.[0]?.[0]||'')+' · '+(x.publisher||'Crossref'),url:x.URL}))),
   getJSON('https://openlibrary.org/search.json?q='+enc+'&limit=8').then(d=>(d.docs||[]).map(x=>({title:x.title,description:(x.first_publish_year||'')+' · '+(x.author_name||[]).slice(0,3).join(', '),url:x.key?'https://openlibrary.org'+x.key:'https://openlibrary.org/'}))),
   getJSON('https://archive.org/advancedsearch.php?q='+enc+'&fl[]=identifier,title,description,year&rows=8&page=1&output=json').then(d=>(d.response?.docs||[]).map(x=>({title:x.title,description:String(x.year||'')+' · '+String(x.description||'').slice(0,180),url:'https://archive.org/details/'+encodeURIComponent(x.identifier)})))
  ];
  const settled=await Promise.allSettled(tasks);let count=0,failed=0;
  settled.forEach((s,i)=>{if(s.status==='fulfilled'){const heading=document.createElement('h3');heading.textContent=['OpenAlex','Crossref','Open Library','Internet Archive'][i];out.append(heading);s.value.forEach(item=>{if(item.url&&/^https:\/\//i.test(item.url)){out.append(resultCard(item));count++;}});}else failed++;});
  $('nyx-search-status').textContent=count+' résultat(s) reçus depuis les API publiques · '+failed+' source(s) indisponible(s). Les résultats doivent être vérifiés dans leur source originale.';
  if(!count){const p=document.createElement('p');p.className='small-note';p.textContent='Aucun résultat reçu. Réessaie ou ouvre les catalogues officiels dans l’onglet Sources.';out.append(p);}
  btn.disabled=false;
 }
 $('nyx-search-run').addEventListener('click',search);$('nyx-search-query').addEventListener('keydown',e=>{if(e.key==='Enter')search();});$('nyx-search-clear').addEventListener('click',()=>{$('nyx-search-query').value='';$('nyx-search-results').replaceChildren();$('nyx-search-status').textContent='Recherche effacée.';});
})();