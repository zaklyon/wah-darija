// Banc d'essai hors interface, sans comptes ni réseau.
// Les propositions de WahChoix ne représentent PAS la fréquence des QCM réellement affichés.
import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';
import fs from 'node:fs';
const require=createRequire(import.meta.url);
const {analyse}=require('./audit-pedagogie.js');
const E=require('../exercices.js'), X=require('../choix.js'), C=require('../correction.js');
const alea=seed=>()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
export function echantillon({graines=[413,901],paliers=[0,2,4]}={}){
 const a=[];
 try {
  for(const l of E.LECONS){
   for(const palier of paliers)for(const seed of graines){
    const h=alea(seed); E.avecHasard(h);
    const q=E.question(l.id,palier);
    if(!q)throw new Error('Question manquante : '+l.id+'/'+palier);
    const o=q.sens==='dz'?X.proposer(q,{hasard:h}):null;
    const bons=[...q.ok,...q.aussi||[],...q.famille||[]];
    const options=(o||[]).map(x=>({texte:x.dz,juste:x.juste,acceptee:C.darija(x.dz,{...q,ok:bons,ar:''}).juste}));
    a.push({id:l.id+'-'+palier+'-'+seed,lecon:l.id,palier,forme:o?'qcm':'libre',source:'simulation-generateur',consigne:q.h+': '+(q.lu.fr||q.lu.cue||q.lu.dz||''),options});
   }
   for(const [i,q] of (E.guide?.(l.id)?.essais||[]).entries()){
    a.push({id:l.id+'-guide-'+(i+1),lecon:l.id,palier:0,forme:'libre',source:'cours-guide',consigne:q.lu?.cue||q.h,options:[]});
   }
  }
 } finally { E.avecHasard(Math.random); }
 return a;
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 // Optionnel : relire un échantillon JSON archivé, sans générer de questions.
 const a=process.argv[2]?JSON.parse(fs.readFileSync(process.argv[2],'utf8')):echantillon();
 const rapport=analyse(a);
 const parId=new Map((Array.isArray(a)?a:[]).filter(x=>x&&typeof x==='object').map(x=>[x.id,x]));
 console.log(JSON.stringify({avertissement:'Échantillon simulé ; indices de surface, pas des preuves linguistiques ou pédagogiques.',rapport,detail:rapport.alertes.map(x=>({...x,question:parId.get(x.id)}))},null,2));
}
