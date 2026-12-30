import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {COURSE,FEM,MEME_VOIX,cid,app,paquet,textes,identifiants} from './cours.mjs';
const paquets=COURSE.map((_,i)=>paquet(i)),voix=new Map(paquets.flatMap((p,i)=>p.map(x=>[x.id,{u:i,a:x.a}])));
test('chaque mot, phrase, récit et réplique a sa voix, déclarée dans app.js',()=>{
 assert.deepEqual(textes.filter(x=>!voix.has(cid(x.ar))).map(x=>x.dz),[]);
 const decl=new Map([...app.match(/Object\.entries\(\{\.\.\.VOIX_METHODE,(0:.*?)\}\)/)[1].matchAll(/(\d+):'([^']*)'/g)].flatMap(([,u,l])=>l.split(' ').map(i=>[i,+u])));
 for(const[id,x]of voix)assert.equal(decl.get(id),x.u,id);assert.equal(decl.size,voix.size);
 const utiles=new Set(textes.map(x=>cid(x.ar)));assert.deepEqual([...voix.keys()].filter(i=>!utiles.has(i)),[],'voix orphelines');
 for(const[id,x]of voix){const b=Buffer.from(x.a,'base64');assert.ok(b.length>2000&&(b.toString('latin1',0,3)=='ID3'||b[0]==0xff),id+' : mp3 illisible')}
});
test('structure des leçons',()=>{
 const mots=COURSE.flatMap(u=>u.l.flatMap(l=>l.w.map(w=>w[0])));assert.equal(new Set(mots).size,mots.length,'mot en double');
 const par={};for(const x of textes)(par[x.ar]??=new Set).add(x.dz.toLowerCase());assert.deepEqual(Object.entries(par).filter(x=>x[1].size>1),[],'même arabe, deux transcriptions');
 for(const x of textes)assert.ok(x.dz&&x.fr&&/[\u0600-\u06ff]/.test(x.ar),JSON.stringify(x));
 for(const u of COURSE)for(const l of u.l){assert.ok(l.w.length>=6&&l.s.length>=4,l.t);for(const w of l.w)assert.ok([undefined,'M','O'].includes(w[3]),w[0])}
 for(const u of COURSE)for(const q of u.r?.q||[])assert.equal(new Set(q.slice(1)).size,3,q[0]);
 const tous=new Set(textes.map(x=>x.dz));assert.deepEqual(Object.keys(FEM).filter(f=>!tous.has(f)),[],'forme féminine sans phrase');
});
test('identifiants stables : aucune progression existante ne perd son mot ou son étape',()=>{
 const connu=JSON.parse(fs.readFileSync(new URL('identifiants.json',import.meta.url))),a=identifiants();assert.equal(new Set(a.mots).size,a.mots.length);
 assert.deepEqual(connu.mots.filter(m=>!a.mots.includes(m)),[],"mot renommé ou retiré : garder l'ancien identifiant en 5e valeur (docs/sources.md)");
 for(const[i,t]of Object.entries(connu.etapes))assert.equal(a.etapes[i],t,`étape ${i} déplacée ou renommée`);
 const n=[a.mots.filter(m=>!connu.mots.includes(m)),Object.keys(a.etapes).filter(e=>!(e in connu.etapes))].flat();assert.deepEqual(n,[],'nouveautés à enregistrer : npm run identifiants');
 for(const[neuf,vieux]of Object.entries(MEME_VOIX))assert.ok(textes.some(x=>x.ar==neuf)&&!textes.some(x=>x.ar==vieux),neuf);
});

test('voix de la méthode : déclarées, présentes, lisibles et gardées hors connexion',()=>{const lit=f=>fs.readFileSync(new URL('../'+f,import.meta.url),'utf8'),V=new Function(lit('voix-methode.js')+';return VOIX_METHODE')(),sw=lit('sw.js');
 for(const[f,ids]of Object.entries(V)){const l=JSON.parse(lit(`voix/${f}.json`));assert.deepEqual(l.map(x=>x.id),ids.split(' '),f);for(const x of l){const b=Buffer.from(x.a,'base64');assert.ok(b.length>1500&&(b[0]==0xff||b.slice(0,3)=='ID3'),f+' '+x.id)}assert.ok(sw.includes(`'${f}'`),f+' absent de sw.js')}});
test('voix des cours guidés : une par phrase, au bon palier, sans doublon ailleurs',async()=>{
 const {guides,cid:id}=await import('../outils/voix-a-faire.mjs'),V=new Function(fs.readFileSync(new URL('../voix-methode.js',import.meta.url),'utf8')+';return VOIX_METHODE')();
 const P=new Map(),vu=new Set();
 for(const[ar,,u]of guides()){const i=id(ar),p=P.get(i)||{ar,etapes:new Set()};assert.equal(p.ar,ar,'collision de deux textes arabes : '+i);p.etapes.add(u);P.set(i,p)}
 const g=Object.keys(V).filter(u=>/^g\d$/.test(u)),ailleurs=new Set(fs.readdirSync(new URL('../voix/',import.meta.url)).filter(f=>!/^g\d/.test(f)).flatMap(f=>JSON.parse(fs.readFileSync(new URL('../voix/'+f,import.meta.url),'utf8')).map(x=>x.id)));
 assert.deepEqual(g.sort(),['g0','g1','g2','g3','g4','g5']);
 for(const u of g)for(const i of V[u].split(' ')){
  assert.ok(P.get(i)?.etapes.has(u),u+' '+i+' : phrase absente de ce palier');
  assert.ok(!ailleurs.has(i),'déjà présente dans une ancienne voix : '+i);
  assert.ok(!vu.has(i),'doublon dans les nouveaux paquets : '+i);vu.add(i);
 }
 assert.equal(vu.size,526);
 // Depuis la fin de la production : aucune phrase d'un cours guidé n'est muette
 assert.deepEqual([...P].filter(([i])=>!vu.has(i)&&!ailleurs.has(i)).map(([,p])=>p.ar),[]);
});
