import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {COURSE,app} from './cours.mjs';
const read=f=>fs.readFileSync(new URL('../'+f,import.meta.url),'utf8');
const {fiches,accepts}=new Function('COURSE',read('ateliers.js')+';return ATELIERS')(COURSE);
const scenes=new Function(read('situations.js')+';return SITUATIONS')();

test('une fiche, un exemple sonore et deux transformations par leçon',()=>{
 const lessons=COURSE.flatMap(u=>u.l);
 assert.equal(lessons.length,48);assert.equal(lessons.length,fiches.length);
 const seen=new Set();
 for(const [i,f] of fiches.entries()){
  assert.ok(lessons[i].s[f.audio],f.title);
  assert.ok(f.models.length>=3&&f.rule&&f.title);
  assert.equal(f.drills.length,2);
  for(const [prompt,a,why] of f.drills){
   assert.ok(prompt&&why&&a);seen.add(prompt);
   for(const form of a.split('|'))assert.ok(accepts(form+' !',a));
   assert.ok(!accepts('',a));
  }
 }
 assert.equal(seen.size,96);
 assert.match(read('sw.js'),/'ateliers\.js'/);
 assert.match(read('index.html'),/ateliers\.js[^]*app\.js/);
});
test('les marques de personne, de nombre et de négation restent significatives',()=>{
 for(const [a,b] of [['cheft','chefti'],['raki','rak'],['tehder','yehder'],['nekhdem','nekhdmou'],['fhemt','ma fhemtch'],['rou7','trou7']]){
  assert.equal(accepts(a,b),false);
 }
 assert.equal(accepts('Ki raki ?', 'ki raki'),true);
 assert.equal(accepts('9ahwa','qahwa'),true);
});
test('les leçons ordinaires demandent une production et ne génèrent aucun choix multiple',()=>{
 const src=app.slice(app.indexOf('const mk={'),app.indexOf('const recit='));
 const lesson=new Function('ATELIERS','COURSE','WORDS','shuf','sen','S',src+';return lesson')({fiches},COURSE,
  COURSE.flatMap((u,i)=>u.l.flatMap((l,j)=>l.w.map(([dz,ar,fr])=>({u:i,l:j,dz,ar,fr,k:dz})))),
  arr=>[...arr],([dz,ar,fr])=>({dz,ar,fr}),{ecr:true});
 for(const [ui,u] of COURSE.entries())for(const [li,l] of u.l.entries()){
  const ex=lesson(ui,li);
  assert.equal(ex.filter(x=>x.t==='form').length,2);
  assert.ok(ex.some(x=>x.t==='sp')&&ex.some(x=>x.t==='sense'));
  assert.ok(ex.every(x=>x.t!=='mc'&&!x.o));
  for(const [dz] of l.s)assert.ok(ex.some(e=>e.t==='sp'&&e.dz===dz),dz);
  for(const [dz] of l.w)assert.ok(ex.some(e=>e.k===dz),dz);
 }
});
test('deux interprétations concurrentes écrites pour chaque défi audio',()=>{
 const phrases=new Map(COURSE.flatMap(u=>u.l.flatMap(l=>l.s.map(([dz,,fr])=>[dz,fr]))));
 for(const [,,steps] of scenes)for(const [dz,,,near] of steps){
  assert.equal(near.length,2);assert.equal(new Set([phrases.get(dz),...near]).size,3);
  assert.ok(near.every(f=>f.length>4&&!steps.some(([a])=>phrases.get(a)===f)));
 }
});
