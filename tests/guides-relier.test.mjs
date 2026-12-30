import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import R from '../guides-relier.js';
import D from '../guides-demander.js';
import P from '../guides-passe.js';
import M from '../methode.js';
import Th from '../themes.js';
import Cv from '../conversations.js';
import E from '../exercices.js';
import L from '../langue.js';
import C from '../correction.js';

const IDS=['objet','datif','prep','lli','comparer','relier','pluriel','participe','v-amis','v-expressions','v-algerie'],lis=f=>fs.readFileSync(new URL('../'+f,import.meta.url),'utf8');
// Lus par la vraie fonction de l'app, comme dans la page
const G=(()=>{const avant=new Set(Object.keys(M.GUIDES));Object.assign(M.GUIDES,R.GUIDES);try{return Object.fromEntries(IDS.map(id=>[id,E.guide(id)]))}finally{for(const k of Object.keys(M.GUIDES))if(!avant.has(k))delete M.GUIDES[k]}})();
const essais=IDS.flatMap(id=>G[id].essais.map((q,i)=>({q,id,n:id+'-'+(i+1)})));
const phrases=IDS.flatMap(id=>[...R.GUIDES[id].comparaison,...R.GUIDES[id].etapes.slice(0,3).flatMap(e=>e[2]),...R.GUIDES[id].dialogue.l.map(x=>x.slice(1))].map(x=>[id,...x]));

test('les onze leçons des étapes 5 et 6, dans l’ordre : situation, quatre comparaisons, trois étapes, un dialogue, cinq productions',()=>{assert.deepEqual(E.LECONS.filter(l=>l.e>=4).map(l=>l.id),IDS);assert.deepEqual(Object.keys(R.GUIDES),IDS);
 for(const id of IDS){const g=R.GUIDES[id];assert.ok(g.situation.length>80&&g.repere.length>120,id);assert.equal(g.comparaison.length,4,id);assert.equal(g.etapes.length,4,id);assert.equal(g.essais.length,5,id);for(const[t,x,ex]of g.etapes){assert.ok(t&&x.length>70,id+' '+t);assert.ok(ex.length>=2)}assert.ok(g.surete.length>=5&&g.demander.length>=2,id)}
 for(const x of phrases){assert.equal(x.length,4);assert.ok(x.every(y=>typeof y=='string'&&y.trim()));assert.ok(C.estArabe(x[2])&&!C.estArabe(x[1]),x[1])}});
test('un dialogue par cours : deux personnes qui se répondent, une consigne d’écoute, et l’affichage du site sans le modifier',()=>{for(const id of IDS){const g=R.GUIDES[id],d=g.dialogue,q=d.l.map(x=>x[0]);assert.equal(new Set(q).size,2,id);assert.ok(d.l.length>=6,id);q.forEach((x,i)=>assert.ok(!i||x!=q[i-1],id+' : deux répliques de suite'));assert.ok(d.avant.length>70,id);
  const[t,x,ex]=g.etapes[3];assert.match(t,/^Une conversation/);assert.equal(ex.length,d.l.length);
  // Le nom s'affiche devant la réplique, mais jamais dans le texte arabe : c'est lui qui retrouve la voix
  ex.forEach(([dz,ar],i)=>{assert.ok(dz.startsWith(d.l[i][0])&&dz.endsWith(d.l[i][1]));assert.equal(ar,d.l[i][2])});
  assert.equal(P.deroule(g,{esc:x=>x,exemples:x=>x.map(y=>y[0]).join('')}).split('<h3>').length-1,4)}});
test('55 productions libres : consigne en situation, explication propre, au moins trois confusions nommées, aucun choix',()=>{assert.equal(essais.length,55);
 for(const{q,id,n}of essais){assert.equal(q.lecon,id);assert.equal(q.sens,'dz');assert.equal(q.genre,'trad');assert.ok(!q.choix&&!q.forme&&!q.tuiles,n);assert.match(q.lu.cue,/«.+»/);assert.ok(q.lu.cue.length>55,n);assert.ok(q.regle.length>50,n);assert.ok(q.voisins.length>=3,n+' '+q.voisins.length);assert.ok(q.voisins.every(v=>v.dit.length>12&&v.dz.length),n);assert.ok(q.ok.every(x=>x.length<=160),n);assert.ok(!C.darija('',q).juste&&!C.darija('zzz',q).juste)}
 assert.equal(new Set(essais.map(x=>x.q.lu.cue)).size,55);assert.equal(new Set(essais.map(x=>x.q.regle)).size,55);
 for(const{q,n}of essais)for(const o of q.ok)assert.ok(!C.plat(q.lu.cue).includes(C.plat(o)),n+' donne la réponse : '+o)});
