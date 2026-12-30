// Usage : node outils/oral/rapport.mjs manifest.json resultats.json
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {evaluer} from './evaluation.mjs';
const [manif,result]=process.argv.slice(2);if(!manif||!result)throw Error('Indiquer manifest.json et resultats.json');
const brut=fs.readFileSync(manif),r=JSON.parse(fs.readFileSync(result,'utf8'));
if(r.manifestSha256!==createHash('sha256').update(brut).digest('hex'))throw Error('Le résultat ne correspond pas à ce manifest');
console.log(JSON.stringify({moteur:r.moteur,...evaluer(JSON.parse(brut),r.resultats)},null,2));
