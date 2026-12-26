import test from 'node:test';import assert from 'node:assert/strict';import W from '../vocaux.js';
const disque=()=>{const m=new Map();return{m,plein:null,get length(){return m.size},key:i=>[...m.keys()][i]??null,getItem:k=>m.get(k)??null,setItem(k,v){if(this.plein?.(k))throw Object.assign(Error('plein'),{name:'QuotaExceededError'});m.set(k,String(v))},removeItem:k=>{m.delete(k)}}};
// Base dont chaque opération attend qu'on la laisse passer : l'ordre est choisi par le test, jamais par un délai
const appareil=()=>{const m=new Map(),d=disque();let n=0,bloque=false,file=[],casse=null;const passe=(op,k,f)=>new Promise((ok,no)=>{const va=()=>{if(casse?.(op,k))return no(Error('coupure'));ok(f())};bloque?file.push({op,k,va}):va()});
 const base={get:k=>passe('get',k,()=>m.get(k)),set:(k,v)=>passe('set',k,()=>{m.set(k,v)}),delete:k=>passe('delete',k,()=>{m.delete(k)}),cles:()=>passe('cles','',()=>[...m.keys()])};
 const nouveau=()=>W.creer({stockage:d,base,neuf:()=>String(++n)});
 return{m,d,...nouveau(),recharge:()=>nouveau().ouvrir,retiens(){bloque=true},get attend(){return file.map(x=>x.op)},libere(){bloque=false;for(const x of file.splice(0))x.va()},casse:f=>{casse=f}}};
const idx=(x,c)=>JSON.parse(x.d.getItem(c)||'{}'),entend=async(o,i)=>{const k=o.trouve(i);return k?o.lit(k):null},tour=()=>new Promise(r=>setImmediate(r));
// Aucun moyen pour cette personne d'atteindre un vocal qui n'est pas à elle
const rienPour=async(x,o)=>{for(const i of['v1','v2','v3'])assert.equal(await entend(o,i),null);assert.deepEqual(idx(x,'wah-voix:'+o.qui),{});assert.ok(o.vide())};

