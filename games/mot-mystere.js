// Les mots (et leur traduction) viennent du cours existant. Les indices en français
// aident à chercher une formulation personnelle ; aucune réponse orale n'est notée.
(function(root){
 'use strict';
 const specs=[
 ['qahwa',['7lib','sokkor','nechrob'],'Une boisson qu’on commande au comptoir.'],
 ['latay',['ma','sokkor','nechrob'],'Une boisson chaude que l’on sert aux invités.'],
 ['khobz',['nakoul','kesra','ftour'],'On en prend un morceau pour accompagner le repas.'],
 ['7out',['b7ar','sardin','nakoul'],'On peut en acheter au marché et le faire cuire.'],
 ['batata',['tomatich','nakoul','merga'],'On en fait des frites.'],
 ['dar',['bab','saken','el-3ayla'],'Un endroit où on vit avec ses proches.'],
 ['kar',['trig','loto','nrou7'],'Un moyen de transport collectif.'],
 ['sbitar',['mrid','et-tbib','ed-dwa'],'Un endroit où l’on soigne les gens.'],
 ['7anout',['drahem','chrit','ghali'],'Un endroit pour faire ses achats.'],
 ['b7ar',['ma','7out','sardin'],'Une immense étendue bleue près de Mosta.'],
 ['chems',['sekhana','sif','es-sba7'],'Elle éclaire le ciel pendant la journée.'],
 ['nou',['ma','mechta','berd'],'Ça tombe du ciel.'],
 ['djeddi',['bouya','radjel','7anna'],'Le père de l’un de mes parents.'],
 ['yemma',['bouya','mra','benti'],'La personne qui est ma mère.'],
 ['sa3a',['el-waqt','nhar','winta'],'Unité de temps de soixante minutes.'],
 ['drahem',['ghali','rkhis','chrit'],'On s’en sert pour payer.'],
 ['kerchi',['nakoul','ji3an','youja3ni'],'Une partie du corps sous la poitrine.'],
 ['ed-dwa',['mrid','et-tbib','sbitar'],'Quelque chose que l’on prend pour se soigner.'],
 ['loto',['trig','kar','nrou7'],'Un moyen de transport avec quatre roues.'],
 ['ri7',['nou','berd','chems'],'On la sent quand l’air bouge.']
 ];
 // Les identifiants sont vérifiés au chargement ; une évolution du lexique ne doit
 // jamais faire apparaître une carte dont le mot ou une interdiction est absent.
 function cartes(cours){
  const mots=new Map(cours.flatMap(u=>u.l.flatMap(l=>l.w)).map(w=>[w[0],{dz:w[0],ar:w[1],fr:w[2]}]));
  return specs.flatMap(([id,interdits,indice])=>{
   const mot=mots.get(id),non=interdits.map(x=>mots.get(x));return mot&&non.every(Boolean)?[{id,mot,non,indice}]:[];
  });
 }
 function partie(deck,hasard=Math.random){
  const pile=[...deck];for(let i=pile.length-1;i>0;i--){const j=Math.floor(hasard()*(i+1));[pile[i],pile[j]]=[pile[j],pile[i]]}
  const tirage=pile.slice(0,8),historique=[];
  let i=0,phase=tirage.length?'cache':'fini';
  // Le mot reste hors de l'état public pendant le passage du téléphone.
  const vue=()=>({phase,tour:i+1,total:tirage.length,joueur:i%2+1,score:historique.filter(x=>x.trouve).length,carte:phase==='visible'?tirage[i]:null,historique:phase==='fini'?historique.map(x=>({...x})):[]});
  return {vue,revele(){if(phase!=='cache')return false;phase='visible';return true},
   decide(trouve,tour){if(phase!=='visible'||tour!==i+1||typeof trouve!=='boolean')return false;historique.push({mot:tirage[i].mot,trouve});i++;phase=i===tirage.length?'fini':'cache';return true}};
 }
 const api={cartes,partie};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.WahMystere=api;
})(typeof globalThis!=='undefined'?globalThis:this);
