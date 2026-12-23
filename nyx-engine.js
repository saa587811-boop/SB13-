'use strict';
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;if(root)root.SB13NYX=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
 const version='1.0.0';
 function analyze(input={}){
  const findings=[];
  const add=(id,severity,title,detail,evidence,recommendation,confidence='high')=>findings.push({id,severity,title,detail,evidence,recommendation,confidence});
  if(input.https===false||input.secureContext===false)add('WEB-HTTPS-001','critical','Connexion non sécurisée','La page ne s’exécute pas dans un contexte HTTPS sécurisé.',{https:input.https===true,secureContext:input.secureContext===true},'Déployer SB13 uniquement derrière HTTPS et vérifier le certificat.');
  if(input.screenLock===false)add('ANDROID-LOCK-001','high','Verrouillage écran absent','Android ne signale pas de verrouillage sécurisé actif.',{screenLock:false},'Activer un code de verrouillage robuste sur le téléphone.');
  if(input.encryption==='inactive')add('ANDROID-CRYPT-001','high','Chiffrement inactif','Le diagnostic Android indique que le chiffrement est inactif.',{encryption:input.encryption},'Vérifier les paramètres de sécurité et le chiffrement Android.');
  else if(input.encryption==='unsupported_or_unknown'||input.encryption==='unknown')add('ANDROID-CRYPT-002','info','Chiffrement non vérifiable','Android ne fournit pas un état exploitable à SB13.',{encryption:input.encryption},'Vérifier le chiffrement dans les paramètres système.');
  if(input.adbEnabled===true)add('ANDROID-ADB-001','medium','Débogage USB actif','Le réglage ADB est activé.',{adbEnabled:true},'Désactiver le débogage USB lorsqu’il n’est pas nécessaire.');
  if(input.developerOptions===true)add('ANDROID-DEV-001','low','Options développeur actives','Ce réglage n’est pas une preuve de compromission.',{developerOptions:true},'Vérifier les options actives et désactiver celles qui sont inutiles.');
  if(input.rootIndicators===true)add('ANDROID-ROOT-001','high','Indices de root détectés','Indicateurs heuristiques détectés ; des faux positifs sont possibles.',{rootIndicators:true},'Faire vérifier l’appareil ; ne pas conclure sur ce seul indice.','medium');
  if(input.appDebuggable===true)add('ANDROID-BUILD-001','medium','Version de débogage détectée','L’application est marquée comme débogable.',{appDebuggable:true},'Distribuer un build de production non débogable.');
  if(input.networkValidated===false)add('NETWORK-001','info','Réseau non validé','Android ne confirme pas une connectivité Internet validée.',{networkValidated:false,networkConnected:input.networkConnected===true},'Vérifier le réseau ; cela ne signifie pas qu’une attaque est en cours.');
  if(typeof input.securityPatch==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(input.securityPatch)){const d=new Date(input.securityPatch+'T00:00:00Z');if(!Number.isNaN(d.valueOf())){const age=Math.floor((Date.now()-d.getTime())/86400000);if(age>180)add('ANDROID-PATCH-001','medium','Correctif Android ancien','Le correctif indiqué date de plus de 180 jours.',{securityPatch:input.securityPatch,ageDays:age},'Vérifier et installer les mises à jour proposées par le fabricant.','medium');}}
  const weights={critical:40,high:20,medium:10,low:5,info:0},score=Math.min(100,findings.reduce((n,x)=>n+weights[x.severity],0));
  const status=findings.some(x=>x.severity==='critical')?'critical':findings.some(x=>x.severity==='high')?'attention':findings.some(x=>x.severity==='medium'||x.severity==='low')?'review':'no_major_finding';
  return {engine:'NYX',rulesVersion:version,generatedAt:new Date().toISOString(),mode:'local_deterministic_rules',status,riskScore:score,findingCount:findings.length,findings,limitations:['NYX est un moteur de règles déterministe, pas un antivirus ni une IA autonome.','Les résultats dépendent des informations exposées par Android et le navigateur.','Un résultat sans alerte ne prouve pas l’absence de menace.','NYX ne modifie aucun réglage et ne transmet aucune donnée.']};
 }
 return Object.freeze({analyze,rulesVersion:version});
});
