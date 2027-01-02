import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import path from 'node:path';
import T from '../table-familles.js';
import A from '../../familles-ia.js';
const require=createRequire(import.meta.url);
const E=require(process.env.WAH_FAMILLES_MOTEUR?path.resolve(process.env.WAH_FAMILLES_MOTEUR):'../../familles.js');
const choix=v=>v.choix[0];
function hasard(g){return()=>((g=(Math.imul(g,1664525)+1013904223)>>>0)/4294967296)}
test('aucune carte ne change de main avant confirmation de la demande',()=>{
 const t=T.creer(E),v=t.vue(),carte=choix(v);
 const p=t.prepare(carte);assert.equal(p.carte,carte);
 assert.deepEqual(t.vue().main,v.main);assert.equal(t.vue().dernier,null);
 assert.equal(t.confirme(p.jeton+1),false);
 t.annule();assert.equal(t.confirme(p.jeton),false);
 assert.deepEqual(t.vue().main,v.main);
 const q=t.prepare(carte);assert.ok(t.confirme(q.jeton));const apres=t.vue();
 assert.equal(t.confirme(q.jeton),false);assert.deepEqual(t.vue(),apres);
});
test('les choix proposés sont légaux et les vues détachées',()=>{
 const t=T.creer(E),v=t.vue();
 assert.ok(v.choix.length);assert.equal(t.prepare('inconnue'),null);
 for(const c of v.choix){assert.ok(!v.main.includes(c));assert.ok(v.main.some(x=>x.split(':')[0]===c.split(':')[0]))}
 v.main.length=0;v.choix.length=0;assert.ok(t.vue().main.length);assert.ok(t.vue().choix.length);
});
test('à deux : les mains sont masquées dès le changement de joueur',()=>{
 let trouve=false;
 for(let g=1;g<=30&&!trouve;g++){
  const t=T.creer(E,{mode:'local',graine:g}),p=t.prepare(choix(t.vue()));assert.ok(t.confirme(p.jeton));
  if(!t.vue().rideau)continue;
  trouve=true;const v=t.vue();assert.equal(v.joueur,1);assert.deepEqual(v.main,[]);assert.deepEqual(v.choix,[]);assert.equal(t.prepare(E.CARTES[0]),null);assert.equal(t.tourIA(),false);
  assert.ok(t.pret());assert.ok(t.vue().main.length);assert.equal(t.pret(),false);
 }
 assert.ok(trouve);
});
test('IA : elle ne reçoit qu’une vue filtrée, pas la main ni la pioche adverse',()=>{
 let n=0;const strategie=(v,o)=>{n++;assert.equal(v.joueur,1);assert.ok(Array.isArray(v.main));assert.equal(typeof v.adversaire,'number');assert.equal(typeof v.pioche,'number');assert.ok(!('mains'in v));return A.choisir(v,o)};
 for(let g=1;g<=15;g++){const t=T.creer(E,{graine:g,hasard:hasard(g),strategie});assert.equal(t.tourIA(),false);for(let i=0;i<60&&!t.vue().ia&&!t.vue().termine;i++)assert.ok(t.confirme(t.prepare(choix(t.vue())).jeton));if(t.vue().ia){assert.deepEqual(t.vue().choix,[]);assert.ok(t.tourIA())}}
 assert.ok(n>0);
});
test('24 parties entièrement simulées par la table : deux modes, fin et sept familles',()=>{
 for(const mode of ['ia','local'])for(let g=1;g<=12;g++){
  const h=hasard(g),t=T.creer(E,{mode,graine:g,hasard:h});let n=0;
  while(!t.vue().termine){assert.ok(n++<3000,mode+' '+g);const v=t.vue();
   if(v.rideau){assert.ok(t.pret());continue}
   if(v.ia){assert.ok(t.tourIA());continue}
   assert.ok(v.choix.length);const p=t.prepare(v.choix[Math.floor(h()*v.choix.length)]);assert.ok(t.confirme(p.jeton));
  }
  const v=t.vue();assert.equal(v.gagnees[0].length+v.gagnees[1].length,7);assert.equal(v.gagnant,v.gagnees[0].length>v.gagnees[1].length?0:1);assert.deepEqual(v.main,[]);assert.equal(t.tourIA(),false);
 }
});
test('chaque difficulté est transmise avec le seul historique public, sans mutation ni fuite entre parties',()=>{
 for(const niveau of ['facile','normal','expert']){
  const evenements=[];let appels=0;
  const t=T.creer(E,{graine:413,niveau,hasard:hasard(7),strategie(v,o){
   appels++;assert.equal(o.niveau,niveau);
   assert.deepEqual(o.historique,evenements);assert.deepEqual(v.dernier,evenements.at(-1));
   for(const e of o.historique)assert.deepEqual(Object.keys(e).sort(),['carte','joueur','resultat']);
   assert.ok(!('mains'in v)&&!Array.isArray(v.pioche)&&!Array.isArray(v.adversaire));
   const c=A.choisir(v,o);o.historique.length=0;v.main.length=0;return c;
  }});
  for(let n=0;n<600&&!t.vue().termine;n++){
   const v=t.vue();if(v.ia)assert.ok(t.tourIA());else assert.ok(t.confirme(t.prepare(v.choix[n%v.choix.length]).jeton));
   evenements.push(t.vue().dernier);
  }
  assert.ok(t.vue().termine);assert.ok(appels>1);assert.equal(t.vue().niveau,niveau);
 }
 const neuf=T.creer(E,{niveau:'inconnu'});assert.equal(neuf.vue().niveau,'normal');assert.equal(neuf.vue().dernier,null);
});
