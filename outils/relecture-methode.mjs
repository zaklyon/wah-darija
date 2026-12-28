// Fiche à faire relire par une personne de Mostaganem, faite à partir du contenu réel : npm run relecture:methode
import fs from 'node:fs';import {createRequire} from 'node:module';const q=createRequire(import.meta.url);
const L=q('../langue.js'),M=q('../methode.js'),C=q('../conversations.js'),T=q('../themes.js');
let t=`# Relecture de la méthode

Relecteur ou relectrice : ____________  Grandi(e) à : ____________  Date : ____________

**Comment faire.** Lis le français, laisse la personne dire la phrase, puis compare. Ne montre pas notre version avant : on finit par dire oui à tout. Note **oui**, **variante** ou **non**, avec sa forme.

Commence par la partie 1 : elle touche le plus de leçons.

## 1. Les questions qui changent des leçons entières

| Leçon | Question | Réponse |
| --- | --- | --- |
`;
for(const l of M.L)if(l.doute)t+=`| ${l.t} | ${l.doute} |  |\n`;
t+='| Écriture | Si quelqu’un écrit « 3ayit », tu lis « je suis fatigué » (3yit), « appelle ! » (3ayyet), ou les deux ? |  |\n';
t+=`\n## 2. Les verbes conjugués avec la règle, sans source directe\n\nLes formes à écouter sont celles d'une femme et de « nous ».\n\n| Verbe | Tu … (à une femme) | Nous … | Hier, il … | Verdict |\n| --- | --- | --- | --- | --- |\n`;
for(const v of Object.values(L.V))if(v.sur=='R')t+=`| ${v.fr.inf} | ${v.pres[2]} | ${v.pres[5]} | ${v.past[3]} |  |\n`;
t+='\n## 3. Les conversations\n';
for(const c of C)t+=`\n### ${c.t}\n\n| Qui | Français | Notre darija | Verdict |\n| --- | --- | --- | --- |\n`+c.tours.map(([d,,f,,ok,,fr])=>`| La famille | ${f} | ${d} |  |\n`+(ok?`| Toi | ${fr} | ${ok.split('|')[0]} |  |\n`:'')).join('');
t+='\n## 4. Le vocabulaire en phrases\n';
for(const x of T)t+=`\n### ${x.t}\n\n| Français | Notre darija | Verdict |\n| --- | --- | --- |\n`+x.mots.map(m=>`| ${m[5]} | ${m[3]} |  |\n`).join('');
fs.writeFileSync(new URL('../docs/relecture-methode.md',import.meta.url),t);console.log('docs/relecture-methode.md');
