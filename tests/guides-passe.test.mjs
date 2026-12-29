import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import P from '../guides-passe.js';
import M from '../methode.js';
import E from '../exercices.js';
import L from '../langue.js';
import C from '../correction.js';

const IDS=['pa-reg','pa-creux','pa-fin','pa-long','pasencore','impf','raconter','v-transports','v-travail'],lis=f=>fs.readFileSync(new URL('../'+f,import.meta.url),'utf8');
// Les neuf cours, lus par la vraie fonction de l'app, comme après l'intégration
const guides=()=>{const avant={...M.GUIDES};Object.assign(M.GUIDES,P.GUIDES);try{return Object.fromEntries(IDS.map(id=>[id,E.guide(id)]))}finally{for(const k of Object.keys(M.GUIDES))if(!avant[k])delete M.GUIDES[k]}};
const G=guides(),essais=IDS.flatMap(id=>G[id].essais.map((q,i)=>({q,id,n:id+'-'+(i+1)}))),phrases=IDS.flatMap(id=>[...G[id].comparaison,...G[id].etapes.flatMap(e=>e[2])].map(x=>[id,...x]));

test('les neuf leçons de l’étape 3, dans l’ordre, toutes complètes',()=>{assert.deepEqual(E.LECONS.filter(l=>l.e==2).map(l=>l.id),IDS);assert.deepEqual(Object.keys(P.GUIDES),IDS);
 for(const id of IDS){const g=P.GUIDES[id];assert.ok(g.situation.length>60&&g.repere.length>100,id);assert.equal(g.comparaison.length,4,id);assert.equal(g.etapes.length,3,id);for(const[t,x,ex]of g.etapes){assert.ok(t&&x.length>80,id+' '+t);assert.ok(ex.length>=2)}assert.ok(g.surete.length>=4&&g.demander.length>=1,id)}
 for(const x of phrases){assert.equal(x.length,4);assert.ok(x.every(y=>typeof y=='string'&&y.trim()),x.join());assert.ok(C.estArabe(x[2]),x[2]);assert.ok(!C.estArabe(x[1]))}});
test('chaque cours oppose le présent, ou l’état actuel, au passé',()=>{// Au moins deux lignes au passé et une au présent, reconnues avec les formes du moteur
 const F=t=>new Set(Object.values(L.V).flatMap(v=>v[t]).map(C.plat)),pas=F('past'),pre=F('pres'),mots=s=>C.mots(s).map(m=>m.replace(/ch$/,''));for(const id of IDS){const l=P.GUIDES[id].comparaison.map(x=>mots(x[0])),a=l.filter(m=>m.some(x=>pas.has(x))),b=l.filter(m=>m.some(x=>pre.has(x)||/^(rani|rah|raha)$/.test(x)));assert.ok(a.length>=2,id+' passé');if(id!='pasencore')assert.ok(b.length>=1,id+' présent')}});
test('36 productions libres : une consigne en situation, une explication, plusieurs confusions nommées, aucun choix proposé',()=>{assert.equal(essais.length,36);
 for(const{q,id,n}of essais){assert.equal(q.lecon,id);assert.equal(q.sens,'dz');assert.equal(q.genre,'trad');assert.ok(!q.choix&&!q.forme&&!q.tuiles,n);assert.match(q.lu.cue,/«.+»/);assert.ok(q.lu.cue.length>45,n);assert.ok(q.regle.length>40,n);assert.ok(q.voisins.length>=3,n+' '+q.voisins.length);assert.ok(q.voisins.every(v=>v.dit.length>15&&v.dz.length),n);assert.ok(!C.darija('',q).juste);assert.ok(!C.darija('zzz',q).juste)}
 assert.equal(new Set(essais.map(x=>x.q.lu.cue)).size,36);assert.ok(essais.filter(x=>/ (w|bessa7|men ba3d|ki|qbel|melli|belli) /.test(' '+x.q.ok[0]+' ')).length>=12,'des phrases qui relient deux faits')});
