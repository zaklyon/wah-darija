import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import K from '../suivi.js';
import E from '../exercices.js';
import L from '../langue.js';
import C from '../carnet.js';
import M from '../methode.js';
import A from '../adaptation.js';
import T from '../positionnement.js';
const t=Date.UTC(2026,11,28),esc=s=>String(s).replace(/[&<>"']/g,x=>'&#'+x.charCodeAt(0)+';');
function fixture(){
 let state={w:{}};const opened=[];
 const ctx=vm.createContext({WahAdaptation:A,WahPositionnement:T,WahSuivi:K,WahExercices:E,WahLangue:L,WahCorrection:{},WahCarnet:C,METHODE:M,WahEpreuves:{creer:()=>({clic:()=>0}),habille:x=>x}});
 vm.runInContext(fs.readFileSync(new URL('../seance.js',import.meta.url),'utf8')+'\nthis.Seance=WahSeance;',ctx);
 const ui=ctx.Seance.creer({esc,etat:()=>state,jour:()=>t,can:()=>false,muet:()=>false,sonActif:()=>false,ouvre:q=>opened.push(q),garde:()=>assert.fail('écriture'),gagne:()=>assert.fail('gain')});
 return {ui,opened,get w(){return state.w},change:()=>{state={w:{}}}};
}
test('Réviser : carnet unique, tri et boutons du vrai parcours, sans écriture',()=>{
 const f=fixture();K.erreur(f.w,'genre','masculin',t);for(let i=0;i<3;i++)K.erreur(f.w,'negation','ma … ch',t+i);
 const before=JSON.stringify(f.w),h=f.ui.revise();
 assert.equal(h.match(/Carnet d’erreurs/g).length,1);assert.match(h,/data-cible="negation"/);assert.match(h,/data-cible="genre"/);assert.ok(h.indexOf('data-cible="negation"')<h.indexOf('data-cible="genre"'));assert.doesNotMatch(h,/Ce que tu confonds/);assert.equal(JSON.stringify(f.w),before);
 assert.equal(f.ui.clic({cible:'negation'},{},null),1);assert.equal(f.opened.length,1);const q=f.opened[0];assert.equal(q.kind,'meth');assert.equal(q.titre,K.NOMS.negation);assert.ok(q.ex.length);assert.ok(q.ex.every(x=>['nie','pasencore','ra'].includes(x.lecon)));assert.equal(JSON.stringify(f.w),before);
});
test('Un ancien bouton ne lance rien après un changement de compte, ni pour un code inconnu',()=>{
 const f=fixture();K.erreur(f.w,'genre','masculin',t);assert.match(f.ui.revise(),/data-cible="genre"/);f.change();
 for(const cible of ['genre','__proto__','inconnu',''])assert.equal(f.ui.clic({cible},{},null),1);
 assert.equal(f.opened.length,0);assert.match(f.ui.revise(),/Aucune erreur à revoir/);
});
test('Toutes les catégories reconnues ouvrent de vrais exercices',()=>{
 for(const code of Object.keys(K.NOMS)){const f=fixture();K.erreur(f.w,code,'détail',t);const before=JSON.stringify(f.w);
 f.ui.clic({cible:code},{},null);assert.equal(f.opened.length,1,code);assert.ok(f.opened[0].ex.length,code);assert.ok(f.opened[0].ex.every(x=>E.PAR[x.lecon]),code);assert.equal(JSON.stringify(f.w),before)}
});
