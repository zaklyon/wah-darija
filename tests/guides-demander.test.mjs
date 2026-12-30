import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import D from '../guides-demander.js';
import P from '../guides-passe.js';
import M from '../methode.js';
import Th from '../themes.js';
import Cv from '../conversations.js';
import E from '../exercices.js';
import L from '../langue.js';
import C from '../correction.js';

const IDS=['fut','ordre','interdit','vouloir','avoir','nta3','v-sante','v-emotions','v-argent'],lis=f=>fs.readFileSync(new URL('../'+f,import.meta.url),'utf8');
// Lus par la vraie fonction de l'app, comme après l'intégration
const G=(()=>{const avant=new Set(Object.keys(M.GUIDES));Object.assign(M.GUIDES,D.GUIDES);try{return Object.fromEntries(IDS.map(id=>[id,E.guide(id)]))}finally{for(const k of Object.keys(M.GUIDES))if(!avant.has(k))delete M.GUIDES[k]}})();
const essais=IDS.flatMap(id=>G[id].essais.map((q,i)=>({q,id,n:id+'-'+(i+1)}))),phrases=IDS.flatMap(id=>[...G[id].comparaison,...G[id].etapes.flatMap(e=>e[2])].map(x=>[id,...x]));

test('les neuf leçons de l’étape 4, dans l’ordre : une situation, quatre comparaisons, trois étapes, quatre productions',()=>{assert.deepEqual(E.LECONS.filter(l=>l.e==3).map(l=>l.id),IDS);assert.deepEqual(Object.keys(D.GUIDES),IDS);
 for(const id of IDS){const g=D.GUIDES[id];assert.ok(g.situation.length>80&&g.repere.length>120,id);assert.equal(g.comparaison.length,4,id);assert.equal(g.etapes.length,3,id);assert.equal(g.essais.length,4,id);for(const[t,x,ex]of g.etapes){assert.ok(t&&x.length>80,id+' '+t);assert.ok(ex.length>=2)}assert.ok(g.surete.length>=5&&g.demander.length>=2,id)}
 for(const x of phrases){assert.equal(x.length,4);assert.ok(x.every(y=>typeof y=='string'&&y.trim()));assert.ok(C.estArabe(x[2])&&!C.estArabe(x[1]),x[1])}});
test('36 productions libres : consigne en situation, explication propre, au moins trois confusions nommées, aucun choix',()=>{assert.equal(essais.length,36);
 for(const{q,id,n}of essais){assert.equal(q.lecon,id);assert.equal(q.sens,'dz');assert.equal(q.genre,'trad');assert.ok(!q.choix&&!q.forme&&!q.tuiles,n);assert.match(q.lu.cue,/«.+»/);assert.ok(q.lu.cue.length>55,n);assert.ok(q.regle.length>50,n);assert.ok(q.voisins.length>=3,n+' '+q.voisins.length);assert.ok(q.voisins.every(v=>v.dit.length>12&&v.dz.length),n);assert.ok(q.ok.every(x=>x.length<=160),n);assert.ok(!C.darija('',q).juste&&!C.darija('zzz',q).juste)}
 assert.equal(new Set(essais.map(x=>x.q.lu.cue)).size,36);assert.equal(new Set(essais.map(x=>x.q.regle)).size,36);
 for(const{q,n}of essais)for(const o of q.ok)assert.ok(!C.plat(q.lu.cue).includes(C.plat(o)),n+' donne la réponse : '+o)});
test('toutes les formes acceptées passent, en lettres latines et en arabe',()=>{let k=0;for(const{q,n}of essais)for(const a of[...q.ok,q.ar]){const z=C.darija(a,q);assert.ok(z.juste,n+' : '+a+' → '+z.dit);k++}assert.ok(k>180,k+'')});
test('toutes les confusions prévues sont refusées, et reçoivent l’explication écrite pour elles',()=>{let k=0;for(const{q,n}of essais)for(const v of q.voisins)for(const d of v.dz){assert.ok(!C.darija(d,q).juste,n+' accepte : '+d);k++}assert.ok(k>250,k+'');
 const autres=[];for(const id of IDS)D.GUIDES[id].essais.forEach((x,i)=>{for(const[l,dit]of x[4])for(const d of l.split('|')){const q=G[id].essais[i],z=C.darija(d,q);
  // Une même forme peut dire « tu » et « elle » : l'une des deux explications convient. Un mot marocain a la sienne
  if(z.dit!=dit&&!/forme marocaine/.test(z.dit)&&!q.voisins.some(v=>v.dit==z.dit&&v.dz.includes(d)))autres.push(`${id}-${i+1} ${d} → ${z.dit}`)}});assert.deepEqual(autres,[])});
