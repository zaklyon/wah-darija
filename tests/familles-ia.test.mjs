import test from 'node:test';
import assert from 'node:assert/strict';
import F from '../familles.js';
import A from '../familles-ia.js';
const {CARTES,FAMILLES,MEMBRES}=F;
const id=(f,m)=>FAMILLES[f]+':'+MEMBRES[m],fam=c=>c.split(':')[0];
const vue=(main,{joueur=0,tour=joueur,termine=false,gagnees=[[],[]],dernier=null}={})=>({joueur,main,adversaire:6,pioche:30,gagnees,tour,termine,gagnant:null,dernier});
const legal=v=>CARTES.filter(c=>v.main.some(x=>fam(x)===fam(c))&&!v.main.includes(c)&&!v.gagnees.flat().includes(fam(c)));
const ev=(joueur,carte,resultat)=>({joueur,carte,resultat});
const rare=()=>.999999;
const gel=x=>{if(x&&typeof x==='object'){Object.values(x).forEach(gel);Object.freeze(x)}return x};
const rng=g=>()=>((g=(Math.imul(g,1664525)+1013904223)>>>0)/4294967296);
test('IA : aucune demande hors tour, partie finie ou main vide',()=>{
 for(const v of [vue([id(0,0)],{tour:1}),vue([id(0,0)],{termine:true}),vue([])])for(const niveau of ['facile','normal','expert'])assert.equal(A.choisir(v,{niveau}),null)
});
test('IA : facile choisit uniformément parmi les demandes légales dans l’ordre CARTES',()=>{
 const v=vue([id(4,0),id(0,0)]),l=legal(v);
 for(let i=0;i<l.length;i++)assert.equal(A.choisir(v,{niveau:'facile',hasard:()=>(i+.5)/l.length}),l[i])
});
test('IA : normal privilégie une famille proche d’être complète',()=>{
 const v=vue([id(1,0),id(0,0),id(1,1),id(1,2),id(1,3),id(1,4)]);
 for(const hasard of [()=>0,rare])assert.equal(A.choisir(v,{niveau:'normal',hasard}),id(1,5))
});
test('IA : une égalité se départage uniquement avec le hasard fourni',()=>{
 const v=vue([id(4,0),id(0,0)]),l=legal(v);
 assert.equal(A.choisir(v,{niveau:'normal',hasard:()=>0}),l[0]);
 assert.equal(A.choisir(v,{niveau:'normal',hasard:rare}),l.at(-1))
});
test('IA : expert saisit une carte dont l’acquisition adverse est publique',()=>{
 const v=vue([id(0,0),id(1,0),id(1,1),id(1,2)]),c=id(0,4);
 for(const resultat of ['recu','pioche-cible'])assert.equal(A.choisir(v,{niveau:'expert',historique:[ev(1,c,resultat)],hasard:rare}),c)
});
test('IA : expert ne suppose jamais que la carte demandée puis ratée a été reçue',()=>{
 const v=vue([id(0,0),id(1,0),id(1,1),id(1,2)]),c=id(0,4);
 for(const resultat of ['pioche-autre','sans-pioche'])assert.equal(fam(A.choisir(v,{niveau:'expert',historique:[ev(1,c,resultat)],hasard:()=>0})),FAMILLES[1])
});
test('IA : expert oublie une ancienne acquisition adverse si une acquisition propre l’a suivie',()=>{
 const v=vue([id(0,0),id(1,0),id(1,1),id(1,2)]),c=id(0,4);
 assert.equal(fam(A.choisir(v,{niveau:'expert',historique:[ev(1,c,'recu'),ev(0,c,'recu')],hasard:()=>0})),FAMILLES[1])
});
test('IA : expert se sert des demandes adverses récentes seulement pour départager des familles égales',()=>{
 const v=vue([id(0,0),id(1,0)]);
 assert.equal(fam(A.choisir(v,{niveau:'expert',historique:[ev(1,id(1,4),'sans-pioche')],hasard:()=>0})),FAMILLES[1]);
 assert.equal(fam(A.choisir(v,{niveau:'expert',historique:[ev(1,id(1,4),'sans-pioche'),ev(1,id(0,3),'sans-pioche')],hasard:rare})),FAMILLES[0])
});
test('IA : une carte déjà possédée ou d’une famille gagnée ne devient jamais candidate',()=>{
 const v=vue([id(0,0),id(1,0)],{gagnees:[[FAMILLES[1]],[]]});
 assert.ok(legal(v).includes(A.choisir(v,{niveau:'expert',historique:[ev(1,id(0,0),'recu'),ev(1,id(1,3),'recu')],hasard:()=>0})))
});
test('IA : vue du joueur 1, événement dernier pris en compte avec ou sans historique',()=>{
 const c=id(0,5),d=ev(0,c,'pioche-cible'),v=vue([id(0,0),id(1,0),id(1,1)],{joueur:1,dernier:d});
 assert.equal(A.choisir(v,{niveau:'expert',hasard:rare}),c);
 assert.equal(A.choisir(v,{niveau:'expert',historique:[d],hasard:rare}),c)
});
test('IA : pure, déterministe, tolère historique mal formé et niveau inconnu',()=>{
 const v=gel(vue([id(1,0),id(1,1),id(2,0)])),h=gel([null,{},ev(1,'inconnue','recu'),ev(3,id(2,2),'recu'),ev(1,id(2,2),'invalide')]);
 const n=A.choisir(v,{niveau:'normal',hasard:()=>.5});
 assert.equal(A.choisir(v,{niveau:'expert',historique:h,hasard:()=>.5}),n);
 assert.equal(A.choisir(v,{niveau:'expert',historique:null,hasard:()=>.5}),n);
 assert.equal(A.choisir(v,{niveau:'inconnu',hasard:()=>.5}),n)
});
test('IA : 36 parties complètes, trois difficultés et uniquement des observations publiques',()=>{
 for(let g=1;g<=36;g++){
  let p=F.nouvelle(g),h=[],r=rng(g),n=0;
  while(!p.termine&&n++<600){
   const v=F.vue(p,p.tour),niveau=['facile','normal','expert'][(g+p.tour)%3];
   const c=A.choisir(gel(v),{niveau,historique:gel([...h]),hasard:r});
   assert.ok(legal(v).includes(c),'demande légale : '+c);
   const z=F.demande(p,p.tour,c);assert.ok(z.ok);p=z.partie;h.push({...p.dernier})
  }
  assert.ok(p.termine,'partie '+g);assert.equal(p.gagnees.flat().length,7)
 }
});
