import test from 'node:test';
import assert from 'node:assert/strict';
import F from '../familles.js';
const {CARTES,nouvelle}=F;
test('Familles : graine zéro valide et Fisher-Yates exact pour plusieurs graines',()=>{
 function paquet(graine=1){let g=graine>>>0;const p=[...CARTES];
  for(let i=p.length-1;i>0;i--){g=(Math.imul(g,1664525)+1013904223)>>>0;const j=Math.floor(g/4294967296*(i+1));[p[i],p[j]]=[p[j],p[i]]}
  return {mains:[p.slice(0,12).filter((_,i)=>!(i%2)),p.slice(0,12).filter((_,i)=>i%2)],pioche:p.slice(12)}
 }
 for(const g of [0,1,413,901,-1,4294967295,4294967296,undefined]){
  const p=nouvelle(g),attendu=paquet(g);
  assert.deepEqual(p.mains,attendu.mains,'graine '+g);
  assert.deepEqual(p.pioche,attendu.pioche,'graine '+g)
 }
 assert.deepEqual(nouvelle(),nouvelle(1));assert.notDeepEqual(nouvelle(0),nouvelle(1));
});