test('la consigne ne donne jamais la réponse',()=>{for(const{q,n}of essais)for(const o of q.ok)assert.ok(!C.plat(q.lu.cue).includes(C.plat(o)),n+' : '+o)});
test('toutes les formes acceptées passent, en lettres latines et en arabe',()=>{let k=0;for(const{q,n}of essais)for(const a of[...q.ok,q.ar]){const z=C.darija(a,q);assert.ok(z.juste,n+' : '+a+' → '+z.dit);k++}assert.ok(k>200,k+'')});
test('toutes les confusions prévues sont refusées, avec leur explication',()=>{let k=0;for(const{q,n}of essais)for(const v of q.voisins)for(const d of v.dz){const z=C.darija(d,q);assert.ok(!z.juste,n+' accepte : '+d);k++}assert.ok(k>300,k+'')
 // Les confusions écrites pour cette phrase donnent bien l'explication écrite pour elle
 for(const id of IDS)P.GUIDES[id].essais.forEach((x,i)=>{const q=G[id].essais[i];for(const[l,dit]of x[4])for(const d of l.split('|')){const z=C.darija(d,q);assert.ok(z.dit,id+' '+d)}})});
test('à l’écrit, on tolère les façons courantes d’écrire, pas une autre personne',()=>{const q=(id,i)=>G[id].essais[i-1],oui=[['pa-reg',1,'lbareh khdemt f essouk'],['pa-reg',1,'yames khdemt f es-souk'],['pa-creux',2,'chefti bouya ?'],['pa-creux',3,'galetli el7a99'],['pa-fin',2,'nsiti lmefta7'],['pa-long',1,'7ellit el bab es-sba7'],['pasencore',2,'khalti mazal ma jatch'],['impf',1,'bekri kont nel3eb el-baloun'],['raconter',1,'ki wselt l dar klit'],['v-travail',4,'el-patron galli belli kemmelna lkhedma']],
 non=[['pa-reg',1,'el-bare7 khdemna f es-souk'],['pa-creux',2,'cheft bouya'],['pa-fin',3,'s7abi dja lel-dar'],['pa-long',1,'es-sba7 7ell el-bab'],['pasencore',1,'fhemt es-sou2al'],['impf',2,'bekri ro7na lel-b7ar'],['raconter',2,'chrebna qahwa'],['v-transports',2,'et-tran yekhrej']];
 for(const[a,i,r]of oui)assert.ok(C.darija(r,q(a,i)).juste,a+' '+i+' : '+r);for(const[a,i,r]of non)assert.ok(!C.darija(r,q(a,i)).juste,a+' '+i+' : '+r)});
test('les verbes conjugués viennent du moteur : aucune forme inventée dans les cours',()=>{// Tout mot du cours qui ressemble à une forme d'un verbe du moteur doit en être une
 const T=new Set();for(const v of Object.values(L.V))for(const f of[...v.past,...v.pres,...(v.imp||[])])for(const x of L.tous(f)){T.add(C.plat(x));T.add(C.plat(L.simple(x)))}
 const connu=new Set(('ana nta nti houwa hiya 7na ntouma houma w f l le7chiya m3a men 3end 3la li lek ma mazal mazalou saye walou ga3 bessa7 belli ki winta win mnin melli qbel ba3d koul nhar bekri el youm dayman hna la rani rak raki rah raha rana rakoum rahoum khouya khti yemma bouya 7anna khalti s7abi mli7 t3am latay qahwa khobz mosta '+
  'm3ettel m3ammer m3ammra 3ayyan 3ayyana 3ayyanin tmen sa3at taxi blassa kmit').split(' ')),inconnus=new Set();
 for(const[id,d]of phrases)for(const m of C.mots(d.replace(/\b(el|ed|es|et|ej|er|ez|en|ech|lel|le)-\S+/gi,' '))){const b=m.replace(/ch$/,'');if(!connu.has(m)&&!T.has(m)&&!T.has(b)&&!connu.has(b))inconnus.add(id+':'+m)}
 // Seules exceptions : wsel et 7bess, déjà enseignés dans « Se déplacer », et f el-lekher
 assert.deepEqual([...inconnus].filter(x=>!/:(wsel|wsolna|wsolt|7bess)$/.test(x)),[])});
test('chaque forme sensible dit d’où elle vient, et rien d’incertain n’est présenté comme relevé',()=>{const N={M:/^Moscoso García 2021, Mostaganem, (?:§ 2|annexe, p\. 21)/,O:/^(Guerrero 2015, Oran, § |CORVAM)/,F:/famille/,C:/./,R:/./};let m=0;for(const id of IDS)for(const[f,n,s]of P.GUIDES[id].surete){assert.ok(N[n]?.test(s),id+' : '+f);assert.ok(f);if(n=='M')m++}assert.ok(m>=20,m+'');
 // Mostaganem cité dans le texte du cours : toujours pour une forme classée M dans la même leçon
 for(const id of IDS)if(/Mostaganem|à Mosta, une étude/.test(JSON.stringify([P.GUIDES[id].repere,P.GUIDES[id].etapes,P.GUIDES[id].essais.map(e=>e[3])])))assert.ok(P.GUIDES[id].surete.some(s=>s[1]=='M'),id)});
