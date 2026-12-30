const WahFamillesIA=(()=>{
 const F=typeof module==='undefined'?WahFamilles:require('./familles.js');
 const fam=c=>c.split(':')[0];
 const choisir=(v,{niveau='normal',historique=[],hasard=Math.random}={})=>{
  if(v.termine||v.joueur!==v.tour||!v.main.length)return null;
  const n=new Map();for(const c of v.main)n.set(fam(c),(n.get(fam(c))||0)+1);
  const c=F.CARTES.filter(c=>n.has(fam(c))&&!v.main.includes(c)&&!v.gagnees.flat().includes(fam(c)));
  if(!c.length)return null;
  const tire=a=>a[Math.floor(hasard()*a.length)];
  if(niveau==='facile')return tire(c);
  const connu=new Map();let demande=null;
  if(niveau==='expert')for(const e of [...(Array.isArray(historique)?historique:[]),v.dernier]){
   if(!e||![0,1].includes(e.joueur)||!F.CARTES.includes(e.carte)||!['recu','pioche-cible','pioche-autre','sans-pioche'].includes(e.resultat))continue;
   if(e.resultat==='recu'||e.resultat==='pioche-cible')connu.set(e.carte,e.joueur);
   if(e.joueur!==v.joueur)demande=fam(e.carte);
  }
  const score=x=>100*(connu.get(x)===1-v.joueur?1:0)+10*n.get(fam(x))+(demande===fam(x)?1:0);
  const max=Math.max(...c.map(score));return tire(c.filter(x=>score(x)===max));
 };
 return{choisir};
})();
if(typeof module!=='undefined')module.exports=WahFamillesIA;
