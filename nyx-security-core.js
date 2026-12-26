'use strict';
(() => {
  const PROGRAMS = [
    ['01','NYX DEVICE SHIELD'],
    ['02','NYX IDENTITY & ACCOUNT SHIELD'],
    ['03','NYX CYBER THREAT SHIELD'],
    ['04','NYX NETWORK & WEB SHIELD'],
    ['05','NYX DATA & PRIVACY SHIELD'],
    ['06','NYX SENSOR & PERMISSION SHIELD'],
    ['07','NYX SOCIAL & BANKING SHIELD'],
    ['08','NYX CLOUD & API SHIELD'],
    ['09','NYX SECURITY INTELLIGENCE'],
    ['10','NYX SECURITY RESPONSE CENTER']
  ];
  const labels = {
    'android.permission.CAMERA':'Caméra',
    'android.permission.RECORD_AUDIO':'Microphone',
    'android.permission.ACCESS_FINE_LOCATION':'Localisation précise',
    'android.permission.ACCESS_COARSE_LOCATION':'Localisation approximative',
    'android.permission.POST_NOTIFICATIONS':'Notifications',
    'android.permission.READ_MEDIA_IMAGES':'Photos',
    'android.permission.READ_MEDIA_VIDEO':'Vidéos'
  };
  const make = (tag, text, cls) => {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    if (cls) node.className = cls;
    return node;
  };
  const install = () => {
    const panel = document.getElementById('graphene-shield') ||
      document.getElementById('sb13-graphene-shield');
    if (!panel || document.getElementById('nyx-security-core')) return;
    const card = make('section', undefined, 'v3-box');
    card.id = 'nyx-security-core';
    card.style.marginTop = '14px';
    card.append(make('h3','NYX SECURITY CORE — contrôles opérationnels'));
    card.append(make('p','Contrôles locaux en lecture seule. Les résultats non accessibles restent explicitement « NON VÉRIFIABLE ». Aucune donnée n’est envoyée.'));
    const button = make('button','Lancer les contrôles autorisés');
    button.type = 'button';
    const summary = make('p','Aucune analyse exécutée.','status');
    summary.setAttribute('role','status');
    summary.setAttribute('aria-live','polite');
    const list = make('div');
    const history = make('p','Historique local : aucune analyse enregistrée.','small-note');
    card.append(button,summary,list,history);
    panel.append(card);

    const stateLabel = s => s === 'OK' ? 'OK' : s === 'RISQUE DÉTECTÉ' ? s : 'NON VÉRIFIABLE';
    const addRow = (title, state, detail) => {
      const row = make('div',undefined,'privacy-row');
      row.append(make('strong',title+' — '+stateLabel(state)));
      row.append(make('p',detail,'small-note'));
      list.append(row);
    };
    const saveHistory = (entry) => {
      try {
        const key='nyx-security-core-history-v1';
        const old=JSON.parse(localStorage.getItem(key)||'[]');
        const items=Array.isArray(old)?old:[];
        items.unshift(entry);
        localStorage.setItem(key,JSON.stringify(items.slice(0,20)));
        history.textContent='Historique local : '+Math.min(items.length,20)+' analyse(s), conservées sur cet appareil.';
      } catch (_) {
        history.textContent='Historique indisponible : stockage local bloqué.';
      }
    };
    const show = report => {
      list.replaceChildren();
      let risk=0, ok=0, unknown=0;
      const record=(name,state,detail)=>{
        if(state==='RISQUE DÉTECTÉ')risk++;
        else if(state==='OK')ok++;
        else unknown++;
        addRow(name,state,detail);
      };
      const deviceRisks=[];
      if(report.screenLock===false) deviceRisks.push('verrouillage écran non activé');
      if(report.encryption==='inactive') deviceRisks.push('chiffrement indiqué inactif');
      if(report.adbEnabled===true) deviceRisks.push('débogage USB actif');
      if(report.developerOptions===true) deviceRisks.push('options développeur actives');
      if(report.appDebuggable===true) deviceRisks.push('version de débogage de NYX détectée');
      if(report.rootIndicators===true) deviceRisks.push('indices de root détectés (à confirmer)');
      const deviceUnknown = report.screenLock===null || report.screenLock===undefined ||
        !['active','active_per_user','inactive'].includes(report.encryption) ||
        report.adbEnabled===null || report.adbEnabled===undefined ||
        report.developerOptions===null || report.developerOptions===undefined;
      record('01 · NYX DEVICE SHIELD',
        deviceRisks.length?'RISQUE DÉTECTÉ':deviceUnknown?'NON VÉRIFIABLE':'OK',
        deviceRisks.length?deviceRisks.join(' ; '):deviceUnknown?'Certains réglages Android ne sont pas accessibles ou leur état est inconnu.':'Aucun risque parmi les réglages effectivement contrôlés.');
      const networkKnown=typeof report.networkValidated==='boolean';
      record('04 · NYX NETWORK & WEB SHIELD',
        !networkKnown || !report.networkValidated?'NON VÉRIFIABLE':'OK',
        !networkKnown?'État réseau non communiqué.':report.networkValidated?'Connectivité Internet validée par Android.':'Réseau Internet non validé. Vérifie la connexion ; cela ne prouve pas une attaque.');
      const perms=Array.isArray(report.permissions)?report.permissions:[];
      if(perms.length){
        const denied=perms.filter(p=>p.state==='denied');
        const detail=perms.map(p=>(labels[p.name]||p.name)+': '+(p.state==='granted'?'autorisé':p.state==='denied'?'refusé':'non demandé')).join(' · ');
        record('06 · NYX SENSOR & PERMISSION SHIELD',
          denied.length?'NON VÉRIFIABLE':'OK',
          detail+' — une permission refusée peut être volontaire et ne constitue pas à elle seule une faille.');
      } else {
        record('06 · NYX SENSOR & PERMISSION SHIELD','NON VÉRIFIABLE','Liste des permissions de NYX non fournie par Android.');
      }
      for(const [number,name] of PROGRAMS){
        if(['01','04','06'].includes(number))continue;
        record(number+' · '+name,'NON VÉRIFIABLE','Aucun contrôle opérationnel connecté à ce programme dans cette version.');
      }
      const checkedAt=new Date().toISOString();
      summary.textContent='Analyse terminée : '+ok+' OK · '+risk+' risque(s) à vérifier · '+unknown+' non vérifiable(s).';
      saveHistory({checkedAt,ok,risk,unknown});
    };
    button.addEventListener('click',()=>{
      list.replaceChildren();
      summary.textContent='Analyse locale en cours…';
      button.disabled=true;
      try{
        if(!window.SB13Security||typeof window.SB13Security.getDeviceSecurityReport!=='function')
          throw new Error('Diagnostic Android natif indisponible. Installe une version compatible de NYX GO.');
        const report=JSON.parse(window.SB13Security.getDeviceSecurityReport());
        if(!report||report.available!==true)throw new Error(report?.error||'Diagnostic Android indisponible.');
        show(report);
      }catch(error){
        summary.textContent='NON VÉRIFIABLE — '+(error?.message||'Diagnostic indisponible.');
        list.replaceChildren();
        for(const [number,name] of PROGRAMS)addRow(number+' · '+name,'NON VÉRIFIABLE','Contrôle non exécuté.');
      }finally{button.disabled=false;}
    });
    // Exécute les contrôles locaux sans afficher de panneau de sécurité.
    button.click();
  };
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install,{once:true});
  else install();
})();