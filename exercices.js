// Fabrique d'exercices (testée dans tests/exercices.test.mjs). Aucune réponse n'est proposée : on la produit.
// Une question = {genre, lecon, h: consigne, lu: ce qu'on voit, sens: 'dz' ou 'fr' (langue de la réponse), ok, aussi, ar, fr, voisins, regle, modele, mot}
const WahExercices=(()=>{
const N=typeof module!='undefined'&&typeof require!='undefined',Lg=N?require('./langue.js'):WahLangue,Mt=N?require('./methode.js'):METHODE,Th=N?require('./themes.js'):THEMES,Cv=N?require('./conversations.js'):CONVERSATIONS;
const{V,PERS,PDZ,SUJETS,QUAND,TEMPS,TABLES,phrase,traductions,etat}=Lg;
// ---- Toutes les leçons, dans l'ordre des étapes, vocabulaire compris
const LECONS=Mt.ETAPES.flatMap((_,e)=>[...Mt.L.filter(l=>l.e==e),...Th.filter(t=>t.e==e).map(t=>({...t,type:'V'}))]),PAR=Object.fromEntries(LECONS.map(l=>[l.id,l]));
let hasard=Math.random;const un=l=>l[Math.floor(hasard()*l.length)],mele=l=>{l=[...l];for(let i=l.length-1;i>0;i--){const j=Math.floor(hasard()*(i+1));[l[i],l[j]]=[l[j],l[i]]}return l};
const POUR=i=>['','à un homme','à une femme','','','','à plusieurs personnes',''][i],court=i=>['je','tu, à un homme','tu, à une femme','il','elle','nous','vous','ils'][i];
// ---- Pourquoi cette forme ? Une phrase courte, calculée
const DEB=['n-','t-','t-','y-','t-','n-','t-','y-'],FINP=['','','-i','','','-ou','-ou','-ou'],FINA=['-t','-t','-ti','','-et ou -at','-na','-tou','-ou ou -aw'];
const pourquoi=o=>{const v=V[o.v],i=o.s!=null?SUJETS[o.s][3]:o.p,q=PERS[i].replace(/ \(.*/,'').replace('ils / elles','ils'),pr=v.pres[i],pa=v.past[i];
 const P=`Au présent, « ${q} » : ${DEB[i]} au début${FINP[i]?` et ${FINP[i]} à la fin`:', rien à la fin'} : ${pr}.`;
 const A=i==3?`Au passé, « il » ne prend aucune terminaison : ${pa}.`:`Au passé, « ${q} » se lit à la fin (${FINA[i]}) : ${pa}.`;
 const x={pres:P,past:A,cont:`Ra- et le verbe portent la même personne : ${Lg.RA[i]} ${pr}.`,fut:`Ghadi ne change pas, le verbe si : ghadi ${pr}.`,impf:`Kan au passé, puis le verbe au présent, à la même personne : ${V.kan.past[i]} ${pr}.`,bgha:`Les deux verbes se conjuguent à la même personne : … ${pr}.`,qder:`Les deux verbes se conjuguent à la même personne : … ${pr}.`,lazem:`Lazem ne change pas, le verbe porte la personne : lazem ${pr}.`,imp:o.p==1?`À un homme, l’ordre est le présent sans son début : ${v.imp?.[0]}.`:o.p==2?`À une femme, l’ordre se termine en -i : ${v.imp?.[1]}.`:`À plusieurs, l’ordre se termine en -ou : ${v.imp?.[2]}.`,impneg:`Pour interdire, on nie le présent : le t- revient, ma ${pr}ch.`}[o.t];
 return(o.neg&&!['impneg'].includes(o.t)?'Ma devant, -ch à la fin. ':'')+x+(v.note?' '+v.note:'')};
// ---- Les formes voisines : ce sont elles qui donnent un nom à l'erreur
const voisinage=o=>{const L=[],me=phrase(o).o.p,ok=new Set(phrase(o).dz),add=(x,code,dit,detail,pre)=>{const f=phrase(x);const dz=(pre?f.dz.map(d=>pre+d):f.dz).filter(d=>!ok.has(d));if(dz.length)L.push({dz,ar:pre?null:f.ar,fr:pre?null:traductions(x),code,dit,detail})};
 const ordre=['imp','impneg'].includes(o.t),P=ordre?[1,2,6]:[0,1,2,3,4,5,6,7];
 for(const p of P)if(p!=me){const d=`Tu as écrit la forme de « ${PERS[p]} ». Il faut « ${PERS[me]} ».`,dt=court(p)+' pour '+court(me);if(o.s!=null){add({...o,s:null,q:null,p},'personne',d,dt,SUJETS[o.s][1]+' ');if(o.q!=null)add({...o,s:null,q:null,p},'personne',d,dt,QUAND[o.t][o.q][1]+' '+SUJETS[o.s][1]+' ')}add({...o,s:null,p},'personne',d,dt);if(o.s==null&&!ordre)add({...o,s:null,q:null,p},'personne',d,dt,PDZ[me]+' ');if(o.q!=null&&o.s==null&&!ordre)add({...o,s:null,q:null,p},'personne',d,dt,QUAND[o.t][o.q][1]+' '+PDZ[me]+' ');if(o.q!=null)add({...o,s:null,q:null,p},'personne',d,dt)}
 if(!ordre){for(const t of ['pres','past','fut','impf'])if(t!=o.t&&!(o.t=='cont'&&t=='pres')&&!(V[o.v].id=='kan'&&t=='impf')){const d=`C’est ${t=='past'?'le passé':t=='pres'?'le présent':t=='fut'?'le futur':'l’imparfait'}. Il faut ${{pres:'le présent',past:'le passé',fut:'le futur',impf:'l’imparfait',cont:'« en train de »',bgha:'« vouloir »',qder:'« pouvoir »',lazem:'« devoir »'}[o.t]}.`;add({...o,t,q:null},'temps',d,TEMPS[t]+' pour '+TEMPS[o.t]);if(o.q!=null&&!(o.t=='fut'&&t=='pres')){const g=QUAND[o.t]?.[o.q]?.[1];const f=phrase({...o,t,q:null});L.push({dz:f.dz.flatMap(x=>[g+' '+x,x+' '+g]),ar:null,fr:null,code:'temps',dit:d,detail:TEMPS[t]+' pour '+TEMPS[o.t]})}}
  add({...o,neg:!o.neg},'negation',o.neg?'Tu as écrit la phrase affirmative. Il faut la nier : ma … ch.':'Tu as nié la phrase, alors qu’elle est affirmative.',o.neg?'négation oubliée':'négation en trop')}
 else add({...o,t:o.t=='imp'?'impneg':'imp'},'negation',o.t=='imp'?'Tu interdis au lieu de demander.':'Tu donnes l’ordre au lieu d’interdire.');
 return L};
const deMoteur=(o,x={})=>{const f=phrase(o);return{o,sens:'dz',ok:f.dz,aussi:f.aussi||[],ar:f.ar,fr:traductions(o),voisins:voisinage(o),regle:pourquoi(o),modele:{dz:f.dz[0],ar:f.ar,fr:f.fr+f.a},mot:'='+o.v,doute:V[o.v].sur=='R',...x}};

// ---- Tirer une phrase dans une leçon, selon le palier
const tire=(l,niv,w={})=>{const m=l.moteur,vs=m.v.filter(v=>V[v]&&(!m.t.some(t=>['imp','impneg'].includes(t))||V[v].imp));
 // Les verbes les moins sûrs sortent plus souvent
 const poids=vs.map(v=>({v,p:1/(1+(w['='+v]?.b||0))}));let r=hasard()*poids.reduce((s,x)=>s+x.p,0);const v=(poids.find(x=>(r-=x.p)<=0)||poids[0]).v;
 const t=un(m.t),ordre=['imp','impneg'].includes(t),neg=t!='impneg'&&t!='imp'&&hasard()<(m.neg??(niv>1?.3:0)),s=!ordre&&niv>1&&hasard()<.4?Math.floor(hasard()*SUJETS.length):null;
 const co=V[v].co,c=co.length&&(niv>0||t!='pres')?Math.floor(hasard()*co.length):0,q=!ordre&&QUAND[t]&&niv>0&&hasard()<(m.q??.35)&&!(neg&&t=='pres')?Math.floor(hasard()*QUAND[t].length):null;
 return{v,t,neg,s,p:s!=null?SUJETS[s][3]:ordre?un([1,2,6]):Math.floor(hasard()*8),c,q}};
const etiq=t=>({pres:'au présent',past:'au passé',fut:'au futur, avec ghadi',cont:'avec ra- (en train de)',impf:'à l’imparfait, avec kan',imp:'à l’impératif',impneg:'à l’impératif négatif',bgha:'avec bgha (vouloir)',qder:'avec qder (pouvoir)',lazem:'avec lazem (devoir)'}[t]);
const G={
 conj:(l,n,w)=>{let o={...tire(l,0,w),s:null,q:null,c:99,neg:!!l.moteur.neg&&l.moteur.neg==1};if(o.v=='kan')o.t='past';const x=deMoteur(o);const pr=['imp','impneg'].includes(o.t)?POUR(o.p):PERS[o.p];return{...x,genre:'conj',h:`« ${Lg.maj(V[o.v].fr.inf)} »${n<2?` (${V[o.v].past[3]})`:''} ${etiq(o.t)}${o.neg?', à la forme négative':''}`,lu:{fr:pr},modele:{...x.modele,fr:x.modele.fr}}},
 trad:(l,n,w)=>{const x=deMoteur(tire(l,Math.max(1,n),w));return{...x,genre:'trad',h:'Dis-le en darija',lu:{fr:x.modele.fr}}},
 sens:(l,n,w)=>{const x=deMoteur(tire(l,Math.max(1,n),w));return{...x,sens:'fr',genre:'sens',h:'Traduis en français',lu:{dz:x.modele.dz,ar:x.modele.ar}}},
 nie:(l,n,w)=>{const o={...tire(l,Math.max(1,n),w),neg:true};if(['imp','impneg'].includes(o.t))return G.trad(l,n,w);o.q=null;const x=deMoteur(o),a=phrase({...o,neg:false});return{...x,genre:'nie',h:'Mets cette phrase à la forme négative',lu:{dz:a.dz[0],ar:a.ar,fr:a.fr+a.a}}},
 sujet:(l,n,w)=>{const o={...tire(l,Math.max(1,n),w),s:null},ordre=['imp','impneg'].includes(o.t),P=(ordre?[1,2,6]:[0,1,2,3,4,5,6,7]).filter(p=>phrase({...o,p}).dz[0]!=phrase(o).dz[0]);const p=un(P),x=deMoteur({...o,p}),a=phrase(o);return{...x,genre:'sujet',h:ordre?`Même phrase, mais ${POUR(p)}`:`Même phrase, avec « ${PERS[p]} »`,lu:{dz:a.dz[0],ar:a.ar,fr:a.fr+a.a}}},
 temps:(l,n,w)=>{const o={...tire(l,2,w)};if(['imp','impneg','cont'].includes(o.t))return G.trad(l,n,w);const vers=o.t,de=vers=='pres'?'past':'pres';o.neg=false;o.q=QUAND[vers]?0:null;const a=phrase({...o,t:de,q:0}),x=deMoteur(o),qa=QUAND[de][0],qb=QUAND[vers]?.[0];return{...x,genre:'temps',h:qb&&['past','fut','impf'].includes(vers)?`Remplace « ${qa[1]} » par « ${qb[1]} » (${qb[0]}) et adapte le verbe`:`Même phrase, ${etiq(vers)}${qb?`, avec « ${qb[1]} » à la place de « ${qa[1]} »`:''}`,lu:{dz:a.dz[0],ar:a.ar,fr:a.fr+a.a}}},
 trou:(l,n,w)=>{const o={...tire(l,Math.max(1,n),w)};const f=phrase(o),co=V[o.v].co[o.c]?.[1]||'',sj=o.s!=null?SUJETS[o.s][1]:'',qd=o.q!=null?QUAND[o.t][o.q][1]:'';const x=deMoteur(o),nu=phrase({...o,c:99,q:null,s:null,p:f.o.p}),deb=[qd,sj].filter(Boolean).join(' ');return{...x,ok:[...nu.dz,...f.dz],ar:nu.ar,genre:'trou',voisins:[...voisinage({...o,c:99,q:null,s:null,p:f.o.p}),...x.voisins].filter(v=>!v.dz.some(d=>nu.dz.includes(d))),h:'Complète avec le verbe qui convient',lu:{dz:[deb,'____',co].filter(Boolean).join(' '),fr:x.modele.fr},attendu:nu.dz[0]}},
 corrige:(l,n,w)=>{const o={...tire(l,2,w)},ordre=['imp','impneg'].includes(o.t);const x=deMoteur(o),f=phrase(o);let faux;const cas=un(o.neg?['ch','personne']:['personne']);
  if(cas=='ch'){faux=f.dz[0].replace(/(\S)ch(?= |$)/,'$1')}
  if(!faux||faux==f.dz[0]||f.dz.includes(faux)){const P=(ordre?[1,2,6]:[0,1,2,3,4,5,6,7]).filter(p=>p!=f.o.p&&V[o.v][o.t=='past'?'past':'pres'][p]!=V[o.v][o.t=='past'?'past':'pres'][f.o.p]);const p=un(P);const a=phrase({...o,s:null,q:null,p}).dz[0],qd=o.q!=null?QUAND[o.t][o.q][1]+' ':'';faux=qd+(o.s!=null?SUJETS[o.s][1]+' ':ordre?'':PDZ[f.o.p]+' ')+a}
  return{...x,genre:'corrige',h:'Cette phrase contient une erreur. Réécris-la correctement.',lu:{dz:faux,fr:x.modele.fr,faux:1}}},
 construis:(l,n,w)=>{const o=tire(l,3,w);if(['imp','impneg'].includes(o.t))return G.trad(l,n,w);if(o.s==null)o.s=Math.floor(hasard()*SUJETS.length);o.p=SUJETS[o.s][3];if(QUAND[o.t])o.q=0;const x=deMoteur(o),v=V[o.v];const nie=o.neg?['négation']:[];return{...x,genre:'construis',h:`Fais une phrase ${etiq(o.t)} avec ces éléments`,lu:{morceaux:[SUJETS[o.s][1],v.past[3]+' ('+v.fr.inf+')',v.co[o.c]?.[1],o.q!=null?QUAND[o.t][o.q][1]:'',...nie].filter(Boolean)}}}};

// ---- Être + adjectif
const deEtat=(l,niv)=>{const o={adj:un(l.etat),neg:hasard()<(niv>0?l.negation||0:0)},s=l.sujets&&niv>0&&hasard()<.5?Math.floor(hasard()*SUJETS.length):null,p=s!=null?SUJETS[s][3]:Math.floor(hasard()*8);Object.assign(o,{s,p});
 const f=etat(o),v=[];for(let i=0;i<8;i++)if(i!=p){const g=etat({...o,s:null,p:i});v.push({dz:s!=null?[...g.dz,...g.dz.map(x=>SUJETS[s][1]+' '+x)]:g.dz,ar:g.ar,fr:[g.fr],code:'personne',dit:`Tu as écrit « ${PERS[i]} ». Il faut « ${PERS[p]} ».`,detail:court(i)+' pour '+court(p)})}
 // la bonne personne, mais l'adjectif mal accordé
 const F=(Lg.ADJ[o.adj]?.slice(3,6)||Lg.AFFAME[o.adj].slice(1,4)),g=Lg.genre(p);F.forEach((a,i)=>{if(i!=g)v.push({dz:f.dz.map(d=>d.replace(/\S+$/,a.split('|')[0])),ar:null,code:'genre',dit:`L’adjectif n’est pas accordé : ${F[g].split('|')[0]} ${['au masculin','au féminin','au pluriel'][g]}.`,detail:['masculin','féminin','pluriel'][i]+' pour '+['masculin','féminin','pluriel'][g]})});
 const h=etat({...o,neg:!o.neg});v.push({dz:h.dz,ar:h.ar,fr:[h.fr],code:'negation',dit:o.neg?'Il manque la négation : ma … ch autour de ra-.':'Tu as nié la phrase.'});
 return{o,genre:'trad',sens:'dz',h:'Dis-le en darija',lu:{fr:f.fr+f.a},ok:f.dz,ar:f.ar,fr:[f.fr],voisins:v,regle:`${Lg.maj(PERS[p].replace(/ \(.*/,''))} : ${o.neg?Lg.nier(Lg.RA[p]):Lg.RA[p]}, et l’adjectif ${['au masculin','au féminin','au pluriel'][g]} : ${F[g].split('|')[0]}.`,modele:{dz:f.dz[0],ar:f.ar,fr:f.fr+f.a}}};
// ---- Petits systèmes sur les huit personnes
const deTable=(nom,cadre)=>{const T=TABLES[nom],r=un(T),met=(x,k)=>cadre?cadre[1].replace('{x}',x):x,fr=(y,i)=>cadre?cadre[3][i]:y.fr,ix=T.indexOf(r),a=y=>cadre?cadre[2].replace('{ar}',y.ar):y.ar;
 const v=T.map((y,i)=>i==ix?null:{dz:y.dz.map(x=>met(x)),ar:a(y),code:'personne',dit:`Tu as écrit « ${y.fr} ». Il faut « ${r.fr} ».`,detail:court(y.p)+' pour '+court(r.p)}).filter(Boolean).filter(y=>!y.dz.some(d=>r.dz.map(x=>met(x)).includes(d)));
 return{genre:cadre?'trad':'conj',sens:'dz',h:cadre?'Dis-le en darija':'Dis en darija',lu:{fr:Lg.maj(fr(r,ix))},ok:r.dz.map(x=>met(x)),ar:a(r),fr:[fr(r,ix)],voisins:v,regle:`${Lg.maj(r.fr)} : ${r.dz[0]}.`,modele:{dz:met(r.dz[0]),ar:a(r),fr:fr(r,ix)}}};
const deListe=([h,ok,ar,fr,regle,err=[]])=>({genre:'trad',sens:'dz',h:'À toi',lu:{cue:h},ok:ok.split('|'),ar,fr:[fr],voisins:err.map(([d,dit])=>({dz:d.split('|'),dit,code:'precis'})),regle,modele:{dz:ok.split('|')[0],ar,fr}});
// Exercices d'application du cours guidé : fixes, écrits, sans effet sur la progression.
// Les formes générées utilisent les mêmes variantes et explications que les exercices habituels.
const guide=id=>{const g=Mt.GUIDES?.[id];if(!g||!Object.hasOwn(Mt.GUIDES,id)||!Object.hasOwn(PAR,id))return null;
 const essais=g.essais.map(x=>{if(Array.isArray(x)){const [cue,ok,ar,regle,err=[]]=x;return{...deListe([cue,ok,ar,cue,regle,err]),lecon:id}}
  const {avecRa,...o}=x,q=deMoteur(o),cue=q.modele.fr+(avecRa?' — utilise ra- pour insister sur « en ce moment ».':'');
  if(avecRa){q.aussi=[];const f=phrase({...o,t:'pres'});q.voisins.push({dz:f.dz,ar:f.ar,code:'temps',dit:'Cette phrase au présent peut convenir dans un autre contexte. Ici, on te demande explicitement ra-.'})}
  return{...q,genre:'trad',lecon:id,lu:{cue}}});
 return{...g,essais}};
// La même question sous un autre angle : corriger l'erreur prévue, ou comprendre la phrase
const autrement=(x,niv)=>{const[h,ok,ar,fr,regle,err=[]]=x,q=deListe(x),r=hasard();if(err.length&&r<.4){const e=un(err);return{...q,genre:'corrige',h:'On veut dire ceci, mais la phrase en darija ne convient pas. Réécris-la.',lu:{dz:e[0].split('|')[0],fr,faux:1}}}
 return niv>0&&r<.65?{...q,genre:'sens',sens:'fr',h:'Traduis en français',lu:{dz:q.modele.dz,ar},voisins:[],libre:true}:q};
// Les leçons à listes et à tableaux reçoivent les mêmes angles que celles du moteur : trou, faute à corriger, mots à remettre en ordre
const mots=x=>x.replace(/[?!.,]/g,'').split(' ').filter(Boolean),melange=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(hasard()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const angles=(q,niv)=>{if(!q||q.sens!='dz'||!['trad','conj'].includes(q.genre))return q;const M=mots(q.ok[0]),fr=q.lu.cue&&q.modele.fr||q.lu.fr||q.modele.fr,poss=[q];
 // La place du trou : le mot qui change quand on se trompe
 const pareil=d=>{const w=mots(d);if(w.length!=M.length)return-1;const e=w.map((x,i)=>x!=M[i]?i:-1).filter(i=>i>=0);return e.length==1?e[0]:-1};
 const V1=q.voisins.map(v=>({...v,i:v.dz.map(pareil).find(i=>i>=0)??-1,m:v.dz.find(d=>pareil(d)>=0)})).filter(v=>v.i>=0);
 if(M.length>1&&V1.length){const i=un(V1).i,aussi=q.ok.filter(d=>{const w=mots(d);return w.length==M.length&&w.every((x,k)=>k==i||x==M[k])}).map(d=>mots(d)[i]);
  const ok=[...new Set([M[i],...aussi])];poss.push({...q,genre:'trou',h:'Complète la phrase',lu:{dz:M.map((x,k)=>k==i?'____':x).join(' '),fr},ok:[...ok,...q.ok],ar:(a=>a.length==M.length?a[i]:q.ar)(q.ar.replace(/[؟!.،]/g,'').split(' ').filter(Boolean)),attendu:M[i],voisins:[...V1.filter(v=>v.i==i).map(v=>({...v,dz:[mots(v.m)[i]].filter(x=>!ok.includes(x)),ar:null})).filter(v=>v.dz.length),...q.voisins]})}
 const F=q.voisins.filter(v=>v.dz[0]&&!q.ok.includes(v.dz[0])&&v.fr!==0&&mots(v.dz[0]).length>1);
 if(F.length&&niv>0)poss.push({...q,genre:'corrige',h:'La phrase en darija ne dit pas ceci. Réécris-la correctement.',lu:{dz:un(F).dz.filter(d=>!q.ok.includes(d)).reduce((a,b)=>b.length>a.length?b:a,''),fr,faux:1}});
 if(M.length>2){let m=melange(M);for(let k=0;k<6&&m.join(' ')==M.join(' ');k++)m=melange(M);if(m.join(' ')!=M.join(' '))poss.push({...q,genre:'construis',h:'Remets les mots dans l’ordre',lu:{morceaux:m,fr}})}
 return un(poss)};
// ---- À l'oreille
const deOreille=(x,genre)=>({genre,sens:genre=='dictee'?'dz':'fr',h:genre=='dictee'?'Écris ce que tu entends':'Que veut dire cette phrase ?',lu:{audio:x[1]},ok:[x[0]],ar:x[1],fr:[x[2]],voisins:[],regle:'',modele:{dz:x[0],ar:x[1],fr:x[2]},libre:genre!='dictee'});
// ---- Vocabulaire
const sansVar=(m,ph)=>{const n=s=>s.toLowerCase().replace(/^(el|ed|es|et|er|en|ech|ej|ez)-/,'').replace(/[?!.,]/g,''),k=n(m).split(' '),w=ph.split(' ');for(let i=0;i+k.length<=w.length;i++)if(k.every((x,j)=>n(w[i+j])==x))return[...w.slice(0,i),'____',...w.slice(i+k.length)].join(' ');return null};
// Le mot qui remplace le trou dans une autre forme de la phrase, seulement si tout le reste est identique
const remplit=(t,a)=>{const g=t.split(' '),A=a.split(' '),i=g.indexOf('____'),n=A.length-(g.length-1-i);return i>=0&&n>i&&g.every((x,j)=>j==i||x==(j<i?A[j]:A[n+j-i-1]))?[A.slice(i,n).join(' ')]:[]};
// Dès que la dernière case est remplie, le trou n'accepte que ce qu'elle atteste : yak se dit en fin de phrase, jamais à la place du yakhi du début
const deMot=(w,genre)=>{const[dz,ar,fr,p,pa,pf,autres,phrases]=w,mots=[dz,...(autres||'').split('|')].filter(Boolean),P=(phrases||'').split('|').filter(x=>x&&x!='-'),T=sansVar(dz,p)||'',entieres=P.filter(a=>remplit(T,a).length),ici=P.flatMap(a=>remplit(T,a)),trous=phrases?[dz,...ici]:mots,b={sens:'dz',voisins:[],mot:'='+dz,regle:'',modele:{dz:p,ar:pa,fr:pf}};
 if(genre=='mot')return{...b,genre,h:'Dis-le en darija',lu:{fr:Lg.maj(fr)},ok:mots,ar,fr:[fr],modele:{dz,ar,fr}};
 if(genre=='trou'){const t=sansVar(dz,p);if(t&&!pf.toLowerCase().includes(dz.toLowerCase()))return{...b,genre,h:'Complète la phrase',lu:{dz:t,fr:pf},ok:[...new Set([...trous,...trous.map(m=>m.replace(/^(el|ed|es|et|er|en|ech|ej|ez)-/,'')),p,...entieres])],ar,fr:[pf],attendu:dz}}
 return{...b,genre:'trad',h:'Dis-le en darija',lu:{fr:pf},ok:[p,...P],ar:pa,fr:[pf]}};

// La réponse est-elle une forme d'un autre verbe ? Rend « il vient de « voir » » plutôt que « inconnu »
const autreVerbe=(rep,q,ecart)=>{let m={d:.46};for(const v of Object.values(V))if(v.id!=q.o?.v)for(const k of ['pres','past'])v[k].forEach((f,i)=>{const d=ecart(rep,f);if(d<m.d)m={d,v,i,k}});return m.v?`« ${rep.trim()} » vient du verbe « ${m.v.fr.inf} ».`:''};
// Ce que la question met vraiment à l'épreuve : une bonne réponse ne prouve que cela.
// « Nous buvons » ne dit rien de la négation ; « ma … ch » si. Reconnaître en français ne prouve pas qu'on sait produire l'article.
const EL=/(^| )(el|ed|es|et|er|en|ech|ej|ez)-\S+/g;
const points=q=>{if(!q||['mot','dictee','ecoute'].includes(q.genre)||q.genre=='construis'&&!q.o?.v)return[];
 const dz=q.sens=='dz',V=q.voisins||[],m=mots(q.ok[0]),nie=/\bma\b/.test(q.modele.dz)&&/ch\b/.test(q.modele.dz)||q.o?.t=='impneg';
 // Mots à assembler : seulement ce que les intrus permettaient de confondre
 if(q.forme=='tuiles'){const T=q.tuiles.filter(x=>!m.includes(x));return[...new Set(V.filter(v=>v.dz.some(d=>mots(d).some(x=>T.includes(x)))).map(v=>v.code))].filter(c=>c!='negation'||nie)}
 // Phrase à corriger : la faute qu'elle contenait
 if(q.genre=='corrige'){const c=V.find(v=>v.dz.includes(q.lu.dz))?.code||(nie&&!/ch\b/.test(q.lu.dz)?'negation':V.some(v=>v.code=='personne')?'personne':'');return c?[c]:[]}
 // Consigne qui donne déjà la phrase : seul ce qu'elle demande de changer
 if(q.genre=='nie')return['negation'];if(q.genre=='sujet')return['personne'];if(q.genre=='temps')return['temps'];
 const c=new Set(V.map(v=>v.code)),P=[];if(c.has('personne'))P.push('personne');if(c.has('temps')&&q.o?.t)P.push('temps');if(nie&&!(q.genre=='trou'&&/\bma\b/.test(q.lu.dz)))P.push('negation');if(c.has('genre'))P.push('genre');if(dz&&c.has('precis'))P.push('precis');
 // L'article compte s'il fallait l'écrire soi-même
 if(dz){const vu=[q.lu.dz,...q.lu.morceaux||[]].filter(Boolean).join(' ');if(((q.attendu||q.ok[0]).match(EL)||[]).some(a=>!vu.includes(a.trim())))P.push('article')}
 return P};
// ---- Composer une question pour une leçon et un palier
const PALIERS=[['conj','conj','trou'],['conj','trou','sujet','nie'],['sujet','temps','trad','corrige'],['trad','corrige','construis','temps'],['trad','construis','corrige','sens'],['trad','construis','corrige','sens']];
const marque=(q,l)=>q&&({...q,lecon:l.id});
const question=(id,niv,{w={},audio=()=>false,vus=[]}={})=>{const l=PAR[id];if(!l)return null;const n=Math.min(5,Math.max(0,niv|0));
 const essai=()=>{
  if(l.type=='V'){const m=un(l.mots.filter(x=>!vus.includes(x[0])).length?l.mots.filter(x=>!vus.includes(x[0])):l.mots);const s=audio(m[4]);
   const g=n==0?un(['mot','trou']):n==1?un(['trou','mot',...(s?['ecoute']:[])]):un(['phrase','trou',...(s?['dictee','ecoute']:[])]);
   // Un mot emprunté tel quel au français ne se demande pas seul
   if(g=='mot'&&m[2].toLowerCase()==m[0].toLowerCase())return deMot(m,'phrase');
   return g=='dictee'||g=='ecoute'?{...deOreille([m[3],m[4],m[5]],g),mot:'='+m[0]}:deMot(m,g)}
  const src=[];if(l.moteur)src.push('moteur','moteur','moteur');if(l.etat)src.push('etat','etat');if(l.table&&n<2)src.push('table');if(l.phrases)src.push('phrases','phrases');if(l.liste)src.push('liste','liste');const son=l.ex.filter(x=>audio(x[1]));if(n>0&&son.length)src.push('oreille');
  const s=un(src);
  if(s=='etat')return angles(deEtat(l,n),n);if(s=='table')return angles(deTable(un([l.table,l.table2].filter(Boolean))),n);if(s=='phrases')return angles(deTable(...(c=>[c[0],c])(un(l.phrases))),n);
  if(s=='liste'){const r=l.liste.filter(x=>!vus.includes(x[1])),x=un(r.length?r:l.liste);const q=r.length&&n<1?deListe(x):autrement(x,n);return q.genre=='trad'?angles(q,n):q}
  if(s=='oreille')return deOreille(un(son),n>1?'dictee':'ecoute');
  const g=l.genres||PALIERS[n];return G[un(g)](l,n,w)};
 return marque(essai(),l)};
const cle=q=>q.genre+'|'+(q.modele?.dz||'')+'|'+(q.lu.fr||q.lu.dz||q.lu.cue||'');
// Une suite sans répétition, de plus en plus libre : ni la même phrase, ni la même sorte d'exercice deux fois de suite quand la leçon le permet
const serie=(ids,nivs,o={})=>{const out=[],deja=new Set(),phr=new Set();ids.forEach((id,i)=>{for(let k=0;k<45;k++){const q=question(id,nivs[i],{...o,vus:[...(o.vus||[]),...out.flatMap(x=>[x.mot?.slice(1),x.ok.join('|')])]});if(!q)return;const c=cle(q),ph=q.modele.dz;const n=out.length,meme=n&&out[n-1].genre==q.genre;if(deja.has(c)||(phr.has(ph)&&k<35)||(meme&&k<20)||(meme&&n>1&&out[n-2].genre==q.genre&&k<30))continue;deja.add(c);phr.add(ph);out.push(q);return}});return out};
const lecon=(id,o={})=>{const b=o.w?.['#'+id]?.b||0,R=b<1?[0,0,0,1,1,1,2,2,2,3]:b<3?[1,1,2,2,2,2,3,3,3,3]:[2,3,3,3,4,4,4,4,4,4];return serie(R.map(()=>id),R,o)};
const TOUS=Object.keys(G);
return{LECONS,PAR,question,serie,lecon,guide,cle,TOUS,conversations:Cv,phrase,autreVerbe,avecHasard(f){hasard=f},voisinage,deTable,pourquoi,points}})();
if(typeof module!='undefined')module.exports=WahExercices;
