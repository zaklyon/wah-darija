// Rassemble les mesures d'un dossier de sons : node voice-engine/bilan.mjs dossier > voice-engine/resultats.json
// Aucune note globale : l'écart automatique, la vitesse et les droits ne se mélangent pas, et aucun ne remplace l'écoute.
import fs from 'node:fs';
const lit=f=>JSON.parse(fs.readFileSync(f,'utf8')),med=l=>{const s=[...l].sort((a,b)=>a-b);return s.length?s[s.length>>1]:null},r=(x,n=3)=>x==null?null:+x.toFixed(n);
export const bilan=(D,P=lit(new URL('phrases.json',import.meta.url)))=>{const E=fs.existsSync(D+'/ecoute.json')?lit(D+'/ecoute.json'):{},cat=new Map(P.map(p=>[p.id,p.categorie])),O=[];
 for(const f of fs.readdirSync(D).filter(f=>f.endsWith('.json')&&f!='ecoute.json').sort()){const j=lit(D+'/'+f),V=new Map();for(const e of j.essais){if(!V.has(e.voix))V.set(e.voix,[]);V.get(e.voix).push(e)}
  for(const[v,l]of V){const ok=l.filter(e=>e.fichier),ec=ok.map(e=>[e.phrase,E[e.fichier]?.ecart]).filter(x=>x[1]!=null),c=ok.filter(e=>e.calcul_s!=null);
   O.push({moteur:f.replace('.json',''),voix:v,sons:ok.length,erreurs:l.length-ok.length,ecoutes:ec.length,ecart_median:r(med(ec.map(x=>x[1]))),bien_reconnues:ec.filter(x=>x[1]<=.15).length,perdues:ec.filter(x=>x[1]>=.6).length,par_categorie:Object.fromEntries([...new Set(cat.values())].map(k=>[k,r(med(ec.filter(x=>cat.get(x[0])==k).map(x=>x[1])))])),calcul_sur_duree:c.length?r(c.reduce((n,e)=>n+e.calcul_s,0)/c.reduce((n,e)=>n+e.duree_s,0),2):null,machine:j.machine||null})}}
 return O.sort((a,b)=>(a.ecart_median??9)-(b.ecart_median??9)||b.bien_reconnues-a.bien_reconnues)};
if(process.argv[2])console.log(JSON.stringify(bilan(process.argv[2]),null,1));