test('chaque cours fait réutiliser une étape précédente, puis comprendre une réplique en darija pour y répondre',()=>{for(const id of IDS){const e=R.GUIDES[id].essais;assert.ok(e.some(y=>/^Réutilise/.test(y[0])),id+' : pas de réemploi');
  // La cinquième consigne cite une réplique en darija, sans la traduire
  const c=e[4][0],m=c.match(/«\u00a0([^»]+?)\u00a0»/);assert.ok(m,id);assert.ok(C.mots(m[1]).some(w=>/[37]/.test(w)||/^(win|chkoun|chta|lazem|latay|khir)$/.test(w)),id+' : '+m[1]);assert.match(c,/Réponds|Dis d’accord/,id)}});
test('toutes les formes acceptées passent, en lettres latines et en arabe',()=>{let k=0;for(const{q,n}of essais)for(const a of[...q.ok,q.ar]){const z=C.darija(a,q);assert.ok(z.juste,n+' : '+a+' → '+z.dit);k++}assert.ok(k>350,k+'')});
test('toutes les confusions prévues sont refusées, et reçoivent l’explication écrite pour elles',()=>{let k=0;const autres=[];for(const id of IDS)R.GUIDES[id].essais.forEach((x,i)=>{for(const[l,dit]of x[4])for(const d of l.split('|')){const z=C.darija(d,G[id].essais[i]);k++;assert.ok(!z.juste,`${id}-${i+1} accepte : ${d}`);if(z.dit!=dit)autres.push(`${id}-${i+1} ${d} → ${z.dit}`)}});assert.deepEqual(autres,[]);assert.ok(k>=220,k+'')});
test('écritures courantes tolérées, autre personne ou autre sens refusés',()=>{const q=n=>essais.find(x=>x.n==n).q,oui=[['objet-1','cheftah fe souk'],['objet-3','ma lkitahch'],['datif-1','chrit lkoum lhout'],['datif-3','3tini mefteh ed dar'],['prep-3','yemma tkhemem fik'],['lli-1','er-rajel lli ja lbare7 3ammi'],['lli-1','er-radjel li dja el-bare7 3ammi'],['comparer-2','tahder khir menni'],['relier-2','ila jit ghedwa 3ayet li'],['pluriel-3','g3adna youmin 3end khalti'],['v-amis-3','hki li wach sra'],['v-expressions-2','balek mayjich'],['v-algerie-1','lma maqtou3 men es-sbah']],
 non=[['objet-4','s7abi djaw w bouya chafhom khouya'],['datif-1','chrit li el-7out'],['prep-1','arwa7 m3akoum rana goddam el-qahwa'],['lli-3','nta lli teyyebt el-3cha'],['comparer-1','khouya sgher menni'],['relier-3','loukan 3andek el-waqt nsafer m3a el-3ayla'],['pluriel-1','3andi telt wlad w zouj bnat'],['participe-4','ki 3ayyett li khouya ragued'],['v-amis-4','stennah goddam el-qahwa rani djay'],['v-expressions-1','aya nrou7ou el-kar meqtou3'],['v-algerie-2','ro7t lel-banka bessa7 nsit el-wraq']],dits=[];
 for(const[n,r]of oui){const z=C.darija(r,q(n));if(!z.juste)dits.push(n+' refuse : '+r+' → '+z.dit)}for(const[n,r]of non)if(C.darija(r,q(n)).juste)dits.push(n+' accepte : '+r);assert.deepEqual(dits,[])});
