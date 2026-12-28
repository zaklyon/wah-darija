import test from 'node:test';
import assert from 'node:assert/strict';
import P from '../positionnement.js';
import E from '../exercices.js';

const rep=q=>q.sens==='fr'?q.fr[0]:q.ok[0];
function simule(profil,{audio=false,perdu=false}={}){
 const p=P.cree({audio:()=>audio}),questions=[],vus=new Set();
 for(let a;(a=P.suivant(p));){
  assert.ok(questions.length<31,'le diagnostic doit terminer');
  assert.equal(P.suivant(p),a,'un affichage répété ne change pas la question');
  assert.ok(E.PAR[a.q.lecon]);
  assert.equal(P.bande(a.domaine,E.PAR[a.q.lecon]),a.bande);
  const cle=a.q.modele.dz.toLowerCase().replace(/[?!.,،؟]/g,'').trim().replace(/\s+/g,' ');
  assert.ok(!vus.has(cle));vus.add(cle);questions.push(a);
  if(a.domaine==='ecoute'&&perdu){assert.ok(P.repond(p,a.id,'',{indisponible:true}));continue}
  if(a.domaine==='ecoute')assert.ok(P.ecoute(p,a.id));
  const ok=profil(a);
  assert.ok(P.repond(p,a.id,ok?rep(a.q):'',{passe:!ok}));
 }
 return {p,r:P.bilan(p),questions};
}
test('débutant total : 24 questions accessibles, pas de fausse maîtrise',()=>{
 const {r,questions}=simule(()=>false);
 assert.equal(questions.length,24);
 assert.ok(questions.every(x=>x.bande===0));
 assert.ok(r.domaines.filter(d=>d.id!=='ecoute').every(d=>d.niveau===0&&d.n===6&&d.ok===0));
 assert.equal(r.domaines.find(d=>d.id==='ecoute').niveau,null);
 assert.ok(r.lecons.every(id=>E.PAR[id].e<=1));
});
test('avancé : deux bonnes réponses par palier, les 30 questions',()=>{
 const {r,questions}=simule(()=>true,{audio:true});
 assert.equal(questions.length,30);
 for(const d of r.domaines){assert.equal(d.niveau,3,d.nom);assert.deepEqual(questions.filter(x=>x.domaine===d.id).map(x=>x.bande),[0,0,1,1,2,2]);assert.equal(d.ok,6)}
});
test('comprend sa famille mais ne produit pas : profils séparés, même avec une oreille parfaite',()=>{
 const {r}=simule(a=>a.domaine==='ecoute',{audio:true});
 assert.equal(r.domaines.find(d=>d.id==='ecoute').niveau,3);
 assert.equal(r.domaines.find(d=>d.id==='expression').niveau,0);
 assert.equal(r.repere,0);
 assert.ok(r.lecons.every(id=>E.PAR[id].e<=1));
});
test('lacune de conjugaison : priorité aux erreurs, sans pénaliser les autres domaines',()=>{
 const {r}=simule(a=>a.domaine!=='conjugaison'||a.bande===0,{audio:true});
 const c=r.domaines.find(d=>d.id==='conjugaison');
 assert.equal(c.niveau,1);
 assert.equal(r.domaines.find(d=>d.id==='grammaire').niveau,3);
 assert.ok(r.lecons[0]&&E.PAR[r.lecons[0]].type==='C');
 assert.ok(c.erreurs.length>=2);
});
test('audio indisponible : non évalué et jamais compté comme une erreur',()=>{
 const {r}=simule(()=>true,{audio:true,perdu:true});
 const d=r.domaines.find(d=>d.id==='ecoute');
 assert.equal(d.niveau,null);assert.equal(d.nonEvalue,6);assert.deepEqual(d.erreurs,[]);
 assert.equal(r.questions,24);assert.equal(r.repere,3);
});
test('une écoute non lancée ne peut donner une preuve, même avec la bonne réponse',()=>{
 const p=P.cree({audio:()=>true});let a;
 while((a=P.suivant(p)).domaine!=='ecoute')P.repond(p,a.id,rep(a.q));
 assert.equal(P.repond(p,a.id,rep(a.q)),false);assert.equal(P.suivant(p),a);
 assert.equal(P.ecoute(p,a.id+1),false);
 assert.equal(P.repond(p,a.id,'',{passe:true}),true);
 assert.equal(p.domaines.find(d=>d.id==='ecoute').preuves.length,0);
});
test('identifiants : double-valider et réponse périmée ne changent rien',()=>{
 const p=P.cree(),a=P.suivant(p);
 assert.equal(P.repond(p,a.id,' '),false);
 assert.equal(P.repond(p,a.id,'a'.repeat(501)),false);
 assert.ok(P.repond(p,a.id,rep(a.q)));
 assert.equal(P.repond(p,a.id,rep(a.q)),false);
 const b=P.suivant(p);assert.notEqual(b.id,a.id);
 assert.equal(P.repond(p,a.id,rep(a.q)),false);
 assert.equal(P.compte(p),1);assert.equal(P.bilan(p),null);
});
test('pas de fuite entre diagnostics et le catalogue ne change pas',()=>{
 const avant=JSON.stringify(E.LECONS),a=P.cree(),q=P.suivant(a);
 P.repond(a,q.id,'',{passe:true});
 const b=P.cree();assert.equal(P.compte(b),0);assert.equal(b.vus.size,0);
 assert.equal(a.domaines[0].preuves.length,1);assert.equal(JSON.stringify(E.LECONS),avant);
});
test('production écrite : pas de QCM, d’indice à sélectionner ni de correction factice',()=>{
 const {questions}=simule(()=>true);
 for(const a of questions){
  assert.equal(a.q.sens,'dz');assert.ok(a.q.ok.length);assert.ok(a.q.lu.fr||a.q.lu.dz||a.q.lu.cue);
  assert.equal(a.q.lu.morceaux,undefined);assert.equal(a.q.lu.audio,undefined);
  if(a.domaine==='expression'){assert.equal(a.q.genre,'trad');assert.ok(a.q.ok[0].trim().split(/\s+/).length>=2)}
 }
});
test('30 parcours aléatoires : bornes, unicité, réponses du correcteur, recommandations valides',()=>{
 let graine=17;
 const r=()=>((graine=Math.imul(graine,1664525)+1013904223>>>0)/4294967296);
 for(let i=0;i<30;i++){
  const {p,r:b,questions}=simule(()=>r()<i/29,{audio:i%2===0});
  assert.equal(questions.length,p.limite);assert.ok(b.lecons.every(id=>E.PAR[id]));
  assert.equal(P.suivant(p),null);assert.ok(b.domaines.every(d=>d.niveau===null||d.niveau>=0&&d.niveau<=3));
 }
});
test('régression : les phrases avancées avec consigne française restent disponibles',()=>{
 for(let i=0;i<15;i++){
  const {p,r,questions}=simule(()=>true,{audio:true});
  assert.equal(questions.length,p.limite);
  const x=r.domaines.find(d=>d.id==='expression');assert.equal(x.niveau,3);assert.equal(x.n,6);
 }
});
