// Banc reproductible et non clinique : même catalogue, mêmes graines et mêmes élèves fictifs.
// Aucun appel réseau, aucune donnée réelle. Le modèle d'apprentissage est une hypothèse (tests/eleves.mjs).
import A from '../adaptation.js';
import E from '../exercices.js';
import K from '../suivi.js';
import {PROFILS,alea,seance,MESURES} from '../tests/eleves.mjs';
const jours=Number(process.argv[2]||7),tirages=Number(process.argv[3]||3);
if(!Number.isInteger(jours)||jours<2||jours>60||!Number.isInteger(tirages)||tirages<1||tirages>50)throw Error('Usage : node outils/audit-pedagogique.mjs [jours 2..60] [tirages 1..50]');
const profils={...PROFILS,oubli:{...PROFILS.debutant,nom:'Débutant qui oublie vite',creer:h=>{const p=PROFILS.debutant.creer(h),nuit=p.el.nuit;p.el.nuit=()=>nuit(3);return p}}};
// Une sonde fixe couvre chaque leçon, plutôt que les seuls exercices que le moteur choisit.
// On sonde les vraies probabilités du simulateur, sans faire répondre/apprendre l'élève.
const h0=alea(9917);E.avecHasard(h0);const O=A.outils(h0),sondes=E.LECONS.flatMap(l=>[1,4].map(m=>{const q=A.question(l.id,m,{O});return q&&{...q,soutien:null}})).filter(Boolean);
const moy=v=>v.reduce((a,b)=>a+b,0)/v.length;
const niveau=p=>moy(Object.values(p.competences).map(x=>x.niveau));
const vraie=(el,genre)=>moy(Object.values(el[genre]));
const mesure=el=>({production:vraie(el,'P'),reception:vraie(el,'R'),sonde:moy(sondes.map(q=>el.chance(q)))});
const arrondi=n=>Math.round(n*1000)/1000;
const resultats={jours,tirages,sondes:sondes.length,profils:{}};
for(const [id,p] of Object.entries(profils)){
 const mesures=[];for(let i=1;i<=tirages;i++){
  const h=alea(i*1000+7);E.avecHasard(h);const x=p.creer(h),avant=mesure(x.el),estimeAvant=niveau(A.profil(x.w,x.auj,x.opt));let premier,dernier,total=[];
  for(let d=0;d<jours;d++){
   const s=seance(x.el,x.w,K.jour(x.auj,d),{...x.opt,hasard:h});if(!premier)premier=s;dernier=s;total.push(s);x.el.nuit();
  }
  const fin=mesure(x.el),estimeApres=niveau(A.profil(x.w,K.jour(x.auj,jours),x.opt));
  // Deux semaines sans pratique : même sonde, pas un score de prononciation.
  for(let d=0;d<14;d++)x.el.nuit();const apresPause=mesure(x.el);
  const n=total.reduce((a,s)=>a+s.questions.length,0);mesures.push({productionAvant:avant.production,productionFin:fin.production,receptionAvant:avant.reception,receptionFin:fin.reception,sondeAvant:avant.sonde,sondeFin:fin.sonde,sondeApresPause:apresPause.sonde,estimeAvant,estimeApres,questions:n,justes:total.reduce((a,s)=>a+s.questions.filter(q=>q.z.juste).length,0)/n,reconnaissanceJ1:MESURES.reconnaitre(premier),reconnaissanceFin:MESURES.reconnaitre(dernier),expressionJ1:MESURES.expression(premier),expressionFin:MESURES.expression(dernier),repriseJ1:MESURES.anciennes(premier)});
 }
 resultats.profils[id]={nom:p.nom,...Object.fromEntries(Object.keys(mesures[0]).map(k=>[k,arrondi(moy(mesures.map(x=>x[k])))]))};
}
E.avecHasard(Math.random);console.log(JSON.stringify(resultats,null,2));
