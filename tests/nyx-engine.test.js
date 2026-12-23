'use strict';
const test=require('node:test');const assert=require('node:assert/strict');const NYX=require('../nyx-engine.js');
test('rapport neutre sans signal',()=>{const r=NYX.analyze({});assert.equal(r.status,'no_major_finding');assert.equal(r.riskScore,0);});
test('HTTPS non sécurisé signalé critique',()=>{const r=NYX.analyze({https:false,secureContext:false});assert.equal(r.status,'critical');assert.ok(r.findings.some(x=>x.id==='WEB-HTTPS-001'));});
test('root reste un indice heuristique',()=>{const r=NYX.analyze({rootIndicators:true});const f=r.findings.find(x=>x.id==='ANDROID-ROOT-001');assert.equal(f.confidence,'medium');assert.match(f.detail,/faux positifs/);});
test('aucune remédiation ou télémétrie',()=>{const r=NYX.analyze({adbEnabled:true});assert.equal(r.mode,'local_deterministic_rules');assert.ok(r.limitations.some(x=>x.includes('ne transmet aucune donnée')));assert.equal(r.remediate,undefined);});
