import test from 'node:test';
import assert from 'node:assert/strict';
import X from '../choix.js';
import C from '../correction.js';
import E from '../exercices.js';
const rng=seed=>()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
// Exact questions from the current lesson data, not made-up translations.
function liste(id, i) {
 const [cue,ok,ar,fr,regle,err=[]]=E.PAR[id].liste[i];
 return {genre:'trad',sens:'dz',lecon:id,h:'À toi',lu:{cue},ok:ok.split('|'),ar,fr:[fr],regle,voisins:err.map(([d,dit])=>({dz:d.split('|'),dit,code:'precis'}))};
}
const propose=(q,seed=413,extra={})=>X.proposer(q,{hasard:rng(seed),...extra});
const norm=s=>s.toLowerCase().replace(/[?!.,;:…]/g,'').trim();
const sains=(q,l)=>{
 assert.ok(l&&l.length>=3&&l.length<=4);
 const bons=[...q.ok,...q.aussi||[],...q.famille||[]];
 assert.equal(l.filter(x=>x.juste).length,1);
 assert.equal(l.find(x=>x.juste).dz,q.ok[0]);
 assert.equal(new Set(l.map(x=>norm(x.dz))).size,l.length);
 for(const x of l.filter(x=>!x.juste)){
  assert.equal(C.darija(x.dz,{...q,ok:bons,ar:''}).juste,false,x.dz);
  assert.ok(x.dit?.trim().length>8);
  assert.ok(x.code);
 }
};
test('QCM contextualisés : article maison, pas de choix hors règle si un seul contraste',()=>{
 const q=liste('article',0);
 for(const s of [17,413,901])assert.equal(propose(q,s),null);
});
test('QCM contextualisés : article et préposition, pas de choix hors règle',()=>{
 for(const i of [1,2,4,5])assert.equal(propose(liste('article',i)),null);
});
test('QCM contextualisés : grande maison, deux contrastes du cours et pas un autre lieu',()=>{
 const q=liste('article',3);
 for(const s of [17,413,901]){
  const l=propose(q,s);sains(q,l);
  assert.deepEqual(l.filter(x=>!x.juste).map(x=>x.dz).sort(),['dar kbira','ed-dar kbira']);
  for(const x of l.filter(x=>!x.juste))assert.equal(x.dit,q.voisins.find(v=>v.dz.includes(x.dz)).dit);
 }
});
test('QCM contextualisés : variantes acceptées exclues même si un voisin les propose',()=>{
 const q=liste('article',3);q.aussi=['dar kbira'];
 assert.equal(propose(q),null);
 const r=liste('article',3);r.famille=['ed-dar kbira'];
 assert.equal(propose(r),null);
});
test('QCM contextualisés : alternatives orthographiques du même piège non comptées plusieurs fois',()=>{
 const q=liste('article',0);
 q.voisins[0].dz.push('ddar','Dar!');
 assert.equal(propose(q),null);
});
test('QCM contextualisés : aucun voisin sans explication ne complète une question article',()=>{
 const q=liste('article',3);q.voisins[0].dit='';
 assert.equal(propose(q),null);
});
test('QCM contextualisés : priorité au piège masculin dans la consigne adressée à une femme',()=>{
 const row=E.PAR.pers.liste.findIndex(x=>x[1]==='mnin nti|nti mnin');
 assert.ok(row>=0);
 const r=liste('pers',row);
 for(const s of [17,413,901]){const l=propose(r,s);sains(r,l);const x=l.find(x=>x.dz==='mnin nta');assert.ok(x);assert.equal(x.dit,r.voisins[0].dit);}
});
test('QCM contextualisés : non-mutation et résultat déterministe',()=>{
 const q=liste('article',3),avant=structuredClone(q),a=propose(q,413);
 assert.deepEqual(a,propose(q,413));assert.deepEqual(q,avant);
});
test('QCM contextualisés : le bon choix ne reste pas à une position fixe',()=>{
 const q=liste('article',3),positions=new Set();
 for(let seed=1;seed<=100;seed++){const l=propose(q,seed*7919);sains(q,l);positions.add(l.findIndex(x=>x.juste));}
 assert.equal(positions.size,3);
});
test('QCM contextualisés : le premier membre accepté d’un piège ne masque pas une vraie erreur',()=>{
 const q=liste('article',3);q.voisins[0].dz.unshift(q.ok[0]);
 const l=propose(q);sains(q,l);
 assert.deepEqual(l.filter(x=>!x.juste).map(x=>x.dz).sort(),['dar kbira','ed-dar kbira']);
});
test('QCM contextualisés : limite de choix et formes mal renseignées',()=>{
 const q=liste('article',3);
 for(const n of [0,1,2])assert.equal(propose(q,413,{n}),null);
 const l=propose(q,413,{n:3});sains(q,l);
 assert.equal(l.length,3);
 q.voisins[0].dit=123;assert.equal(propose(q),null);
});
