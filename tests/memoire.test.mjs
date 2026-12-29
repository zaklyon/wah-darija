import test from 'node:test';import assert from 'node:assert/strict';import E from '../etat.js';import M from '../memoire.js';
const H='2026-12-25',J='2026-12-26';
const disque=()=>{const m=new Map();return{m,get length(){return m.size},key:i=>[...m.keys()][i]??null,getItem:k=>m.get(k)??null,setItem:(k,v)=>{m.set(k,String(v))},removeItem:k=>{m.delete(k)}}};
// navigator.locks réduit à ce qui sert ici ; un verrou est rendu quand la promesse se termine ou quand l'onglet ferme
const verrous=()=>{const pris=new Map();return{pris,onglet(){const miens=new Set();return{fermer(){for(const n of miens)pris.delete(n)},request:async(n,o,f)=>{await 0;if(pris.has(n))return f(null);pris.set(n,1);miens.add(n);try{return await f({name:n})}finally{pris.delete(n);miens.delete(n)}}}}}};
const navigateur=(avec=true)=>{const d=disque(),v=verrous();return{d,v,async onglet(p='wah2'){const l=avec?v.onglet():null,m=M.creer({stockage:d,verrous:l,merge:E.merge}),o={m,s:null,fermer:()=>l?.fermer(),
 // les étapes de app.js, séparées pour pouvoir les entremêler
 lit(){o.s=E.merge(o.s,m.tout())},ajoute(xp,etape){E.gain(o.s,m.id,xp,J);o.s.done[etape]=xp},ecrit(){return m.ecrire(o.s)},joue(xp,e){o.lit();o.ajoute(xp,e);o.ecrit()}};
 await m.ouvrir(p);o.s=E.merge(m.tout(),null);return o}}};
const cent=E.gain(E.fresh(),'x',100,H);cent.done['0-0']=15;
const attendu=s=>assert.deepEqual([s.xp,s.days[J],Object.keys(s.done).sort().join(' ')],[125,25,'0-0 0-1 0-2']);

for(const avec of[true,false])for(const graine of[{'wah2':{id:'x',s:cent}},{'wah2#x':{s:cent}}])test(`deux onglets entremêlés (${avec?'avec':'sans'} verrous, ${Object.keys(graine)[0]})`,async()=>{
 for(const ordre of['lA lB aA aB eA eB','lA lB aA aB eB eA','lA aA lB aB eA eB','lA lB aB eB aA eA']){
  const n=navigateur(avec);for(const k in graine)n.d.setItem(k,JSON.stringify(graine[k]));const o={A:await n.onglet(),B:await n.onglet()};assert.notEqual(o.A.m.id,o.B.m.id);assert.equal(o.A.s.xp,100);
  const g={A:[15,'0-1'],B:[10,'0-2']};for(const x of ordre.split(' ')){const q=o[x[1]];x[0]=='l'?q.lit():x[0]=='a'?q.ajoute(...g[x[1]]):q.ecrit()}
  o.A.fermer();o.B.fermer();attendu((await n.onglet()).s);
  const p=n.d.m.size;o.A.s=null;attendu(E.merge((await n.onglet()).m.tout(),null));assert.equal(n.d.m.size,p)}
});
test('un compteur rendu puis repris continue sans perte, et leur nombre reste borné',async()=>{
 const n=navigateur();for(let i=0;i<30;i++){const a=await n.onglet(),b=i%3?null:await n.onglet();a.joue(1,'0-1');b?.joue(1,'0-2');a.fermer();b?.fermer()}
 const f=await n.onglet();assert.equal(f.s.xp,40);assert.equal(Object.keys(f.s.dev).length,2);assert.equal(n.d.m.size,2);
});
test('un gain avant d’avoir obtenu le verrou garde son propre compteur',async()=>{
 const n=navigateur(),a=await n.onglet();a.joue(5,'0-0');a.fermer();
 const m=M.creer({stockage:n.d,verrous:n.v.onglet(),merge:E.merge}),p=m.ouvrir('wah2'),avant=m.id;let s=E.merge(m.tout(),null);E.gain(s,m.id,7,J);m.ecrire(s);await p;assert.equal(m.id,avant);assert.equal(E.merge(m.tout(),null).xp,12);
});
test('changer de compte pendant la réservation : l’ancien verrou est rendu, les copies restent séparées',async()=>{
 const n=navigateur(),l=n.v.onglet(),m=M.creer({stockage:n.d,verrous:l,merge:E.merge});n.d.setItem('wah2#x',JSON.stringify({s:cent}));const p=m.ouvrir('wah2'),q=m.ouvrir('wah2:u1');await p;await q;await 0;
 assert.deepEqual([...n.v.pris.keys()].filter(k=>k.startsWith('wah wah2#')),[]);assert.equal(m.tout(),null);m.ecrire(E.gain(E.fresh(),m.id,3,J));assert.equal(m.tout('wah2').xp,100);assert.equal(m.tout('wah2:u1').xp,3);
 assert.ok(m.deplacer('wah2','wah2:u2'));assert.equal(m.tout('wah2'),null);assert.equal(m.tout('wah2:u2').xp,100);m.effacer('wah2:u2');assert.equal(m.tout('wah2:u2'),null);assert.equal(m.tout('wah2:u1').xp,3);
});
test('stockage plein : l’échec est signalé, ce qui était enregistré reste',async()=>{
 const n=navigateur(),a=await n.onglet();a.joue(5,'0-0');n.d.setItem=()=>{throw Error('QuotaExceededError')};a.lit();a.ajoute(3,'0-1');assert.equal(a.ecrit(),false);assert.equal(a.s.xp,8);assert.equal(E.merge(a.m.tout(),null).xp,5);
});
test('sans verrous, les emplacements ne s’accumulent pas et rien ne se perd',async()=>{
 const d=disque();let h=0;const ouvre=async()=>{const m=M.creer({stockage:d,merge:E.merge,heure:()=>h});await m.ouvrir('wah2');return{m,s:E.merge(m.tout(),null)}},joue=(o,n)=>{o.s=E.merge(o.s,o.m.tout());E.gain(o.s,o.m.id,n,J);o.m.ecrire(o.s)};
 const vieux=await ouvre();joue(vieux,1);for(let i=0;i<60;i++){h+=9e7;joue(await ouvre(),1);assert.ok(d.m.size<=13)}
 joue(vieux,5);assert.equal(E.merge((await ouvre()).m.tout(),null).xp,66); // l'onglet resté ouvert tout ce temps rejoue
});

