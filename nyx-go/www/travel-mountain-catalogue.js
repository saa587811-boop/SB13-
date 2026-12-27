/* NYX GO — catalogue Voyages, Loisirs, Montagne et Mobilité.
 * Interface de catalogue uniquement : les intégrations restent à connecter et à tester.
 * Construction DOM avec textContent : aucune donnée de catalogue n'est interprétée comme HTML.
 */
(() => {
  'use strict';
  const groups = [
    {name:'NYX VOYAGES & LOISIRS INFINITY',icon:'🌍',desc:'Toutes les régions de France puis les destinations internationales : mer, campagne, villes, nature, séjours et sorties.',items:['Vacances en famille, en couple, entre amis et en groupe','Week-ends, courts séjours, longs séjours et dernière minute','Voyages petit budget, tout compris et haut de gamme','Parcs d’attractions, parcs aquatiques, zoos et aquariums','Musées, châteaux, monuments, concerts, spectacles et festivals','Randonnées, vélo, baignade, activités indoor et sorties gratuites','Circuits, road trips, séjours thématiques et destinations insolites']},
    {name:'NYX NEIGE & MONTAGNE INFINITY',icon:'❄️',desc:'Sports d’hiver, stations, neige, activités familiales et conditions de séjour.',items:['Ski alpin, ski de fond, ski nordique, ski de randonnée et snowboard','Freestyle, snowparks, luge, luge sur rail et bouées sur neige','Raquettes, biathlon, patinage et hockey sur glace','Jardins des neiges, cours, écoles et moniteurs de ski','Chiens de traîneau, traîneaux, jeux de neige et igloos encadrés','Enneigement, neige fraîche, pistes et remontées ouvertes','Location de matériel, forfaits, navettes, routes et webcams officielles']},
    {name:'NYX MONTAGNE INFINITY',icon:'🏔️',desc:'Montagne quatre saisons, sports, nature, tourisme, villages et professionnels.',items:['Randonnée, trekking, GR, trail, marche nordique et orientation','VTT, vélo électrique, descente et cyclotourisme','Escalade, via ferrata, alpinisme et cascade de glace encadrés','Canyoning, rafting, kayak, canoë, paddle et pêche réglementée','Parapente, deltaplane, tyroliennes, accrobranche et équitation','Lacs, cascades, grottes, glaciers, géologie et observation de la nature','Villages, refuges, fermes, marchés, fromageries et trains touristiques','Guides, accompagnateurs, moniteurs, loueurs et événements sportifs']},
    {name:'NYX CORRESPONDANCES INFINITY',icon:'🔀',desc:'Itinéraires porte-à-porte, changements, marges de transfert et alternatives.',items:['Train + train, train + bus, train + métro et train + navette','Avion + train, avion + bus, bateau + train et voiture + train','Bus + navette de station, téléphérique et dernier kilomètre','Quais, voies, arrêts et terminaux uniquement si confirmés','Temps de marche, distance, accessibilité et marge de correspondance','Alertes de retard, suppression, grève, fermeture et correspondance manquée','Billets séparés et garanties de correspondance clairement distingués']},
    {name:'NYX MOBILITÉ UNIVERSELLE',icon:'🚆',desc:'Transports publics, privés, partagés et individuels.',items:['TGV, OUIGO, TER, Intercités, trains de nuit et trains touristiques','Métro, tramway, bus, trolleybus, autocars et transport à la demande','Avion, ferry, bateau fluvial et liaisons maritimes','Taxi, VTC, covoiturage, autopartage et location de voiture','Moto, scooter, vélo, vélo électrique, marche, van et camping-car','Téléphériques, télécabines, télésièges, funiculaires et navettes','Comparaison rapide, économique, accessible, confortable et écologique']},
    {name:'NYX HÉBERGEMENTS INFINITY',icon:'🏡',desc:'Recherche de logements et comparaison du coût total et des conditions.',items:['Hôtels, auberges, résidences, appartements, maisons et chalets','Campings, mobil-homes, caravanes, vans et aires de camping-car','Gîtes, chambres d’hôtes, refuges, villages vacances et hébergements insolites','Logements familiaux, romantiques, groupes et accessibles','Filtres piscine, spa, cuisine, animaux acceptés et proximité transports','Prix total, taxes, frais, dépôt, annulation et équipements']},
    {name:'NYX FAMILLE & ANIMAUX',icon:'👨‍👩‍👧‍👦',desc:'Services adaptés aux enfants, parents, seniors, personnes handicapées et animaux.',items:['Recherche selon âge des enfants, poussette, bébé et garde','Clubs enfants, écoles, activités adolescents et sorties intergénérationnelles','Aires de jeux, toilettes, tables à langer, menus et pauses','Handicap, accessibilité, handisport et équipements adaptés','Hébergements, transports, restaurants et activités acceptant les animaux','Formalités de voyage des animaux et repérage de vétérinaires']},
    {name:'NYX TRAVEL MANAGER INFINITY',icon:'🧳',desc:'Préparation, documents, rappels, carnet de voyage et organisation.',items:['Calendrier, réservations, billets et confirmations centralisés','Passeports, visas, autorisations et formalités auprès des autorités','Assurance voyage, annulation, santé, ski et sports : comparaison des garanties','Listes de bagages selon météo, saison, destination et activités','Rappels enregistrement, départ, correspondance et check-in/check-out','Carnet de voyage, contacts utiles et documents hors connexion','Informations sur droits des voyageurs, retards et remboursements']},
    {name:'NYX BUDGET & COMPARATEUR',icon:'💶',desc:'Budget transparent, comparaison des offres et suivi facultatif des dépenses.',items:['Budget global, par personne, par jour et par catégorie','Billets, hébergement, repas, activités, forfaits et matériel','Carburant, péages, stationnement, transferts et frais obligatoires','Conversion monétaire avec date et source du taux','Suivi des dépenses et reçus avec consentement','Alertes de dépassement et scénarios petit budget','Aucune réservation ni aucun paiement sans confirmation explicite']},
    {name:'NYX MÉTÉO, ALERTES & SÉCURITÉ',icon:'🛡️',desc:'Conditions officielles, prévention, secours et solutions de repli.',items:['Météo, vigilance, neige, vent, orages, chaleur, incendies et inondations','Bulletins avalanche, pistes, sentiers, routes, cols et remontées fermés','Numéros d’urgence, secours montagne, refuges, pharmacies et consulats','Conseils de préparation et équipement adaptés','Partage de position facultatif, temporaire et révocable','Alternatives en cas de perturbation et distinction signalement/fait confirmé']},
    {name:'NYX DÉCOUVERTES & CULTURE',icon:'🏛️',desc:'Patrimoine, gastronomie, événements et expériences locales.',items:['Châteaux, monuments, musées, sites naturels et visites guidées','Gastronomie, marchés, produits locaux, fermes et routes thématiques','Concerts, spectacles, expositions, festivals et fêtes locales','Horaires, tarifs, accessibilité, réservation et source officielle']},
    {name:'NYX MAP 3D & OFFLINE',icon:'🗺️',desc:'Cartographie, relief, navigation et contenus téléchargés.',items:['Cartes 2D/3D, relief, satellite sous licence, rues, sentiers et pistes','Itinéraires piétons, cyclables, routiers, transport public et montagne','Distance, dénivelé, difficulté, durée et points d’intérêt documentés','Téléchargement de zones et date de mise à jour visible','Navigation GPS sur demande et avertissement sur limites de couverture','Respect des licences cartographiques et des espaces protégés']},
    {name:'NYX COMMUNAUTÉ & SOUVENIRS',icon:'📸',desc:'Avis, groupes, partages, albums et souvenirs contrôlés par l’utilisateur.',items:['Avis, photos, récits, recommandations et signalements communautaires','Groupes de sorties, familles, randonnée, ski et activités','Modération, signalement d’abus et lutte contre les faux avis','Albums, cartes des voyages, carnets et exports personnels','Consentement avant publication de photos ou informations sur des mineurs']},
    {name:'NYX CONCIERGE AI',icon:'🤖',desc:'NYX AI orchestre les recherches et prépare le voyage de bout en bout.',items:['Compréhension des demandes écrites et vocales','Scénarios de voyage et comparaison des compromis','Sources officielles citées avec heure de consultation','Distinguer horaires prévus, temps réel, estimations et avis communautaires','Signaler données absentes, prix non confirmés et réservations non effectuées','Confirmation obligatoire avant réservation, paiement ou partage de position']}
  ];
  const make = (tag, cls, value) => { const el=document.createElement(tag); if(cls) el.className=cls; if(value!==undefined) el.textContent=value; return el; };
  function mount(){
    if(document.getElementById('nyx-travel-mountain')) return;
    const main=document.querySelector('main'); if(!main) return;
    const style=make('style');
    style.textContent=`
      #nyx-travel-mountain{margin:18px 0;padding:16px;border:1px solid #633039;border-radius:20px;background:linear-gradient(145deg,#170b0d,#101010);color:#fff}
      #nyx-travel-mountain .ntm-kicker{color:#e5bd70;font-size:10px;font-weight:800;letter-spacing:1.4px}
      #nyx-travel-mountain h2{margin:5px 0;font-size:22px}
      #nyx-travel-mountain .ntm-intro{color:#b7b0b0;font-size:13px;margin:5px 0 12px}
      #nyx-travel-mountain .ntm-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(225px,1fr));gap:10px}
      #nyx-travel-mountain .ntm-card{border:1px solid #493036;border-radius:14px;background:#ffffff08;padding:12px}
      #nyx-travel-mountain .ntm-card h3{font-size:14px;margin:0 0 6px}
      #nyx-travel-mountain .ntm-card p{font-size:12px;color:#c4b8b8;margin:0 0 8px}
      #nyx-travel-mountain .ntm-card ul{margin:0;padding-left:18px;color:#e8e1e1;font-size:12px}
      #nyx-travel-mountain .ntm-card li{margin:4px 0}
      #nyx-travel-mountain .ntm-status{display:inline-block;margin-top:10px;border:1px solid #6a542d;border-radius:99px;padding:3px 8px;color:#ffe0a2;font-size:10px}
      #nyx-travel-mountain .ntm-search{width:100%;margin:8px 0 14px}
      #nyx-travel-mountain .ntm-note{margin-top:13px;padding:11px;border:1px solid #5b4929;border-radius:12px;background:#241d11;color:#f3d9a1;font-size:12px}
      #nyx-travel-mountain [hidden]{display:none!important}
    `;
    document.head.appendChild(style);
    const section=make('section'); section.id='nyx-travel-mountain';
    section.append(make('div','ntm-kicker','NOUVEAUX UNIVERS · VOYAGES · LOISIRS · MONTAGNE · TRANSPORTS'));
    section.append(make('h2','', 'NYX GO — VOYAGES & MONTAGNE INFINITY'));
    section.append(make('p','ntm-intro','Catalogue des programmes ajoutés : recherche par module ou activité. Les connexions réelles seront activées et vérifiées progressivement.'));
    const search=make('input','ntm-search'); search.type='search'; search.placeholder='Rechercher un module ou une activité…'; search.setAttribute('aria-label','Rechercher un module ou une activité');
    section.append(search);
    const grid=make('div','ntm-grid'); grid.id='ntm-grid';
    groups.forEach(group=>{
      const card=make('article','ntm-card'); card.dataset.search=(group.name+' '+group.desc+' '+group.items.join(' ')).toLocaleLowerCase('fr');
      const heading=make('h3','',group.icon+' '+group.name); const desc=make('p','',group.desc); const list=make('ul');
      group.items.forEach(item=>list.append(make('li','',item)));
      card.append(heading,desc,list,make('span','ntm-status','Prévu · intégrations et tests à réaliser'));
      grid.append(card);
    });
    section.append(grid);
    section.append(make('div','ntm-note','Transparence : ce catalogue décrit les fonctionnalités demandées. Les horaires, prix, disponibilités, réservations, cartes et alertes ne seront affichés comme réels qu’après connexion à des sources autorisées et tests concluants.'));
    const hero=main.querySelector('.hero'); if(hero) hero.insertAdjacentElement('afterend',section); else main.prepend(section);
    search.addEventListener('input',()=>{
      const q=search.value.trim().toLocaleLowerCase('fr');
      grid.querySelectorAll('.ntm-card').forEach(card=>{card.hidden=!card.dataset.search.includes(q);});
    });
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',mount); else mount();
})();
