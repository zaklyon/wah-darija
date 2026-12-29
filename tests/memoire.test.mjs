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
const N=(x,t,r=0)=>({f:x,r,t}),TOT=M.LIMITE+M.MARGE,onglets=(d,h)=>()=>M.attente({stockage:d,heure:()=>h.t});
test('en attente : un autre onglet attend que la décision ne soit plus possible, puis range la note une seule fois',()=>{const d=disque(),h={t:1e6},o=onglets(d,h),a=o(),b=o(),c=o(),vus=[],prend=x=>x.reprendre(':u1',v=>{vus.push(v.f);return true});
 assert.ok(a.poser(':u1',N({x:1},h.t)));assert.ok(a.la());assert.equal(prend(b),TOT);assert.equal(prend(a),0,'jamais la sienne');h.t+=M.LIMITE-1;assert.ok(a.la());assert.equal(prend(b),M.MARGE+1);h.t++;assert.equal(a.la(),false,'trop tard pour décider');prend(b);assert.deepEqual(vus,[]);h.t+=M.MARGE;assert.equal(prend(b),0);prend(c);assert.deepEqual(vus,[{x:1}]);assert.equal(d.length,0)});
test('en attente : à aucun instant l’onglet qui décide et celui qui range ne peuvent agir tous les deux, même si l’horloge recule',()=>{for(let t=0;t<=TOT*2;t+=500)for(const v of[t,t+1,t+499]){const d=disque(),h={t:1e6},a=onglets(d,h)(),b=onglets(d,h)();a.poser('',N({x:1},h.t));h.t+=v;let pris=0;const decide=a.la();b.reprendre('',()=>{pris++;assert.equal(a.la(),false);return true});assert.ok(!(decide&&pris));if(pris){h.t=1e6;assert.equal(a.la(),false,'horloge reculée')}}});
test('en attente : chaque réponse a sa note, et en ranger une n’emporte pas la suivante',()=>{const d=disque(),h={t:1e6},o=onglets(d,h),a=o(),b=o();a.poser('',N({x:1},h.t));h.t+=TOT;const vus=[];b.reprendre('',v=>{a.poser('',N({x:2},h.t));vus.push(v.f.x);return true});assert.deepEqual(vus,[1]);assert.ok(a.la(),'la nouvelle note est toujours là');assert.equal(d.length,1)});
test('en attente : la note reste si elle n’a pas pu être rangée, et ne va jamais à une autre personne',()=>{const d=disque(),h={t:1e6},o=onglets(d,h),a=o(),b=o();a.poser(':u1',N({x:1},h.t));h.t+=TOT;let n=0;const f=r=>()=>{n++;return r};
 b.reprendre('',f(true));b.reprendre(':u',f(true));assert.equal(n,0);b.reprendre(':u1',f(false));assert.equal(d.length,1);b.reprendre(':u1',f(true));assert.equal(d.length,0);assert.equal(n,2);a.poser(':u1',N({x:2},h.t));b.poser(':u2',N({x:3},h.t));b.effacer(':u1');assert.equal(d.length,1);assert.ok(b.la());assert.ok(b.reste());b.oter();assert.equal(b.reste(),false);assert.equal(d.length,0)});
test('en attente : une note abîmée ou un stockage plein ne bloquent rien',()=>{const d=disque(),b=M.attente({stockage:d});d.setItem('wah-attente#z','{');d.setItem('wah-attente#y','{"a":1}');let n=0;assert.equal(b.reprendre('',()=>{n++;return true}),0);assert.equal(n,0);const plein={...d,length:0,key:()=>null,getItem:()=>null,setItem(){throw Error('plein')}},p=M.attente({stockage:plein});assert.equal(p.poser('',N({},1)),false);assert.equal(p.la(),false);p.oter()});