test('constat de la revue : A s’inscrit, B arrive pendant une lecture en attente',async()=>{
 const x=appareil();x.m.set('invite/v1','voix de A');x.d.setItem('wah-voix:invite','{"v1":{"on":1,"t":1}}');
 const A=x.ouvrir('A');x.retiens();const lecture=A.lit('invite/v1');A.recueille();const B=x.ouvrir('B');x.libere();
 assert.equal(await lecture,null,'une lecture lancée par A n’est pas remise à B');await rienPour(x,B);assert.equal(x.m.get('B/v1'),undefined);
 await rienPour(x,x.ouvrir(''));assert.equal(await entend(x.ouvrir('A'),'v1'),'voix de A');assert.equal(await entend(x.recharge()('A'),'v1'),'voix de A');
});
test('réserver des voix partagées ne touche pas aux enregistrements : rien ne peut s’intercaler',async()=>{
 const x=appareil();x.m.set('v1','ancienne');x.d.setItem('wah-voix','{"v1":{"on":1,"t":1}}');const A=x.ouvrir('A');x.retiens();
 assert.deepEqual(A.reserve(['v1','v2']),{pris:['v1'],restent:[]});assert.deepEqual(x.attend,[]);x.libere();await rienPour(x,x.ouvrir('B'));assert.equal(await entend(x.ouvrir('A'),'v1'),'ancienne');
 // B partage ensuite sa voix pour la même phrase : celle de A, restée sous l'ancienne clé, n'est pas remplacée
 await x.ouvrir('B').range('v1','com','voix de B');assert.equal(await entend(x.ouvrir('A'),'v1'),'ancienne');assert.equal(await entend(x.ouvrir('C'),'v1'),'voix de B');
});
test('enregistrement en cours : il se termine pour A, même si B se connecte',async()=>{
 const x=appareil(),A=x.ouvrir('A');x.retiens();const p=(async()=>{for(const i of['v1','v2'])await A.range(i,'mes','A '+i)})();await tour();assert.deepEqual(x.attend,['set']);const B=x.ouvrir('B');x.libere();await p;
 await rienPour(x,B);const A2=x.ouvrir('A');assert.equal(await entend(A2,'v1'),'A v1');assert.equal(await entend(A2,'v2'),'A v2');
});
test('suppression en cours : elle ne vise que les voix de A',async()=>{
 const x=appareil();await x.ouvrir('B').range('v1','mes','B');const A=x.ouvrir('A');await A.range('v1','mes','A');x.retiens();const p=A.ote(['v1'],'mes');await tour();const B=x.ouvrir('B');x.libere();await p;
 assert.equal(await entend(B,'v1'),'B');await rienPour(x,x.ouvrir('A'));assert.equal(x.m.size,1);
});
test('coupure pendant un enregistrement : l’ancienne voix reste, aucun reste, on peut réessayer',async()=>{
 const x=appareil(),A=x.ouvrir('A');await A.range('v1','mes','avant');x.casse(op=>op=='set');await assert.rejects(A.range('v1','mes','après'));assert.equal(await entend(A,'v1'),'avant');
 x.casse(null);x.d.plein=k=>k=='wah-voix:A';await assert.rejects(A.range('v1','mes','après'),{name:'QuotaExceededError'});assert.equal(await entend(A,'v1'),'avant');assert.equal(x.m.size,1);
 x.d.plein=null;await A.range('v1','mes','après');assert.equal(await entend(A,'v1'),'après');assert.equal(x.m.size,1);
 x.casse(op=>op=='delete');await assert.rejects(A.ote(['v1'],'mes'));assert.ok(A.a('v1','mes'));x.casse(null);await A.ote(['v1'],'mes');assert.equal(x.m.size,0);
});
test('transfert impossible ou interrompu : la source reste, puis tout se répare à l’ouverture',async()=>{
 const x=appareil();await x.ouvrir('').range('v1','mes','A');const A=x.ouvrir('A');x.d.plein=k=>k=='wah-voix:A';assert.throws(()=>A.recueille());x.d.plein=null;assert.equal(await entend(x.ouvrir(''),'v1'),'A');
 const avant=x.d.getItem('wah-voix:invite');x.ouvrir('A').recueille();x.d.setItem('wah-voix:invite',avant); // page fermée entre les deux écritures
 await rienPour(x,x.recharge()(''));assert.equal(await entend(x.ouvrir('A'),'v1'),'A');
});
test('voix privée et voix partagée pour la même phrase : les deux restent, et c’est dit',async()=>{
 const x=appareil();await x.ouvrir('B').range('v1','com','partagée 1');await x.ouvrir('B').range('v2','com','partagée 2');const A=x.ouvrir('A');await A.range('v1','mes','à moi');
 assert.deepEqual(A.reserve(['v1','v2']),{pris:['v2'],restent:['v1']});assert.deepEqual([await entend(A,'v1'),await entend(A,'v2')],['à moi','partagée 2']);
 const B=x.ouvrir('B');assert.deepEqual([await entend(B,'v1'),await entend(B,'v2')],['partagée 1',null]);assert.deepEqual(A.reserve(['v1','v2']),{pris:[],restent:['v1']});assert.equal(x.m.size,3);
});
test('compte supprimé : ses voix partent, y compris un import en cours, pas celles des autres',async()=>{
 const x=appareil();await x.ouvrir('B').range('v1','mes','B');await x.ouvrir('B').range('v3','com','commune');await x.ouvrir('').range('v2','mes','invité');const A=x.ouvrir('A');A.recueille();await A.range('v1','mes','A');
 x.retiens();const p=A.range('v3','mes','trop tard');await tour();const q=A.efface();x.libere();await assert.rejects(p);await q;await tour();
 assert.deepEqual([...x.m.values()].sort(),['B','commune']);assert.equal(x.d.getItem('wah-voix:A'),null);
});