// Ce que le reste du cours enseigne déjà, hors de ce module
const APPRIS=(()=>{const t=[];const v=x=>{if(typeof x=='string')t.push(x);else if(Array.isArray(x))x.forEach(v);else if(x&&typeof x=='object')Object.values(x).forEach(v)};v([M.L,M.GUIDES,Th,Cv,P.GUIDES,D.GUIDES,D.MOTS.map(m=>m[0]),L.TABLES,L.SUJETS,L.ADJ,L.AFFAME,L.QUAND]);const S=new Set(t.flatMap(x=>C.mots(x.replace(/\|/g,' '))));for(const y of Object.values(L.V)){for(const f of[...y.past,...y.pres,...(y.imp||[])])for(const x of[...L.tous(f),L.simple(f),L.nier(f)])C.mots(x).forEach(m=>S.add(m));y.co.forEach(c=>C.mots(c[1]).forEach(m=>S.add(m)))}return S})();
test('chaque mot est déjà enseigné, est un mot connu suivi d’un pronom, ou est déclaré nouveau avec son niveau',()=>{const N=new Set(R.MOTS.flatMap(m=>C.mots(m[0].replace(/,/g,' ')))),noms=new Set(['mourad']),sait=m=>APPRIS.has(m)||N.has(m),inconnus=new Set();
 // khalti, khaltek ; chrit, chritha ; lqitah, lqitahch ; b3et, b3etli
 const connu=m=>{const s=m.replace(/(?<=...)ch$/,'');return[m,s].some(x=>sait(x)||['ah','ha','houm','h','ek','li','lah'].some(p=>x.endsWith(p)&&x.length-p.length>2&&(sait(x.slice(0,-p.length))||p=='ek'&&sait(x.slice(0,-2)+'i'))))};
 for(const[t,d]of[...phrases.map(x=>[x[0],x[1]]),...essais.flatMap(({q,n})=>q.ok.map(o=>[n,o]))])for(const m of C.mots(d))if(!connu(m)&&!noms.has(m))inconnus.add(t+' : '+m);
 assert.deepEqual([...inconnus],[]);for(const[m,f,k,s]of R.MOTS)assert.ok(m&&f&&'MOCR'.includes(k)&&s.length>10,m)});
test('le verbe s’accorde avec le sujet nommé, dans tous les exemples, dialogues et modèles',()=>{const F={};for(const v of Object.values(L.V))for(const t of['past','pres'])v[t].forEach((f,i)=>{for(const x of L.tous(f))(F[C.plat(x)]??=new Set()).add(i)});const RA=Object.fromEntries(L.RA.map((r,i)=>[r,i]));let vus=0;
 // Une ponctuation sépare : dans « Rani djay, yemma. Rani f el-kar », on parle à sa mère, elle n'est pas le sujet
 const verifie=(t,ou)=>{for(const d of t.split(/[.,;:!?]/)){const m=C.mots(d);for(const[,s,,p]of L.SUJETS){const k=C.mots(s).at(-1),i=m.indexOf(k);if(i<0||C.mots(s).length>1)continue;let j=i+1;while(['ma','ghadi','mazal'].includes(m[j]))j++;const w=(m[j]||'').replace(/(?<=..)ch$/,'');if(w in RA){assert.equal(RA[w],p,ou+' : '+d);vus++}else if(F[w]){assert.ok(F[w].has(p),ou+' : '+d+' ('+w+')');vus++}}}};
 for(const[id,d]of phrases)verifie(d,id);for(const{q,n}of essais)q.ok.forEach(o=>verifie(o,n));assert.ok(vus>=20,vus+'')});
test('chaque leçon dit ce qui est relevé, construit ou à valider, avec des références précises',()=>{const N={M:/^Moscoso García 2021, Mostaganem, (§ 2|annexe, p\. (19|20|21|23))/,O:/^CORVAM/,C:/.{8}/,R:/.{8}/};let m=0,r=0;for(const id of IDS){const s=R.GUIDES[id].surete;for(const[f,n,x]of s){assert.ok(N[n]?.test(x),id+' : '+f+' '+x);if(n=='M')m++;if(n=='R')r++}assert.ok(s.some(x=>x[1]=='R'),id+' : rien à valider ?');assert.ok(R.GUIDES[id].demander.some(q=>q[2]),id);
  if(/Mostaganem/.test(JSON.stringify([R.GUIDES[id].repere,R.GUIDES[id].etapes])))assert.ok(s.some(x=>x[1]=='M'),id)}assert.ok(m>=55&&r>=25,m+' '+r);
 // Vérifié dans l'étude : goddam y est relevé pour « avant », pas pour « devant » ; sa femme s'y dit avec -ou
 const n=(id,d)=>R.GUIDES[id].surete.find(x=>x[0].startsWith(d))[1];assert.equal(n('prep','goddam'),'R');assert.equal(n('lli','martah'),'R')});
