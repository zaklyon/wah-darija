/* Contrôleur de table, indépendant de la sauvegarde, du réseau et de la langue.
 * Les seules actions du moteur sont demande(), nouvelle(), vue().
 * La confirmation est une pratique orale libre, jamais une reconnaissance vocale. */
const WahTableFamilles=(()=>{
 const A=typeof module==='undefined'?WahFamillesIA:require('../familles-ia.js');
 const famille=id=>id.split(':')[0];
 const creer=(moteur,{mode='ia',graine=1,hasard=Math.random,niveau='normal',strategie=A.choisir}={})=>{
  if(!['ia','local'].includes(mode))throw new Error('Mode inconnu');
  niveau=['facile','normal','expert'].includes(niveau)?niveau:'normal';
  const historique=[];
  let partie=moteur.nouvelle(graine),joueur=0,rideau=false,selection=null,numero=0;
  const vue=()=>{
   const p=moteur.vue(partie,joueur);
   const main=rideau||p.termine?[]:p.main;
   const choix=rideau||p.termine||p.tour!==joueur?[]:moteur.CARTES.filter(c=>main.some(x=>famille(x)===famille(c))&&!main.includes(c));
   return{...p,main,choix,selection:selection?{...selection}:null,rideau,mode,niveau,ia:mode==='ia'&&!p.termine&&p.tour===1};
  };
  const nouveau=()=>{historique.push({...partie.dernier});selection=null;const p=moteur.vue(partie,joueur);
   if(mode==='local'&&!p.termine&&p.tour!==joueur){joueur=p.tour;rideau=true}
  };
  const prepare=carte=>{if(!vue().choix.includes(carte))return null;
   selection={carte,jeton:++numero};return{...selection}
  };
  const annule=()=>{selection=null;numero++};
  const confirme=jeton=>{
   if(!selection||selection.jeton!==jeton||!vue().choix.includes(selection.carte))return false;
   const carte=selection.carte;annule();const r=moteur.demande(partie,joueur,carte);
   if(!r.ok)return false;partie=r.partie;nouveau();return true
  };
  const pret=()=>{if(!rideau)return false;rideau=false;return true};
  const tourIA=()=>{
   if(!vue().ia)return false;
   // Ne jamais donner l'état complet au joueur automatique.
   const carte=strategie(moteur.vue(partie,1),{niveau,hasard,historique:historique.map(e=>({...e}))});
   if(!carte)return false;const r=moteur.demande(partie,1,carte);
   if(!r.ok)return false;partie=r.partie;nouveau();return true
  };
  return{vue,prepare,annule,confirme,pret,tourIA}
 };
 return{creer}
})();
if(typeof module!=='undefined')module.exports=WahTableFamilles;
