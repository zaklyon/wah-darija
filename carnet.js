// Nouveau module indépendant : aucune écriture de suivi, aucun nouveau moteur de questions.
// Implémentation Monstro, revue : limites strictes, détails sûrs et boutons natifs.
const WahCarnet=(()=>{
 const K=typeof module!='undefined'&&typeof require!='undefined'?require('./suivi.js'):WahSuivi;
 const resume=(w,limite=6)=>{
  if(typeof w!=='object'||w===null)return[];
  let lim=6;
  if(typeof limite==='number'&&Number.isFinite(limite)&&Number.isInteger(limite))lim=Math.max(0,Math.min(limite,12));
  const items=[];
  for(const k in w){
    if(!Object.hasOwn(w,k)||k[0]!=='!')continue;
    const code=k.slice(1);
    if(!Object.hasOwn(K.NOMS,code))continue;
    const x=w[k];
    if(typeof x!=='object'||x===null)continue;
    const n=x.n;
    if(typeof n!=='number'||!Number.isFinite(n)||n<=0)continue;
    let t=x.t;
    if(typeof t!=='number'||!Number.isFinite(t)||t<0)t=0;
    const c=x.c;
    let detail='';
    if(typeof c==='object'&&c!==null){
      let best=null;
      for(const key in c){
        if(!Object.hasOwn(c,key))continue;
        const val=c[key];
        if(typeof val!=='number'||!Number.isFinite(val)||val<=0)continue;
        if(typeof key!=='string'||key.length===0||key.length>120)continue;
        if(best===null||val>best.val||(val===best.val&&key<best.key)){
          best={key,val};
        }
      }
      if(best)detail=best.key;
    }
    items.push({code,nom:K.NOMS[code],poids:n,priorite:n>=2?'prioritaire':'a-revoir',detail,t});
  }
  items.sort((a,b)=>b.poids-a.poids||b.t-a.t||(a.code<b.code?-1:a.code>b.code?1:0));
  return items.slice(0,lim);
};
 const rendu=(w,esc,limite=6)=>{
  const items=resume(w,limite);
  const e=typeof esc==='function'?esc:(s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'));
  let h='<div class="box" id="carnet-erreurs"><h3>Carnet d’erreurs</h3>';
  if(!items.length){
    h+='<p>Aucune erreur à revoir pour le moment.</p>';
  }else{
    for(const it of items){
      h+='<button type="button" class="cours" data-cible="'+e(it.code)+'"><span class="t" style="min-width:0;overflow-wrap:anywhere">'+e(it.nom)+'<small>'+(it.priorite==='prioritaire'?'Prioritaire':'À revoir');
      if(it.detail)h+=' · '+e(it.detail);
      h+='</small></span><span aria-hidden="true">›</span></button>';
    }
  }
  h+='</div>';
  return h;
};
 return{resume,rendu};
})();
if(typeof module!='undefined')module.exports=WahCarnet;
