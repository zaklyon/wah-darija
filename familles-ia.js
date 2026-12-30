// Wah Games : stratégie choisie à partir de la seule vue publique.
// Ne jamais recevoir l'état de la partie, la pioche ou la main adverse.
const WahFamillesIA=(()=>{
 const F=typeof module==='undefined'?WahFamilles:require('./familles.js');
 const choisir=(vue,{niveau='normal',historique=[],hasard=Math.random}={})=>{
  if(vue.termine||vue.tour!==vue.joueur||!vue.main.length)return null;
  const fam=c=>c.split(':')[0];
  const legal=F.CARTES.filter(c=>vue.main.some(x=>fam(x)===fam(c))&&!vue.main.includes(c)&&!vue.gagnees.flat().includes(fam(c)));
  if(!legal.length)return null;
  const score=(c)=>{
   const f=fam(c);
   const count=vue.main.filter(x=>fam(x)===f).length;
   let oppAcq=0,oppReq=0;
   if(niveau==='expert'){
    const h=Array.isArray(historique)?historique:[];
    if(vue.dernier&&h[h.length-1]!==vue.dernier)h.push(vue.dernier);
    let lastOppReq=null;
    for(let i=h.length-1;i>=0;i--){
     const e=h[i];
     if(!e||typeof e!=='object'||(e.joueur!==0&&e.joueur!==1)||!F.CARTES.includes(e.carte))continue;
     if(e.resultat==='recu'||e.resultat==='pioche-cible'){
      if(e.carte===c)oppAcq=e.joueur;
     }
     if(e.joueur!==vue.joueur&&lastOppReq===null)lastOppReq=fam(e.carte);
    }
    if(lastOppReq===fam(c))oppReq=1;
   }
   return[niveau==='expert'?oppAcq:0,count,niveau==='expert'?oppReq:0];
  };
  const maxScore=niveau==='facile'?0:Math.max(...legal.map(c=>score(c)[1]));
  const cands=legal.filter(c=>{
   if(niveau==='facile')return true;
   const s=score(c);
   if(s[1]!==maxScore)return false;
   if(niveau==='expert'){
    const maxOpp=Math.max(...legal.filter(x=>score(x)[1]===maxScore).map(x=>score(x)[0]));
    if(s[0]!==maxOpp)return false;
    const maxReq=Math.max(...legal.filter(x=>score(x)[1]===maxScore&&score(x)[0]===maxOpp).map(x=>score(x)[2]));
    if(s[2]!==maxReq)return false;
   }
   return true;
  });
  return cands[Math.floor(hasard()*cands.length)];
 };
 return{choisir};
})();
if(typeof module!=='undefined')module.exports=WahFamillesIA;
