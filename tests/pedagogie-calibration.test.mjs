import test from 'node:test';
import assert from 'node:assert/strict';
import A from '../adaptation.js';
import K from '../suivi.js';
import E from '../exercices.js';
import P from '../positionnement.js';
import {alea} from './eleves.mjs';
const J='2027-01-01', T=Date.parse(J+'T12:00Z');
const repere={competences:{conjugaison:3,grammaire:3,vocabulaire:3,comprehension:3,expression:3},date:J};
const note=(w,id,genre,juste,t=T,jour=J,presque=false)=>K.noter(w,'#'+id,{juste,genre,presque},jour,t);
const profil=(w,niveau=repere)=>A.profil(w,J,{niveau});

test('écoute ratée : compréhension baisse, expression inchangée, même après rechargement',()=>{
 const w={};for(let i=0;i<6;i++)note(w,'nie','ecoute',false,T+i);
 const a=A.journal(w);assert.ok(a.every(x=>x.genre==='ecoute'&&!x.juste));
 const p=profil(JSON.parse(JSON.stringify(w))).competences;
 assert.equal(p.expression.niveau,3);assert.equal(p.expression.preuves,0);
 assert.ok(p.comprehension.niveau<2);assert.equal(p.comprehension.preuves,6);
});
test('choix raté, presque juste et oral auto-évalué gardent leur genre ; pas de preuve de production pour un QCM',()=>{
 const w={};note(w,'nie','choix',false,T);note(w,'nie','choix',false,T+1,J,true);note(w,'nie','oral',false,T+2);
 const a=A.journal(w);assert.deepEqual(a.map(x=>[x.genre,x.presque,x.oral]),[['choix',false,false],['choix',true,false],['oral',false,true]]);
 const seulementChoix={};for(let i=0;i<6;i++)note(seulementChoix,'nie','choix',false,T+i);
 assert.equal(profil(seulementChoix).competences.expression.preuves,0);
});
test('anciens échecs sans genre : ne sont plus interprétés comme des phrases à produire',()=>{
 const w={};for(let i=0;i<6;i++)note(w,'nie',undefined,false,T+i);
 assert.equal(A.journal(w)[0].genre,'');const p=profil(w).competences;
 assert.equal(p.expression.niveau,3);assert.equal(p.expression.preuves,0);assert.ok(p.grammaire.niveau<1);
});
test('nouveau test : anciennes réponses gardées dans les leçons, mais pas rejouées sur les domaines retestés',()=>{
 const w={};for(let d=1;d<=6;d++)for(let i=0;i<6;i++){const j=K.jour(J,-d);note(w,'pr-reg','trad',false,Date.parse(j+'T12:00Z')+i,j);}
 const n={competences:{conjugaison:3},date:J};const p=profil(w,n);
 assert.equal(p.competences.conjugaison.niveau,3);assert.equal(p.competences.conjugaison.preuves,0);assert.equal(p.competences.conjugaison.confiance,'supposée');
 assert.ok(p.competences.expression.preuves>0,'domaine non retesté');assert.equal(p.lecons['pr-reg'].preuve,1);assert.equal(p.essais,36);
 note(w,'pr-reg','trad',false,T+1);assert.ok(profil(w,n).competences.conjugaison.niveau<3);
});
test('retour après une pause : le test fait aujourd’hui n’est pas vieilli par les anciennes séances',()=>{
 const w={};for(let i=0;i<12;i++){const d=K.jour(J,-60+Math.floor(i/6));note(w,'nie','trad',true,Date.parse(d+'T12:00Z')+i,d)}
 const p=profil(w,repere);assert.ok(p.reprise);assert.equal(p.competences.grammaire.niveau,3);assert.ok(p.lecons.nie.reste<1);
});
test('heure exacte du bilan : réponses avant/après le même jour ; date seule : garde la journée',()=>{
 const w={};note(w,'pr-reg','trad',false,T-1000);note(w,'pr-reg','trad',false,T+1000);
 const n={...repere,horodatage:T};assert.equal(profil(w,n).competences.conjugaison.preuves,1);assert.equal(profil(w,repere).competences.conjugaison.preuves,2);
 // lireSauve ajoute l’horodatage déjà existant, sans changer l’archive.
 const s=P.cree({audio:()=>false});
 for(let a;(a=P.suivant(s));)P.repond(s,a.id,a.q.sens==='fr'?a.q.fr[0]:a.q.ok[0]);
 const archive=P.archive({},P.bilan(s),J,T);assert.ok(archive);assert.equal(P.lireSauve({[P.CLE]:archive},{avecHeure:true}).horodatage,T);assert.deepEqual(P.lireSauve({[P.CLE]:archive}),archive.bilan);assert.equal(archive.bilan.horodatage,undefined);
});
test('fusion entre appareils : types des échecs conservés, ordre et réapplication sans doublon',()=>{
 const a={},b={};note(a,'nie','ecoute',false,T-1000);note(b,'nie','trad',false,T+1000);
 const ab=K.fusion('#nie',a['#nie'],b['#nie']),ba=K.fusion('#nie',b['#nie'],a['#nie']);assert.deepEqual(ab,ba);assert.deepEqual(K.fusion('#nie',ab,ab),ab);
 assert.deepEqual(A.journal({'#nie':ab}).map(x=>x.genre),['ecoute','trad']);assert.equal(ab.o,0);assert.equal(ab.n,2);assert.equal(ab.b,0);
});
test('le moteur accumule les preuves en séance et ne double pas lors d’un rejugement',()=>{
 const h=alea(137);E.avecHasard(h);const s=A.ouvrir({w:{},auj:J,niveau:repere,hasard:h,taille:12});
 const q=s.prochaine(),x=s.repondre(q,{juste:false,code:'manque'});
 assert.ok(!x.perime);assert.ok(Object.values(s.profil.competences).some(v=>v.preuves>0));
 const r=s.rejuger(q);assert.ok(!r.perime);const apres=Object.values(s.profil.competences).reduce((a,c)=>a+c.preuves,0);assert.ok(apres<=2,`preuves ${apres}`);assert.ok(s.rejuger(q).perime);
 for(let i=0;i<4;i++){const x=s.prochaine();if(x)s.repondre(x,{juste:true})}assert.ok(Object.values(s.profil.competences).reduce((a,c)=>a+c.preuves,0)>apres);E.avecHasard(Math.random);
});
