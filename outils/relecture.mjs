// Fiches à faire relire par une personne de Mostaganem : npm run relecture -- 1 3   (numéros de chapitres)
import fs from 'node:fs';import {COURSE,FEM} from '../tests/cours.mjs';
const frag=new Set(JSON.parse(fs.readFileSync(new URL('voix-fragiles.json',import.meta.url)))),src={M:'Mostaganem (étude)',O:'Oran (étude)'},nums=process.argv.slice(2).map(Number);
for(const n of nums.length?nums:[1,3]){const u=COURSE[n-1],nom=u.t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z]+/g,'-');let t=`# Relecture, chapitre ${n} : ${u.t}

Relecteur ou relectrice : ____________  Grandi(e) à : ____________  Date : ____________

Pour chaque ligne : est-ce qu'on le dit comme ça à Mostaganem ? Écoute la voix dans l'app, puis note **oui**, **variante** (avec la forme) ou **non** (avec la correction). Une forme partagée avec d'autres régions est bonne si elle s'entend aussi à Mosta.

« À écouter » signale une voix mal reconnue au contrôle automatique.
`;
 const tab=(titre,l)=>{t+=`\n## ${titre}\n\n| Darija | Arabe | Français | Origine | Voix | Verdict et correction |\n| --- | --- | --- | --- | --- | --- |\n`;for(const[dz,ar,fr,s]of l)t+=`| ${dz}${FEM[dz]?`<br>au féminin : ${FEM[dz]}`:''} | ${ar} | ${fr} | ${s} | ${frag.has(dz)?'à écouter':''} | |\n`};
 for(const l of u.l){tab(l.t+' : mots',l.w.map(w=>[w[0],w[1],w[2],src[w[3]]||'sans attribution']));tab(l.t+' : phrases',l.s.map(s=>[...s,'rédigée pour le cours']));t+=`\nExplication affichée : ${l.tip}\n`}
 if(u.r)tab('Récit : '+u.r.t,u.r.l.map(s=>[...s,'rédigé pour le cours']));tab('Dialogue : '+u.d.n,u.d.l.map(d=>[d[1],d[3],d[2],'rédigé pour le cours']));
 const f=`docs/relecture-${n}-${nom}.md`;fs.writeFileSync(new URL('../'+f,import.meta.url),t);console.log(f)}
