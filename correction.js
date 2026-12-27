// Correcteur : tolérant sur l'orthographe, strict sur ce qui change le sens (testé dans tests/correction.test.mjs).
//
// Le darija n'a pas d'orthographe officielle. On compare donc des sons, pas des lettres : chaque écart a un prix.
// Oublier un « e » ou écrire h pour 7 ne coûte presque rien ; changer une consonne ou une finale coûte cher.
// Puis on cherche la forme la plus proche parmi la bonne réponse ET ses voisines (autre personne, autre temps,
// affirmatif…). Si une voisine est plus proche, l'erreur a un nom, et c'est elle qu'on explique.
const WahCorrection=(()=>{
const plat=s=>String(s??'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/œ/g,'oe').replace(/[’‘ʼ`´]/g,"'");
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
const prix=(a,b)=>a==b?0:DOUX[a+b]??DOUX[b+a]??1;
// Son oublié ou en trop. Une finale -a, -i ou -ou change la personne ou le genre : elle compte. Au milieu, un « a » en trop est bref.
const saute=(s,i,trop)=>{const c=s[i],fin=i==s.length-1;return c==s[i-1]||c==s[i+1]?(c=='e'?.05:.15):c=='e'?.12:c=='o'?(fin?.8:.3):c=='3'?.42:c=='L'?(s[i-1]=='l'?.3:.7):c=='h'?(fin?.25:.5):c=='a'?(fin?.9:trop?.3:.5):c=='u'||c=='i'?.8:1};
const distance=(a,b)=>{const n=a.length,m=b.length;let p=new Float64Array(m+1);for(let j=1;j<=m;j++)p[j]=p[j-1]+saute(b,j-1,1);
 for(let i=1;i<=n;i++){const c=new Float64Array(m+1);c[0]=p[0]+saute(a,i-1);for(let j=1;j<=m;j++)c[j]=Math.min(p[j-1]+prix(a[i-1],b[j-1]),p[j]+saute(a,i-1),c[j-1]+saute(b,j-1,1));p=c}return p[m]};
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
 if(!mieux&&m.d<=s){const f=!ar&&m.d>.35;return{juste:true,exact:m.d<=.35,modele:q.ok[0],forme:m.x,note:f?'Bien compris. Dans le cours, on l’écrit ainsi :':!ar&&!chez.includes(m.x)&&ecart(q.ok[0],m.x)>.35?'Juste aussi. Le cours donne :':''}}
 if(!mieux&&a2.d<=s)return{juste:true,exact:true,modele:q.ok[0],forme:a2.x,note:q.noteAussi||'Juste aussi, avec une autre tournure. Le cours donne :'};
 const W=ar?null:enMots(q.ok[0],rep);
 if(mieux)return{juste:false,code:v.code,dit:v.dit,modele:q.ok[0],mots:W};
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
const frN=s=>plat(s).replace(/\(.*?\)/g,' ').replace(/\bchui\b/g,'je suis').replace(/\bj'/g,'je ').replace(/\b([ldnmtsc]|qu)'/g,'$1 ').replace(/[^a-z0-9 ]/g,' ').split(/\s+/).filter(Boolean);
const lev=(a,b)=>{let p=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const c=[i];for(let j=1;j<=b.length;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]!=b[j-1]));p=c}return p[b.length]};
const SYN=[['maman','mere'],['papa','pere'],['voiture','auto'],['parle','cause'],['parles','causes'],['bus','car'],['boutique','magasin'],['ramene','ramenes','apporte','apportes'],['ville','centre'],['darija','arabe'],['rentre','rentres','retourne','retournes'],['mamie','grand']];
const mfr=(a,b)=>a==b||SYN.some(s=>s.includes(a)&&s.includes(b))?0:a.length>3&&b.length>3&&a[0]==b[0]&&!/^(nous|vous|elle|elles)$/.test(a)&&lev(a,b)<=(Math.max(a.length,b.length)>6?2:1)?.12:1;
const dfr=(A,B)=>{const w=x=>FAC.has(x)?.12:/^(pas|je|tu|il|elle|on|nous|vous|ils|elles)$/.test(x)?1.2:1;let p=[0];for(const b of B)p.push(p.at(-1)+w(b));for(const a of A){const c=[p[0]+w(a)];B.forEach((b,j)=>c.push(Math.min(p[j+1]+w(a),c[j]+w(b),p[j]+mfr(a,b)*Math.max(w(a),w(b)))));p=c}return p.at(-1)};
// Le repère de temps se met où l'on veut : on le compare à part
const QD=[/\bce matin\b/,/\bcette semaine\b/,/\b(chaque jour|tous les jours)\b/,/\baujourd hui\b/,/\bhier\b/,/\bdemain\b/,/\bmaintenant\b/,/\b(avant|autrefois)\b/,/\btoujours\b/];
const quand=l=>{let t=l.join(' ');const q=[];QD.forEach((x,i)=>{if(x.test(t)){q.push(i);t=t.replace(x,' ')}});return{q:q.join(),m:t.split(/\s+/).filter(Boolean)}};
const francais=(rep,q)=>{if(!frN(rep).length)return{juste:false,code:'vide',modele:q.fr[0]};
 const R=quand(frN(rep)),b=L=>L.reduce((m,x)=>{const X=quand(frN(x));return Math.min(m,dfr(X.m,R.m)+(X.q==R.q?0:.75))},1e9);
 const d=b(q.fr),v=(q.voisins||[]).filter(x=>x.fr).map(x=>({...x,d:b(x.fr)})).sort((x,y)=>x.d-y.d)[0],s=Math.max(.5,.09*frN(q.fr[0]).length);
 if(d<=s&&!(v&&v.d+.1<d))return{juste:true,exact:d<.2,modele:q.fr[0],note:''};
 if(v&&v.d<=s&&v.d+.1<d)return{juste:false,code:v.code,dit:v.dit,modele:q.fr[0],note:''};
 return{juste:false,presque:d<=1.3,code:'sens',dit:d<=1.3?'Il manque un détail du sens.':'Le sens ne correspond pas.',modele:q.fr[0],note:''}};
return{darija,francais,ecart,sons,estArabe,ailleurs,mots,plat}})();
if(typeof module!='undefined')module.exports=WahCorrection;