test('la fiche de relecture est à jour, sa partie A ne montre aucun modèle, et elle liste tout ce qui est à valider',async()=>{const{fiche}=await import('../outils/relecture-relier.mjs'),f=lis('docs/relecture-relier.md');assert.equal(f,fiche(),'relancer : node outils/relecture-relier.mjs');const A=f.slice(f.indexOf('## A.'),f.indexOf('## B.'));for(const{q,n}of essais){assert.ok(!C.plat(A).includes(C.plat(q.ok[0])),n);assert.ok(f.includes(q.ok[0]),n)}for(const id of IDS){assert.ok(f.includes('**Dialogue : '+R.GUIDES[id].dialogue.t));for(const[x,k]of R.GUIDES[id].surete)if(k=='R')assert.ok(f.slice(f.indexOf('### À valider'),f.indexOf('### Les questions\n')).includes(x),x)}});
test('chargé dans la page : les 46 leçons ont leur cours, et rien d’autre ne change',()=>{const c=vm.createContext({});for(const f of['langue','lexique','correction','methode','themes','conversations','choix','exercices','guides-passe','guides-demander'])vm.runInContext(lis(f+'.js'),c);const etat='JSON.stringify([METHODE.L,METHODE.GUIDES,WahLangue.V,WahExercices.LECONS])',avant=vm.runInContext(etat,c);assert.equal(vm.runInContext('Object.keys(METHODE.GUIDES).length',c),35);vm.runInContext(lis('guides-relier.js'),c);assert.equal(vm.runInContext('WahExercices.LECONS.filter(l=>WahExercices.guide(l.id)).length',c),46);
 vm.runInContext(`for(const k of ${JSON.stringify(IDS)})delete METHODE.GUIDES[k]`,c);assert.equal(vm.runInContext(etat,c),avant);
 assert.doesNotMatch(lis('guides-relier.js').replace(/^\s*\/\/.*$/gm,''),/localStorage|sessionStorage|indexedDB|fetch\(|WahSuivi|WahEtat|WahSynchro|WahMemoire|WahAdaptation|document\./)});
test('le vrai index charge les quatre séries de cours ; cache et CI comprennent la suite relier',()=>{const html=lis('index.html'),sw=lis('sw.js');
 assert.match(html,/<script src="guides-demander\.js\?v=(\d+)"><\/script><script src="guides-relier\.js\?v=\1"><\/script>/);assert.match(sw,/'guides-demander\.js','guides-relier\.js'/);assert.equal(sw.match(/const C='wah-(\d+)'/)[1],html.match(/guides-relier\.js\?v=(\d+)/)[1]);
 for(const f of['tests','safari'])assert.match(lis('.github/workflows/'+f+'.yml'),/npm run guides:relier/);assert.equal(JSON.parse(lis('package.json')).scripts['guides:relier'],'node tests/guides-relier-navigateur.mjs')});
test('les pronoms sont expliqués dans le point de vue du locuteur, et lli indéfini reste une variante à valider',()=>{
 assert.match(R.GUIDES.objet.etapes[1][1],/me voit, je dis -ni.*te voit, je dis -ek/);
 const exp=Object.fromEntries(R.GUIDES.objet.essais[1][4]);assert.match(exp['ta3refni tekhdem m3aya'],/elle me connaît/);assert.match(exp['na3refha nekhdem m3aha'],/je travaille/);
 assert.match(Object.fromEntries(R.GUIDES.datif.essais[2][4])['na3tik mefta7 ed-dar'],/je te donne/);
 assert.ok(C.darija('3andi khouya lli saken f wahran',G.lli.essais[3]).juste);
 assert.equal(R.GUIDES.lli.surete.find(x=>x[0].includes('sans lli'))[1],'R');
});
