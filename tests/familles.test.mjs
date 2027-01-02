import test from 'node:test';
import assert from 'node:assert/strict';
import F from '../familles.js';
const {FAMILLES,MEMBRES,CARTES,nouvelle,demande,vue,choixIA}=F;
const id=(f,m)=>FAMILLES[f]+':'+MEMBRES[m], fam=c=>c.split(':')[0];
const copies=x=>structuredClone(x);
function gel(x){if(x&&typeof x==='object'){for(const v of Object.values(x))gel(v);Object.freeze(x)}return x}
// Deck is drawn from index 0. Fixtures partition all 42 cards; no magical cards.
function fixture(m0,m1,{g0=[],g1=[],premieres=[],tour=0}={}){
 const gagn=[g0,g1],retire=new Set([...m0,...m1,...gagn.flat().flatMap(f=>MEMBRES.map(m=>f+':'+m))]);
 const reste=CARTES.filter(c=>!retire.has(c)&&!premieres.includes(c));
 assert.ok(premieres.every(c=>!retire.has(c)&&CARTES.includes(c)));
 return{tour,mains:[m0,m1],pioche:[...premieres,...reste],gagnees:gagn,termine:false,gagnant:null,dernier:null};
}
function sain(p){
 const toutes=[...p.mains[0],...p.mains[1],...p.pioche,...p.gagnees.flat().flatMap(f=>MEMBRES.map(m=>f+':'+m))];
 assert.equal(toutes.length,42);assert.equal(new Set(toutes).size,42);
 assert.deepEqual([...toutes].sort(),[...CARTES].sort());
 assert.ok(p.mains.every(m=>FAMILLES.every(f=>m.filter(c=>fam(c)===f).length<6)));
 assert.equal(p.termine,p.gagnees.flat().length===7);
 if(p.termine){assert.equal(p.gagnant,p.gagnees[0].length>p.gagnees[1].length?0:1);assert.equal(p.pioche.length,0);assert.deepEqual(p.mains,[[],[]]);}
 else{assert.ok(p.mains[p.tour].length>0);assert.equal(p.gagnant,null);}
}
const erreur=(p,j,c,raison)=>{const a=copies(p),r=demande(gel(p),j,c);assert.equal(r.ok,false);assert.equal(r.raison,raison);assert.deepEqual(r.partie,a,'action invalide sans mutation');};
const joue=(p,j,c)=>{const a=copies(p),r=demande(gel(p),j,c);assert.equal(r.ok,true);assert.deepEqual(p,a);assert.notEqual(r.partie,p);sain(r.partie);return r.partie;};
test('Familles : 42 cartes originales et identifiants stables',()=>{
 assert.equal(FAMILLES.length,7);assert.equal(MEMBRES.length,6);
 assert.deepEqual(CARTES,FAMILLES.flatMap(f=>MEMBRES.map(m=>f+':'+m)));assert.equal(new Set(CARTES).size,42);
});
test('Familles : partie de départ déterministe, 6 cartes chacun et conservation',()=>{
 const p=nouvelle(413);sain(p);assert.deepEqual(p,nouvelle(413));assert.notDeepEqual(p,nouvelle(901));assert.equal(p.tour,0);assert.equal(p.dernier,null);assert.deepEqual(p.mains.map(m=>m.length),[6,6]);assert.equal(p.pioche.length,30);
});
test('Familles : génération sans partage d’état entre parties',()=>{
 const p=nouvelle(413),q=nouvelle(413);p.mains[0].pop();p.pioche.pop();assert.notDeepEqual(p,q);assert.equal(q.mains[0].length,6);assert.equal(q.pioche.length,30);
});
test('Familles : refuse un joueur hors tour',()=>erreur(fixture([id(0,0)],[id(0,1)]),1,id(0,0),'tour'));
test('Familles : refuse une carte inconnue',()=>erreur(fixture([id(0,0)],[id(0,1)]),0,'zzz','carte'));
test('Familles : refuse une carte déjà possédée',()=>erreur(fixture([id(0,0)],[id(0,1)]),0,id(0,0),'deja'));
test('Familles : ne peut demander une famille absente de sa main',()=>erreur(fixture([id(0,0)],[id(1,1)]),0,id(1,1),'famille'));
test('Familles : bonne demande, transfert exact et même tour',()=>{
 const c=id(0,1),p=fixture([id(0,0)],[c,id(1,0)]),q=joue(p,0,c);
 assert.deepEqual(q.mains[0],[id(0,0),c]);assert.deepEqual(q.mains[1],[id(1,0)]);assert.equal(q.tour,0);assert.deepEqual(q.pioche,p.pioche);assert.deepEqual(q.dernier,{joueur:0,carte:c,resultat:'recu'});
});
test('Familles : échec, pioche différente et tour adverse',()=>{
 const c=id(0,1),d=id(1,1),p=fixture([id(0,0)],[id(1,0)],{premieres:[d]}),q=joue(p,0,c);
 assert.deepEqual(q.mains[0],[id(0,0),d]);assert.equal(q.pioche.length,p.pioche.length-1);assert.equal(q.tour,1);assert.deepEqual(q.dernier,{joueur:0,carte:c,resultat:'pioche-autre'});
});
test('Familles : piocher la carte demandée permet de rejouer',()=>{
 const c=id(0,1),p=fixture([id(0,0)],[id(1,0)],{premieres:[c]}),q=joue(p,0,c);
 assert.equal(q.tour,0);assert.ok(q.mains[0].includes(c));assert.equal(q.dernier.resultat,'pioche-cible');
});
test('Familles : famille complète retirée et attribuée exactement une fois',()=>{
 const c=id(0,5),p=fixture(MEMBRES.slice(0,5).map((_,i)=>id(0,i)),[c,id(1,0)]),q=joue(p,0,c);
 assert.deepEqual(q.gagnees,[[FAMILLES[0]],[]]);assert.equal(q.mains[0].length,1);assert.ok(!q.mains[0].some(c=>fam(c)===FAMILLES[0]));assert.equal(q.tour,0);
});
test('Familles : remplir une main adverse vidée sans révéler la carte piochée',()=>{
 const c=id(0,1),d=id(1,1),p=fixture([id(0,0)],[c],{premieres:[d]}),q=joue(p,0,c);
 assert.deepEqual(q.mains[1],[d]);assert.equal(q.tour,0);assert.equal(q.pioche.length,p.pioche.length-1);assert.ok(!JSON.stringify(q.dernier).includes(d));
});
test('Familles : plusieurs familles gagnées, fin et vainqueur sans carte perdue',()=>{
 const g0=FAMILLES.slice(0,3),g1=FAMILLES.slice(3,6),c=id(6,5),p=fixture(MEMBRES.slice(0,5).map((_,i)=>id(6,i)),[c],{g0,g1});
 assert.equal(p.pioche.length,0);const q=joue(p,0,c);assert.equal(q.termine,true);assert.equal(q.gagnant,0);assert.equal(q.gagnees[0].length,4);erreur(q,0,c,'terminee');
});
test('Familles : seconde famille attribuée au joueur 1 en fin de partie',()=>{
 const p=fixture([id(6,5)],MEMBRES.slice(0,5).map((_,i)=>id(6,i)),{tour:1,g0:FAMILLES.slice(0,3),g1:FAMILLES.slice(3,6)});const q=joue(p,1,id(6,5));assert.equal(q.gagnant,1);assert.equal(q.gagnees[1].length,4);
});
test('Familles : vue limitée, aucune carte privée adverse ni contenu de pioche',()=>{
 const p=nouvelle(413);for(const j of [0,1]){
 const v=vue(gel(p),j);assert.deepEqual(Object.keys(v).sort(),['adversaire','dernier','gagnant','gagnees','joueur','main','pioche','termine','tour'].sort());
 assert.deepEqual(v.main,p.mains[j]);assert.equal(v.adversaire,p.mains[1-j].length);assert.equal(v.pioche,p.pioche.length);
 for(const c of [...p.mains[1-j],...p.pioche])assert.ok(!JSON.stringify(v).includes(c));
 assert.deepEqual(v.gagnees,p.gagnees);assert.equal(v.joueur,j);
 }});