test('écritures courantes tolérées, autre personne refusée',()=>{const q=n=>essais.find(x=>x.n==n).q,oui=[['fut-1','ghedwa ghadi nrouh lsouk'],['fut-1','ghedwa nrou7 lel-souk'],['fut-3','ma ghadich nensaw lmefta7'],['ordre-1','ddkhol lel dar'],['ordre-4','arwa7i g3odi w chorbi latay'],['interdit-1','ma tensach lmefteh'],['vouloir-1','bghit nchrob kahwa'],['vouloir-3','ma nendjemch ndji lel-dar'],['avoir-2','3andki lmefta7 ?'],['nta3-1','hadi loto bouya'],['v-sante-3','snani youja3ouni w 3andi el-7emma'],['v-emotions-1','rani far7ana 3lakhater khouya ja'],['v-emotions-3','twahecht hanna'],['v-argent-4','sellefli alf dinar nrejje3houm lek ghedwa']],
 non=[['fut-1','ghedwa ghadi yrou7 lel-souk'],['ordre-2','koul m3a el-3ayla'],['ordre-3','chouf el-b7ar'],['interdit-2','ma tkhafch men el-kelb'],['interdit-3','7ellou el-bab'],['vouloir-2','bghit ndji m3a khouya'],['avoir-1','3andi el-waqt'],['avoir-3','bekri 3andna dar kbira'],['nta3-2','win rah el-mefta7 nta3i'],['v-sante-4','lazem trou7 3end et-tbib'],['v-argent-2','3andek es-serf nta3 alf']];
 for(const[n,r]of oui){const z=C.darija(r,q(n));assert.ok(z.juste,n+' : '+r+' → '+z.dit)}for(const[n,r]of non)assert.ok(!C.darija(r,q(n)).juste,n+' : '+r)});
// Ce que le reste du cours enseigne déjà, hors de ce module
const APPRIS=(()=>{const t=[];const v=x=>{if(typeof x=='string')t.push(x);else if(Array.isArray(x))x.forEach(v);else if(x&&typeof x=='object')Object.values(x).forEach(v)};v([M.L,M.GUIDES,Th,Cv,P.GUIDES,L.TABLES,L.SUJETS,L.ADJ,L.AFFAME,L.QUAND]);const S=new Set(t.flatMap(x=>C.mots(x.replace(/\|/g,' '))));for(const y of Object.values(L.V)){for(const f of[...y.past,...y.pres,...(y.imp||[])])for(const x of[...L.tous(f),L.simple(f),L.nier(f)])C.mots(x).forEach(m=>S.add(m));y.co.forEach(c=>C.mots(c[1]).forEach(m=>S.add(m)))}return S})();
test('chaque mot du cours est déjà enseigné, vient du moteur, ou est déclaré nouveau avec son niveau',()=>{const N=new Set(D.MOTS.flatMap(m=>C.mots(m[0].replace(/,/g,' ')))),inconnus=new Set(),racine=m=>[m,m.replace(/ch$/,''),m.replace(/(houm|ek)$/,''),m.replace(/ekch$/,''),m.replace(/ek$/,'ni')];
 for(const[t,d]of[...phrases.map(x=>[x[0],x[1]]),...essais.flatMap(({q,n})=>q.ok.map(o=>[n,o]))])for(const m of C.mots(d))if(!racine(m).some(r=>APPRIS.has(r)||N.has(r)))inconnus.add(t+' : '+m);
 assert.deepEqual([...inconnus],[]);for(const[m,f,k,s]of D.MOTS)assert.ok(m&&f&&'MOCR'.includes(k)&&s.length>10,m)});
test('le verbe s’accorde avec le sujet nommé, dans tous les exemples et tous les modèles',()=>{const F={};for(const v of Object.values(L.V))for(const t of['past','pres'])v[t].forEach((f,i)=>{for(const x of L.tous(f))(F[C.plat(x)]??=new Set()).add(i)});const RA=Object.fromEntries(L.RA.map((r,i)=>[r,i]));let vus=0;
 const verifie=(d,ou)=>{const m=C.mots(d);for(const[,s,,p]of L.SUJETS){const k=C.mots(s).at(-1),i=m.indexOf(k);if(i<0||C.mots(s).length>1)continue;let j=i+1;while(['ma','ghadi','mazal'].includes(m[j]))j++;const w=(m[j]||'').replace(/(?<=..)ch$/,'');if(w in RA){assert.equal(RA[w],p,ou+' : '+d);vus++}else if(F[w]){assert.ok(F[w].has(p),ou+' : '+d+' ('+w+')');vus++}}};
 for(const[id,d]of phrases)verifie(d,id);for(const{q,n}of essais)q.ok.forEach(o=>verifie(o,n));assert.ok(vus>=20,vus+'')});
