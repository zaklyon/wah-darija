// Liste les phrases de la méthode qui n'ont pas encore de voix : node outils/voix-a-faire.mjs > liste.json
import {createRequire} from 'node:module';import fs from 'node:fs';const r=createRequire(import.meta.url),M=r('../methode.js'),T=r('../themes.js'),C=r('../conversations.js'),P=r('../epreuves-contenu.js'),G=r('../langue.js');
// Toutes les phrases que les épreuves peuvent faire entendre
export const epreuves=()=>{const m=P.MARCHE,c=P.CHEMIN,A=[...m.POIDS.flatMap(p=>m.QTE.map(q=>({p,q}))),...m.PIECE.map(p=>({p}))],E=A.concat(m.POIDS.map(p=>({p}))),e=[];const met=(x,u)=>e.push([x[1],x[0],u]);
 met(m.dit.debut,'e0');met(m.dit.fin,'e0');met(m.accueil,'e0');met(m.marchander,'e0');A.forEach(x=>{met(m.jib(x),'e0');met(m.veux(x),'e0')});E.filter(x=>!x.q&&m.peutManquer.includes(x.p[0])).forEach(x=>met(m.manque(x),'e0'));m.prix.forEach(p=>{met(m.total(p),'e0');met(m.accord(p),'e0')});
 c.t.forEach(x=>met(x,'e1'));met(c.d,'e1');met(c.g,'e1');met(c.fin,'e1');c.REPERES.forEach(r=>['g','d'].forEach(s=>met(c.apres(s,r),'e1')));met(P.DIRECT.relance,'e1');
 P.MACHINE.forEach(o=>{const f=G.phrase(o);e.push([f.ar,f.dz[0],'e2'])});return e};
const cid=t=>{let h=5381;for(const c of t)h=(h*33^c.charCodeAt(0))>>>0;return'v'+h.toString(36)};
const faites=new Set(fs.readdirSync(new URL('../voix/',import.meta.url)).flatMap(f=>fs.readFileSync(new URL('../voix/'+f,import.meta.url),'utf8').matchAll(/"id":\s*"(v[a-z0-9]+)"/g)).flatMap(x=>[...x].map(y=>y[1])));
const L=[...M.L.flatMap(l=>l.ex.map(x=>[x[1],x[0],'l'+l.e])),...T.flatMap(t=>t.mots.map(w=>[w[4],w[3],'m'+t.e])),...C.flatMap(c=>c.tours.flatMap(t=>[[t[1],t[0],'c'],[t[5],t[4].split('|')[0],'c']])),...epreuves()];
const o={};for(const[ar,dz,u]of L){const id=cid(ar);if(!faites.has(id)&&!o[id])o[id]={ar,dz,u,k:'s'}}
if(process.argv[1]?.endsWith('voix-a-faire.mjs')){console.log(JSON.stringify(o));console.error(faites.size,'voix existantes,',Object.keys(o).length,'à faire')}