test('Familles : vue détachée de la partie et de son dernier événement',()=>{
 const p=joue(fixture([id(0,0)],[id(0,1),id(1,0)]),0,id(0,1)),a=copies(p),v=vue(p,0);v.main.pop();v.gagnees[0].push('x');v.dernier.carte='x';assert.deepEqual(p,a);
});
test('Familles : IA choisit une demande légale depuis sa seule vue',()=>{
 for(let s=1;s<=12;s++){const p=nouvelle(s),v=vue(p,0),a=copies(v);for(const h of [()=>0,()=>.5,()=>.9999]){const c=choixIA(gel(v),h);assert.ok(CARTES.includes(c));assert.ok(v.main.some(x=>fam(x)===fam(c)));assert.ok(!v.main.includes(c));assert.equal(demande(p,0,c).ok,true);}assert.deepEqual(v,a);assert.equal(choixIA(vue(p,1),()=>0),null)}
});
test('Familles : 60 parties simulées jusqu’à la fin sans perte ni répétition de carte',()=>{
 for(let s=1;s<=60;s++){
  let p=nouvelle(s),g=s;const h=()=>((g=(Math.imul(g,1664525)+1013904223)>>>0)/4294967296);
  sain(p);for(let t=0;!p.termine&&t<600;t++){const c=choixIA(vue(p,p.tour),h);assert.ok(c,'demande absente');const r=demande(p,p.tour,c);assert.ok(r.ok,'demande invalide');p=r.partie;sain(p)}
  assert.ok(p.termine,'partie non terminée : '+s);assert.equal(choixIA(vue(p,p.tour),h),null);
 }
});
