// Banc d'essai comparatif : 150 distributions rejouées en inversant les places.
// Ce n'est pas une mesure de la difficulté ressentie par un humain.
import F from '../../familles.js';
import A from '../../familles-ia.js';
const rng=g=>()=>((g=(Math.imul(g,1664525)+1013904223)>>>0)/4294967296);
for(const [a,b] of [['normal','facile'],['expert','facile'],['expert','normal']]){
 let wins=0,moves=0,stalls=0,max=0;
 for(let g=1;g<=150;g++)for(let side=0;side<2;side++){
  let p=F.nouvelle(g),h=[],n=0,r=rng(g*123+side);
  while(!p.termine&&n++<1000){
   const c=A.choisir(F.vue(p,p.tour),{niveau:p.tour===side?a:b,historique:h,hasard:r});
   const z=F.demande(p,p.tour,c);if(!z.ok)throw Error('Demande invalide '+c);
   p=z.partie;h.push(p.dernier)
  }
  if(!p.termine)stalls++;else wins+=p.gagnant===side;
  moves+=n;max=Math.max(max,n);
 }
 console.log(a,b,JSON.stringify({wins,total:300,stalls,average:Math.round(moves/300),max}));
}
