// Liste les phrases de la méthode qui n'ont pas encore de voix : node outils/voix-a-faire.mjs > liste.json
// node outils/voix-a-faire.mjs tout : toute la liste, voix existantes comprises
import {createRequire} from 'node:module';import fs from 'node:fs';const r=createRequire(import.meta.url),M=r('../methode.js'),T=r('../themes.js'),C=r('../conversations.js'),P=r('../epreuves-contenu.js'),G=r('../langue.js'),E=r('../exercices.js'),GUIDES={...M.GUIDES,...r('../guides-passe.js').GUIDES,...r('../guides-demander.js').GUIDES,...r('../guides-relier.js').GUIDES};
// Toutes les phrases que les épreuves peuvent faire entendre
// [arabe, darija, paquet, voix] : sans voix, c'est la voix du cours (modèles à répéter)
export const epreuves=()=>{const e=[],met=(x,v,u)=>e.push([x[1],x[0],v?'p'+v:u,v||'']);
 for(const c of C)for(const t of c.tours)met(t,P.DIRECT.qui[c.id][0]);for(const[v,,tel]of Object.values(P.DIRECT.qui))met(P.DIRECT.relance[tel?'tel':'face'],v);
 for(const c of P.COURSES){const A=[...c.POIDS.flatMap(p=>P.QTE.map(q=>({p,q}))),...c.PIECE.map(p=>({p}))];for(const x of A){met(c.jib(x),c.dem(x));met(c.veux(x),'','e0')}if(c.debut){met(c.debut,c.dem());met(c.fin,c.dem())}met(c.accueil,c.vend);A.filter(x=>c.peutManquer.includes(x.p[0])).forEach(x=>met(P.manque(x),c.vend));c.prix.forEach(p=>{met(P.PAYER.total(p),c.vend);if(c.nego)met(P.PAYER.accord(p),c.vend)});if(c.nego)met(P.PAYER.marchander,'','e0')}
 for(const c of P.CHEMINS){const v=c.guide?'':c.v;[...c.t,c.d,c.g,...c.REPERES.flatMap(r=>['g','d'].map(s=>c.apres(s,r)))].forEach(x=>met(x,v,'e1'));met(c.fin,c.v);if(c.debut)met(c.debut,c.v)}
 for(const r of P.RDV.L)for(const m of r.m){met(m,r.v);met(P.RDV.confirme(m,P.RDV),'','e1')}
 P.MACHINE.forEach(o=>{const f=G.phrase(o);e.push([f.ar,f.dz[0],'e2',''])});const vu=new Set();return e.filter(x=>!vu.has(x[0]+'@'+x[3])&&vu.add(x[0]+'@'+x[3]))};
// Les cours guidés : exemples, dialogues et modèles des productions. Un paquet par étape, g0 à g5
export const guides=()=>{const avant=M.GUIDES;M.GUIDES=GUIDES;try{return E.LECONS.flatMap(l=>{const g=E.guide(l.id);return[...g.comparaison,...(g.etapes||[]).flatMap(e=>e[2]),...g.essais.map(q=>[q.ok[0],q.ar])].map(([dz,ar])=>[ar,dz.replace(/^[^:]+\u00a0: /,''),'g'+l.e,''])})}finally{M.GUIDES=avant}};
export const cid=t=>{let h=5381;for(const c of t)h=(h*33^c.charCodeAt(0))>>>0;return'v'+h.toString(36)};
const faites=new Set(fs.readdirSync(new URL('../voix/',import.meta.url)).flatMap(f=>fs.readFileSync(new URL('../voix/'+f,import.meta.url),'utf8').matchAll(/"id":\s*"(v[a-z0-9]+)"/g)).flatMap(x=>[...x].map(y=>y[1])));
const L=[...M.L.flatMap(l=>l.ex.map(x=>[x[1],x[0],'l'+l.e])),...T.flatMap(t=>t.mots.map(w=>[w[4],w[3],'m'+t.e])),...C.flatMap(c=>c.tours.map(t=>[t[5],t[4].split('|')[0],'c'])),...epreuves(),...guides()];
const o={};export const tout=L;for(const[ar,dz,u,v]of L){const id=cid(ar+(v?'@'+v:''));if((process.argv[2]=='tout'||!faites.has(id))&&!o[id])o[id]={ar,dz,u,k:'s',v:v||''}}
if(process.argv[1]?.endsWith('voix-a-faire.mjs')){console.log(JSON.stringify(o));console.error(faites.size,'voix existantes,',Object.keys(o).length,'à faire')}
