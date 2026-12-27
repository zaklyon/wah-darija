import fs from 'node:fs';
const lis=f=>fs.readFileSync(new URL('../'+f,import.meta.url),'utf8');
export const {COURSE,FEM}=new Function(lis('cours.js')+';return{COURSE,FEM}')();
export const cid=t=>{let h=5381;for(const c of t)h=(h*33^c.charCodeAt(0))>>>0;return'v'+h.toString(36)}; // même calcul que app.js
export const app=lis('app.js'),paquet=u=>JSON.parse(lis(`voix/${u}.json`));
export const textes=COURSE.flatMap((u,i)=>[...u.l.flatMap(l=>[...l.w,...l.s]),...(u.r?.l||[]),...u.d.l.map(d=>[d[1],d[3],d[2]])].map(x=>({u:i,dz:x[0],ar:x[1],fr:x[2]})));
