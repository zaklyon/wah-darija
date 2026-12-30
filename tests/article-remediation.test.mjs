import test from 'node:test';
import assert from 'node:assert/strict';
import A from '../adaptation.js';
import E from '../exercices.js';
import C from '../correction.js';
import {alea} from './eleves.mjs';

test('article : quatre étapes même quand un QCM pertinent est impossible',()=>{
 let replis=0;
 try{
  for(let g=1;g<=30;g++){
   const h=alea(g*97);E.avecHasard(h);
   const R=A.remede({lecon:'article',code:'article',detail:''},{O:A.outils(h)});
   assert.deepEqual(R.map(q=>q.etape),[1,2,3,4],`graine ${g}`);
   assert.equal(new Set(R.map(q=>q.modele.dz)).size,4);
   assert.deepEqual(R.map(q=>q.aides),[2,2,1,0]);
   assert.ok(R.every(q=>q.lecon==='article'&&q.vise==='article'&&E.points(q).includes('article')));
   for(const q of R){assert.ok(C.darija(q.ok[0],q).juste);for(const x of q.choix||[])if(!x.juste)assert.ok(!C.darija(x.dz,q).juste)}
   if(R[0].forme!=='choix'){replis++;assert.equal(R[0].genre,'trad');assert.ok(!R[0].choix)}
   assert.notEqual(R[3].forme,'choix');
  }
  assert.ok(replis>0,'cas sans QCM effectivement exécutés');
 }finally{E.avecHasard(Math.random)}
});
