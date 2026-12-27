// Ajoute les nouveaux mots et étapes au registre. Refuse de retirer ou renommer un identifiant existant.
import fs from 'node:fs';import {identifiants} from '../tests/cours.mjs';
const f=new URL('../tests/identifiants.json',import.meta.url),a=identifiants(),v=fs.existsSync(f)?JSON.parse(fs.readFileSync(f)):{mots:[],etapes:{}};
const perdus=[...v.mots.filter(m=>!a.mots.includes(m)),...Object.keys(v.etapes).filter(e=>a.etapes[e]!=v.etapes[e])];if(perdus.length){console.error('Identifiants perdus :',perdus);process.exit(1)}
fs.writeFileSync(f,JSON.stringify(a,null,1)+'\n');console.log(a.mots.length,'mots,',Object.keys(a.etapes).length,'étapes');
