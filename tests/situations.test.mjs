import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {COURSE,cid,paquet} from './cours.mjs';

const read=file=>fs.readFileSync(new URL('../'+file,import.meta.url),'utf8');
const scenes=new Function(read('situations.js')+';return SITUATIONS')();
const phrases=COURSE.flatMap(u=>u.l.flatMap(l=>l.s));
const voices=new Set(COURSE.flatMap((_,i)=>paquet(i).map(v=>v.id)));

test('16 situations distinctes, 48 défis avec une explication et une voix existante',()=>{
 assert.equal(scenes.length,16);
 const keys=new Set(),titles=new Set(),cues=new Set();
 for(const [name,goal,steps] of scenes){
  assert.ok(name&&goal);titles.add(name);
  assert.equal(steps.length,3);
  const meanings=new Set();
  for(const [text,cue,note] of steps){
   const lines=phrases.filter(line=>line[0]===text);
   assert.equal(lines.length,1,text);
   assert.ok(voices.has(cid(lines[0][1])),text);
   assert.ok(cue&&note&&cue!==note);
   meanings.add(lines[0][2]);keys.add(text);cues.add(cue);
  }
  assert.equal(meanings.size,steps.length,name);
 }
 assert.equal(titles.size,16);assert.equal(keys.size,48);assert.equal(cues.size,48);
});

test('la page et le cache hors connexion incluent les situations',()=>{
 assert.match(read('sw.js'),/'situations\.js'/);
 assert.match(read('index.html'),/situations\.js[^]*app\.js/);
});
