import test from 'node:test';import assert from 'node:assert/strict';import {COURSE,FEM,cid,app,paquet,textes} from './cours.mjs';
const paquets=COURSE.map((_,i)=>paquet(i)),voix=new Map(paquets.flatMap((p,i)=>p.map(x=>[x.id,{u:i,a:x.a}])));
test('chaque mot, phrase, récit et réplique a sa voix, déclarée dans app.js',()=>{
 assert.deepEqual(textes.filter(x=>!voix.has(cid(x.ar))).map(x=>x.dz),[]);
 const decl=new Map([...app.match(/Object\.entries\(\{(0:.*?)\}\)/)[1].matchAll(/(\d+):'([^']*)'/g)].flatMap(([,u,l])=>l.split(' ').map(i=>[i,+u])));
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
