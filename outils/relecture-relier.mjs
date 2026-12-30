// Fiche de relecture des étapes 5 et 6, pour une personne qui a grandi à Mostaganem.   node outils/relecture-relier.mjs
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import D from '../guides-relier.js';
import E from '../exercices.js';
const PAR=E.PAR,ids=Object.keys(D.GUIDES),NIV={M:'Relevé à Mostaganem',O:'Relevé à Oran',C:'Construit avec la règle',R:'À valider'},rep='Réponse : ______________________________';
export const fiche=()=>{const Q=ids.flatMap(id=>D.GUIDES[id].demander),rang=[...Q.filter(q=>q[2]),...Q.filter(q=>!q[2])],nb=Q.filter(q=>q[2]).length;
 const l=['# Relier ses idées, parler comme à la maison : fiche de relecture','',
 'Ce n’est pas un exercice : c’est le cours qu’on vérifie, pas la personne. Pour quelqu’un qui a grandi à Mostaganem. Une seule réponse aide déjà.','',
 'A grandi à : ____________  Date : ____________','',
 '**Comment faire.** Lis la situation en français et laisse la personne parler, sans lui montrer nos versions. Écris ce que tu entends, à ta façon. Tu peux aussi poser une seule question au détour d’une conversation.','',
 '## A. À dire en darija','','### Les questions qui comptent le plus','',`Elles changent des leçons entières. Il y en a ${nb}.`,''];
 rang.forEach(([q],i)=>{if(i==nb)l.push('### S’il te reste du temps','');l.push(`${i+1}. ${q}`,`   ${rep}`,'')});
 l.push('### Les phrases du cours','');
 for(const id of ids){l.push(`**${PAR[id].t}**`,'');D.GUIDES[id].essais.forEach((e,i)=>l.push(`- ${id}-${i+1}. ${e[0]}`,`  ${rep}`));l.push('')}
 l.push('---','','## B. Nos versions, à comparer ensuite','','Ne montre cette partie qu’une fois la partie A terminée. Dans « Verdict », écris **oui**, **se dit aussi** ou **non**.','','### À valider en premier','','Aucune étude consultée ne confirme ces formes. Elles sont dans le cours, mais elles attendent une réponse.','','| Leçon | Forme | Pourquoi | Verdict |','| --- | --- | --- | --- |');
 for(const id of ids)for(const[f,k,s]of D.GUIDES[id].surete)if(k=='R')l.push(`| ${PAR[id].t} | ${f} | ${s} |  |`);
 l.push('','### Les questions','','| N° | Ce que dit le cours | Verdict |','| --- | --- | --- |');rang.forEach(([,r],i)=>l.push(`| ${i+1} | ${r} |  |`));l.push('');
 for(const id of ids){const g=D.GUIDES[id];l.push(`### ${PAR[id].t}`,'','| Phrase | Darija | Arabe | Verdict |','| --- | --- | --- | --- |');
  g.essais.forEach((e,i)=>l.push(`| ${id}-${i+1} | ${e[1].split('|')[0]} | ${e[2]} |  |`));for(const[d,a,f]of[...g.comparaison,...g.etapes.slice(0,3).flatMap(x=>x[2])])l.push(`| ${f} | ${d} | ${a} |  |`);
  l.push('',`**Dialogue : ${g.dialogue.t}.** Est-ce que deux personnes de Mosta se parleraient comme ça ?`,'','| Qui | Darija | Arabe | Français | Verdict |','| --- | --- | --- | --- | --- |');for(const[q,d,a,f]of g.dialogue.l)l.push(`| ${q} | ${d} | ${a} | ${f} |  |`);
  l.push('','| Forme | Niveau | Source ou raison |','| --- | --- | --- |');for(const[f,k,s]of g.surete)l.push(`| ${f} | ${NIV[k]} | ${s} |`);l.push('')}
 l.push('### Mots acceptés, mais pas encore enseignés ailleurs','','| Mot | Sens | Niveau | Source ou raison |','| --- | --- | --- | --- |');for(const[m,f,k,s]of D.MOTS)l.push(`| ${m} | ${f} | ${NIV[k]} | ${s} |`);l.push('');
 return l.join('\n')};
if(process.argv[1]===fileURLToPath(import.meta.url)){fs.writeFileSync(new URL('../docs/relecture-relier.md',import.meta.url),fiche());console.log('docs/relecture-relier.md')}
