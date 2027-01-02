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
// Une question se pose de plusieurs façons : « tu vas où ? », « où vas-tu ? », « où est-ce que tu vas ? », « c'est qui, elle ? », « qui est-elle ? ».
// On les ramène toutes à la même forme : le mot interrogatif, puis la personne, puis le reste. Les mots comparés restent les mêmes, seul leur ordre est libre
const QUI=[[/\b(celle( ci| la)?|cette (femme|fille|dame|personne))\b/g,'elle'],[/\b(celui( ci| la)?|cet homme|ce (garcon|monsieur|type|mec|gars)|il)\b/g,'lui']];
const question=l=>{let t=' '+l.join(' ')+' ';t=t.replace(/ (c est qui|qui est ce) qui /,' qui ').replace(/ qu est ce qu[ei]? /,' quoi ').replace(/ est ce qu[ei]? /,' ').replace(/^ qu[e]? /,' quoi ');
 // Demander qui est quelqu'un
 if(/ c est qui | qui est ce | qui c est | qui est (elle|il|celle|celui|cette|cet|ce) | qui (elle|il) est /.test(t)){for(const[x,y]of QUI)t=t.replace(x,y);return['qui',...t.split(' ').filter(x=>x&&!/^(qui|c|ce|est)$/.test(x))]}
 // Demander un prix
 t=t.replace(/ quel est le prix (du|des|de la|de l|de) /,' combien coute ');if(/ combien /.test(t))t=t.replace(/ (?:(?:c|ca|il|elle|ils|elles) )?(est a|est|sont a|sont|coutent|coute|vaut|fait)(?= )/,' coute');
 const m=t.match(/ ((?:avec|pour|chez|de|d|a|par) )?(qui|quoi|ou|quand|comment|pourquoi|combien)(?= )/),tete=m?m[0].trim().split(' '):[];if(m)t=t.replace(m[0],'');
 const r=t.split(' ').filter(Boolean),i=r.findIndex(x=>/^(je|tu|il|elle|on|nous|vous|ils|elles)$/.test(x)),n=tete.at(-1)=='combien'?r.indexOf('coute'):-1,qui=i<0?[]:r.splice(i,1);if(i<0&&n>0)r.unshift(...r.splice(n,1));
 return[...tete.reverse(),...qui,...r]};
const francais=(rep,q)=>{if(!frN(rep).length)return{juste:false,code:'vide',modele:q.fr[0]};
 const R=quand(frN(rep)),b=L=>L.reduce((m,x)=>{const X=quand(frN(x));return Math.min(m,Math.min(dfr(X.m,R.m),/\?/.test(x)?dfr(question(X.m),question(R.m)):1e9)+(X.q==R.q?0:.75))},1e9);
 const d=b(q.fr),v=(q.voisins||[]).filter(x=>x.fr).map(x=>({...x,d:b(x.fr)})).sort((x,y)=>x.d-y.d)[0],s=Math.max(.5,Math.min(.95,.09*frN(q.fr[0]).length)); // plafonné sous le prix d'un mot de sens changé
 if(d<=s&&!(v&&v.d+.1<d))return{juste:true,exact:d<.2,modele:q.fr[0],note:''};
 if(v&&v.d<=s&&v.d+.1<d)return{juste:false,code:v.code,dit:v.dit,modele:q.fr[0],note:''};
 // Deux mots français qui se ressemblent : on dit lesquels
 const T=frN(rep),A=[...new Set(q.fr.flatMap(frN))];for(const x of T)if(!A.includes(x)){const a=A.find(a=>!T.includes(a)&&a.length>3&&a[0]==x[0]&&lev(a,x)<=2&&Lx.autreMotFr(a,x));if(a&&d<=1.3)return{juste:false,presque:true,code:'sens',dit:`« ${x} » n'a pas le même sens que « ${a} ».`,modele:q.fr[0],note:''}}
 return{juste:false,presque:d<=1.3,code:'sens',dit:d<=1.3?'Il manque un détail du sens.':'Le sens ne correspond pas.',modele:q.fr[0],note:''}};
return{darija,francais,ecart,sons,estArabe,ailleurs,mots,plat}})();
if(typeof module!='undefined')module.exports=WahCorrection;
