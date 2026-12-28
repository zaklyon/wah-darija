// Deux vrais mots qui se ressemblent ne doivent jamais passer l'un pour l'autre. Balayage de tout le cours, dans les deux sens.
import test from 'node:test';import assert from 'node:assert/strict';import C from '../correction.js';import X from '../lexique.js';import L from '../langue.js';import T from '../themes.js';import E from '../exercices.js';import {COURSE} from './cours.mjs';
const MOTS=[...COURSE.flatMap(u=>u.l.flatMap(l=>l.w.map(w=>({ok:[w[0]],ar:w[1],fr:w[2]})))),...T.flatMap(t=>t.mots.map(m=>({ok:[m[0],...(m[6]||'').split('|')].filter(Boolean),ar:m[1],fr:m[2]})))];
const non=(r,q,code)=>{const z=C.darija(r,q);assert.ok(!z.juste,`« ${r} » accepté pour « ${q.ok[0]} »`);if(code)assert.equal(z.code,code,r+' : '+z.dit);return z},oui=(r,ok)=>{const z=C.darija(r,{ok:ok.split('|')});assert.ok(z.juste,`« ${r} » refusé pour « ${ok} » : ${z.dit}`);return z};
test('3yit et 3ayyet : refusé dans les deux sens, et la confusion est nommée',()=>{
 const z=non('3ayyet',{ok:['3yit']},'mot');assert.match(z.dit,/appelle/);assert.match(z.dit,/fatigué/);assert.equal(z.confondu,'3ayyet');assert.ok(z.mots.some(m=>m.faux));
 non('3yit',{ok:['3ayyet']},'mot');non('3ayet',{ok:['3yit']});non('عيّط',{ok:['3yit'],ar:'عييت'});oui('3yit','3yit');oui('3yyit','3yit');oui('3ayet','3ayyet');
});
test('tout le vocabulaire du cours, deux à deux',()=>{let n=0;for(const a of MOTS)for(const b of MOTS){if(a.ok.some(x=>b.ok.includes(x))||X.memeSens(X.sensDe(a.fr),X.sensDe(b.fr)))continue;for(const r of b.ok)if(Math.min(...a.ok.map(x=>C.ecart(x,r)))<1){n++;non(r,a)}}assert.ok(n>60,n+' couples proches')});
test('tous les verbes, deux à deux, en darija et en français',()=>{const V=Object.keys(L.V);let n=0;for(const v of V)for(const w of V)if(v!=w)for(const t of['pres','past','fut'])for(let p=0;p<8;p++){
 const x={v,p,t,c:99},f=L.phrase(x),g=L.phrase({v:w,p,t,c:99});if(f.fr==g.fr)continue;
 if(!f.dz.includes(g.dz[0])&&C.ecart(f.dz[0],g.dz[0])<1){n++;non(g.dz[0],{ok:f.dz,ar:f.ar,voisins:E.voisinage(x)})}
 if(p!=2)assert.ok(!C.francais(g.fr,{fr:L.traductions(x)}).juste,`« ${g.fr} » accepté pour « ${f.fr} »`)}assert.ok(n>200)});
test('dans une phrase aussi',()=>{for(const[r,ok]of[['hderna m3a mma','derna m3a mma'],['teqqedri m3a khti','tehhedri m3a khti'],['chrit khout f es-souk','chrit 7out f es-souk']])non(r,{ok:[ok]},'mot')});
test('les habitudes d’écriture restent acceptées, avec une remarque quand un autre mot s’écrit pareil',()=>{
 for(const[r,ok]of[['hout','7out'],['9ra','qra'],['khrjt','kherejt'],['chaft','cheft'],['kahwa','qahwa'],['chrit hout f es-souk','chrit 7out f es-souk'],['el-houma','el-7ouma']])oui(r,ok);
 assert.match(oui('Wladi yekrou f Fransa','Wladi yeqrou f Fransa').note,/louent/);assert.match(oui('hna seb3a f ed-dar','7na seb3a f ed-dar').note,/ici/);
 non('kra',{ok:['qra']},'mot')});
const q=o=>({fr:L.traductions(o),voisins:E.voisinage(o)}),PARLER=q({v:'hder',p:5,t:'pres',c:1});
test('en français : une coquille passe, un autre mot non',()=>{
 for(const r of['Nous partons avec ma mère','Nous portons avec ma mère','On part avec ma mère','Nous parlons avec ma sœur']){const z=C.francais(r,PARLER);assert.ok(!z.juste,r)}
 assert.match(C.francais('Nous partons avec ma mère',PARLER).dit,/partons.*parlons/);
 for(const r of['Nous parlons avec ma mère','nous parlon avec ma mere','Nous parlonss avec ma mère','On parle avec maman','on cause avec ma mère'])assert.ok(C.francais(r,PARLER).juste,r);
 for(const[r,fr]of[['Je manque','Je mange'],['Il a soir','Il a soif'],['Il peut','Il a peur'],['Elle part au marché','Elle parle au marché']])assert.ok(!C.francais(r,{fr:[fr],voisins:[]}).juste,r);
 // Une longue phrase ne rachète pas un mot de sens changé
 assert.ok(!C.francais('Hier ma mère et ma sœur ont vendu beaucoup de légumes frais au grand marché de la ville',{fr:['Hier ma mère et ma sœur ont acheté beaucoup de légumes frais au grand marché de la ville'],voisins:[]}).juste)});
test('maman et papa valent mère et père, sans changer à qui ils sont',()=>{
 for(const[m,f]of[['maman','mère'],['papa','père']])for(const a of m=='maman'?['ma','ta','sa','notre','leur']:['mon','ton','son','votre','leur']){
  assert.ok(C.francais(`Tu parles avec ${a} ${m}`,{fr:[`Tu parles avec ${a} ${f}`]}).juste,a+' '+m);assert.ok(C.francais(`Tu parles avec ${a} ${f}`,{fr:[`Tu parles avec ${a} ${m}`]}).juste);
  for(const b of m=='maman'?['ma','ta','sa']:['mon','ton','son'])if(b!=a)assert.ok(!C.francais(`Tu parles avec ${b} ${m}`,{fr:[`Tu parles avec ${a} ${f}`]}).juste,`« ${b} ${m} » pour « ${a} ${f} »`)}
 assert.ok(C.francais('On parle avec maman',PARLER).juste);assert.ok(C.francais('Il a appris un métier avec son papa',{fr:['Il a appris un métier avec son père']}).juste);
});
