import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const R=require('../labo-reference/reference.js');
const {COURSE}=require('../cours.js'), THEMES=require('../themes.js'), L=require('../langue.js');
const data=R.build(COURSE,THEMES,L);
test('toutes les entrées conservent leur texte et leur provenance',()=>{
  let n=0; for(const u of COURSE)for(const l of u.l)for(const w of l.w){
    const row=data.words[n++]; assert.deepEqual([row.dz,row.ar,row.fr,row.region],[w[0],w[1],w[2],w[3]||null]);assert.equal(row.source,u.t+' · '+l.t);
  }
  for(const t of THEMES)for(const w of t.mots){
    const row=data.words[n++];assert.deepEqual([row.dz,row.ar,row.fr],[w[0],w[1],w[2]]);assert.equal(row.region,null);
    if(row.example)assert.deepEqual(row.example,{dz:w[3],ar:w[4],fr:w[5]});
  }
  assert.equal(n,data.words.length);assert.equal(data.verbs.length,Object.keys(L.V).length);
});
test('français, latin, arabe et diacritiques',()=>{
  for(const [q,lang] of [['maison','fr'],['dar','dz'],['دَار','ar']])
    assert.equal(R.search(data,q,lang).words[0].dz,'dar');
  assert.equal(R.clean('ÉTÉ — ma sœur'), 'ete ma soeur');
  assert.deepEqual(R.search(data,'؟'),{words:[],verbs:[]});
  assert.deepEqual(R.search(data,'zzzzzzzz'),{words:[],verbs:[]});
});
test('recherche exacte avant préfixes; filtrage par langue',()=>{
  assert.equal(R.search(data,'maison','fr').words[0].fr,'maison');
  assert.equal(R.search(data,'دار','fr').words.length,0);
  assert.equal(R.search(data,'travailler','ar').verbs.length,0);
  assert.equal(R.search(data,'travailler','fr').verbs[0].id,'khdem');
  assert.ok(R.search(data,'نخدم','ar').verbs.some(v=>v.id==='khdem'));
  assert.ok(R.search(data,'nekhdem','dz').verbs.some(v=>v.id==='khdem'));
});
test('deux homonymes ne sont ni fusionnés ni déclarés variantes',()=>{
  const example=R.build([{t:'U',l:[{t:'L',w:[['x','خ','sens A','M'],['x','خ','sens B','O']]}]}],[],L);
  const a=R.search(example,'x').words;
  assert.equal(a.length,2);assert.notEqual(a[0].fr,a[1].fr);assert.notEqual(a[0].region,a[1].region);
});
test('formes exactes du moteur, 51 verbes, 3 temps et huit personnes',()=>{
  for(const {id} of data.verbs)for(const t of ['pres','past','fut']){
    const rows=R.table(L,id,t); assert.equal(rows.length,8);
    rows.forEach((row,p)=>{const a=L.phrase({v:id,p,t,c:99});
      assert.deepEqual(row,{person:L.PERS[p],fr:a.fr,dz:a.dz[0],ar:a.ar});
      assert.ok(row.fr&&row.dz&&row.ar);});
  }
  assert.deepEqual(R.table(L,'__proto__','pres'),[]);
  assert.deepEqual(R.table(L,'khdem','inconnu'),[]);
});
