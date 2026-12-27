// Réponse orale enregistrée pendant une leçon (testée dans tests/micro.test.mjs). Elle reste en mémoire, jamais rangée.
//
// Le navigateur répond plus tard, deux fois : quand la personne autorise le micro, puis quand l'enregistrement s'arrête.
// Chaque prise a un numéro. « jette » et une nouvelle prise le font avancer : une réponse qui porte un ancien numéro
// arrête sa piste et ne crée rien.
const WahMicro=(()=>{
const creer=({demander,enregistreur,creeUrl,oteUrl})=>{
 let tour=0,attente=false,rec=null,flux=null,url='';
 const coupe=st=>{try{st?.getTracks().forEach(t=>t.stop())}catch(e){}},oublie=()=>{if(url)oteUrl(url);url=''};
 const lache=()=>{tour++;attente=false;const r=rec,st=flux;rec=flux=null;try{if(r?.state=='recording')r.stop()}catch(e){}coupe(st)};
 return{
  get url(){return url},get enCours(){return rec?.state=='recording'},
  // 'ok' : ça enregistre ; 'refus' : pas de micro ; '' : la personne est passée à autre chose entre-temps
  async demarrer(fini){lache();const t=tour;attente=true;let st;
   try{st=await demander()}catch(e){if(t!=tour)return'';attente=false;return'refus'}
   if(t!=tour){coupe(st);return''}attente=false;
   try{const l=[],r=enregistreur(st);r.ondataavailable=e=>{if(t==tour)l.push(e.data)};
    r.onstop=()=>{coupe(st);if(t!=tour)return;rec=flux=null;oublie();url=creeUrl(l,r.mimeType);fini()};
    rec=r;flux=st;r.start();return'ok'}
   catch(e){rec=flux=null;coupe(st);return'refus'}},
  // Fin normale : la réponse est gardée. Si l'autorisation n'est pas encore arrivée, la prise est abandonnée.
  arreter(){if(attente)return lache();try{if(rec?.state=='recording')rec.stop()}catch(e){lache()}},
  jette(){lache();oublie()}}};
return{creer}})();
if(typeof module!='undefined')module.exports=WahMicro;
