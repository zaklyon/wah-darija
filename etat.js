// État de la progression : fonctions pures, sans navigateur ni réseau (testées dans tests/).
//
// Chaque appareil n'augmente que SON compteur (dev[id]). Fusionner, c'est prendre le maximum
// compteur par compteur : l'ordre et les répétitions ne changent rien, aucun gain n'est perdu ni compté deux fois.
// base = points d'avant les compteurs (format 1). xp, days, last et streak sont recalculés, jamais fusionnés.
// w (mots, compétences, confusions) : un mot garde sa valeur la plus récente ; le suivi des compétences réunit les réponses (suivi.js).
const WahEtat=(()=>{
const Sv=()=>typeof module!='undefined'&&typeof require!='undefined'?require('./suivi.js'):WahSuivi;
const fresh=(r=0)=>({v:2,r,t:0,base:{xp:0,days:{},streak:0,last:''},dev:{},xp:0,days:{},streak:0,last:'',done:{},w:{},mine:{},goal:30,arab:false,ecr:false,snd:true});
// Empreinte stable, pour comparer deux états et départager deux valeurs de même date
const canon=o=>o&&typeof o=='object'?'{'+Object.keys(o).filter(k=>o[k]!==undefined).sort().map(k=>JSON.stringify(k)+':'+canon(o[k])).join()+'}':JSON.stringify(o)??'null';
const copy=o=>JSON.parse(JSON.stringify(o));
const ecart=(a,b)=>Math.round((Date.parse(a+'T12:00Z')-Date.parse(b+'T12:00Z'))/864e5);
const avant=(d,n=1)=>new Date(Date.parse(d+'T12:00Z')-n*864e5).toISOString().slice(0,10);
const mx=(x={},y={})=>{const o={...x};for(const k in y)o[k]=Math.max(o[k]||0,y[k]);return o};
const recent=(x,y)=>!x?y:!y?x:(x.t||0)!=(y.t||0)?((x.t||0)>(y.t||0)?x:y):canon(x)>=canon(y)?x:y;
const nw=(x={},y={})=>{const o={...x};for(const k in y)o[k]=recent(o[k],y[k]);return o};
const acquis=(x={},y={})=>{const S=Sv(),o={...x};for(const k in y)o[k]=S.suivi(k)?S.fusion(k,o[k],y[k]):recent(o[k],y[k]);return o};
// Recalcule totaux et série
const derive=s=>{const l=[s.base,...Object.values(s.dev)];s.xp=0;s.days={};
 for(const c of l){s.xp+=c.xp||0;for(const d in c.days)s.days[d]=(s.days[d]||0)+c.days[d]}
 s.last=Object.keys(s.days).filter(d=>s.days[d]>0).concat(s.base.last||'').sort().pop()||'';
 let n=0;while(s.last&&s.days[avant(s.last,n)]>0)n++;
 const e=s.base.last?ecart(s.last,s.base.last):-1;if(e>=0&&e<=n)n=Math.max(n,e+(s.base.streak||0));
 s.streak=n;return s};
// Accepte n'importe quelle sauvegarde existante ; le format 1 devient la base
const lire=x=>{if(!x||typeof x!='object')return null;const f=fresh(),s={...f,...copy(x)};delete s.cl;
 if(x.v!==2){s.v=2;s.dev={};s.base={xp:+x.xp||0,days:{...(x.days||{})},streak:+x.streak||0,last:x.last||''}}
 const S=Sv();for(const k in s.w)if(S.suivi(k))s.w[k]=S.range(k,s.w[k]);
 return derive(s)};
const merge=(a,b)=>{a=lire(a);b=lire(b);if(!a||!b)return a||b||fresh();
 if((a.r||0)!=(b.r||0))return(a.r||0)>(b.r||0)?a:b; // remise à zéro : la plus récente gagne en entier
 const reg=x=>({t:x.t||0,goal:x.goal,arab:!!x.arab,ecr:!!x.ecr,snd:x.snd!==false}),dev={};
 for(const k of new Set([...Object.keys(a.dev),...Object.keys(b.dev)])){const x=a.dev[k]||{},y=b.dev[k]||{};dev[k]={xp:Math.max(x.xp||0,y.xp||0),days:mx(x.days,y.days)}}
 const lb=a.base.last==b.base.last?Math.max(a.base.streak||0,b.base.streak||0):(a.base.last>b.base.last?a:b).base.streak||0;
 return derive({...fresh(a.r||0),...recent(reg(a),reg(b)),base:{xp:Math.max(a.base.xp,b.base.xp),days:mx(a.base.days,b.base.days),streak:lb,last:a.base.last>b.base.last?a.base.last:b.base.last},dev,done:mx(a.done,b.done),w:acquis(a.w,b.w),mine:nw(a.mine,b.mine)})};
const gain=(s,id,xp,jour)=>{const c=s.dev[id]??={xp:0,days:{}};c.xp+=xp;c.days[jour]=(c.days[jour]||0)+xp;return derive(s)};
const zero=s=>fresh(Math.max(Date.now(),(s?.r||0)+1));
return{fresh,canon,copy,lire,merge,gain,zero,derive}})();
if(typeof module!='undefined')module.exports=WahEtat;
