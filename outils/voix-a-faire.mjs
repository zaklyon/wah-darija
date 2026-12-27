// Liste les phrases de la méthode qui n'ont pas encore de voix : node outils/voix-a-faire.mjs > liste.json
import {createRequire} from 'node:module';import fs from 'node:fs';const r=createRequire(import.meta.url),M=r('../methode.js'),T=r('../themes.js'),C=r('../conversations.js');
const cid=t=>{let h=5381;for(const c of t)h=(h*33^c.charCodeAt(0))>>>0;return'v'+h.toString(36)};
const faites=new Set(fs.readdirSync(new URL('../voix/',import.meta.url)).flatMap(f=>fs.readFileSync(new URL('../voix/'+f,import.meta.url),'utf8').matchAll(/"id":\s*"(v[a-z0-9]+)"/g)).flatMap(x=>[...x].map(y=>y[1])));
const L=[...M.L.flatMap(l=>l.ex.map(x=>[x[1],x[0],'l'+l.e])),...T.flatMap(t=>t.mots.map(w=>[w[4],w[3],'m'+t.e])),...C.flatMap(c=>c.tours.flatMap(t=>[[t[1],t[0],'c'],[t[5],t[4].split('|')[0],'c']]))];
const o={};for(const[ar,dz,u]of L){const id=cid(ar);if(!faites.has(id)&&!o[id])o[id]={ar,dz,u,k:'s'}}
console.log(JSON.stringify(o));console.error(faites.size,'voix existantes,',Object.keys(o).length,'à faire');
