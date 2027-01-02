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
test('les formes des thèmes sont visibles et recherchables, pas des attestations régionales',()=>{
  const w=R.search(data,'ej-jaj','dz').words.find(w=>w.dz==='ed-djadj');
  assert.ok(w);assert.deepEqual(w.aliases,['el-djaj','ej-jaj']);assert.equal(w.region,null);
  assert.equal(R.search(data,'ej-jaj','ar').words.length,0);
});
test('les variantes de phrase restent contextualisées, distinctes du mot générique',()=>{
  const t=[{t:'Santé',mots:[['es-sekhana','السخانة','la fièvre, la chaleur','Weldi 3andah es-sekhana','ولدي عنده السخانة','Mon fils a de la fièvre','','Weldi 3andah el-7emma']]}];
  const d=R.build([],t,L),m=R.search(d,'el-7emma','dz').words;
  assert.equal(m.length,1);assert.equal(m[0].contextMatch,true);
  assert.deepEqual(m[0].aliases,[]);assert.equal(m[0].example.fr,'Mon fils a de la fièvre');
  assert.equal(R.search(d,'el-7emma','fr').words.length,0);
});
test('les sept notes de terrain restent séparées, exactes, sans arabe inventé',()=>{
  const notes=require('../labo-reference/notes-mosta.js'), d=R.build(COURSE,THEMES,L,notes);
  assert.equal(notes.length,7);
  for(const n of notes){const w=R.search(d,n.dz,'dz').words.find(w=>w.kind==='local'&&w.dz===n.dz);
    assert.ok(w,n.dz);assert.equal(w.ar,'');assert.equal(w.region,null);assert.match(w.source,/une locutrice/);assert.ok(w.note);
  }
  assert.equal(R.search(d,'chaleur','fr').words.filter(w=>w.kind==='local').length,0);
  assert.equal(R.search(d,'la chaine','dz').words.find(w=>w.kind==='local').dz,'la chaîne');
});
test('formes supplémentaires du moteur : négation, en train de, imparfait, ordre et interdiction',()=>{
  let count=0;
  for(const v of Object.values(L.V))for(const t of R.times){
    const imperative=R.order(t),p=imperative?[1,2,6]:[0,1,2,3,4,5,6,7];
    if(t==='imp'&&!v.imp){assert.deepEqual(R.table(L,v.id,t),[]);continue}
    for(const neg of imperative?[false]:[false,true]){
      const rows=R.table(L,v.id,t,neg);assert.equal(rows.length,p.length);
      rows.forEach((row,i)=>{const a=L.phrase({v:v.id,p:p[i],t,c:99,...(neg?{neg:true}:{})});
        assert.deepEqual(row,{person:L.PERS[p[i]],fr:a.fr,dz:a.dz[0],ar:a.ar});assert.ok(row.fr&&row.dz&&row.ar);count++;
      });
    }
  }
  assert.equal(count,4383);
  assert.equal(R.table(L,'khdem','pres',true)[0].dz,'ma nekhdemch');
  assert.equal(R.table(L,'khdem','imp')[0].dz,'khdem');
  assert.equal(R.table(L,'lqa','imp').length,0);
});
test('une forme conjuguée exacte retrouve le verbe et son temps/sa polarité',()=>{
  for(const [q,lang,t,neg] of [['ma nekhdemch','dz','pres',true],['ghadi nekhdem','dz','fut',false],['ما غاديش نخدم','ar','fut',true],['je ne travaille pas','fr','pres',true],['rani nekhdem','dz','cont',false],['kount nekhdem','dz','impf',false]]){
    const v=R.search(data,q,lang).verbs.find(x=>x.id==='khdem');
    assert.ok(v,q);assert.equal(v.match?.tense,t,q);assert.equal(v.match?.neg,neg,q);
  }
  const v=R.search(data,'travailler','fr').verbs[0];assert.equal(v.id,'khdem');assert.equal(v.match,null);
});
