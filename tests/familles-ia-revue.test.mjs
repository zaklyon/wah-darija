import test from 'node:test';
import assert from 'node:assert/strict';
import F from '../familles.js';
import A from '../familles-ia.js';
const f=F.FAMILLES,m=F.MEMBRES,id=(n,i)=>f[n]+':'+m[i],ev=(joueur,carte,resultat)=>({joueur,carte,resultat});
const vue=(joueur,dernier=null)=>({joueur,tour:joueur,main:[id(0,0),id(1,0)],gagnees:[[],[]],termine:false,dernier,adversaire:6,pioche:30});
test('revue : dernier gain chronologique prime, pour les deux joueurs ; échec et résultat invalide ignorés',()=>{
 for(const j of [0,1]){
  const cible=id(0,4),p=1-j,v=vue(j,ev(p,cible,'recu'));
  const h=Object.freeze([Object.freeze(ev(p,cible,'recu')),Object.freeze(ev(j,cible,'pioche-cible')),Object.freeze(ev(p,id(1,4),'inconnu'))]);
  assert.equal(A.choisir(Object.freeze(v),{niveau:'expert',historique:h,hasard:()=>.999}),cible);
  assert.notEqual(A.choisir(vue(j,ev(p,cible,'sans-pioche')),{niveau:'expert',historique:h,hasard:()=>.999}),cible);
 }
});
test('revue : hasard appelé une fois pour un choix légal, jamais hors tour',()=>{
 for(const niveau of ['facile','normal','expert']){
  let n=0;const hasard=()=>{n++;return .99};
  const v=vue(1);assert.ok(F.CARTES.includes(A.choisir(v,{niveau,hasard})));assert.equal(n,1);
  assert.equal(A.choisir({...v,tour:0},{niveau,hasard}),null);assert.equal(n,1);
 }
});
