// Correcteur : tolérant sur l'orthographe, strict sur ce qui change le sens (testé dans tests/correction.test.mjs).
//
// Le darija n'a pas d'orthographe officielle. On compare donc des sons, pas des lettres : chaque écart a un prix.
// Oublier un « e » ou écrire h pour 7 ne coûte presque rien ; changer une consonne ou une finale coûte cher.
// Puis on cherche la forme la plus proche parmi la bonne réponse ET ses voisines (autre personne, autre temps,
// affirmatif…). Si une voisine est plus proche, l'erreur a un nom, et c'est elle qu'on explique.
// Avant de pardonner un écart, on demande au lexique (lexique.js) si la réponse n'est pas déjà un autre mot : l'attesté passe avant le ressemblant.
const WahCorrection=(()=>{
const Lx=typeof module!='undefined'&&typeof require!='undefined'?require('./lexique.js'):WahLexique;
const plat=s=>String(s??'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u064b-\u0652\u0640]/g,'').replace(/œ/g,'oe').replace(/[’‘ʼ`´]/g,"'");
const estArabe=s=>/[\u0621-\u064a]/.test(s);
// ---- Sons, une lettre chacun. H = 7, x = kh, G = gh, c = ch, 3 = ayn, L = article, e et o = voyelles brèves
const SONS=[[/^kkh/,'xx'],[/^cch/,'cc'],[/^ggh/,'GG'],[/^tch/,'tc'],[/^kh/,'x'],[/^(ch|sh)/,'c'],[/^gh/,'G'],[/^dj/,'j'],[/^th/,'t'],[/^dh/,'d'],[/^ph/,'f'],[/^(ou|oo)/,'u'],[/^(ee|ii)/,'i'],[/^aa/,'a'],[/^qu/,'k'],
 [/^3/,'3'],[/^7/,'H'],[/^9/,'q'],[/^5/,'x'],[/^2/,''],[/^o/,'o'],[/^[wu]/,'u'],[/^[yi]/,'i'],[/^x/,'ks'],[/^[a-z]/,null]];
const AR={'ا':'a','ى':'a','ة':'a','ب':'b','پ':'b','ت':'t','ث':'t','ج':'j','ح':'H','خ':'x','د':'d','ذ':'d','ر':'r','ز':'z','س':'s','ش':'c','ص':'s','ض':'d','ط':'t','ظ':'d','ع':'3','غ':'G','ف':'f','ڤ':'g','ق':'q','ڨ':'g','گ':'g','ك':'k','ل':'l','م':'m','ن':'n','ه':'h','و':'u','ي':'i'};
const mots=s=>plat(s).replace(/[أإآٱ]/g,'ا').replace(/[-_]/g,' ').replace(/[^a-z0-9'\u0621-\u064a\u067e\u06a4\u06a8\u06af ]/g,' ').replace(/'/g,'').split(/\s+/).filter(Boolean);
const sonsDe=m=>{let r='';if(estArabe(m)){for(const c of m)r+=AR[c]??'';return r}
 while(m){const s=SONS.find(([x])=>x.test(m));if(!s){m=m.slice(1);continue}const t=m.match(s[0])[0];r+=s[1]===null?t:s[1];m=m.slice(t.length)}return r};
// L'article s'écrit de bien des façons : el-dar, ed-dar, eddar, l dar, ldar. On le note L, collé au mot.
const SOL='tdszrnclj';
const sons=s=>{const l=mots(s),o=[];for(let i=0;i<l.length;i++){let x=sonsDe(l[i]);const n=l[i+1]?sonsDe(l[i+1]):'',ar=estArabe(l[i]);
  if(!ar&&n&&(/^[ae]?l$/.test(x)||/^[ae].$/.test(x)&&SOL.includes(x[1])&&n[0]==x[1])){o.push({t:'L'+(/^[Ll][^aeiou]/.test(n)?n.slice(1):n),m:l[i]+' '+l[++i]});continue}
  if(!ar&&x=='lel'&&n){o.push({t:'lL'+n,m:l[i]+' '+l[++i]});continue}
  if(ar)x=/^al./.test(x)&&x.length>3?'L'+x.slice(2):/^ll./.test(x)?'lL'+x.slice(2):x;
  else if(/^el./.test(x)&&x.length>4)x='L'+x.slice(2);
  else if(/^e(.)\1/.test(x)&&SOL.includes(x[1])&&x.length>4)x='L'+x.slice(2);
  else if(/^l[^aeiouL]./.test(x))x='L'+x.slice(1);
  o.push({t:x,m:l[i]})}return o};
const DOUX={'Hh':.2,'qk':.2,'qg':.4,'3a':.3,'Gg':.4,'Gr':.45,'xk':.45,'xh':.45,'xH':.5,'3e':.35,'ea':.25,'ei':.3,'eu':.35,'He':.6,'td':.7,'sz':.7,'jg':.6,'bf':.9,'Lu':.8,'La':.4,'Le':.2,'Ll':.1,'ou':.05,'oe':.15,'oa':.4,'oi':.8};
const PX=new Float64Array(16384).fill(1);for(let i=0;i<128;i++)PX[i*129]=0;for(const k in DOUX){const a=k.charCodeAt(0),b=k.charCodeAt(1);PX[a*128+b]=PX[b*128+a]=DOUX[k]}
// Son oublié ou en trop. Une finale -a, -i ou -ou change la personne ou le genre : elle compte. Au milieu, un « a » en trop est bref.
const saute=(s,i,trop)=>{const c=s[i],fin=i==s.length-1;return c==s[i-1]||c==s[i+1]?(c=='e'?.05:.15):c=='e'?.12:c=='o'?(fin?.8:.3):c=='3'?.42:c=='L'?(s[i-1]=='l'?.3:.7):c=='h'?(fin?.25:.5):c=='a'?(fin?.9:trop?.3:.5):c=='u'||c=='i'?.8:1};
// Le coût de chaque lettre sautée se calcule une fois, pas à chaque case : même résultat, bien plus vite
const distance=(a,b)=>{const n=a.length,m=b.length,B=new Float64Array(m),D=new Uint16Array(m);let p=new Float64Array(m+1),c=new Float64Array(m+1);for(let j=0;j<m;j++){B[j]=saute(b,j,1);D[j]=b.charCodeAt(j);p[j+1]=p[j]+B[j]}
 for(let i=0;i<n;i++){const A=saute(a,i),l=a.charCodeAt(i)*128;c[0]=p[0]+A;for(let j=0;j<m;j++){let x=p[j]+PX[l+D[j]],y=p[j+1]+A;if(y<x)x=y;y=c[j]+B[j];c[j+1]=y<x?y:x}const t=p;p=c;c=t}return p[m]};
const cache=new Map(),cle=s=>{let k=cache.get(s);if(k===undefined){if(cache.size>6000)cache.clear();cache.set(s,k=sons(s).map(x=>x.t).join(''))}return k};
const ecart=(rep,modele)=>distance(cle(modele),cle(rep));
// Plafonné sous le prix d'une consonne changée : même dans une longue phrase, nekteb n'est pas tekteb
const seuil=n=>Math.max(.5,Math.min(.78,.075*n));
const proche=(rep,l)=>l.reduce((m,x)=>{const d=ecart(rep,x);return d<m.d?{d,x}:m},{d:1e9,x:null});

// ---- Mots d'ailleurs : [ce que la personne a écrit, d'où, le mot du cours]
const AILLEURS=[['daba','ma','derwek'],['dyal','ma','nta3'],['dyali|diali','ma','nta3i'],['dyalek|dialek','ma','nta3ek'],['mezyan|mzyan','fr','mli7'],['zwin','ma','chbab'],['zwina','ma','chbaba'],['chnou|chno|achnou','ma','chta'],['fin|fayn','ma','win'],['bhal|b7al','fr','kima'],['wakha','fr','sa7a'],['jouj|joj','ma','zouj'],['makaynch','ma','makach'],
 ['douka|dork|dorka|dok','al','derwek'],['kifah','al','ki'],['ih|iih','al','wah'],['rayeh|raye7|rayha|ray7a|ray7in','al','ghadi'],['3lah','al','3lach']];
// Le « ka- » marocain devant un verbe : kankhdem, katkteb, kayakoul
const ailleurs=rep=>{for(const m of mots(rep)){const x=AILLEURS.find(a=>a[0].split('|').includes(m));if(x)return{mot:m,de:x[1],ici:x[2]};
  if(m.length>5&&(/^ka[ty][a-z0-9]/.test(m)||/^kan[^aeio]/.test(m))&&!/^(kayen|kayna)/.test(m))return{mot:m,de:'ma',ici:'le verbe seul, sans « ka- »',verbe:m.slice(2)}}return null};
// fr = surtout marocain, mais qui peut s'entendre dans l'Ouest algérien : accepté, avec une remarque
const NOTE_AILLEURS={fr:x=>`« ${x.mot} » s'entend surtout au Maroc, parfois dans l'Ouest. Le cours dit : ${x.ici}. À vérifier avec ta famille.`,ma:x=>`« ${x.mot} » est la forme marocaine. À Mosta : ${x.ici}.`,al:x=>`« ${x.mot} » s'entend plutôt à Alger. À Mosta : ${x.ici}.`};

// Mot par mot : à quoi chaque mot du modèle ressemble-t-il le plus dans la réponse ?
const enMots=(modele,rep)=>{const M=sons(modele),R=sons(rep).map(x=>x.t),C=[...R,...R.slice(1).map((x,i)=>R[i]+x)],aff=modele.split(/\s+/);
 return M.map((x,k)=>{const d=C.reduce((m,c)=>Math.min(m,distance(x.t,c)),1e9),n=x.t.replace(/e/g,'').length;return{texte:aff.length==M.length?aff[k]:x.m,faux:d>Math.max(.45,.09*x.t.length),perdu:d>=.6*n}})};
const memeMots=(rep,modele)=>{const A=sons(modele).map(x=>x.t),r=sons(rep).map(x=>x.t);if(A.length!=r.length||A.length<2)return false;for(const a of A){const i=r.findIndex(b=>distance(a,b)<=.5);if(i<0)return false;r.splice(i,1)}return true};

// ---- Deux vrais mots proches à l'oreille : 3yit (je suis fatigué) et 3ayyet (appelle), qra (il a étudié) et kra (il a loué)
const formes={},nuL=t=>t.replace(/^l?L/,'');
const lexique=ar=>{const c=ar?'ar':'dz';if(formes[c])return formes[c];const F=formes[c]=new Map();for(const x of Lx.dz()){if(!x[c])continue;const k=nuL(cle(x[c])),y=F.get(k);if(y)y.sens=[...y.sens,...x.sens];else F.set(k,{k,dz:x[c],fr:x.fr,sens:x.sens})}return F};
// Habitudes d'écriture : h pour 7, k pour q, r pour gh, 3 oublié, a pour e, lettre non doublée. Entre deux mots qui ne diffèrent que
// par là, la phrase tranche ; un mot seul, lui, se lit comme il est écrit
const habit=k=>k.replace(/H/g,'h').replace(/q/g,'k').replace(/G/g,'r').replace(/3/g,'').replace(/a/g,'e').replace(/(.)\1+/g,'$1');
const OUTIL=/^(Gadi.*|ma|ana|nte|nti|hua|hia|Hna|ntuma|huma|k(a|u)n.*)$/;
// loin : la réponse est déjà refusée, on cherche seulement à la nommer
const confusion=(rep,modele,bons,loin)=>{const ar=estArabe(rep),F=lexique(ar),M=sons(modele),R=sons(rep),permis=new Set(bons.filter(Boolean).flatMap(x=>sons(x).map(y=>nuL(y.t))));if(loin&&(M.length>1||R.length>1))return null;
 // « b es-sokkor » (avec du sucre) et « bla sokkor » (sans sucre) : presque les mêmes sons, le sens contraire
 const sans=l=>l.some(x=>x.t=='bla'),avec=l=>l.some(x=>x.t=='b');if(!ar&&(sans(M)&&!sans(R)&&avec(R)||sans(R)&&!sans(M)&&avec(M))){const s=sans(M);return{ecrit:s?'b':'bla',autre:{dz:s?'b':'bla',fr:s?'avec':'sans'},attendu:{dz:s?'bla':'b',fr:s?'sans':'avec'}}}
 const phrase=R.filter(r=>!OUTIL.test(r.t)).length>1;let doute=null;
 for(const r of R){const b=nuL(r.t),art=b!=r.t;if(permis.has(b))continue;
  const m=M.reduce((m,x)=>{const d=distance(nuL(x.t),b);return d<m.d?{d,x}:m},{d:1e9}),a=m.x&&F.get(nuL(m.x.t));if(!a||m.d<=.1||m.d>1&&!loin)continue;
  let w=null;for(const x of F.values())if(!permis.has(x.k)&&!(art&&x.sens.every(s=>s.v||!s.m.length))&&Math.abs(x.k.length-b.length)<3){const d=distance(x.k,b);if(d+.1<(w?w.d+.1:m.d))w={x,d}}
  if(!w||Lx.memeSens(a.sens,w.x.sens))continue;const ecrit=!ar&&habit(a.k)==habit(b),z={ecrit:r.m,autre:w.x,attendu:a};
  if(ecrit?w.d>.05:w.d>.1&&(loin||w.d>.25||m.d-w.d<.3))continue;if(ecrit&&phrase){doute??={...z,permis:true};continue}
  return z}
 return doute};
const court=t=>String(t).split(/[,(]/)[0].trim();
const dire=(x,q,W)=>{const c=court,w=nuL(sons(x.attendu.dz)[0].t);return{juste:false,code:'mot',dit:`« ${x.ecrit} » veut dire « ${c(x.autre.fr)} ». Ici, il faut « ${x.attendu.dz} » : ${c(x.attendu.fr)}.`,confondu:x.autre.dz,modele:q.ok[0],mots:W?.map(m=>nuL(sons(m.texte)[0]?.t||'')==w?{...m,faux:true}:m)}};

// ---- Correction en darija
// q = {ok:[formes enseignées ou équivalentes], aussi:[justes, autre tournure], ar, voisins:[{dz:[…],ar,dit,code}], famille:[variantes de la maison]}
const juge=(rep,q)=>{
 if(!mots(rep).length)return{juste:false,code:'vide',modele:q.ok[0]};
 const ar=estArabe(rep);
 // En arabe, les voyelles brèves ne s'écrivent pas : on compare aux modèles arabes
 const liste=x=>ar?[x.ar].filter(Boolean):x.dz,ok=ar?[q.ar].filter(Boolean):q.ok,aussi=ar?[]:q.aussi||[];
 const chez=(q.famille||[]).filter(Boolean),m=proche(rep,[...ok,...chez]),a2=aussi.length?proche(rep,aussi):{d:1e9};
 const v=(q.voisins||[]).map(x=>({...x,...proche(rep,liste(x))})).sort((x,y)=>x.d-y.d)[0];
 const n=cle(m.x||q.ok[0]).length,s=seuil(n),mieux=v&&v.d+.05<Math.min(m.d,a2.d)&&v.d<=s*1.2;
 const bons=[...ok,...aussi,...chez],W=ar?null:enMots(q.ok[0],rep);
 // L'attesté d'abord : proche ne suffit pas si c'est un autre mot du cours
 const pris=!mieux&&Math.min(m.d,a2.d)<=s&&confusion(rep,m.d<=s?m.x:a2.x,bons);if(pris&&!pris.permis)return dire(pris,q,W);
 const lu=pris&&`Compris. Attention, « ${pris.ecrit} » seul se lit « ${court(pris.autre.fr)} ». Le cours écrit :`;
 if(!mieux&&m.d<=s){const f=!ar&&m.d>.35;return{juste:true,exact:m.d<=.35,modele:q.ok[0],forme:m.x,note:lu?lu:f?'Bien compris. Dans le cours, on l’écrit ainsi :':!ar&&!chez.includes(m.x)&&ecart(q.ok[0],m.x)>.35?'Juste aussi. Le cours donne :':''}}
 if(!mieux&&a2.d<=s)return{juste:true,exact:true,modele:q.ok[0],forme:a2.x,note:lu||q.noteAussi||'Juste aussi, avec une autre tournure. Le cours donne :'};
 if(mieux)return{juste:false,code:v.code,dit:v.dit,modele:q.ok[0],mots:W};
 const nomme=m.x&&confusion(rep,m.x,bons,true);if(nomme)return dire(nomme,q,W);
 if(!ar&&q.ok.some(x=>memeMots(rep,x)))return{juste:false,code:'ordre',dit:'Tous les mots sont là, mais dans un autre ordre.',modele:q.ok[0]};
 // Tout y est sauf el-, ed-, es-…
 if(!ar&&q.ok.some(x=>/L/.test(cle(x))&&distance(cle(x).replace(/L/g,''),cle(rep))<=Math.min(.5,s)))return{juste:false,presque:true,code:'article',dit:"Il manque l'article (el-, ed-, es-…) : ici on parle d'une chose précise.",modele:q.ok[0],mots:W};
 const nie=/\bma\b/.test(q.ok[0])&&/ch\b/.test(q.ok[0]);
 if(nie&&!ar){const w=mots(rep),ma=w.some(x=>/^ma/.test(x)),ch=w.some(x=>/(ch|sh)$/.test(x)&&!/^(ch|3lach|wach|lach)/.test(x));if(ma!=ch)return{juste:false,code:'negation',dit:ma?'Il manque le -ch qui ferme la négation.':'Il manque ma devant le verbe.',modele:q.ok[0],mots:W}}
 const faux=W?W.filter(x=>x.faux):[],perdu=faux.filter(x=>x.perdu),pres=m.d<=s*2.2&&n>5,l=x=>x.map(y=>'« '+y.texte.replace(/[,.!?]/g,'')+' »').join(', ');
 if(faux.length&&faux.length<W.length)return{juste:false,presque:pres&&faux.length==1&&!perdu.length,code:perdu.length?'manque':'forme',dit:perdu.length?`Je ne retrouve pas ${l(perdu)}.`:`À revoir : ${l(faux)}.`,modele:q.ok[0],mots:W};
 return{juste:false,presque:pres,code:pres?'forme':'inconnu',dit:pres?'Tu es tout près : compare la fin et le milieu du mot.':W?.length==1?"Ce n'est pas le mot attendu.":'Je ne reconnais pas cette phrase. Si elle se dit chez toi, compare le sens et la personne.',modele:q.ok[0]}};
// Un mot d'ailleurs ? On rejoue la réponse avec le mot du cours. D'Alger, ou partagé avec l'Ouest : juste, avec une remarque. Du Maroc : à reprendre.
const darija=(rep,q)=>{rep=String(rep||'').trim();const z=juge(rep,q);if(estArabe(rep))return z;const pays=ailleurs(rep);if(!pays)return z;
 const note=NOTE_AILLEURS[pays.de](pays);if(z.juste)return pays.verbe||z.exact?z:{...z,note};
 const y=juge(rep.split(/\s+/).map(m=>mots(m)[0]==pays.mot?pays.verbe||pays.ici:m).join(' '),q);
 return!y.juste?{...z,note}:pays.de!='ma'?{...y,note}:{...y,juste:false,presque:true,code:'ailleurs',dit:note,note:''}};

// ---- Correction en français : tournures équivalentes acceptées, personne ou temps confondu nommé
const FAC=new Set(['la','le','les','un','une','des','du','de','d','l','a','au','aux','en','y','ne','n','que','est','ce','t','bien']);
const frN=s=>{const l=plat(s).replace(/\(.*?\)/g,' ').replace(/\bchui\b/g,'je suis').replace(/\bmaman\b/g,'mere').replace(/\bpapa\b/g,'pere').replace(/\bj'/g,'je ').replace(/\b([ldnmtsc]|qu)'/g,'$1 ').replace(/[^a-z0-9 ]/g,' ').split(/\s+/).filter(Boolean);return l.flatMap((x,i)=>/^(mere|pere)$/.test(x)&&!POSS.test(l[i-1]||'')?[x=='mere'?'ma':'mon',x]:[x])};
// « maman » tout seul vaut « ma mère » ; « ta maman » reste « ta mère »
const POSS=/^(ma|mon|ta|ton|sa|son|notre|votre|leur|nos|vos|leurs|la|le|une?|grand|belle|beau|chere?)$/;
const lev=(a,b)=>{let p=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const c=[i];for(let j=1;j<=b.length;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]!=b[j-1]));p=c}return p[b.length]};
const SYN=[['maman','mere'],['papa','pere'],['voiture','auto'],['parle','cause'],['parles','causes'],['bus','car'],['boutique','magasin'],['ramene','ramenes','apporte','apportes'],['ville','centre'],['darija','arabe'],['rentre','rentres','retourne','retournes'],['mamie','grand']];
// Une coquille se pardonne, sauf si elle donne un autre mot français : « partons » n'est pas « parlons »
const mfr=(a,b)=>a==b||SYN.some(s=>s.includes(a)&&s.includes(b))?0:Lx.autreMotFr(a,b)?1:a.length>3&&b.length>3&&a[0]==b[0]&&!/^(nous|vous|elle|elles)$/.test(a)&&lev(a,b)<=(Math.max(a.length,b.length)>6?2:1)?.12:1;
const dfr=(A,B)=>{const w=x=>FAC.has(x)?.12:/^(pas|je|tu|il|elle|on|nous|vous|ils|elles)$/.test(x)?1.2:1;let p=[0];for(const b of B)p.push(p.at(-1)+w(b));for(const a of A){const c=[p[0]+w(a)];B.forEach((b,j)=>c.push(Math.min(p[j+1]+w(a),c[j]+w(b),p[j]+mfr(a,b)*Math.max(w(a),w(b)))));p=c}return p.at(-1)};
// Le repère de temps se met où l'on veut : on le compare à part
const QD=[/\bce matin\b/,/\bcette semaine\b/,/\b(chaque jour|tous les jours)\b/,/\baujourd hui\b/,/\bhier\b/,/\bdemain\b/,/\bmaintenant\b/,/\b(avant|autrefois)\b/,/\btoujours\b/];
const quand=l=>{let t=l.join(' ');const q=[];QD.forEach((x,i)=>{if(x.test(t)){q.push(i);t=t.replace(x,' ')}});return{q:q.join(),m:t.split(/\s+/).filter(Boolean)}};
// ---- Questions en français
// Une question se pose dans plusieurs ordres : « tu vas où ? », « où vas-tu ? », « où est-ce que tu vas ? ». On ne remet jamais en ordre la réponse de la personne :
// on écrit la liste des tournures justes de la question du cours, puis on cherche la réponse dedans, mot à mot. Une tournure non prévue est refusée, jamais devinée.
// Spécification, limites et banc d'essai : docs/CORRECTEUR-QUESTIONS.md
const Question=(()=>{
const SUJET=/^(je|tu|il|elle|on|nous|vous|ils|elles)$/,CLITIQUE=/^(me|m|te|t|se|s|le|la|les|l|lui|leur|nous|vous|y|en)$/,PREP=/^(avec|pour|chez|de|d|a|par|en|depuis|sur|sans|contre|vers|dans|jusque?)$/;
// Mots-outils : une seule lettre y change la personne, le genre, le nombre ou le sens. Aucune tolérance.
const OUTIL=new Set('je j tu il elle on nous vous ils elles me m te t se s le la les l lui leur leurs moi toi eux y en un une des du de d ce cet cette ces c ca mon ma mes ton ta tes son sa ses notre votre nos vos qui que quoi ou quand et ni si ne n pas plus non a au aux avec pour chez par sur sans dans depuis deux trois quatre cinq six sept huit neuf dix cent mille'.split(' '));
// Écritures sans effet sur le sens : « t'es », « t'as », le t de « a-t-il », « qu' »
const net=l=>{const r=[];l.forEach((x,i)=>{const y=l[i+1]||'';if(x=='t'&&/^(il|elle|on)$/.test(y)&&(l[i-1]=='a'||i&&!OUTIL.has(l[i-1])))return;r.push(x=='t'&&/..?[sx]$/.test(y)&&/^[aeiouh]/.test(y)&&!SUJET.test(l[i-1]||'')?'tu':x=='qu'?'que':x=='es'&&y=='ce'?'est':x=='d'&&y=='ou'?'de':x)});return r};
const mfrN=x=>net(frN(x).flatMap(y=>y=='stp'?['s','il','te','plait']:[y]));
// « ne » peut s'oublier à l'oral, pas s'ajouter : au plus autant que dans le cours, devant le verbe ou ses pronoms, et fermé par pas ou plus dans la même moitié de phrase
const NE=/^(ne|n)$/,sansNe=l=>l.filter(x=>!NE.test(x)),neJuste=(M,R)=>R.filter(x=>NE.test(x)).length<=M.filter(x=>NE.test(x)).length&&R.every((x,i)=>{if(!NE.test(x))return true;const s=R.slice(i+1),k=s.findIndex(y=>/^(pas|plus)$/.test(y));return k>0&&!s.slice(0,k).includes('ou')&&!/^(je|tu|il|elle|on|ils|elles|que|quand|comment|pourquoi)$/.test(s[0])});
// Terminaisons qu'on n'entend pas : « travaille / travailles », « viens / vient ». « petit / petite » et « feras / ferais » s'entendent.
const oreille=x=>{x=x.replace(/ee(s?)$/,'e$1');const y=/ient$/.test(x)?x:x.replace(/(.{2,})(ent|es|e)$/,'$1');return y!=x?y:x.replace(/(.)[stx]+$/,'$1')};
const tempsDe=x=>/r(ais|ait|ions|iez|aient)$/.test(x)?'cond':/r(ai|as|a|ons|ez|ont)$/.test(x)?'futur':/(ais|ait|ions|iez|aient)$/.test(x)?'imparfait':'';
// Vrais mots à une lettre de ceux des cours : jamais une coquille
const AUTRES=new Set(['poison','poisons','alger','fiche','comme','voilure','vile','plage']);
// Deux mots : 0 le même, .12 une coquille au milieu d'un mot long, 1 un autre mot. Un nom n'a que son pluriel muet : « le but » n'est pas « le bus »
const memeMot=(a,b,nom)=>{if(a==b)return 0;if(OUTIL.has(a)||OUTIL.has(b)||AUTRES.has(b)&&!SYN.some(s=>s.includes(a)&&s.includes(b)))return 1;if(SYN.some(s=>s.includes(a)&&s.includes(b)))return 0;
 const A=oreille(a),B=oreille(b);if(nom&&A==B&&a+'s'!=b&&a!=b+'s')return 1;if(A==B)return/rai$/.test(a)!=/rai$/.test(b)?1:0;
 return a.length>4&&b.length>4&&a[0]==b[0]&&A.slice(-2)==B.slice(-2)&&tempsDe(a)==tempsDe(b)&&!Lx.autreMotFr(a,b)&&lev(a,b)<=(Math.min(a.length,b.length)>7?2:1)?.12:1};
const colle=(V,R)=>{if(V.join('')==R.join(''))return 0;if(V.length!=R.length)return 1;let d=0;for(let i=0;i<V.length;i++){// « la voiture », « l'auto » : l'article suit le synonyme
  d+=V[i]!=R[i]&&/^(le|la|l)$/.test(V[i])&&/^(le|la|l)$/.test(R[i])&&(V[i]=='l'||R[i]=='l'||/^(boutique|magasin)$/.test(R[i+1]))&&SYN.some(s=>V[i+1]!=R[i+1]&&s.includes(V[i+1])&&s.includes(R[i+1]))?0:memeMot(V[i],R[i],DETERMINANT.test(V[i-1]||'')&&!SUJET.test(V[i-2]||''));if(d>=1)return 1}return d};
// Le pronom qui reprend un nom : « il est où, l'hôpital ? ». Sans certitude sur le genre, pas de reprise.
const FEM=/^(affaires|cles|soeurs|filles|voitures|maisons|amie|ecole|eau|adresse|histoire|heure|idee)$/,MASC=/^(pere|frere|hopital|ami|fils|oncle|mari|cousin|telephone|travail|argent|peres|freres|amis|enfants|parents|poissons|bus)$/;
const reprise=N=>{const[d,n='']=N,pl=/^(les|mes|tes|ses|nos|vos|leurs|ces|des)$/.test(d),g=/^(le|un|ce|cet|du)$/.test(d)?'il':/^(la|une|ma|ta|sa|cette)$/.test(d)?'elle':FEM.test(n)?'elle':MASC.test(n)?'il':'';return g&&g+(pl?'s':'')};
const DETERMINANT=/^(le|la|les|l|un|une|des|du|mon|ma|mes|ton|ta|tes|son|sa|ses|notre|votre|nos|vos|leur|leurs|ce|cet|cette|ces)$/;
const QUAND=/ (hier|demain|maintenant|aujourd hui|ce soir|ce matin|cette semaine|tous les jours|la bas)$/;
const ESTCE=['est','ce','que'];
// Le mot interrogatif, avec sa préposition et son nom : « d'où », « depuis combien de temps », « quelle heure ». Au début ou à la fin, jamais au milieu, où il pourrait relier deux phrases.
const NOYAU='(?:(?:avec|pour|chez|de|d|a|par|depuis|sur|sans|contre|vers|dans|jusque?) )?(?:combien (?:de|d) \\S+|(?:quel|quelle|quels|quelles) (?!est |sont )\\S+|ou|quand|comment|pourquoi|combien|qui|quoi)';
const demandeDe=t=>{let m;if(m=t.match(/^que est ce que (.+)$/))return{D:['quoi'],corps:m[1].split(' ')};if(m=t.match(/^que (.+)$/))return{D:['quoi'],corps:m[1].split(' ')};
 if(m=t.match(new RegExp('^('+NOYAU+') (.+)$')))return{D:m[1].split(' '),corps:m[2].split(' ')};if(m=t.match(new RegExp('^(.+?) ('+NOYAU+')$')))return{D:m[2].split(' '),corps:m[1].split(' ')};return null};
// Une proposition sans son mot interrogatif → { P personne | N groupe nominal + reprise, K pronoms avant le verbe, V verbe, R reste }
const analyse=b=>{if(b.slice(0,3).join(' ')=='est ce que')b=b.slice(3);const k=i=>{let j=i;while(CLITIQUE.test(b[j]||'')&&j<b.length-1&&!(SUJET.test(b[j])&&j==i&&i>0))j++;return j};
 if(SUJET.test(b[0])){const j=k(1);return b[j]?{P:b[0],K:b.slice(1,j),V:b[j],R:b.slice(j+1)}:null}
 if(!DETERMINANT.test(b[0])||CLITIQUE.test(b[0])&&SUJET.test(b[2]||'')){const j=k(0);if(SUJET.test(b[j+1]||''))return{P:b[j+1],K:b.slice(0,j),V:b[j],R:b.slice(j+2)};
  if(j==0&&DETERMINANT.test(b[1]||''))return{N:b.slice(1),G:reprise(b.slice(1)),K:[],V:b[0],R:[]}}
 if(DETERMINANT.test(b[0])){const i=b.findIndex((x,n)=>n>2&&/^(il|elle|ils|elles)$/.test(x));if(i>0)return{N:b.slice(0,i-1),G:b[i],K:[],V:b[i-1],R:b.slice(i+1)};const e=b.findIndex((x,n)=>n>1&&/^(est|sont)$/.test(x));if(e>0)return{N:b.slice(0,e),G:reprise(b.slice(0,e)),K:[],V:b[e],R:b.slice(e+1)}}
 return null};
// Toutes les places d'un mot interrogatif dans une phrase directe : au début, ou après le verbe, sans couper un groupe (« la | clé », « en | darija »), ni un temps composé (« as | mis »)
const AUX=/^(ai|as|a|avons|avez|ont|es|est|etes|sont)$/;
const placer=(D,S,v)=>{const L=[[...D,...S],[...D,...ESTCE,...S]],suite=S[v+1]||'',saut=/^(pas|plus)$/.test(suite)||AUX.test(S[v])&&!!suite&&!DETERMINANT.test(suite)&&!/^(ici|la)$/.test(suite)?S[v+1]=='pas'&&AUX.test(S[v])?2:1:0;for(let i=v+1+saut;i<=S.length;i++)if(i==S.length||!(DETERMINANT.test(S[i-1])&&i-1>v||PREP.test(S[i-1])&&i-1>v))L.push([...S.slice(0,i),...D,...S.slice(i)]);return L};
const tournures=(x,D)=>{const quoi=D?.join()=='quoi',QUE=['que'],dir=(S,v)=>!D?[S,[...ESTCE,...S]]:placer(D,S,v).map((L,i)=>quoi&&i<2?i?[...QUE,...ESTCE,...S]:null:L).filter(Boolean),tete=!D?[]:quoi?QUE:D;
 if(x.P){const S=[x.P,...x.K,x.V,...x.R],v=1+x.K.length,L=[...dir(S,v),[...tete,...x.K,x.V,x.P,...x.R]];
  // « il y a » se dit « y a »
  return x.P=='il'&&x.K.join()=='y'?[...L,...dir(S.slice(1),v-1)]:L}
 const{N,G,V,R}=x,L=[...dir([...N,V,...R],N.length)];if(D&&!R.length)L.push([...tete,V,...N],[...tete,...ESTCE,V,...N]);
 if(G)L.push(...dir([G,V,...R,...N],1),...dir([...N,G,V,...R],N.length+1),[...tete,...N,V,G,...R],...(D?[[...tete,V,G,...R,...N],
  // « le bus, quand est-ce qu'il arrive ? »
  [...N,...tete,V,G,...R],[...N,...D,G,V,...R],[...N,...tete,...ESTCE,G,V,...R]]:[]));
 if(D?.join()=='ou'&&V=='est'&&!R.length)L.push(['c','est','ou',...N],['ou','c','est',...N],[...N,'c','est','ou']);return L};
// Qui est cette personne ?
const PERSONNES={elle:['elle','celle la','celle ci','cette femme','cette fille','cette dame','cette personne'],lui:['lui','celui la','celui ci','cet homme','ce garcon','ce monsieur','ce type','ce mec','ce gars']};
const identite=g=>{const s=g=='lui'?'il':'elle';return[...PERSONNES[g].flatMap(p=>['c est qui '+p,p+' c est qui','qui c est '+p,'qui est ce '+p,...(p==g?[]:['qui est '+p])]),'qui est '+s,'qui '+s+' est',s+' est qui']};
// Quel est le prix de cette chose ?
const prix=N=>{const n=N.join(' '),G=reprise(N),pl=/s$/.test(G),[c,v,e]=pl?['coutent','valent','sont']:['coute','vaut','est'],de=('de '+n).replace(/^de le /,'du ').replace(/^de les /,'des ');
 return['combien '+n,n+' combien','c est combien '+n,n+' c est combien','combien c est '+n,'combien ca coute '+n,'ca coute combien '+n,n+' ca coute combien',n+' combien ca coute','combien est ce que ca coute '+n,'c est quoi le prix '+de,n+' '+e+' a combien','quel est le prix '+de,...[c,v].flatMap(y=>['combien '+y+' '+n,n+' '+y+' combien','combien est ce que '+n+' '+y,'combien est ce que '+y+' '+n,'combien '+n+' '+y,...(G?[G+' '+y+' combien '+n,'combien '+G+' '+y+' '+n,n+' '+G+' '+y+' combien']:[])]),...(G?[G+' '+e+' a combien '+n,n+' '+G+' '+e+' a combien']:[])]};
// Une partie de la question (entre deux signes de ponctuation) → ses tournures ; D2 : le même patron avec un autre mot interrogatif, pour nommer l'erreur
const partie=(brut,D2)=>{let t=mfrN(brut).join(' '),m;const mots=L=>L.map(x=>x.split(' '));
 if(!D2&&(m=t.match(/^c est qui (elle|lui)$/)))return mots(identite(m[1]));if(!D2&&/^(c est qui|qui est ce)$/.test(t))return mots([t,t=='qui est ce'?'c est qui':'qui est ce']);
 if(!D2&&(m=t.match(/^combien (?:(?:coute|coutent|vaut|valent) )?((?:le|la|les|l|un|une|ce|cet|cette|ces|mon|ma|mes|ton|ta|tes|son|sa|ses) \S+)$/)))return mots(prix(m[1].split(' ')));
 t=sansNe(t.split(' ')).join(' ');const q=/^si /.test(t)?null:demandeDe(t);
 // « qui » sujet : l'ordre dit qui agit, il ne bouge pas
 if(q&&q.D.join()=='qui'&&!SUJET.test(q.corps[0])&&!analyse(q.corps)?.P){if(D2)return[];const r=q.corps.join(' ');return mots(['qui '+r,'qui est ce qui '+r,'c est qui qui '+r])}
 // « A ou B » sans personne : les deux ordres se valent
 const ou=!q&&t.match(/^(.+) ou (.+)$/);if(ou&&!SUJET.test(ou[2].split(' ')[0])&&!analyse(t.split(' ')))return[t.split(' '),(ou[2]+' ou '+ou[1]).split(' ')];
 if(ou&&SUJET.test(ou[2].split(' ')[0])){const A=analyse(ou[1].split(' ')),B=analyse(ou[2].split(' '));if(A){const fin=[ou[2].split(' '),[...ESTCE,...ou[2].split(' ')],...(B?.P=='il'&&B.K[0]=='y'?[ou[2].split(' ').slice(1)]:[])];return tournures(A,null).flatMap(a=>fin.map(b=>[...a,'ou',...b]))}return[t.split(' ')]}
 // Le moment et le lieu se disent à leur place, au début ou à la fin
 const entier=(q?q.corps:t.split(' ')).join(' ');let corps=entier,T=corps.match(QUAND);if(T&&!/ (d|de|ou)$/.test(corps.slice(0,T.index))){corps=corps.slice(0,T.index);T=T[1].split(' ')}else T=null;
 const x=/^si /.test(t)?null:analyse(corps.split(' '));if(!x)return D2?[]:[t.split(' ')];
 let L=tournures(x,q?D2||q.D:null);const r2=!q&&x.R.join(' ').match(/^(.+) ou (.+)$/);if(r2)L=[...L,...tournures({...x,R:(r2[2]+' ou '+r2[1]).split(' ')},null)];
 if(q&&!D2&&corps=='s est il passe')L=[...L,['que','est','ce','qui','s','est','passe']];
 if(/ ce qui /.test(t))L=L.flatMap(l=>[l,l.join(' ').replace(' ce qui ',' ce que il ').split(' ')]);
 if(!T)return L;const E=analyse(entier.split(' '));return[...L.flatMap(l=>[[...T,...l],[...l,...T]]),...(E?tournures(E,q?D2||q.D:null):[])]};
const permuter=L=>L.length<2?[L]:L.flatMap((x,i)=>permuter([...L.slice(0,i),...L.slice(i+1)]).map(r=>[x,...r]));
const connues=new Map();
const justes=(fr,D2)=>{const cle=fr+'|'+(D2||'').toString();if(connues.has(cle))return connues.get(cle);
 const tout=mfrN(fr).join(' '),P=/^c est qui (elle|lui)$/.test(tout)?[tout]:fr.replace(/\(.*?\)/g,' ').split(/[,?!.;:]+/).map(x=>x.trim()).filter(x=>frN(x).length),V=P.map((x,i)=>D2&&!demandeDe(mfrN(x).join(' '))?partie(x):partie(x,D2));
 // « non » et « et toi » gardent leur place ; les autres parties peuvent changer d'ordre
 const ordres=P.length>3||P.some(x=>frN(x).length<2||/^et /i.test(x))?[P.map((_,i)=>i)]:permuter(P.map((_,i)=>i));
 let R=ordres.flatMap(o=>o.reduce((A,i)=>A.flatMap(a=>V[i].map(v=>[...a,...v])),[[]]));
 // « Dis-moi ce qui s'est passé »
 if(P.length==2&&/^dis moi$/.test(mfrN(P[1]).join(' '))&&mfrN(P[0]).join(' ')=='que s est il passe'&&!D2)R.push('dis moi ce qui s est passe'.split(' '),'dis moi ce que il s est passe'.split(' '));
 if(connues.size>200)connues.clear();connues.set(cle,R);return R};
const proximite=(fr,R,D2)=>!neJuste(mfrN(fr),R)?1:(R=sansNe(R),justes(fr,D2)).reduce((m,V)=>Math.min(m,colle(V,R)),1);
// La réponse pose-t-elle la même question avec un autre mot interrogatif ? Alors on dit lequel.
const BELLE={ou:'où','de ou':'d’où','par ou':'par où','a qui':'à qui','a quoi':'à quoi'},autreDemande=(fr,R)=>{const p=fr.replace(/\(.*?\)/g,' ').split(/[,?!.;:]+/).map(x=>demandeDe(mfrN(x).join(' '))).find(Boolean);if(!p)return null;
 const vus=new Set();for(const m of(' '+R.join(' ')+' ').matchAll(new RegExp('(?= ('+NOYAU+'|que) )','g'))){const d=m[1]=='que'?'quoi':m[1];if(d==p.D.join(' ')||vus.has(d))continue;vus.add(d);if(proximite(fr,R,d.split(' '))<.5)return[p.D.join(' '),d].map(x=>BELLE[x]||x)}return null};
return{proximite,autreDemande,mots:mfrN,justes}})();
const francais=(rep,q)=>{if(!frN(rep).length)return{juste:false,code:'vide',modele:q.fr[0]};
 const R=quand(frN(rep)),RQ=Question.mots(rep),b=L=>L.reduce((m,x)=>{const X=quand(frN(x)),brut=dfr(X.m,R.m)+(X.q==R.q?0:.75);if(!/\?/.test(x))return Math.min(m,brut);const p=Question.proximite(x,RQ);return Math.min(m,p<.5?p:Math.max(1,brut))},1e9); // une question : dans la liste, ou refusée
 const d=b(q.fr),v=(q.voisins||[]).filter(x=>x.fr).map(x=>({...x,d:b(x.fr)})).sort((x,y)=>x.d-y.d)[0],s=Math.max(.5,Math.min(.95,.09*frN(q.fr[0]).length)); // plafonné sous le prix d'un mot de sens changé
 if(d<=s&&!(v&&v.d+.1<d))return{juste:true,exact:d<.2,modele:q.fr[0],note:''};
 if(v&&v.d<=s&&v.d+.1<d)return{juste:false,code:v.code,dit:v.dit,modele:q.fr[0],note:''};
 const autre=q.fr.filter(x=>/\?/.test(x)).map(x=>Question.autreDemande(x,RQ)).find(Boolean);if(autre)return{juste:false,presque:true,code:'sens',dit:`Ce n’est pas la même question : on demande « ${autre[0]} », pas « ${autre[1]} ».`,modele:q.fr[0],note:''};
 // Deux mots français qui se ressemblent : on dit lesquels
 const T=frN(rep),A=[...new Set(q.fr.flatMap(frN))];for(const x of T)if(!A.includes(x)){const a=A.find(a=>!T.includes(a)&&a.length>3&&a[0]==x[0]&&lev(a,x)<=2&&Lx.autreMotFr(a,x));if(a&&d<=1.3)return{juste:false,presque:true,code:'sens',dit:`« ${x} » n'a pas le même sens que « ${a} ».`,modele:q.fr[0],note:''}}
 return{juste:false,presque:d<=1.3,code:'sens',dit:d<=1.3?'Il manque un détail du sens.':'Le sens ne correspond pas.',modele:q.fr[0],note:''}};
return{darija,francais,ecart,sons,estArabe,ailleurs,mots,plat}})();
if(typeof module!='undefined')module.exports=WahCorrection;
