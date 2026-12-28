import test from 'node:test';
import assert from 'node:assert/strict';
import P from '../positionnement.js';
import E from '../etat.js';
import K from '../suivi.js';
import C from '../exercices.js';
const date='2026-12-28',t=Date.UTC(2026,11,28),secret='MA_REPONSE_PRIVEE_12345';
const bilan=(correct=false)=>{
 const p=P.cree();
 for(let a;(a=P.suivant(p));)P.repond(p,a.id,correct?a.q.ok[0]:secret);
 return P.bilan(p);
};
const esc=s=>String(s).replace(/[&<>"']/g,x=>'&#'+x.charCodeAt(0)+';');
test('sauvegarde : seul le résumé est conservé, sans réponse, phrase ou détail privé',()=>{
 const r=bilan(),x=P.archive({},r,date,t),w={[P.CLE]:x};
 assert.equal(x.t,t);assert.equal(x.bilan.date,date);assert.equal(x.bilan.version,1);
 assert.equal(JSON.stringify(x).includes(secret),false);
 for(const d of x.bilan.domaines)for(const e of d.erreurs)assert.deepEqual(Object.keys(e).sort(),['code','lecon']);
 assert.deepEqual(P.lireSauve(w),x.bilan);
 assert.ok(JSON.stringify(x).length<5000);
 assert.equal(x.bilan.questions,24);
 assert.equal(x.bilan.domaines.find(d=>d.id==='ecoute').niveau,null);
});
test('sauvegarde : mêmes repères et cours conseillés que le test vivant',()=>{
 for(const r of[bilan(),bilan(true)]){
  const x=P.archive({},r,date,t).bilan;
  assert.deepEqual(x.domaines.map(d=>[d.id,d.niveau,d.n,d.ok,d.lecons]),r.domaines.map(d=>[d.id,d.niveau,d.n,d.ok,d.lecons]));
  assert.equal(x.repere,r.repere);assert.equal(x.premiereEtape,r.premiereEtape);assert.deepEqual(x.lecons,r.lecons);
 }
});
test('sauvegarde : pas de bilan partiel, invalide ou fabriqué',()=>{
 const p=P.cree();assert.equal(P.archive({},P.bilan(p),date,t),null);
 const r=bilan();assert.equal(P.archive({},r,'2026-02-31',t),null);assert.equal(P.archive({},r,date,-1),null);
 assert.equal(P.lireSauve({[P.CLE]:{t,bilan:{version:1,date,domaines:[]}}}),null);
 const x=E.copy(r);x.domaines[0].parNiveau[0].ok=99;assert.equal(P.archive({},x,date,t),null);
 const y=E.copy(r);y.domaines[0].niveau=3;assert.equal(P.archive({},y,date,t).bilan.domaines[0].niveau,0);
 const z=E.copy(r);z.domaines[0].erreurs[0].lecon='non-existant';assert.ok(P.archive({},z,date,t).bilan.domaines[0].erreurs.every(e=>C.PAR[e.lecon]));
});
test('sauvegarde : relire et résoudre deux appareils ne donne aucun point ni leçon',()=>{
 const a=E.fresh(),b=E.fresh();E.gain(a,'A',10,date);E.gain(b,'B',5,date);
 K.noter(a.w,'#nie',{juste:true,genre:'trad'},date,t);
 const avant=E.merge(a,b);a.w[P.CLE]=P.archive(a.w,bilan(),date,t);b.w[P.CLE]=P.archive(b.w,bilan(true),date,t+1);
 for(const x of[E.merge(a,b),E.merge(b,a)]){
  assert.deepEqual(P.lireSauve(x.w),b.w[P.CLE].bilan);
  const copie=E.copy(x);delete copie.w[P.CLE];assert.deepEqual(copie,avant);
 }
 const m=E.merge(a,b);assert.equal(E.canon(E.merge(m,a)),E.canon(m));assert.equal(E.canon(E.merge(E.lire(m),m)),E.canon(m));
 // Un ancien client format 2, sans module positionnement, conserve la valeur datée via son merge actuel.
 assert.equal(E.merge(m,E.fresh()).w[P.CLE].t,t+1);
});
test('sauvegarde : retest sur horloge en retard et remise à zéro',()=>{
 const a=E.fresh();a.w[P.CLE]=P.archive(a.w,bilan(),date,t);
 const x=P.archive(a.w,bilan(true),date,t-100);assert.equal(x.t,t+1);
 const b=E.copy(a);b.w[P.CLE]=x;
 assert.equal(E.merge(a,b).w[P.CLE].t,t+1);
 const zero=E.zero(b);assert.equal(P.lireSauve(E.merge(a,zero).w),null);assert.equal(P.lireSauve(E.merge(zero,b).w),null);
});
test('tableau : séparer le niveau estimé des cours vraiment solides',()=>{
 const w={[P.CLE]:P.archive({},bilan(true),date,t)};
 const p=P.parcours(w,date,K);
 assert.equal(p.length,3);assert.ok(p.every(d=>d.solides===0&&d.total>0));
 w['#nie']={n:5,b:3};assert.equal(P.parcours(w,date,K).find(d=>d.id==='grammaire').solides,1);
 const h=P.tableau(w,date,K,esc);
 assert.match(h,/Dernier test/);assert.match(h,/Compréhension orale/);assert.match(h,/Non évalué/);assert.match(h,/Refaire le test/);
 assert.match(h,/1\/[0-9]+ cours solides/);assert.doesNotMatch(h,new RegExp(secret));
 assert.match(P.tableau({},date,K,esc),/Fais le test/);
});