test('chaque leçon dit ce qui est relevé, construit ou à valider, avec des références plausibles',()=>{const N={M:/^Moscoso García 2021, Mostaganem, § 2/,O:/^(Guerrero 2015, Oran, § |CORVAM)/,C:/.{8}/,R:/.{8}/};let m=0,r=0;for(const id of IDS){const s=D.GUIDES[id].surete;for(const[f,n,x]of s){assert.ok(N[n]?.test(x),id+' : '+f+' '+x);if(n=='M')m++;if(n=='R')r++}assert.ok(s.some(x=>x[1]=='R'),id+' : rien à valider ?');assert.ok(D.GUIDES[id].demander.some(q=>q[2]),id);
  if(/Mostaganem/.test(JSON.stringify([D.GUIDES[id].repere,D.GUIDES[id].etapes])))assert.ok(s.some(x=>x[1]=='M'),id)}assert.ok(m>=30&&r>=20,m+' '+r)});
test('la fiche de relecture est à jour, sa partie A ne montre aucun modèle, et elle liste tout ce qui est à valider',async()=>{const{fiche}=await import('../outils/relecture-demander.mjs'),f=lis('docs/relecture-demander.md');assert.equal(f,fiche(),'relancer : node outils/relecture-demander.mjs');const A=f.slice(f.indexOf('## A.'),f.indexOf('## B.'));for(const{q,n}of essais){assert.ok(!C.plat(A).includes(C.plat(q.ok[0])),n);assert.ok(f.includes(q.ok[0]),n)}for(const id of IDS)for(const[x,k]of D.GUIDES[id].surete)if(k=='R')assert.ok(f.slice(f.indexOf('### À valider'),f.indexOf('### Les questions\n')).includes(x),x)});
test('chargé dans la page : s’ajoute aux cours existants sans rien changer d’autre, et l’écran sait l’afficher',()=>{const c=vm.createContext({});for(const f of['langue','lexique','correction','methode','themes','conversations','choix','exercices','guides-passe'])vm.runInContext(lis(f+'.js'),c);const etat='JSON.stringify([METHODE.L,METHODE.GUIDES,WahLangue.V,WahExercices.LECONS])',avant=vm.runInContext(etat,c),n=vm.runInContext('Object.keys(METHODE.GUIDES).length',c);vm.runInContext(lis('guides-demander.js'),c);assert.equal(vm.runInContext('Object.keys(METHODE.GUIDES).length',c),n+9);
 for(const id of IDS){assert.equal(vm.runInContext(`WahExercices.guide('${id}').essais.length`,c),4);assert.equal(P.deroule(D.GUIDES[id],{esc:x=>x,exemples:x=>''}).split('<h3>').length-1,3)}
 vm.runInContext(`for(const k of ${JSON.stringify(IDS)})delete METHODE.GUIDES[k]`,c);assert.equal(vm.runInContext(etat,c),avant);assert.ok(IDS.every(id=>!(id in P.GUIDES)));
 assert.doesNotMatch(lis('guides-demander.js').replace(/^\s*\/\/.*$/gm,''),/localStorage|sessionStorage|indexedDB|fetch\(|WahSuivi|WahEtat|WahSynchro|WahMemoire|WahAdaptation|document\./)});

test('revue : vouloir avec ou sans rani, personne du second verbe et retours en t-',()=>{
 const simple=G.vouloir.essais[0],deux=G.vouloir.essais[1];
 for(const a of ['baghi nechrob qahwa','baghya nechrob qahwa'])assert.ok(C.darija(a,simple).juste,a);
 for(const a of ['baghi khouya ydji m3aya','baghya khouya ydji m3aya'])assert.ok(C.darija(a,deux).juste,a);
 assert.ok(!C.darija('baghi khouya ndji m3aya',deux).juste);
 assert.match(C.darija('khellini tkhelles el-7sab',G['v-argent'].essais[2]).dit,/tu paies ou elle paie/);
 assert.match(C.darija('sellef li alf dinar trejje3houm lek ghedwa',G['v-argent'].essais[3]).dit,/tu rends ou elle rend/);
 assert.match(G.interdit.essais[0].ar,/تنساش/);
});
test('le vrai index charge les trois séries de cours ; cache et CI comprennent la suite demander',()=>{
 const html=lis('index.html'),sw=lis('sw.js');
 assert.match(html,/<script src="guides-passe\.js\?v=(\d+)"><\/script><script src="guides-demander\.js\?v=\1"><\/script>/);
 assert.match(sw,/'guides-passe\.js','guides-demander\.js'/);
 assert.equal(sw.match(/const C='wah-(\d+)'/)[1],html.match(/guides-demander\.js\?v=(\d+)/)[1]);
 for(const f of ['tests','safari'])assert.match(lis('.github/workflows/'+f+'.yml'),/npm run guides:demander/);
});
