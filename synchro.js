// Synchronisation avec le serveur, sans dépendre de Supabase (testée dans tests/ avec un faux serveur et avec le vrai SQL).
//
// L'écriture porte le numéro de version lu. Si un autre appareil a écrit entre-temps, le serveur refuse et renvoie
// son état : on fusionne et on recommence. Rejouer un envoi dont la réponse s'est perdue ne change rien.
const WahSynchro=(()=>{
const creer=({charger,ecrire,lire,absorber,statut=()=>{},canon,delai=700,attendre=setTimeout,annuler=clearTimeout})=>{
 let version=null,distant=null,encours=null,encore=false,tm=0,echecs=0,fini=false,st='';
 const dit=s=>{if(!fini&&s!=st)statut(st=s)},sale=()=>distant===null||canon(lire())!=distant;
 // ancien = colonne data, où une page restée sur l'ancienne version écrit encore : toujours fusionnée elle aussi.
 // Sans risque de double compte, car cette version ne connaît pas les compteurs : ses totaux rejoignent la base.
 const recu=r=>{version=r.version;distant=r.etat?canon(r.etat):'';if(r.etat)absorber(r.etat);if(r.ancien)absorber(r.ancien)};
 const tour=async()=>{
  if(version===null){const r=await charger();if(fini)return;recu(r)}
  for(let i=0;i<8;i++){if(!sale())return;dit('attente');const e=JSON.parse(JSON.stringify(lire())),r=await ecrire(e,version);if(fini)return;
   if(r.ok){version=r.version;distant=canon(e)}else recu(r)}
  throw Error('conflits répétés')};
 const plusTard=(ms=delai)=>{annuler(tm);if(!fini)tm=attendre(()=>{envoyer()},ms)};
 const envoyer=()=>{if(fini)return Promise.resolve(false);if(encours){encore=true;return encours}annuler(tm);
  return encours=tour().then(()=>{echecs=0;encours=null;if(fini)return false;if(encore||sale()){encore=false;plusTard()}dit(sale()?'attente':'ok');return!sale()},
   ()=>{encours=null;encore=false;if(fini)return false;echecs++;dit('erreur');plusTard(Math.min(60000,2000*2**(echecs-1)));return false})};
 return{
  envoyer,                                             // envoie tout de suite ; vrai si tout est confirmé
  modifie(){if(sale())dit(echecs?'erreur':'attente');plusTard(echecs?Math.min(60000,2000*2**(echecs-1)):delai)}, // après un changement local
  relire(){version=null;return envoyer()},             // reprend l'état du serveur avant d'écrire
  arreter(){fini=true;annuler(tm)},
  get confirme(){return st=='ok'&&!sale()}}};
return{creer}})();
if(typeof module!='undefined')module.exports=WahSynchro;
