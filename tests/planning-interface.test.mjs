import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import S from '../suivi.js';
import E from '../exercices.js';
import L from '../langue.js';
import M from '../methode.js';
import A from '../adaptation.js';
import T from '../positionnement.js';
const source=fs.readFileSync(new URL('../seance.js',import.meta.url),'utf8');
const DATE='2026-12-28';
const IDS=E.LECONS.map(l=>l.id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const seen=(d=DATE,b=1)=>({n:2,b,d,o:1,j:[DATE],g:['trad']});
const copy=o=>JSON.parse(JSON.stringify(o));
const fixture=(w={},real=false)=>{
 let state={w},date=DATE,planCalls=[],series=[],opened=[],dressed=0;
 const els={jour:{innerHTML:''}};
 const $=id=>els[id]??(els[id]={innerHTML:''});
 const K={...S,planSemaine(...args){planCalls.push(args[3]);return S.planSemaine(...args)}};
 const CAT={...E,serie(ids,nivs,opts){series.push(copy({ids,nivs}));return real?E.serie(ids,nivs,opts):ids.map(id=>({lecon:id,sens:'fr',genre:'trad'}))}};
 const EP={creer:()=>({clic:()=>0}),habille:x=>{dressed++;return x}};
 // Depuis l'intégration, c'est adaptation.js qui choisit les questions : on note ce que la séance lui demande, et il répond pour de vrai
 const AD={...A,ouvrir(x){if(x.seulement)series.push({ids:x.seulement.flatMap(a=>Array(a.type==='revision'?2:5).fill(a.id))});return A.ouvrir(x)}};
 const ctx=vm.createContext({WahAdaptation:AD,WahPositionnement:T,WahExercices:CAT,WahLangue:L,WahSuivi:K,WahCorrection:{},WahEpreuves:EP,METHODE:M});
 vm.runInContext(source,ctx);
 const o={$,esc,svg:()=>'',foot:()=>{},can:()=>false,muet:()=>false,sonActif:()=>false,muetB:()=>'<button data-muet=1>Je ne peux pas parler</button>',
 etat:()=>state,jour:()=>date,ouvre:q=>opened.push(q),
 garde:()=>{throw Error('ecriture prematurée')},gagne:()=>{throw Error('points prématurés')}};
 ctx.o=o;
 const seance=vm.runInContext('WahSeance.creer(o)',ctx);
 const click=(d,id='',Q=null)=>seance.clic(d,{id},Q);
 return {seance,click,opened,series,planCalls,html:()=>els.jour.innerHTML,render:()=>seance.dJour(),
  change:w=>{state={w}},date:d=>{date=d},dressed:()=>dressed};
};
const buttons=(html,attr)=>[...html.matchAll(/<button\b[^>]*>/gi)].map(m=>m[0]).filter(t=>t.includes(attr));
const attr=(tag,k)=>tag.match(new RegExp(k+'=["\\\']([^"\\\']*)["\\\']','i'))?.[1];
const active=h=>buttons(h,'data-plan-budget').filter(t=>attr(t,'aria-pressed')==='true').map(t=>attr(t,'data-plan-budget'));
const dates=h=>[...h.matchAll(/data-plan-date=["']([^"']+)["']/g)].map(m=>m[1]);
const planned=(w,b=10,date=DATE)=>S.planSemaine(w,E.LECONS,date,b);
const idsFor=p=>p.jours[0].activites.flatMap(a=>Array(a.type==='revision'?2:5).fill(a.id));

test('Interface : accueil conserve et sept jours visibles',()=>{
 const f=fixture();f.render();const h=f.html();
 assert.match(h,/Séance du jour/);assert.match(h,/id=["']seance["']/);
 assert.match(h,/planning/i);
 assert.deepEqual(dates(h),planned({}).jours.map(j=>j.date));
 for(const a of planned({}).jours.flatMap(j=>j.activites))assert.ok(h.includes(esc(E.PAR[a.id].t)),a.id);
 assert.deepEqual(active(h),['10']);
});
test('Interface : trois budgets accessibles et clic effectif',()=>{
 const f=fixture();f.render();
 assert.deepEqual(buttons(f.html(),'data-plan-budget').map(t=>attr(t,'data-plan-budget')),['5','10','15']);
 for(const b of [5,15,10]){
  const n=f.planCalls.length;assert.equal(f.click({planBudget:String(b)}),1);
  assert.ok(f.planCalls.length>n);assert.equal(f.planCalls.at(-1),b);assert.deepEqual(active(f.html()),[String(b)]);
 }
 assert.equal(f.opened.length,0);
});
test('Interface : budget modifie les vraies activites',()=>{
 const w=Object.fromEntries(IDS.slice(0,8).map(id=>['#'+id,seen()]));
 const f=fixture(w);f.render();f.click({planBudget:'5'});
 assert.equal(f.click({planLancer:''}),1);
 assert.deepEqual(f.series.at(-1).ids,idsFor(planned(w,5)));
 assert.equal(f.opened.length,1);
});
test('Interface : lancement du jour avec niveaux et moteur existant',()=>{
 const w={['#'+IDS[0]]:seen(DATE,4)};
 const f=fixture(w);f.render();assert.equal(f.click({planLancer:''}),1);
 assert.deepEqual(f.series.at(-1),{ids:idsFor(planned(w))});
 const Q=f.opened[0];assert.equal(Q.kind,'meth');assert.equal(Q.fait.length,0);assert.equal(Q.titre,'Planning du jour');
 // Toute la séance, question après question : seulement les leçons prévues, et le bon nombre
 const vues=[];for(let q=Q.ex[0];q;q=Q.moteur.prochaine()){vues.push(q.lecon);Q.moteur.repondre(q,{juste:true})}
 assert.equal(vues.length,7);assert.deepEqual([...new Set(vues)].sort(),[...new Set(idsFor(planned(w)))].sort());
 assert.equal(vues.filter(i=>i===IDS[0]).length,2);
});
test('Interface : pas d ouverture de seance vide',()=>{
 const w=Object.fromEntries(IDS.map(id=>['#'+id,seen('2027-01-20')]));
 const f=fixture(w);f.render();const h=f.html();
 for(const t of buttons(h,'data-plan-lancer'))assert.match(t,/\bdisabled\b/);
 assert.equal(f.click({planLancer:''}),1);assert.equal(f.series.length,0);assert.equal(f.opened.length,0);
 assert.equal(dates(h).length,7);
});
test('Interface : planning recalcule apres changement de compte',()=>{
 const f=fixture({['#'+IDS[0]]:seen()});f.render();
 const w=Object.fromEntries(IDS.map(id=>['#'+id,seen('2027-01-20')]));
 f.change(w);f.render();assert.equal(f.click({planLancer:''}),1);assert.equal(f.opened.length,0);
 f.change({});f.render();f.click({planLancer:''});
 assert.deepEqual(f.series.at(-1).ids,idsFor(planned({})));
});
test('Interface : bouton ancien apres changement de jour',()=>{
 const w={['#'+IDS[0]]:seen('2026-12-29')};
 const f=fixture(w);f.render();f.date('2026-12-29');f.click({planLancer:''});
 assert.deepEqual(f.series.at(-1).ids,idsFor(planned(w,10,'2026-12-29')));
});
test('Interface : budget invalide non applique',()=>{
 const f=fixture();f.render();
 for(const b of ['6','0','15x','<script>']){assert.equal(f.click({planBudget:b}),1);assert.deepEqual(active(f.html()),['10']);}
 assert.equal(f.opened.length,0);
});
test('Interface : reste affiche avec arriere de revisions',()=>{
 const w=Object.fromEntries(IDS.map(id=>['#'+id,seen()]));
 const f=fixture(w);f.render();f.click({planBudget:'5'});
 const p=planned(w,5);assert.ok(p.reste>0);
 const tag=f.html().match(/<[^>]+data-plan-reste=["'](\d+)["']/);
 assert.equal(Number(tag?.[1]),p.reste);
 assert.ok(f.html().includes(String(p.reste)));
});
test('Interface : rendu et lancement ne modifient pas la progression',()=>{
 const w={['#'+IDS[0]]:seen()};const old=JSON.stringify(w);
 const f=fixture(w);f.render();f.click({planBudget:'15'});f.click({planLancer:''});
 assert.equal(JSON.stringify(w),old);
});
test('Interface : bouton historique et actions non concernees conserves',()=>{
 const f=fixture();f.render();assert.equal(f.click({inconnu:''}),0);
 assert.equal(f.click({},'seance'),1);assert.equal(f.opened.length,1);assert.equal(f.opened[0].titre,'Séance du jour');
});
test('Interface : vrais exercices du catalogue sans son',()=>{
 const f=fixture({},true);f.render();f.click({planLancer:''});
 assert.equal(f.opened.length,1);assert.ok(f.opened[0].ex.length>0);
 assert.ok(f.opened[0].ex.every(q=>q.lecon===IDS[0]&&q.h&&q.ok.length));
});

test('Revue portage : le mode silencieux de main est conservé',()=>{
 const f=fixture();f.render();assert.match(f.html(),/data-muet=1/);
 f.click({planBudget:'15'});assert.match(f.html(),/data-muet=1/);
});
test('Revue portage : commandes du planning inactives pendant une séance',()=>{
 const f=fixture();f.render();
 f.click({planBudget:'5'},'',{kind:'meth'});f.click({planLancer:''},'',{kind:'meth'});
 assert.deepEqual(active(f.html()),['10']);assert.equal(f.opened.length,0);
});
test('Revue portage : le libellé est la vraie date civile, même en Amérique',()=>{
 const avant=process.env.TZ;
 try{
  process.env.TZ='Pacific/Honolulu';const f=fixture();f.render();
  assert.ok(f.html().includes('data-plan-date="2026-12-28"><h3>lundi 28 décembre</h3>'));
 }finally{if(avant===undefined)delete process.env.TZ;else process.env.TZ=avant}
});
