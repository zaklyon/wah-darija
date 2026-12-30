import test from 'node:test';
import assert from 'node:assert/strict';
import D from '../dialogues/moteur.js';
const action=(s,i=0)=>{const n=D.courant(s),r=D.repond(s,s.jeton,n.options[i].dz);assert.equal(r.statut,'reconnu');return r.etat};
const finir=s=>{while(!D.courant(s).fin)s=action(s);return s};
const gel=x=>{if(x&&typeof x==='object'){Object.values(x).forEach(gel);Object.freeze(x)}return x};
test('trois scènes : graphes accessibles, pas de cycle, chaque modèle et variante choisit exactement une branche',()=>{
 assert.equal(D.scenes.length,3);let paths=0;
 for(const sc of D.scenes){const vus=new Set();
  function visite(id,anc=[]){
   assert.ok(!anc.includes(id),sc.id+' boucle '+id);const n=sc.noeuds[id];assert.ok(n,sc.id+' noeud absent '+id);vus.add(id);
   if(n.fin){paths++;return}
   assert.ok(n.dit.dz&&n.dit.ar&&n.dit.fr&&n.dit.source&&n.indice&&n.consigne);
   for(const o of n.options){
    assert.ok(o.ok.length&&o.ar&&o.fr&&o.source&&['C','R'].includes(o.niveau));
    for(const a of [...o.ok,o.ar])assert.deepEqual(D.identifier(n,a),[o],sc.id+' '+id+' '+a);
    visite(o.suite,[...anc,id])
   }
  }
  visite(sc.debut);assert.equal(vus.size,Object.keys(sc.noeuds).length);
 }
 assert.equal(paths,9);
});
test('café : demande de café ou thé ; avec ou sans sucre n’est pas confondu',()=>{
 const debut=D.cree('cafe',{guide:false});
 let cafe=action(debut,0),the=action(debut,1);
 assert.equal(cafe.noeud,'sucre');assert.equal(the.noeud,'the');
 let sans=action(cafe,0),avec=action(cafe,1);
 assert.equal(sans.faits.Sucre,'Sans sucre');assert.equal(avec.faits.Sucre,'Avec sucre');
 assert.equal(finir(the).faits.Boisson,'Thé à la menthe');assert.equal(finir(sans).faits.Boisson,'Café');
 assert.equal(D.repond(cafe,cafe.jeton,'bla').statut,'non-reconnu');
 assert.equal(D.repond(cafe,cafe.jeton,'ماشي بالسكر').statut,'non-reconnu');
 assert.equal(D.repond(cafe,cafe.jeton,'بالسكّر').etat.faits.Sucre,'Avec sucre');
});
test('marché : quatre parcours, tarif × quantité ; un prix ou un nombre faux ne passe pas',()=>{
 for(let neg=0;neg<2;neg++)for(let q=0;q<2;q++){
  let s=action(action(action(D.cree('marche')),neg),q);
  const total=(neg?100:150)*(q+1);
  assert.equal(s.noeud,'total-'+total);
  const err=D.repond(s,s.jeton,'sa7a '+(total===100?'myatin':'mya'));assert.equal(err.statut,'non-reconnu');
  s=finir(err.etat);assert.equal(s.faits.Total,total+' DA');assert.equal(s.faits.Quantité,(q+1)+' kg');assert.equal(s.journal.length,6);
 }
});
test('rendez-vous : refus ou accord change les détails ; jour/heure/lieu doivent tous correspondre',()=>{
 const debut=D.cree('ami',{guide:false});
 for(let i=0;i<2;i++){
  const s=action(debut,i),n=D.courant(s);
  for(const a of [i?'sa7a el-youm 3la el-khemsa 7da el-jame3':'sa7a ghedwa 3la et-tmenya f el-qahwa',i?'sa7a ghedwa 3la et-tmenya 7da el-jame3':'sa7a el-youm 3la el-khemsa f el-qahwa',n.options[0].dz.split(' ').slice(0,-2).join(' ')]){
   assert.equal(D.repond(s,s.jeton,a).statut,'non-reconnu',a);
  }
  const f=finir(s);assert.match(f.faits.RendezVous,i?/Demain/:/Aujourd’hui/);
 }
});
test('un essai, un jeton : double appui et réponse tardive ne changent pas le nouvel écran',()=>{
 const s=gel(D.cree('cafe'));const z=D.repond(s,s.jeton,'bghit qahwa');assert.equal(z.statut,'reconnu');
 assert.equal(D.repond(z.etat,s.jeton,'b es-sokkor').statut,'inactif');assert.equal(z.etat.journal.length,1);
 const f=finir(z.etat);assert.equal(D.repond(f,f.jeton,'sa7a').statut,'inactif');
});
test('orthographes explicitement tolérées, chiffres et lettres discriminants conservés, aucune progression sur réponse inconnue',()=>{
 let s=D.cree('cafe',{guide:false});assert.equal(D.repond(s,s.jeton,'Bghit,  qahwa !').statut,'reconnu');
 assert.equal(D.repond(s,s.jeton,'بغيت قهوة').statut,'reconnu');assert.equal(D.repond(s,s.jeton,'<img src=x onerror=alert(1)>').statut,'non-reconnu');
 assert.equal(D.repond(s,s.jeton,'').statut,'vide');assert.equal(D.repond(s,s.jeton,'?').statut,'vide');assert.equal(D.repond(s,s.jeton,'a'.repeat(181)).statut,'vide');
 const z=D.repond(s,s.jeton,'nheb roman');assert.equal(z.etat.noeud,s.noeud);assert.equal(z.etat.nonReconnu,1);assert.deepEqual(z.etat.faits,{});
});
test('aides et modèles ne valident pas la réponse ; bilan honnête, reset complet et pas de mutation',()=>{
 let s=gel(D.cree('cafe',{guide:false}));let a=D.aide(s,'modele');assert.equal(a.journal.length,0);assert.equal(a.noeud,s.noeud);assert.deepEqual(s.aides,[]);
 a=action(a,1);assert.equal(a.avecAide,1);assert.equal(a.sansAide,0);
 a=action(a);assert.equal(a.sansAide,1);assert.equal(a.avecAide,1);
 const g=action(D.cree('cafe'));assert.equal(g.avecAide,1);
 const v=D.cree('cafe',{guide:false});assert.deepEqual(v.faits,{});assert.deepEqual(v.journal,[]);assert.deepEqual(v.aides,[]);
});
test('la page charge réellement le moteur et ses trois scènes dans l’ordre ; les voix sont issues du seul index public',async()=>{
 const fs=await import('node:fs/promises'),vm=await import('node:vm');
 const root=new URL('../dialogues/',import.meta.url),html=await fs.readFile(new URL('index.html',root),'utf8'),ctx=vm.createContext({});
 const scripts=[...html.matchAll(/<script src="([^"]+)" defer><\/script>/g)].map(x=>x[1]);
 assert.deepEqual(scripts,['../conversations.js','../epreuves-contenu.js','../cours.js','../voix-methode.js','contenu.js','moteur.js','interface.js']);
 for(const nom of scripts.slice(0,-1))vm.runInContext(await fs.readFile(new URL(nom,root),'utf8'),ctx);
 const resultat=vm.runInContext(`(()=>{const packs=new Set(Object.values(VOIX_METHODE).flatMap(x=>x.split(' ')));const cid=t=>{t=MEME_VOIX[t]||t;let h=5381;for(const c of t)h=(h*33^c.charCodeAt(0))>>>0;return'v'+h.toString(36)};let voix=0,questions=0;for(const sc of WahDialogues.scenes)for(const n of Object.values(sc.noeuds))if(!n.fin){questions++;if(packs.has(cid(n.dit.ar+'@'+sc.voix))||packs.has(cid(n.dit.ar)))voix++}return [WahDialogues.scenes.length,questions,voix]})()`,ctx);
 assert.equal(resultat[0],3);assert.equal(resultat[1],24);assert.ok(resultat[2]>=20);
 const ui=await fs.readFile(new URL('interface.js',root),'utf8');assert.doesNotMatch(ui,/localStorage|sessionStorage|indexedDB|WahVocaux|MediaRecorder|getUserMedia|\.innerHTML/);
});
