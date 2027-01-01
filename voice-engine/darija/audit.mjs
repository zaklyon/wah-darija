// Audit en lecture seule : toutes les phrases de Wah (écriture latine + arabe) passent dans vocalise.py. Rien n'est modifié.
//   node audit.mjs [dossier du site] | python vocalise.py --audit
import fs from 'node:fs';import path from 'node:path';import {createRequire} from 'node:module';
const R=path.resolve(process.argv[2]||path.join(import.meta.dirname,'..','..')),q=createRequire(R+'/'),P=new Map();
const voir=x=>{if(Array.isArray(x)){for(let i=0;i+1<x.length;i++)if(typeof x[i]=='string'&&typeof x[i+1]=='string'&&/[a-z]/i.test(x[i])&&!/[\u0600-\u06ff]/.test(x[i])&&/[\u0600-\u06ff]/.test(x[i+1])&&!/[a-z]{3}/i.test(x[i+1])){P.set(x[i].split('|')[0]+'\n'+x[i+1],1)}x.forEach(voir)}else if(x&&typeof x=='object')Object.values(x).forEach(voir)};
for(const f of['cours.js','methode.js','themes.js','conversations.js','epreuves-contenu.js','guides-passe.js','guides-demander.js','guides-relier.js']){const p=R+'/'+f;if(!fs.existsSync(p))continue;const m=f=='cours.js'?new Function(fs.readFileSync(p,'utf8')+';return COURSE')():q(p);voir(m)}
process.stdout.write(JSON.stringify([...P.keys()].map(k=>k.split('\n'))));
