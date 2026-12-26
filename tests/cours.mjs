import fs from 'node:fs';
const lis=f=>fs.readFileSync(new URL('../'+f,import.meta.url),'utf8');
export const {COURSE,FEM,MEME_VOIX}=new Function(lis('cours.js')+';return{COURSE,FEM,MEME_VOIX}')();
export const cid=t=>{t=MEME_VOIX[t]||t;let h=5381;for(const c of t)h=(h*33^c.charCodeAt(0))>>>0;return'v'+h.toString(36)}; // même calcul que app.js
export const app=lis('app.js'),paquet=u=>JSON.parse(lis(`voix/${u}.json`));
export const textes=COURSE.flatMap((u,i)=>[...u.l.flatMap(l=>[...l.w,...l.s]),...(u.r?.l||[]),...u.d.l.map(d=>[d[1],d[3],d[2]])].map(x=>({u:i,dz:x[0],ar:x[1],fr:x[2]})));
// Identifiants utilisés par la progression : mots et étapes
export const identifiants=()=>({mots:COURSE.flatMap(u=>u.l.flatMap(l=>l.w.map(w=>w[4]||w[0]))),etapes:Object.fromEntries(COURSE.flatMap((u,i)=>[...u.l.map((l,j)=>[i+'-'+j,l.t]),...(u.r?[[i+'-r',u.r.t]]:[]),[i+'-d',u.d.n]]))});