// ---- Une réponse en attente de décision survit à un onglet tué, et n'est rangée qu'une fois
const canaux=()=>{const l=[];return()=>{const c={onmessage:null,postMessage(d){for(const x of l)if(x!=c)setTimeout(()=>x.onmessage?.({data:d}))}};l.push(c);return c}};
const souffle=()=>new Promise(r=>setTimeout(r,60));
test('en attente : un autre onglet laisse la note tant que son onglet vit, puis la range une fois',async()=>{const d=disque(),v=canaux(),o=()=>M.attente({stockage:d,canal:v(),delai:30}),a=o(),b=o(),c=o(),vus=[],prend=x=>x.reprendre(':u1',f=>{vus.push(f);return true});
 assert.ok(a.poser(':u1',{x:1}));await Promise.all([prend(b),prend(c),prend(a)]);assert.deepEqual(vus,[]);assert.ok(a.la());a.part(true);await prend(b);await prend(c);assert.deepEqual(vus,[{x:1}]);assert.equal(a.la(),false);assert.equal(d.length,0);
 // Revenu du cache du navigateur : il répond de nouveau. Note déjà enlevée : il ne prétend plus la garder
 a.part(false);a.poser(':u1',{x:2});await prend(b);assert.ok(a.la());a.oter();await prend(b);assert.equal(vus.length,1)});
test('en attente : la note reste si elle n’a pas pu être rangée, et ne va jamais à une autre personne',async()=>{for(const avec of[true,false]){const d=disque(),v=canaux(),o=()=>M.attente({stockage:d,canal:avec?v():null,delai:30}),a=o(),b=o();a.poser(':u1',{x:1});a.part(true);let n=0;
 await b.reprendre('',()=>{n++;return true});await b.reprendre(':u',()=>{n++;return true});assert.equal(n,0);await b.reprendre(':u1',()=>{n++;return false});assert.equal(d.length,1);await b.reprendre(':u1',()=>{n++;return true});assert.equal(d.length,0);assert.equal(n,2);a.poser(':u1',{x:2});b.poser(':u2',{x:3});b.effacer(':u1');assert.equal(d.length,1);assert.ok(b.la());b.oter();assert.equal(d.length,0)}});
test('en attente : une note abîmée ou un stockage plein ne bloquent rien',async()=>{const d=disque(),b=M.attente({stockage:d});d.setItem('wah-attente#z','{');let n=0;await b.reprendre('',()=>{n++;return true});assert.equal(n,0);const plein={...d,length:0,key:()=>null,getItem:()=>null,setItem(){throw Error('plein')}},p=M.attente({stockage:plein});assert.equal(p.poser('',{}),false);p.oter()});
