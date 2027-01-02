// Fiche de relecture de l'étape 3, pour une personne qui a grandi à Mostaganem.   node outils/relecture-passe.mjs
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import P from '../guides-passe.js';
import E from '../exercices.js';
const PAR=E.PAR,ids=Object.keys(P.GUIDES),NIV={M:'Relevé à Mostaganem',O:'Relevé à Oran',F:'Entendu en famille',C:'Construit avec la règle',R:'Écrit pour le cours'};
const rep='Réponse : ______________________________';
export const fiche=()=>{const l=['# Raconter hier : fiche de relecture','',
 'Pour une personne qui a grandi à Mostaganem. Compter environ une demi-heure. On peut la faire au téléphone, et en plusieurs fois.','',
 'Prénom : ____________  A grandi à : ____________  Quartier : ____________  Date : ____________','',
 '**Comment faire.** Lis la phrase en français et laisse la personne parler, sans lui montrer nos versions. Écris exactement ce qu’elle dit, même si ce n’est pas ce que tu attendais. Demande ensuite : « Et tes parents, ils le disaient pareil ? » Il n’y a pas de mauvaise réponse : c’est le cours qu’on vérifie, pas la personne.','',
 '## A. À dire en darija','','### Les questions qui comptent le plus','','Elles changent plusieurs leçons. Si tu n’as que dix minutes, fais seulement ces sept-là.',''];
 // Prioritaires d'abord, puis les autres, sous un même numéro dans les deux parties
 const Q=ids.flatMap(id=>P.GUIDES[id].demander),rang=[...Q.filter(q=>q[2]),...Q.filter(q=>!q[2])],nb=Q.filter(q=>q[2]).length;
 rang.forEach(([q],i)=>{if(i==nb)l.push('### S’il te reste du temps','');l.push(`${i+1}. ${q}`,`   ${rep}`,'')});
 l.push('### Les phrases du cours','');
 for(const id of ids){l.push(`**${PAR[id].t}**`,'');P.GUIDES[id].essais.forEach((e,i)=>l.push(`- ${id}-${i+1}. ${e[0]}`,`  ${rep}`));l.push('')}
 l.push('---','','## B. Nos versions, à comparer ensuite','','Ne montre cette partie qu’une fois la partie A terminée. Dans « Verdict », écris **oui**, **se dit aussi** ou **non**.','','### Les questions','','| N° | Ce que dit le cours | Verdict |','| --- | --- | --- |');
 rang.forEach(([,r],i)=>l.push(`| ${i+1} | ${r} |  |`));
 l.push('');for(const id of ids){const g=P.GUIDES[id];l.push(`### ${PAR[id].t}`,'','| Phrase | Darija | Arabe | Verdict |','| --- | --- | --- | --- |');
  g.essais.forEach((e,i)=>l.push(`| ${id}-${i+1} | ${e[1].split('|')[0]} | ${e[2]} |  |`));
  for(const[d,a,f]of[...g.comparaison,...g.etapes.flatMap(x=>x[2])])l.push(`| ${f} | ${d} | ${a} |  |`);
  l.push('','| Forme | D’où elle vient | Source ou raison |','| --- | --- | --- |');for(const[f,k,s]of g.surete)l.push(`| ${f} | ${NIV[k]} | ${s} |`);l.push('')}
 l.push('## C. Pour finir','','- Une phrase de cette fiche qui sonne faux, même si on la comprend : ______________________________','- Un mot que tu emploies tout le temps pour raconter une histoire et qui manque ici : ______________________________','- Raconte ta journée d’hier en trois phrases, comme tu veux : ______________________________','');
 return l.join('\n')};
if(process.argv[1]===fileURLToPath(import.meta.url)){fs.writeFileSync(new URL('../docs/relecture-passe.md',import.meta.url),fiche());console.log('docs/relecture-passe.md')}