test('la fiche de relecture est à jour, et sa première partie ne montre aucun modèle',async()=>{const{fiche}=await import('../outils/relecture-passe.mjs'),f=lis('docs/relecture-passe.md');assert.equal(f,fiche(),'relancer : node outils/relecture-passe.mjs');assert.equal(IDS.flatMap(id=>P.GUIDES[id].demander).filter(q=>q[2]).length,7);const A=f.slice(f.indexOf('## A.'),f.indexOf('## B.'));assert.ok(A.length>1000);for(const{q,n}of essais){assert.ok(!C.plat(A).includes(C.plat(q.ok[0])),n);assert.ok(f.includes(q.ok[0]),n)}});
test('chargé dans la page : les cours s’ajoutent aux 17 premiers, sans rien toucher d’autre',()=>{const c=vm.createContext({});for(const f of['langue','lexique','correction','methode','themes','conversations','choix','exercices'])vm.runInContext(lis(f+'.js'),c);const avant=vm.runInContext('JSON.stringify([METHODE.L,METHODE.GUIDES,WahLangue.V,WahExercices.LECONS])',c),n=vm.runInContext('Object.keys(METHODE.GUIDES).length',c);vm.runInContext(lis('guides-passe.js'),c);
 assert.equal(vm.runInContext('Object.keys(METHODE.GUIDES).length',c),n+9);assert.equal(vm.runInContext('WahExercices.guide("pa-reg").essais.length',c),4);vm.runInContext(`for(const k of ${JSON.stringify(IDS)})delete METHODE.GUIDES[k]`,c);assert.equal(vm.runInContext('JSON.stringify([METHODE.L,METHODE.GUIDES,WahLangue.V,WahExercices.LECONS])',c),avant);
 // Aucun accès à la sauvegarde, au réseau ni au moteur adaptatif
 assert.doesNotMatch(lis('guides-passe.js').replace(/^\s*\/\/.*$/gm,''),/localStorage|sessionStorage|indexedDB|fetch\(|WahSuivi|WahEtat|WahSynchro|WahMemoire|WahAdaptation/)});
test('le cours pas à pas échappe le texte et ne s’affiche pas pour les autres leçons',()=>{const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),exemples=x=>x.map(e=>'['+esc(e[0])+']').join('');assert.equal(P.deroule(null,{esc,exemples}),'');assert.equal(P.deroule(E.guide('pers'),{esc,exemples}),'');for(const id of IDS){const h=P.deroule(P.GUIDES[id],{esc,exemples});assert.equal(h.split('<h3>').length-1,3)}assert.match(P.deroule({etapes:[['<b>','x',[]]]},{esc,exemples}),/&lt;b&gt;/)});

test('pas encore : le modèle enseigné conserve -ch et respecte le féminin',()=>{
 const g=G.pasencore,ex=g.etapes[0][2][2][0];
 assert.equal(ex.toLowerCase(),L.phrase({v:'rged',t:'past',s:2,c:99,neg:true}).dz[0]);
 for(const [i,non,oui] of [[1,'khalti mazal ma djat','khalti mazal ma djatch'],[2,'mazal ma kherjou','mazalou ma kherjouch']]){
  assert.ok(!C.darija(non,g.essais[i]).juste,non);
  assert.ok(C.darija(oui,g.essais[i]).juste,oui);
 }
});
test('les neuf guides sont réellement intégrés : scripts, cache hors ligne et workflows',()=>{
 const html=lis('index.html'),sw=lis('sw.js');
 assert.match(html,/<script src="exercices\.js\?v=\d+"><\/script><script src="guides-passe\.js\?v=\d+"><\/script>/);
 assert.match(sw,/'exercices\.js','guides-passe\.js'/);
 assert.match(lis('seance.js'),/WahGuidesPasse\.deroule/);
 assert.equal(JSON.parse(lis('package.json')).scripts['guides:passe'],'node tests/guides-passe-navigateur.mjs');
 assert.match(lis('.github/workflows/tests.yml'),/npm run guides:passe/);
 assert.match(lis('.github/workflows/safari.yml'),/npm run guides:passe\s+env: \{NAVIGATEUR: webkit\}/);
 assert.doesNotMatch(lis('tests/guides-passe-navigateur.mjs'),/INTEGRE|\.replace\(/);
});
