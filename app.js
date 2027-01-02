// Page et scripts viennent de deux versions différentes (cache du navigateur) : on recharge une fois.
if(typeof WahCarnet=='undefined'||typeof WahAdaptation=='undefined'||typeof WahPositionnement=='undefined'||typeof WahPositionnement.tableau!=='function'||!document.getElementById('positionnement')||typeof WahSeance=='undefined'||typeof WahExercices=='undefined'||typeof WahEpreuves=='undefined'||typeof EPREUVES=='undefined'||typeof VOIX_METHODE=='undefined'||!document.getElementById('t-cours')||!document.getElementById('t-games')||!document.getElementById('t-dialogues')||typeof ATELIERS==='undefined'||typeof SITUATIONS==='undefined'||!document.getElementById('quick')||typeof WahEtat=='undefined'||typeof WahSynchro=='undefined'||typeof WahMemoire=='undefined'||typeof WahVocaux=='undefined'||typeof WahMicro=='undefined')(()=>{try{if(sessionStorage.getItem('wah-maj'))return;sessionStorage.setItem('wah-maj','1')}catch(e){return}fetch('./',{cache:'reload'}).finally(()=>location.reload())})();
else{
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const pick=(a,n)=>shuf(a).slice(0,n),day=(o=0)=>{const d=new Date();d.setDate(d.getDate()+o);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const ic={path:'<path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 6a4 4 0 1 1 0 8 4 4 0 0 1 0-8z"/>',rev:'<path d="M12 4V1L7 6l5 5V7a5 5 0 1 1-5 5H4a8 8 0 1 0 8-8z"/>',lex:'<path d="M4 3h7a2 2 0 0 1 1 .5A2 2 0 0 1 13 3h7v16h-7l-1 2-1-2H4zm2 3v10h5V6zm7 0v10h5V6z"/>',me:'<path d="M12 2a5 5 0 1 1 0 10 5 5 0 0 1 0-10zM2 22c0-5 4-8 10-8s10 3 10 8z"/>',
 check:'<path d="M9 19 2 12l3-3 4 4L19 4l3 3z"/>',lock:'<path d="M6 10V8a6 6 0 0 1 12 0v2h2v12H4V10zm3 0h6V8a3 3 0 0 0-6 0z"/>',chat:'<path d="M3 3h18v13H11l-5 5v-5H3z"/>',play:'<path d="M7 4v16l13-8z"/>',spk:'<path d="M3 9v6h4l6 5V4L7 9zM16 8v8c2-1 3-2 3-4s-1-3-3-4z"/>',heart:'<path fill="#e4342f" d="M12 21C4 15 1 11 1 7a5 5 0 0 1 11-2 5 5 0 0 1 11 2c0 4-3 8-11 14z"/>'};
const svg=k=>`<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${ic[k]}</svg>`;
const BIG=['سلام','الدار','السوق','الماكلة','الطريڨ','الوقت','الهدرة','الفرحة','البارح','لوكان','الناس','الدوا','الراي','الصحاب','الحكمة','البلاد'];
// Index des mots. k = identifiant stable (5e valeur dans cours.js si l'orthographe a changé), utilisé par la progression
const WORDS=[],BY={},DZ={};
COURSE.forEach((u,ui)=>u.l.forEach((l,li)=>l.w.forEach(w=>{const o={k:w[4]||w[0],dz:w[0],ar:w[1],fr:w[2],s:w[3]||'',u:ui,l:li};WORDS.push(o);BY[o.k]=DZ[o.dz]=o})));
const NODES=[];COURSE.forEach((u,ui)=>{u.l.forEach((l,li)=>NODES.push({id:ui+'-'+li,u:ui,l:li,t:l.t}));if(u.r)NODES.push({id:ui+'-r',u:ui,r:1,t:u.r.t});NODES.push({id:ui+'-d',u:ui,d:1,t:'Dialogue'})});

// ---- État (etat.js) et copie locale (memoire.js) : une copie par compte, un compteur de points par onglet.
// « wah1 » est l'ancien format : relu à chaque ouverture, jamais modifié ni effacé.
const {fresh,canon,merge,lire}=WahEtat,KV='wah-voix',jget=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},jset=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}},jdel=k=>{try{localStorage.removeItem(k)}catch(e){}};
let S=fresh(),qui='';
let vlocks=null;try{vlocks=navigator.locks||null}catch(e){}
let disque;try{disque=localStorage;disque.length}catch(e){const m=new Map();disque={get length(){return m.size},key:i=>[...m.keys()][i]??null,getItem:k=>m.get(k)??null,setItem:(k,v)=>{m.set(k,v)},removeItem:k=>{m.delete(k)}}}
const M=WahMemoire.creer({stockage:disque,verrous:vlocks,merge}),reprend=()=>{S=merge(S,M.tout())},ecrit=()=>M.ecrire(S);
const readS=()=>{M.ouvrir('wah2'+qui);S=merge(M.tout(),lire(jget('wah1'+qui)))};readS();
// ---- Synchro (synchro.js) : seulement si on est connecté
let sb=null,me=null,sync=null,cloud='attente';
const libre=()=>$('ses').hidden&&!$('dlg').open&&!/^(INPUT|SELECT)$/.test(document.activeElement?.tagName||'');
// Redessine quand rien n'est ouvert ni en cours de saisie ; sinon dès que ça se libère
let arevoir=false;const rafraichir=()=>{arevoir=!libre();if(!arevoir)draw()},libere=()=>setTimeout(()=>arevoir&&rafraichir());
$('dlg').addEventListener('close',libere);document.addEventListener('focusout',libere);
const save=()=>{reprend();ecrit();sync?.modifie()};
// Remise à zéro ailleurs pendant une séance : la séance se ferme, ni ses réponses ni ses points n'entrent dans la nouvelle progression
const perime=()=>!!Q&&Q.gen!==(S.r||0),verifie=()=>{if(!perime()||['positionnement','voix'].includes(Q.kind))return false;close();modal('<h3 style="font-size:24px">Séance fermée</h3><p style="margin-top:8px">Ta progression a été effacée depuis un autre onglet ou un autre appareil. Cette séance n’est pas comptée.</p><div class="row"><button class="cta" data-x>D’accord</button></div>');return true};
const relie=id=>{sync?.arreter();cloud='attente';const bon=({data,error})=>{if(error)throw error;return data},moi=async()=>{const{data}=await sb.auth.getSession();if(data?.session?.user.id!=id)throw Error('session absente')}; // jamais écrire dans le compte d'un autre
 sync=WahSynchro.creer({canon,lire:()=>S,absorber:x=>{const avant=canon(S);S=merge(S,x);reprend();ecrit();verifie();if(canon(S)!=avant)rafraichir()},statut:x=>{cloud=x;if(tab=='me')rafraichir()},
  charger:async()=>{await moi();const d=bon(await sb.from('progress').select('state,version,data').eq('user_id',id).maybeSingle());return{version:Number(d?.version||0),etat:d?.state||null,ancien:d?.data||null}},
  ecrire:async(e,v)=>{await moi();const[d]=bon(await sb.rpc('save_progress',{p_state:e,p_version:v}));return{ok:d.ok,version:Number(d.version),etat:d.state}}});sync.relire()};
// Vocaux des proches (vocaux.js). V = ceux du compte ouvert ; une opération qui attend garde le V de son départ.
const mem={},lache=k=>{if(mem[k])URL.revokeObjectURL(mem[k]);delete mem[k]},lacheTout=()=>Object.keys(mem).forEach(lache);
const idb=new Promise((ok,no)=>{try{const q=indexedDB.open('wah',1);q.onupgradeneeded=()=>q.result.createObjectStore('voix');q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)}catch(e){no(e)}});idb.catch(()=>{});
const tx=(m,f)=>idb.then(d=>new Promise((ok,no)=>{const t=d.transaction('voix',m),q=f(t.objectStore('voix'));t.oncomplete=()=>ok(q.result);t.onerror=t.onabort=()=>no(t.error)}));
const coffres=WahVocaux.creer({stockage:disque,nom:KV,base:{get:k=>tx('readonly',s=>s.get(k)),set:(k,v)=>tx('readwrite',s=>s.put(v,k)),delete:k=>tx('readwrite',s=>s.delete(k)),cles:()=>tx('readonly',s=>s.getAllKeys())}});
let V;const ouvreVoix=()=>{lacheTout();V=coffres.ouvrir(qui.slice(1))};ouvreVoix();
// ---- Voix : un proche enregistré d'abord, sinon voix arabe du téléphone
const cid=t=>{t=MEME_VOIX[t]||t;let h=5381;for(const c of t)h=(h*33^c.charCodeAt(0))>>>0;return'v'+h.toString(36)};
// Voix algérienne enregistrée d'avance : voix/<chapitre>.json, une ligne par phrase {id, a: mp3 en base64}
const GEN={},PK={},PQ={};Object.entries({...VOIX_METHODE,0:'v121o457 v14i1prn v1695n3z v17a4h2n v1b59bic v1e1i48j v1k4ggrq v1khr0ca v1ovj2b2 v1p4lrwx v1ptuwoc v1q57hvq v1qiwqek v1tbs7i2 v1xtdrer v1yoj7b4 v36rnzb v36vd1j v36vd21 v36vkbx v3hb8m v654g2o v6m0zpi vf3f4v vg1mwna viitg50 vo3ojsn vtdcidw vtenkua vwa7je4 vww7z vxuwklj vy5wqwv vy5xemo vy5y72s vy6470b vy6j73f vy7h3oq vy7jk19',1:'v15o8e8f v16fe0bm v19y4qxu v1emueet v1fixdls v1ofrmjo v1oohujq v1p4aa8e v1p6eak9 v1q5asl8 v1q5at85 v1qd4xew v1tdap31 v1tlf946 v1wjs0vp v1xz91ql v1yvm8on v36rqjt v36rstn v36rut8 v36ry01 v36t2vq v36vmpy vb5itnm vbgolyd vpdekwv vr71e26 vukuhjm vy5wr8b vy646si vy64cnq vy64cnz vy6bbda vy6bykd vy6cwg2 vy6d09k vy6i1hk vy6i4i3 vy7gjsv vy9ubq4',2:'v100c0gu v1478ag0 v1any331 v1cz9nay v1db2qoj v1ecdufm v1q3ir9x v1q3nbnx v1qe75t4 v1qeva72 v1qgh9xr v1qgjh0v v1qka497 v1spwili v1tpfplv v1u0fw5y v1y69pa1 v36rdbn v36t0ar v36vckn v7t63sr v8gugxd v907bhm vdux06v vex0zc6 vhv7n0a vlkxwup vp01cxj vy5wrnp vy5wvf0 vy5yb1g vy60jim vy62eq8 vy6479y vy6dpec vy6enp3 vy6fkj0 vy6h4gv vy9tlzc vzei0ue',3:'v164vifw v1bd53k4 v1ctzomg v1f8avk3 v1fjx5ld v1jrxzgh v1k1o8rb v1q03r50 v1q3nbb2 v1qd2a2j v1qe87d9 v1qrrj8f v1qt4mit v1tbs5tt v1v1010d v36bryf v36rawn v36rsve v36rswh v36rxwx v36vbhl v3h8sn v7d4174 vj0v1t1 vlfuw75 vofr573 vp3ef5m vp3n65s vqxe4l vrcco5 vt4tq18 vy5xi6t vy6cwdq vy6i0h3 vy6l3ft vy7jj2o vy9m129 vy9mi32 vy9mqbn vy9n33e vy9ojhp vyzizn1',4:'v13a4sc8 v14xyn1v v1aud13d v1cofcn1 v1dlbnrz v1lpe92r v1lyt1yg v1mvhbjp v1qcnfg5 v1qdvrvv v1qhvb82 v1rb5uuz v1rfqqur v1rycnsf v1t9v0yk v1unc524 v1vxgl1j v36rd9t v36rtya v36rui9 v36vc0g v36vcat v36vcub v36vmqp v4bf6qp vb83jr4 vduxd1n vfhrxls vkz3j5p vs8e3id vsl2v2b vvvjt9y vwzlduy vxa93lq vy3njge vy64b31 vy6emy9 vy6fnej vy6gjb0 vy6ktq9 vy9kn6e vy9mejb vzxoifl',5:'v10w1nxr v15fwqkl v1bciu7p v1cvqi1s v1kdvbox v1lrnn6t v1n5ecuv v1pzq8j4 v1qacs2k v1qe79iq v1qf7lno v1qrfn5t v1rdyy17 v1rg0xee v1tlgp7w v1tll5km v2scj1s v36rcj7 v36rjry v36rtmb v36ryhn v36s0nb v36v8ze v426t5r vb4hkqs vb94aph vb99yhd vbtvimc vdbjqvz vkw9ako vmlgew5 vp1unwq vr7pf7m vukl0f vxsqlc7 vxw3zf9 vy5y54x vy64sa9 vy6iqq1 vy6j86v vy7izqv vy9j29e vy9v2bi vzp34qg',6:'v10yk3tn v119bcp2 v14dat8e v14k0ien v14mz4oh v17epbfr v1d1i1hi v1d6mdhk v1dg7ykq v1jra3kq v1k75oo1 v1qf7bcp v1qi09i4 v1qieszx v1qk580q v1rqi1l5 v1rr8l3e v1tcqii3 v1tept0t v1urhc1v v1v9tyff v1xr3xpl v1yea2y9 v36ov4e v36rwt8 v36vkda v3b8upn v3hbe4 vlp2fzf vsyla65 vwik8y vwqrb0u vy64ajv vy653j0 vy6kl4s vy7jbnd vy9izts vy9j1oa vy9m8bb vy9p4iv vyguetk vzx3i0u',7:'v107int0 v115jfgq v119rh16 v13tjll2 v19jqgus v1e07fvs v1fkat0b v1i16ry7 v1j1gog v1ps9l2z v1q070pa v1qglxwt v1rehkwy v1rfq918 v1rg410y v1rgar4j v1tdicnt v1umi3ga v1vv4k3r v1ww5m0r v1wzym61 v1y2smgd v1y6bh0x v36ounv v36rs4g v36rxrc v36vfmy v81alkr vgs7vst vi4nakv vn8cchx vnf400v vnlmb78 vo40tez voanh58 vueqnum vvx4fxi vxpk1p1 vy62hhy vy6gyuu vy7h4hv',8:'v12j5mga v13ui663 v19tcix5 v1bdwz4b v1inft6j v1iojqqx v1kou2k8 v1kuabuj v1ovz9wr v1sq2cv5 v1tft5vg v1tfwn2h v1tri3hd v1twsk5i v36rwnr v36s1cq v36vfkb v36vg0a v3h7da v5u0xn0 v5w53ul v7mzdcl v7xug9p vdsnf8f vgkmwgn vh32lg7 vhb16is vikmq9k viwzzq3 vmk3gg7 vn37z5i volei9a vt3leac vuxhyfh vwu1ehk vy3o7ji vy5wr3q vy6cixo vy6gw65 vy6hvs0 vy6i5yt vy7iwhg vy9lhz8 vy9mafk vy9pl4y',9:'v11fgfqn v1699rt9 v1782inp v1bltt1d v1cj92sj v1d78h0j v1dsveof v1f0u1qn v1g78pbe v1humv1w v1kv3x9j v1l5b25l v1oa3mhm v1pzxcek v1qrflt2 v1qrfsmc v1tb6gff v1tcoz45 v1vlhqud v1vpyx89 v1wmpmsy v36rtz2 vavf627 vb4zudl vb9m8az ve9de5g velhdm9 vg6awlx vh94vrl vjtmm3e vn0pynu vnusx83 vp3oqxk vq9hf9c vy5y76a vy6e1xg vy6efy2 vy6jgln vy6u5gp vy9j01r vy9l8up vy9m7fr vy9mxj7 vy9v28k vy9vr1b',10:'v103s0in v13cc32w v13h3a73 v15itw4m v19s2bob v1a1j44n v1cctfoe v1ipr7ok v1lyqvvz v1pbc40z v1po53a v1q4o1ck v1qqndxb v1t9szup v1t9szwj v1wl5d9k v1xswe2n v36rh7o v36rqi8 v36vc1e v36veos v3jgj6b v5o6yv9 v7gj08b v9o6hzk van9y2s vck63mg vd7exgd viamiy6 vj1aiz vljk27b vmf6q6x vtiupfz vy638hz vy6gzbo vy6jixd vy6shl4 vy7h36l vy9ocz9 vy9pe15 vy9pmzg vy9tm3q vy9v20j vycryu vzu6odw',11:'v10mtj2 v17b36gf v195k8j2 v1h2a0qa v1ii8gba v1k4i4xt v1k6mypx v1pztow2 v1qgjvtr v1qn1pk2 v1qrgcee v1r75wmj v1s904i7 v1so8kwa v1tcq3ta v1tjx26g v1tp7fml v1ujyb1i v1v0sif9 v1vuev14 v2hmve3 v36rs6j v8mlz0k v8rssx7 vb91xve vb966zf veyjec1 vglpjsx viac0jf vjyczyc vm8efpz vmtysgs vowm1nd vqhszai vrt44wx vtcl85z vuodr35 vvii4h9 vwej1we vy5wove vy66ffl vy6czfy vy7iw8j vy9kjdv vy9ol49',12:'v10rr4ff v13dhgya v17v5acp v189xvjp v1fwc1xq v1iinok1 v1kx9faj v1nw8urm v1p0ji9m v1qeguoa v1qrga9k v1qtos06 v1re2z9i v1sjj8x5 v1tcqdfg v1unm4df v30h3dy v36riv2 v9ioemp vbip1lx vemqwgz veqic2v vhvafgg vi81qav viedi24 vl9jox2 vljrcf8 vsxamh0 vujr95g vvriufu vvumha9 vwu19es vxek1k9 vy4030c vy5ysuk vy6478r vy6e34l vy6i4ya vy7jiw8 vy9mpmx vy9uoje vz4tmk8 vzg9v0x vzwz4wg vzx1u9s',13:'v157nt8 v15at227 v17fd0h6 v19hz6rr v19rz4wk v1cxkywj v1dmcm30 v1e0efpr v1fr2kth v1fxvh45 v1gm09xo v1hwum6y v1ifkmhk v1jb5gvt v1nlm01p v1pygb8w v1qdgwso v1qh4h3 v1qiw76g v1qybhz5 v1rfragz v1rfrai8 v1teru53 v1tjgg8d v1w8hwbe v36v8tt v5sruck v7lx291 v7tos5z vb8rjq2 vbriu80 vdmuo3r vi2ch8a vie8kz3 vkpmvnu vlxebrc vlxrg55 vpq6xf0 vrf29t1 vy6dqjh vy6e460 vy9j6mh vy9msfy vy9ud6i vygev3v',14:'v12x3yk7 v14dqiev v14wbcgc v1776re1 v18frtiy v18qmw4k v18zpv4d v1c9vy1r v1g7bgoe v1gfe8ig v1pno3x6 v1pyapa1 v1qcbsi4 v1qdjbaw v1qrfqxu v1qrfv56 v1qrg6s3 v1qrgbvh v1r80kc8 v1xigre4 v1xwt5i0 v1yqkadq v1yv0tze v250fez v36t2ml v3hbkw v4rzb09 v4tgyao v7esumz va9mepr vaas5x5 vb94105 vcjnzbf vgoqb64 vhbechr vhdy6m7 vkzahbo vlal77k vnfj7p8 vufw7p4 vw31p8s vy62jd2 vy64el5 vy9ktdf vy9m0dd',15:'v145158t v16spwaj v1hlnoy8 v1jn5xhq v1m39odv v1no6niu v1nuzuj7 v1qc9p3f v1qrfbxw v1qzieb9 v1re0pvo v1rg1fbe v1tfbvvi v1unl6nz v1uw6y4g v1x7uyvg v2hqq30 v5so2jp v5z1u9s vahqiqi vb952wy vdriol vevrkvw vgj5is7 vgj9b3p vh2oyc0 vhm1x7a vid38pr vitrpo vkyzebh vp5k0wf vrhxiad vrp0vl vtuxzrk vvj6211 vw0xop9 vy3oft2 vy6capp vy7h4rj vy9og39 vy9p3zi vy9pmvq vy9tb2u vyh1eht vyjuf4e vzwyvp0 vzx20il'}).forEach(([u,k])=>k.split(' ').forEach(i=>GEN[i]=u));
// v = un personnage : la même phrase a une autre voix. Sans enregistrement pour lui, on garde la voix du cours.
const idV=(ar,v)=>v&&cid(ar+'@'+v) in GEN?cid(ar+'@'+v):cid(ar),gen=(ar,v)=>idV(ar,v) in GEN,pack=u=>PQ[u]??=fetch('voix/'+u+'.json').then(r=>r.ok?r.json():Promise.reject()).then(l=>l.forEach(x=>{const s=atob(x.a),b=new Uint8Array(s.length);for(let i=0;i<b.length;i++)b[i]=s.charCodeAt(i);PK[x.id]=URL.createObjectURL(new Blob([b],{type:'audio/mpeg'}))})).catch(()=>{delete PQ[u]});
const genU=async(ar,v)=>{const i=idV(ar,v);if(!PK[i])await pack(GEN[i]);return PK[i]};
const cle=ar=>V.trouve(cid(ar)),real=ar=>!!cle(ar),can=(ar,v)=>!!(S.snd&&(voice||tts||real(ar)||gen(ar,v)));
let voice=null,frv=null,tts=null,run=0,keep=null;const au=new Audio(),wait=ms=>new Promise(r=>setTimeout(r,ms));
const setSnd=()=>document.documentElement.classList.toggle('snd',!!(S.snd&&(voice||tts||Object.keys(GEN).length||!V.vide())));
const voices=()=>{try{const a=speechSynthesis.getVoices(),v=a.filter(v=>/^ar/i.test(v.lang));voice=v.find(x=>/DZ|MA|TN/.test(x.lang))||v[0]||null;frv=a.find(x=>/^fr.FR/i.test(x.lang))||a.find(x=>/^fr/i.test(x.lang))||null}catch(e){}setSnd()};
try{speechSynthesis.addEventListener('voiceschanged',voices)}catch(e){}
const hush=()=>{run++;try{if(speechSynthesis.speaking||speechSynthesis.pending)speechSynthesis.cancel()}catch(e){}au.pause();try{tts?.stop?.()?.catch?.(()=>{})}catch(e){}};
const synth=(t,v,rate)=>new Promise(r=>{try{const u=new SpeechSynthesisUtterance(t),z=setTimeout(r,12000);u.voice=v;u.lang=v.lang;u.rate=rate;u.onend=u.onerror=()=>{clearTimeout(z);r()};keep=u;speechSynthesis.speak(u)}catch(e){r()}});
const ctts=(t,rate)=>tts.speak(t,{rate}).catch(e=>{if(e?.code=='not_granted'){tts=null;setSnd()}});
// µ-law 16 kHz en base64 : une phrase tient dans un petit document
const enc=f=>{const o=new Uint8Array(f.length);for(let i=0;i<f.length;i++){let x=Math.max(-32635,Math.min(32635,f[i]*32767|0)),g=x<0?128:0;x=Math.abs(x)+132;let e=7;for(let m=16384;e>0&&!(x&m);m>>=1)e--;o[i]=~(g|e<<4|x>>e+3&15)}let b='';for(let i=0;i<o.length;i+=8192)b+=String.fromCharCode(...o.subarray(i,i+8192));return btoa(b)};
const dec=b=>{const s=atob(b),o=new Float32Array(s.length);for(let i=0;i<o.length;i++){const u=~s.charCodeAt(i)&255,e=u>>4&7,x=((u&15)<<3)+132<<e;o[i]=(u&128?132-x:x-132)/32767}return o};
const wav=f=>{const v=new DataView(new ArrayBuffer(44+f.length*2)),w=(o,t)=>[...t].forEach((c,i)=>v.setUint8(o+i,c.charCodeAt(0)));w(0,'RIFF');v.setUint32(4,36+f.length*2,true);w(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,16000,true);v.setUint32(28,32000,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,f.length*2,true);for(let i=0;i<f.length;i++)v.setInt16(44+i*2,Math.max(-1,Math.min(1,f[i]))*32767,true);return URL.createObjectURL(new Blob([v],{type:'audio/wav'}))};
const load=async ar=>{const v=V,k=cle(ar);if(k&&!mem[k]){const d=await v.lit(k).catch(()=>null);if(v!=V)return;if(d?.a&&!mem[k])mem[k]=wav(dec(d.a))}return mem[k]};
// Safari n'autorise un son que pendant un toucher. Le premier toucher joue donc un silence : la même balise pourra ensuite parler plus tard (« En direct », réflexe…).
let ouvert=0;const deverrouille=()=>{if(ouvert||!S.snd||!au.paused)return;ouvert=1;au.src='data:audio/wav;base64,UklGRiwAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQgAAAAAAAAAAAAAAA==';au.play().catch(e=>{if(e?.name=='NotAllowedError')ouvert=0})};
for(const n of['touchend','click'])document.addEventListener(n,deverrouille,true);
const playU=(u,slow)=>new Promise(r=>{au.onended=au.onpause=()=>r(true);au.onerror=()=>r(false);au.src=u;au.defaultPlaybackRate=au.playbackRate=slow?.7:1;au.play().catch(e=>r(e?.name=='AbortError'))});
const say=async(ar,slow,v)=>{if(!S.snd)return;hush();const me=run,u=real(ar)?mem[cle(ar)]||await load(ar):null;if(run!=me)return;if(u)return playU(u,slow);if(gen(ar,v)){const g=PK[idV(ar,v)]||await genU(ar,v);if(run!=me||g&&(await playU(g,slow)||run!=me))return}if(voice)return synth(ar.replace(/ڨ/g,'گ'),voice,slow?.55:.85);if(tts)return ctts(ar.replace(/ڨ/g,'گ'),slow?.7:.95)};
const sayFr=async t=>{if(!S.snd)return;hush();t=t.replace(/\(.*?\)/g,'');if(frv)return synth(t,frv,1);if(tts)return ctts(t,1)};
const speak=ar=>{say(ar)};voices();
const spk=(ar,v)=>`<button class="spk" data-say="${esc(ar)}"${v?` data-voix-de="${v}"`:''} aria-label="Écouter">${svg('spk')}</button>`;
const pls=(ar,t='Réécouter')=>can(ar)?`<div class="row pls"><button class="cta" data-say="${esc(ar)}">${svg('play')}${t}</button><button class="ghost" data-say="${esc(ar)}" data-slow="1">Plus lent</button></div>`:'';
// Deux coups de sonnerie quand quelqu'un appelle
const sonne=()=>{try{ac??=new AudioContext();for(const d of[0,.9])for(const[f,x]of[[440,0],[480,0],[440,.2],[480,.2]]){const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+d+x;o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.035,t+.02);g.gain.setValueAtTime(.035,t+.15);g.gain.linearRampToValueAtTime(0,t+.18);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.2)}}catch(e){}};
let ac;const beep=ok=>{if(!S.snd)return;try{ac??=new AudioContext();(ok?[540]:[170]).forEach((f,i)=>{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*.1;o.type=ok?'triangle':'sine';o.frequency.value=f;g.gain.setValueAtTime(.07,t);g.gain.exponentialRampToValueAtTime(.001,t+.18);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.2)})}catch(e){}};

// ---- Progression
const isDone=id=>id in S.done,curI=()=>{const i=NODES.findIndex(n=>!isDone(n.id));return i<0?NODES.length:i};
const strk=()=>S.last>=day(-1)?S.streak:0;
const gain=xp=>{reprend();if(perime())return;WahEtat.gain(S,M.id,xp,day());ecrit()}; // lire, ajouter et enregistrer d'un seul tenant
const GAP=[0,1,2,4,9,21];
const grade=(k,ok,seul)=>{const w=S.w[k]||{b:0};const b=ok?Math.min(seul?Math.max(3,w.b):5,w.b+1):Math.max(0,w.b-2); // seul : la personne s'est jugée elle-même, on plafonne à 3
 S.w[k]={b,d:day(ok?GAP[b]:0),t:Date.now()}};
const due=()=>WORDS.filter(w=>S.w[w.k]&&S.w[w.k].d<=day());

// ---- Dessin des onglets
let tab='path',lexMode='all';
const TABS=[['path','Accueil'],['sce','Scénarios'],['rev','S’entraîner'],['cours','Cours'],['me','Moi']];
// Sous-menus : chaque onglet principal garde ses pages sœurs à un toucher
const SOUS={sce:[['sce','Situations'],['dialogues','Conversations libres']],rev:[['rev','Réviser'],['games','Wah Games']],cours:[['cours','Leçons'],['oral','Parcours oral'],['lex','Lexique']],me:[['me','Progrès'],['fam','Famille'],['reg','Réglages'],['aide','Aide']]},PERE=Object.fromEntries(Object.entries(SOUS).flatMap(([k,l])=>l.map(x=>[x[0],k])));
const navIcon=key=>{
 const paths={
  games:'M3 5h12v14H3zM15 8h6v13h-6M6 9h6M6 13h6',
  dialogues:'M3 4h15v11H9l-6 4zM18 9h3v11l-4-3h-5',
  sce:'M4 5h16v11H9l-5 4zM8 9h8M8 12h5',
  cours:'M4 5h7v15H4zM13 5h7v15h-7zM6.5 9h2M15.5 9h2',
  oral:'M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3ZM6 11a6 6 0 0 0 12 0M12 17v4',
  path:'M6 17a2.5 2.5 0 1 1 0 5 2.5 2.5 0 1 1 0-5ZM8.5 19.5H17a4 4 0 1 0 0-8H7A3.5 3.5 0 0 1 7 4.5h8.5M18 2a2.5 2.5 0 1 1 0 5 2.5 2.5 0 1 1 0-5Z',
  rev:'M3 10a9 9 0 1 1 1.5 7M3 4v6h6M12 7v5l3 2',
  lex:'M12 6Q8 3 2 4v15q6-1 10 2 4-3 10-2V4q-6-1-10 2v15',
  fam:'M9 4a3.5 3.5 0 1 1 0 7 3.5 3.5 0 1 1 0-7ZM2 20a7 6 0 0 1 14 0M16 4a3.5 3.5 0 0 1 0 7M18 14q4 1 4 6',
  me:'M12 3a4.5 4.5 0 1 1 0 9 4.5 4.5 0 1 1 0-9ZM4 21a8 6 0 0 1 16 0'
 };
 return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" aria-hidden="true"><path d="${paths[key]}"/></svg>`;
};
const draw=()=>{
 const d=S.days[day()]||0,ac=seance.compte();$('hSol').textContent=ac.solides;$('hSur').textContent=ac.sur;$('hStreak').textContent=strk();$('who').textContent=me?me.name:'Connexion';$('who').hidden=!sb;$('hXp').textContent=S.xp;$('hGoal').textContent=d+'/'+S.goal;$('hBar').style.width=Math.min(100,d/S.goal*100)+'%';
 document.documentElement.classList.toggle('noar',!S.arab);setSnd();
 $('nav').innerHTML=TABS.map(t=>`<button data-tab="${t[0]}" aria-current="${(PERE[tab]||tab)==t[0]}">${navIcon(t[0])}${t[1]}</button>`).join('');
 const ss=SOUS[PERE[tab]];$('sous').hidden=!ss;$('sous').innerHTML=ss?ss.map(([k,n])=>`<button data-tab="${k}" aria-pressed="${tab==k}">${n}</button>`).join(''):'';
 [...TABS,...Object.values(SOUS).flat()].forEach(t=>$('t-'+t[0]).hidden=tab!=t[0]);
 ({path:dPath,sce:seance.dScenes,dialogues:()=>{},games:()=>{},oral:dOral,cours:seance.dCours,rev:dRev,lex:dLex,fam:dFam,me:dMe,reg:dReg,aide:dAide})[tab]()};
const dPath=()=>{seance.dJour();const e=seance.dEp(),a=seance.compte(),n=seance.aRevoir();
 $('menus').innerHTML=`<h2 class="sec">Où veux-tu aller ?</h2><div class="menus">${[['sce','Scénarios',`${e.joues} joué${e.joues>1?'s':''} sur ${e.sur}`],['rev','S’entraîner',n?`${n} à revoir aujourd’hui`:'Réflexe, oreille, situations'],['cours','Cours',`${a.solides} solide${a.solides>1?'s':''} sur ${a.sur}`],['oral','Parcours oral','Dialogues et récits'],['dialogues','Conversations libres','À toi de répondre'],['games','Wah Games','Jouer en darija'],['lex','Lexique','Chercher un mot'],['fam','Famille','Le classement']].map(([k,t,x])=>`<button data-tab="${k}">${navIcon(k)}<b>${t}</b><small>${x}</small></button>`).join('')}</div>`};
const dOral=()=>{
 const c=curI(),n=NODES[c],u=n&&COURSE[n.u];
 const chapter=n?NODES.filter(x=>x.u===n.u):NODES;
 const count=chapter.filter(x=>isDone(x.id)).length;
 $('nextT').textContent=n?(c?'Continuer':'Commencer'):'Réviser mes mots';
 $('hInfo').textContent=n?`Chapitre ${n.u+1} · ${u.t}`:'Parcours terminé';
 $('hCount').textContent=`${count}/${chapter.length} étapes`;
 $('steps').innerHTML=n?chapter.map(x=>`<i class="${isDone(x.id)?'done':x===n?'current':''}"></i>`).join(''):'';
 $('hLesson').textContent=n?(n.d?u.d.n:n.t):'Bravo !';
 $('hDetail').textContent=n?(n.d?'Dialogue':n.r?'Récit':`${u.l[n.l].w.length} mots · ${u.l[n.l].s.length} phrases`)+` · ${u.p}`:`${COURSE.length} chapitres terminés`;
 const pending=due().length;
 $('quickReview').hidden=!pending||WORDS.filter(w=>S.w[w.k]).length<4;
 $('quickReview').textContent=pending>1?`${pending} mots à revoir aujourd’hui`:'1 mot à revoir aujourd’hui';
 $('path').innerHTML=COURSE.map((u,ui)=>{const ns=NODES.filter(n=>n.u==ui),far=NODES.indexOf(ns[0])>c;
 return `${u.n?`<div class="lvl"><b>${u.n[0]}</b>${u.n[1]}</div>`:''}<div class="unit ${far?'far':''}"><div class="uh"><div><h2>${ui+1}. ${u.t}</h2><p>${u.p}</p></div><span class="kufi" aria-hidden="true">${BIG[ui]}</span></div>
 ${far?`<p class="sum">${u.l.map(l=>l.t).join(', ')}${u.r?', un récit':''} et un dialogue</p><button class="skip" data-skip="${ui}">Test écrit pour commencer ici</button>`:ns.map(n=>{const gi=NODES.indexOf(n),st=isDone(n.id)?'done':gi==c?'now':'lock';
 return `<button class="les ${st}" data-node="${gi}"><i>${svg(st=='done'?'check':st=='lock'?'lock':'play')}</i><span class="t">${n.d?'Dialogue':n.r?'Récit':n.t}<small>${n.d?esc(u.d.n):n.r?esc(n.t):u.l[n.l].w.length+' mots, '+u.l[n.l].s.length+' phrases'}</small></span>${st=='now'?`<em>${c?'En cours':'Départ'}</em>`:st=='lock'?'<span class="sr" hidden>Verrouillé</span>':''}</button>`}).join('')}</div>`}).join('')};
const lv=k=>{const b=S.w[k]?.b||0;return `<span class="lv" title="Niveau ${b} sur 5">${[1,2,3,4,5].map(i=>`<i class="${i<=b?'on':''}"></i>`).join('')}</span>`};
const dRev=()=>{const seen=Object.keys(S.w).filter(k=>BY[k]),d=due(),weak=seen.filter(k=>S.w[k].b<2).length;
 $('jeux').innerHTML=seance.jeux();$('revC').innerHTML=`${seance.revise()}<h3>Les mots du parcours oral</h3>${seen.length<4?`<div class="box"><div><p>Termine ta première leçon : tes mots reviendront ici juste avant que tu les oublies.</p></div></div>`:
 `<div class="box"><div class="big">${d.length}</div><p>${d.length>1?'mots à revoir':'mot à revoir'} aujourd'hui, sur ${seen.length} rencontrés${weak?`, dont ${weak} encore fragiles`:''}.</p><div class="row" style="margin-top:14px"><button class="cta" data-rev="srs">${d.length?'Réviser maintenant':'Réviser quand même'}</button></div></div>
 ${hear()?`<div class="box"><h3 style="margin-top:0">Mains libres</h3><p>Avec un casque, en marchant : tu entends le français, tu réponds à voix haute, puis tu entends le darija deux fois. Garde l'écran allumé.</p><div class="row" style="margin-top:12px"><button class="cta" data-rev="free">Lancer une séance</button></div></div>`:''}
 <div class="box"><h3 style="margin-top:0">Paires</h3><p>Trois grilles à associer, avec tes propres mots.</p><div class="row" style="margin-top:12px"><button class="ghost" data-rev="pairs">Commencer</button></div></div>`}`};
const src=s=>s=='M'?'<span class="tag">relevé à Mosta</span>':s=='O'?'<span class="tag o">relevé à Oran</span>':'';
const plain=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
// Les variantes de saisie n'affectent ni le texte affiché ni les corrections.
const searchKey=t=>plain(t).replace(/[\u064b-\u065f\u0640]/g,'').replace(/[أإآ]/g,'ا')
 .replace(/[’'.,!?؟،-]/g,' ').replace(/\s+/g,' ').trim();
const latinKey=t=>t.replace(/7/g,'h').replace(/3/g,'a').replace(/9/g,'q').replace(/sh/g,'ch').replace(/\s/g,'');
const sen=s=>({dz:s[0],ar:s[1],fr:s[2]});
const examples=COURSE.flatMap(u=>[
 ...u.l.flatMap(l=>l.s.map(s=>({...sen(s),where:l.t}))),
 ...u.d.l.map(s=>({dz:s[1],fr:s[2],ar:s[3],where:u.d.n}))
]);
const dLex=()=>{
 const q=searchKey($('q').value),simple=latinKey(q);
 const matches=(text,latin=false)=>{
  const t=searchKey(text);
  return t.includes(q)||(latin&&simple.length>=2&&latinKey(t).includes(simple));
 };
 const found=examples.filter(x=>!q||matches(x.fr)||matches(x.dz,true)||matches(x.ar));
 const words=WORDS.filter(w=>(lexMode==='all'||lexMode==='seen'&&S.w[w.k]||lexMode==='mosta'&&w.s==='M')&&
  (!q||matches(w.dz,true)||matches(w.fr)||matches(w.ar)||matches(S.mine[w.k]?.v||'',true)));
 const options=[['all','Tous'],['phrases','Phrases'],['seen','Mes mots'],['mosta','Mosta']];
 $('lexf').innerHTML=options.map(([key,label])=>`<button data-lex="${key}" aria-pressed="${lexMode===key}">${label}</button>`).join('');
 const lines=lexMode==='phrases'||(q&&lexMode==='all')?found:[];
 const preview=lexMode==='all'?lines.slice(0,3):lines;
 const phrases=preview.map(x=>`<div class="li">${spk(x.ar)}<div class="m"><span class="tag">${esc(x.where)}</span><br>
  <span class="dz">${esc(x.dz)}</span> <span class="ar" lang="ar">${esc(x.ar)}</span><p>${esc(x.fr)}</p></div>
  ${can(x.ar)?`<button class="skip" data-say="${esc(x.ar)}" data-slow="1">Ralenti</button>`:''}</div>`).join('');
 const more=preview.length<lines.length?`<button class="skip" data-lex="phrases">Voir les ${lines.length} phrases</button>`:'';
 const wordList=words.map(w=>`<div class="li">${spk(w.ar)}<button class="m" style="text-align:left;padding:0" data-word="${esc(w.k)}"><span class="dz">${esc(S.mine[w.k]?.v||w.dz)}</span> <span class="ar">${w.ar}</span><p>${esc(w.fr)}</p></button>${lv(w.k)}</div>`).join('');
 $('lex').innerHTML=(phrases+more+wordList)||`<p>${lexMode==='seen'&&!q?'Commence une leçon pour retrouver tes mots ici.':'Aucun résultat. Essaie un mot plus court ou une autre orthographe.'}</p>${lexMode!=='all'?'<button class="skip" data-lex="all">Chercher partout</button>':''}`;
};
const dMe=()=>{const w=[...Array(7)].map((_,i)=>{const d=day(i-6);return{v:S.days[d]||0,n:new Date(d+'T12:00').toLocaleDateString('fr-FR',{weekday:'short'}).replace('.','')}}),mx=Math.max(S.goal,...w.map(x=>x.v));
 const L=NODES.filter(n=>isDone(n.id)).length;
 $('t-me').innerHTML=`<h2>Mes progrès</h2>${acct()}${WahPositionnement.tableau(S.w,day(),WahSuivi,esc)}<div class="box"><div class="st"><div><b>${strk()}</b>${strk()>1?'jours de suite':'jour de suite'}</div><div><b>${L}/${NODES.length}</b>étapes</div><div><b>${Object.keys(S.w).filter(k=>BY[k]).length}</b>mots</div></div>
 <h3>Points sur 7 jours</h3><div class="week">${w.map(x=>`<div>${x.v||''}<i style="height:${x.v/mx*76}px"></i>${x.n}</div>`).join('')}</div></div>`};
const sgm=(n,o)=>`<div class="seg">${o.map(([v,t])=>`<button data-set="${n}" data-v="${v}" aria-pressed="${String(S[n])==String(v)}">${t}</button>`).join('')}</div>`;
const dReg=()=>{$('t-reg').innerHTML=`<h2>Réglages</h2><div class="box"><h3 style="margin-top:0">Objectif par jour</h3>${sgm('goal',[[15,'15 pts'],[30,'30 pts'],[60,'60 pts']])}<h3>Écriture arabe</h3>${sgm('arab',[[true,'Affichée'],[false,'Masquée']])}<h3>Exercices écrits</h3>${sgm('ecr',[[false,'Non'],[true,'Oui']])}<h3>En public</h3><div class="seg"><button data-muet="0" aria-pressed="${!muet}">Je peux parler</button><button data-muet="1" aria-pressed="${muet}">Je ne peux pas</button></div><p style="margin-top:10px;font-size:15px;color:var(--mute)">Sans parler, tu choisis entre des réponses qui se ressemblent. Reconnaître aide, mais une leçon ne devient solide qu’en parlant ou en écrivant.</p><h3>Son</h3>${sgm('snd',[[true,'Activé'],[false,'Coupé']])}<p style="margin-top:10px;font-size:15px;color:var(--mute)">${hear()?"La voix est une voix de synthèse algérienne. Pour le vrai accent, ajoute la voix d'un proche ci-dessous.":"Aucune voix arabe n'est disponible sur cet appareil : l'app fonctionne sans le son."}</p></div>
 <div class="box"><h3 style="margin-top:0">Vraies voix</h3><p>Un proche lit une leçon dans un vocal, et l'app remplace la voix de synthèse par la sienne. Ces vocaux restent sur cet appareil, ils ne sont jamais envoyés en ligne.</p><details><summary>Choisir une leçon</summary>${NODES.filter(n=>n.l!=null).map(n=>{const L=items(n.u,n.l);return`<button class="li" data-voix="${n.u}-${n.l}"><span class="m">${esc(n.t)}</span><span style="color:var(--mute);font-size:15px">${L.filter(x=>real(x.ar)).length}/${L.length}</span></button>`}).join('')}</details></div> <div class="row" style="margin-top:16px"><button class="ghost" id="share">Partager l'app</button><button class="ghost" id="reset">Remettre à zéro</button></div>`};
const dAide=()=>{$('t-aide').innerHTML=`<h2>Aide</h2>${Nv.LISTE.length?'<button class="ghost" data-neuf="voir" style="margin-bottom:16px">Quoi de neuf dans Wah</button>':''}<div class="box"><h3 style="margin-top:0">Comprendre la transcription</h3><p>L'écrit n'est là que pour t'aider à prononcer.</p><ul><li><b>3</b> : le ayn ع, gorge serrée, comme dans 3andi</li><li><b>7</b> : ح, h fort et soufflé, comme dans b7ar</li><li><b>kh</b> : خ, comme la jota espagnole</li><li><b>gh</b> : غ, proche du r français</li><li><b>r</b> : toujours roulé</li><li><b>q</b> : ق, k du fond de la gorge, souvent écrit 9</li><li><b>g</b> : ڨ, comme dans gare</li></ul></div>
 <div class="box"><h3 style="margin-top:0">D'où viennent les mots</h3><p>Les mots marqués « relevé à Mosta » ou « relevé à Oran » figurent dans les études ci-dessous. Les autres mots, les phrases et les dialogues suivent l'usage algérien courant et n'ont pas été relus par un locuteur : si ta famille dit autrement, note sa version dans le lexique.</p><ul><li><a href="https://revistas.uca.es/index.php/aam/article/download/7977/8094/37083">Moscoso García, arabe de Mostaganem, 2021</a></li><li><a href="https://www.gerflint.fr/Base/Algerie4/chachou.pdf">Chachou, parler urbain de Mostaganem, 2009</a></li><li><a href="https://www.academia.edu/9952060/Guerrero_J_2015_Preliminary_Notes_on_the_Current_Arabic_Dialect_of_Oran_Western_Algeria_Romano_Arabica_15_pp_219_233">Guerrero, dialecte d'Oran, 2015</a></li></ul></div>
 <div class="box"><h3 style="margin-top:0">Confidentialité</h3><p>Sans compte, tout reste sur ton appareil. Avec un compte, le site garde ton prénom, ton e-mail, ton mot de passe chiffré et ta progression, hébergés chez Supabase. Ta famille voit seulement ton prénom, tes points, ta série et tes étapes. Pas de publicité, pas de pistage.</p></div>`};

// ---- Exercices (objets simples)
const mk={
 ty:w=>({t:'ty',h:'Écris en darija',fr:w.fr,a:w.dz,ar:w.ar,k:w.k}),
 sp:x=>({t:'sp',h:'Dis-le en darija, à voix haute',dz:x.dz,ar:x.ar,fr:x.fr,k:x.k,a:x.dz}),
 pr:ws=>({t:'pr',h:'Associe les paires',au:ws.every(w=>can(w.ar)),p:ws.map(w=>[w.dz,w.fr,w.k,w.ar]),L:shuf(ws.map(w=>w.k)),R:shuf(ws.map(w=>w.k))}),
 bd:s=>({t:'bd',h:'Reconstruis la phrase',fr:s[2],a:s[0],ar:s[1],b:shuf(tok(s[0]))})
};
const tok=s=>s.replace(/[?!.,…]/g,'').split(/\s+/).filter(Boolean).map(x=>/^(Mosta|Yacine|Tigditt|Fransa)$/.test(x)?x:x.toLowerCase());
const hear=()=>S.snd&&(voice||tts||Object.keys(GEN).length);
const hw=x=>({t:'sense',h:'Retrouve le sens en français',dz:x.dz,fr:x.fr,ar:x.ar,k:x.k,a:x.dz,say:x.ar});
const drillsFor=index=>ATELIERS.fiches[index].drills.map(([prompt,answers,why])=>({
 t:'form',h:'Construis ta réponse',fr:prompt,answers,why,dz:answers.split('|')[0],index
}));
const lesson=(ui,li)=>{
 const l=COURSE[ui].l[li],words=shuf(WORDS.filter(w=>w.u===ui&&w.l===li));
 const phrases=shuf(l.s).map(sen),[first,second]=drillsFor(ui*3+li);
 // Décaler la production pour qu’elle ne soit pas une simple répétition de l’audio.
 return [hw(words[0]),hw(words[1]),mk.sp(words[0]),hw(words[2]),first,
  hw(phrases[0]),mk.sp(words[1]),...words.slice(3).map((w,i)=>i%2?hw(w):mk.sp(w)),
  hw(phrases[1]),mk.sp(phrases[0]),second,hw(phrases[2]),mk.sp(phrases[1]),
  ...phrases.slice(3).map(mk.sp),mk.sp(phrases[2]),
  ...(S.ecr?[mk.ty(words[0]),mk.bd(l.s[0]),mk.ty(words[2])]:[])];
};
const review=()=>{let w=shuf(due());if(w.length<10)w=[...w,...shuf(WORDS.filter(x=>S.w[x.k]&&!w.includes(x))).sort((a,b)=>S.w[a.k].b-S.w[b.k].b)].slice(0,10);w=w.slice(0,12);
 return w.map((x,i)=>S.ecr&&i%4==3?mk.ty(x):S.w[x.k].b>=3||i%2?mk.sp(x):hw(x))};
// Le test de saut de chapitre garde des réponses vérifiables.
const test=ui=>{
 const W=pick(WORDS.filter(w=>w.u<ui),7);
 const all=COURSE.slice(Math.max(0,ui-3),ui).flatMap(u=>u.l.flatMap(l=>l.s)).filter(s=>tok(s[0]).length>=3);
 return shuf([...W.map(mk.ty),...pick(all,6).map(mk.bd)]);
};
const recit=ui=>{const R=COURSE[ui].r;return[...R.q.map(q=>({t:'mc',h:q[0],re:ui,o:shuf(q.slice(1)),a:q[1]})),...pick(R.l,3).map(x=>mk.sp(sen(x)))]};
const freeSet=()=>{const ph=NODES.filter(n=>n.l!=null&&isDone(n.id)).flatMap(n=>COURSE[n.u].l[n.l].s.map(sen)),w=[...new Set([...shuf(due()),...shuf(WORDS.filter(x=>S.w[x.k]))])];return shuf([...w.slice(0,8),...pick(ph,8)]).map(x=>({dz:x.dz,ar:x.ar,fr:x.fr}))};

// Les situations sont accessibles à tout moment. Aucune écriture de progression.
const phraseByText=new Map(COURSE.flatMap(u=>u.l.flatMap(l=>l.s.map(s=>[s[0],sen(s)]))));
const scenes=SITUATIONS.map(([name,goal,steps])=>({
 name,goal,steps:steps.map(([text,cue,note,near])=>({...phraseByText.get(text),cue,note,near}))
}));
const listScenes=()=>{
 const link=(s,i)=>`<button data-scene="${i}"><span>${esc(s.name)}<small>${esc(s.goal)}</small></span><span aria-hidden="true">›</span></button>`;
 $('quick').innerHTML=scenes.slice(0,3).map(link).join('');
 $('others').innerHTML=scenes.slice(3).map((s,i)=>link(s,i+3)).join('');
 $('moreLabel').textContent='Voir les '+(scenes.length-3)+' autres situations';
};
const beginScene=(index,mode='say',round=scenes[index].steps.map((_,j)=>j))=>{
 ftok++;hush();
 open({kind:'scene',stage:'libre',index,mode,round,again:[],answer:null,choices:false});
};
const sceneView=()=>{
 const q=Q,s=scenes[q.index],list=q.round,total=list.length,idx=list[q.i],x=s.steps[idx];
 const listen=q.mode==='hear';
 $('pbar').style.width=100*q.i/total+'%';
 $('hearts').innerHTML='';$('hearts').setAttribute('aria-label','Sans pénalité');
 const heading=`<p class="eyebrow">${esc(s.name)} · ${x?`Défi ${q.i+1} sur ${total}`:'Bilan'}</p>`;
 let html=heading;
 if(!x){
  html+=`<h2 class="tt">${q.again.length?'À reprendre':'Série terminée'}</h2>
   <p>${total-q.again.length} sur ${total} ${listen?'en compréhension':'en expression'} · entraînement libre</p>
   ${list.map(i=>{const c=s.steps[i];return `<div class="li">${spk(c.ar)}<div class="m"><span class="dz">${esc(c.dz)}</span><p>${esc(c.fr)}</p>${q.again.includes(i)?'<b class="tag">À revoir</b>':''}</div></div>`}).join('')}
   <button class="ghost switchMode" data-turn="swap">${listen?'Rejouer en répondant':'Rejouer en compréhension'}</button>`;
  foot((q.again.length?`<button class="cta" data-turn="retry">Reprendre ${q.again.length===1?'ce défi':'les '+q.again.length+' défis'}</button>`:'')+
   `<button class="${q.again.length?'skip':'cta'}" data-turn="exit">Terminer</button>`);
 }else if(q.answer===null){
  if(list.length===s.steps.length&&!q.i)html+=`<div class="seg" aria-label="Mode d’entraînement">
   <button data-turn="say" aria-pressed="${!listen}">Répondre</button>
   <button data-turn="hear" aria-pressed="${listen}">Comprendre</button></div>`;
  html+=`<h2 class="task" tabindex="-1">${listen?(can(x.ar)?'Que veut dire cette phrase ?':'Lis cette phrase en darija.') :esc(x.cue)}</h2>`;
  if(listen){
   html+=can(x.ar)?pls(x.ar,'Écouter')+`<details><summary>Voir le texte</summary>${bub(x.dz,x.ar,true)}</details>`:bub(x.dz,x.ar,true);
   html+='<div class="opts">'+shuf([x.fr,...x.near].map((fr,i)=>`<button class="opt" data-pick="${i}">${esc(fr)}</button>`)).join('')+'</div>';
  }else{
   if(muet&&q.mi!==idx+'/'+q.i){q.mi=idx+'/'+q.i;q.mc=choixDe(x.dz,x.ar)}
   if(muet&&q.mc)html+=opts(q.mc,'qx')+muetB();else html+='<p>Essaie à voix haute ou dans ta tête. Le micro reste coupé.</p>'+
    (q.choices?`<div class="tip">Commence par « ${esc(x.dz.split(' ')[0])}… »</div>`:'<button class="ghost switchMode" data-turn="help">Un indice</button>')+(muet?'':muetB());
  }
  foot(listen||muet&&q.mc?'<p class="aside">'+(listen?'Écoute':'Lis')+' les détails avant de choisir.</p>':'<button class="cta" data-turn="reveal">Comparer avec le modèle</button>');
  load(x.ar);
 }else{
  const self=q.answer===-1,good=q.answer===0,chosen=q.answer===-2?q.choisi:x.near[q.answer-1];
  html+=`<h2 class="task" tabindex="-1">${self?'Une réponse possible':good?'Bien vu !':'Compare les deux sens'}</h2>
   <p>${esc(x.cue)}</p>
   ${self||good?'':`<div class="contrast"><b>Ton choix</b><p>${esc(chosen)}</p>${q.answer===-2?`<p>${esc(q.dit)}</p>`:''}</div>`}
   <div class="example"><strong class="dz">${esc(x.dz)}</strong> <span class="ar" lang="ar">${esc(x.ar)}</span>
    <p>${esc(x.fr)}</p>${pls(x.ar,'Écouter')}</div>
   <div class="tip">${esc(x.note)}</div>`;
  foot(self?'<div class="judgement"><button class="ghost" data-turn="again">À revoir</button><button class="cta" data-turn="known">Je savais</button></div>':
    `<button class="cta" data-turn="next">${q.i===total-1?'Voir le bilan':'Défi suivant'}</button>`);
 }
 $('ex').innerHTML='<div class="situation">'+html+'</div>';$('body').scrollTop=0;
 const title=$('ex').querySelector('h2');title.tabIndex=-1;title.focus({preventScroll:true});
 if(x&&listen&&q.answer===null&&can(x.ar))say(x.ar);
};
const sceneAction=(action,pick)=>{
 const q=Q;if(q?.kind!=='scene')return;
 const idx=q.round[q.i],s=scenes[q.index];
 if(action==='exit')return close();
 if(idx==null){
  if(action==='retry'&&q.again.length)return beginScene(q.index,q.mode,q.again);
  if(action==='swap')return beginScene(q.index,q.mode==='say'?'hear':'say');
  return;
 }
 ftok++;hush();
 if(q.answer===null){
  if(action==='help')q.choices=true;
  else if(action==='say'||action==='hear'){q.mode=action;q.choices=false}
  else if(action==='reveal')q.answer=-1;
  else if(pick!=null&&q.mode==='hear'&&[0,1,2].includes(+pick))q.answer=+pick;
  else return;
 }else if(['again','known','next'].includes(action)){
  if(action==='again'||(action==='next'&&q.answer!==0))q.again.push(idx);
  q.i++;q.answer=null;q.choices=false;
 }else return;
 sceneView();
};

// Bibliothèque libre. Elle partage le contenu et les exercices du parcours.
const subjects=['Conjugaison','Grammaire','Vocabulaire'];
const subjectButtons=selected=>subjects.map((s,i)=>`<button data-subject="${i}" aria-pressed="${selected===i}">${s}</button>`).join('');
const sheet=index=>{
 const f=ATELIERS.fiches[index],l=COURSE[Math.floor(index/3)].l[index%3],x=l.s[f.audio];
 return `<article class="sheet"><p class="eyebrow">${f.type}</p><h3>${esc(f.title)}</h3>
  <p>${esc(f.rule)}</p>
  <dl>${f.models.map(([fr,dz])=>`<div><dt>${esc(fr)}</dt><dd>${esc(dz)}</dd></div>`).join('')}</dl>
  <div class="sample"><b>${esc(x[0])}</b> <span class="ar" lang="ar">${esc(x[1])}</span><p>${esc(x[2])}</p>${pls(x[1],'Écouter')}</div>
  </article>`;
};
const studyList=subject=>{
 const list=ATELIERS.fiches.map((f,i)=>f.type===subjects[subject]?i:null).filter(i=>i!==null);
 $('ex').innerHTML=`<h2 class="tt">Mes cours</h2><div class="seg subjects">${subjectButtons(subject)}</div>
  <p class="aside">${list.length} cours en accès libre</p>
  <div class="studyList">${list.map(i=>`<button data-sheet="${i}"><small>${esc(COURSE[Math.floor(i/3)].l[i%3].t)}</small>${esc(ATELIERS.fiches[i].title)}</button>`).join('')}</div>`;
 foot('<button class="ghost" data-study-close>Retour au parcours</button>');
};
const studyView=()=>{
 const {subject,index,stage}=Q;
 $('hearts').innerHTML='';$('hearts').setAttribute('aria-label','Sans pénalité');
 $('pbar').style.width=stage==='recap'?'100%':'0%';$('body').scrollTop=0;
 if(stage==='list')return studyList(subject);
 const f=ATELIERS.fiches[index],back=`<button class="skip" data-subject="${subject}">← Tous les cours de ${f.type.toLowerCase()}</button>`;
 if(stage==='sheet'){
  const l=COURSE[Math.floor(index/3)].l[index%3];
  $('ex').innerHTML=back+sheet(index)+`<h3 class="wordsTitle">Les mots de la leçon</h3>`+
   l.w.map(([dz,ar,fr])=>`<div class="li">${spk(ar)}<div class="m"><b>${esc(dz)}</b> <span class="ar" lang="ar">${esc(ar)}</span><p>${esc(fr)}</p></div></div>`).join('');
  foot('<button class="cta" data-train>À toi de parler</button>');
 }else{
  const next=ATELIERS.fiches.findIndex((a,i)=>i>index&&a.type===f.type);
  $('ex').innerHTML=back+`<h2 class="tt">${esc(f.title)}</h2>
   <div class="tip">Reprends ces deux phrases sans regarder, puis change un détail pour parler de toi ou d’un proche.</div>`+
   f.drills.map(([prompt,answers])=>`<div class="recap"><p>${esc(prompt)}</p><strong>${esc(answers.split('|')[0])}</strong></div>`).join('')+
   `<button class="ghost" data-train>Refaire les exercices</button>`;
  foot(next<0?'<button class="cta" data-study-close>Terminer</button>':`<button class="cta" data-sheet="${next}">Cours suivant</button>`);
 }
};
const studyAction=d=>{
 if(d.studyClose!=null)return close();
 ftok++;hush();
 if(d.subject!=null)return open({kind:'study',stage:'list',subject:+d.subject});
 if(Q?.kind!=='study')return;
 if(d.sheet!=null)return open({kind:'study',stage:'sheet',subject:Q.subject,index:+d.sheet});
 if(d.train!=null)return open({kind:'study',subject:Q.subject,index:Q.index,ex:drillsFor(Q.index)});
};
const recallView=e=>{
 const prompt=e.t==='form';
 $('ex').innerHTML=`<div class="recall"><p class="eyebrow">${prompt?esc(ATELIERS.fiches[e.index].type):'Compréhension'}</p>
  <h2 class="task">${prompt?esc(e.fr):can(e.ar)?muet?'Écoute. Qu’as-tu compris ?':'Écoute, puis dis ce que tu as compris.':'Que signifie cette expression ?'}</h2>
  ${prompt?`<p>${muet?'Écris ta réponse en lettres latines, ou dis-la dans ta tête.':'Réponds à voix haute ou écris en lettres latines.'}</p>
   <input class="inp" id="attempt" aria-label="Ta réponse en darija" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="Ta réponse (facultatif)">
   <details><summary>Un indice</summary><p>${esc(e.dz.split(' ')[0].slice(0,1))}… · ${e.dz.split(' ').length===1?'un mot':e.dz.split(' ').length+' mots'} dans le modèle</p></details>`:
   can(e.ar)?pls(e.ar,'Réécouter')+`<details><summary>Voir le texte</summary>${bub(e.dz,e.ar,true)}</details>`:bub(e.dz,e.ar,true)}
  </div>`;
 foot(btn(prompt?'Comparer ma réponse':'Voir le sens'));
 if(!prompt&&can(e.ar))speak(e.ar);
};
// Une même forme peut servir à deux personnes : on nomme les deux
const voisinsFiche=e=>{const l=ATELIERS.fiches[e.index].models.flatMap(([sens,dz])=>dz.split(' / ').map(d=>[d,sens])),bonnes=e.answers.split('|'),pareil=(a,b)=>WahCorrection.ecart(a,b)<.3;
 return l.filter(([d])=>!bonnes.some(b=>pareil(b,d))).map(([d])=>({dz:[d],code:'forme',dit:`Cette forme correspond à « ${[...new Set(l.filter(x=>pareil(x[0],d)).map(x=>x[1]))].join(' » ou « ')} » dans le tableau.`}))};
const recallAnswer=e=>{
 const prompt=e.t==='form',attempt=prompt?$('attempt').value.trim():'';
 const z=attempt?WahCorrection.darija(attempt,{ok:e.answers.split('|'),voisins:voisinsFiche(e)}):null,ok=!!z?.juste;
 Q.st.rev=1;
 $('body').scrollTop=0;
 $('ex').innerHTML=`<div class="recall"><h2 class="task">${prompt?esc(e.fr):'Tu as entendu ou lu'}</h2>
  ${attempt?`<p>Ta réponse</p><p class="attempt">${esc(attempt)}</p>`:''}
  ${z?.dit||z?.note?`<p>${esc(z.dit||z.note)}</p>`:''}
  <div class="sample"><b>${prompt?(ok?'Forme reconnue':'Modèle du cours'):esc(e.dz)}</b>
   ${prompt?'':`<span class="ar" lang="ar">${esc(e.ar)}</span>`}
   <p class="answer">${prompt?esc(e.answers.split('|').join(' / ')):esc(e.fr)}</p>
   ${prompt?'':pls(e.ar)}</div>
  ${prompt?`<div class="tip">${esc(e.why)}</div>`:''}
  </div>`;
 foot(attempt?`<button class="cta" data-g="${ok?2:0}">Continuer</button>`:'<div class="judgement"><button class="ghost" data-g="0">À revoir</button><button class="cta" data-g="2">Je savais</button></div>');
};

// ---- Méthode (seance.js)
const seance=WahSeance.creer({$,esc,svg,spk,can:(ar,v)=>real(ar)||gen(ar,v),load,foot:(h,c)=>foot(h,c),micro:{get url(){return micro.url},jette:()=>micro.jette(),arreter:()=>micro.arreter()},micB:()=>micB(),
 say:(ar,lent,v)=>{ftok++;return say(ar,lent,v)},courant:()=>Q,tais:()=>{ftok++;hush()},bip:beep,sonne,etat:()=>S,jour:()=>day(),garde:()=>save(),gagne:n=>{gain(n);save()},sonActif:()=>S.snd,muet:()=>muet,muetB:()=>muetB(),ouvre:x=>{ftok++;hush();open(x)},ferme:()=>close()});
// Clavier d'iPhone : la fenêtre de leçon suit la partie visible de l'écran, le bouton reste au-dessus des touches
if(window.visualViewport){const cale=()=>{const v=visualViewport,s=$('ses');s.style.height=v.height+'px';s.style.top=v.offsetTop+'px';s.style.bottom='auto'};visualViewport.addEventListener('resize',cale);visualViewport.addEventListener('scroll',cale)}

// ---- Sans parler : dans le bus, au travail. L'app ne demande plus de parler, on choisit entre des réponses qui se ressemblent (choix.js).
// Propre à cet appareil, et gardé jusqu'à ce qu'on le coupe : un rappel reste visible partout où il agit
let muet=!!jget('wah-muet');
const muetB=()=>muet?`<p class="sansvoix"><span>Sans parler</span><button type="button" class="skip" data-muet="0">Je peux parler</button>${S.snd&&hear()?'<button type="button" class="skip" data-muet="son">Couper le son</button>':''}</p>`:'<p class="sansvoix"><button type="button" class="skip" data-muet="1">Je ne peux pas parler</button></p>';
const choixDe=(dz,ar)=>WahChoix.proposer({ok:[dz],ar,voisins:[]}),opts=(l,attr)=>`<div class="opts">${l.map((x,i)=>`<button class="opt dz" data-${attr}="${i}">${esc(x.dz)}</button>`).join('')}</div>`;
const marqueC=(l,i,attr)=>document.querySelectorAll(`[data-${attr}]`).forEach((b,k)=>{b.disabled=true;if(l[k].juste)b.classList.add('good');else if(k==i)b.classList.add('bad')});
const regleMuet=v=>{if(v=='son'){S.snd=false;S.t=Date.now();save();
  // Le son coupé, une dictée n'a plus de sens : ces questions sortent de la séance, celle qui est affichée aussi, sans rien noter
  if(Q?.kind=='meth'){const x=seance.sansSon(Q);if(x!=1){ftok++;hush();micro.jette();return x?undefined:close()}}}
 else{muet=v=='1';muet?jset('wah-muet',1):jdel('wah-muet');if(Q?.kind=='meth')seance.regleMuet(Q,muet)}
 ftok++;hush();micro.jette();if(!$('ses').hidden&&Q)return show();draw()};

// ---- Session
let Q=null,ftok=0,seg=[]; // {kind,id,i,ex,n,h,err,st}
const open=o=>{Q={i:0,h:5,err:0,ok:0,st:null,gen:S.r||0,...o};Q.n=Q.ex?.length||0;Q.max=Q.h;Q.miss=[];$('ses').hidden=false;document.body.style.overflow='hidden';show()};
const close=()=>{const pos=Q?.kind==='positionnement';Q=null;ftok++;hush();micro.jette();videSeg();$('ses').hidden=true;document.body.style.overflow='';if(pos){$('ex').innerHTML='';foot('')}draw()};
const foot=(h,c='')=>{$('foot').innerHTML=h;$('ft').className=c};
const btn=(t,dis)=>`<button class="cta" id="act" ${dis?'disabled':''}>${t}</button>`;
const bub=(dz,ar,noSay)=>`<div class="say"><div class="bub">${noSay?'':spk(ar)}<div><span class="dz">${esc(dz)}</span><span class="ar">${ar}</span></div></div></div>`;
const soft=()=>['dlg','free','voix','study','meth','positionnement'].includes(Q.kind);
const hd=()=>{$('pbar').style.width=(Q.kind=='voix'?0:Q.kind=='free'?Q.i/Q.items.length:Q.kind=='dlg'?Q.i/COURSE[Q.u].d.l.length:Q.stage=='intro'?0:Math.min(1,Q.ok/Q.n))*100+'%';$('hearts').innerHTML=soft()?'':Array.from({length:Q.max},(_,i)=>`<i class="${i<Q.h?'':'x'}"></i>`).join('');$('hearts').setAttribute('aria-label',soft()?'':Q.h+' erreurs possibles')};
const sauvePositionnement=(q,r)=>{
 if(Q!==q||q.comptePosition?.qui!==qui)return 'non';
 reprend();
 if(q.comptePosition.r!==S.r)return 'non'; // une remise à zéro dans un autre onglet annule ce bilan
 const x=WahPositionnement.archive(S.w,r,day(),Date.now());
 if(!x)return 'non';
 S.w[WahPositionnement.CLE]=x;
 const local=ecrit();sync?.modifie();
 return local?'local':sync?'attente':'non';
};
const positionnement=WahPositionnement.interfacePour({$,esc,foot,sauve:sauvePositionnement,canAudio:ar=>!!S.snd&&(real(ar)||gen(ar)),say:(ar,lent)=>{ftok++;return say(ar,lent)},tais:()=>{ftok++;hush()},famille:q=>[S.mine['p:'+q.modele.dz]?.v].filter(Boolean),ferme:()=>close(),lecon:id=>{close();seance.clic({lecon:id},{id:''},null)}});
const show=()=>{$('ses').className=Q.ep?'ep-'+Q.ep+(Q.lieu?' lieu-'+Q.lieu:''):'';if(Q.kind=='positionnement')return positionnement.montre(Q);if(Q.kind=='meth')return seance.montre(Q);if(Q.kind==='study'&&Q.stage)return studyView();if(Q.kind==='scene')return sceneView();hd();$('body').scrollTop=0;if(Q.stage=='intro')return intro();if(Q.stage=='end')return end();if(Q.stage=='rec')return recitV();if(Q.kind=='dlg')return dlg();if(Q.kind=='free')return free();if(Q.kind=='voix')return vox();
 const e=Q.ex[Q.i];Q.st={v:null,done:false,pick:[]};let b='<h2>'+esc(e.h)+'</h2>';
 if(e.t==='sense'||e.t==='form')return recallView(e);
 if(e.t==='mc'){
  if(hear())b+=`<button class="ghost" data-re="${e.re}" style="margin-bottom:18px">Réécouter le récit</button>`;
  b+='<div class="opts">'+e.o.map((o,i)=>`<button class="opt" data-o="${i}">${esc(o)}</button>`).join('')+'</div>';
 }
 if(e.t=='ty')b+=`<div class="say"><div class="bub"><span class="dz">${esc(e.fr)}</span></div></div><input class="inp" id="ans" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="Lettres latines ou arabes" aria-label="Ta réponse"><p style="margin-top:10px;color:var(--mute);font-size:15px">Les petites différences d’orthographe sont acceptées.</p>`;
 if(e.t=='bd')b+=`<div class="say"><div class="bub"><span class="dz" style="font-size:24px">${esc(e.fr)}</span></div></div><div class="line" id="line"></div><div class="bank" id="bank">${e.b.map((x,i)=>`<button class="chip" data-c="${i}">${esc(x)}</button>`).join('')}</div>`;
 if(e.t=='sp'&&muet)e.mq??=choixDe(e.dz,e.ar);
 if(e.t=='sp'&&muet&&e.mq){b=`<h2>Choisis en darija</h2><p class="ask">${esc(e.fr)}</p>${opts(e.mq,'o')}${muetB()}`}
 else if(e.t=='sp'){micro.jette();b+=`<p class="ask">${esc(e.fr)}</p><div id="rep">${micB()}</div>${muetB()}`}
 if(e.t=='pr'){const f=k=>e.p.find(x=>x[2]==k);b+='<div class="pairs">'+e.L.map((k,i)=>`<button class="opt ${e.au?'lis':''}" data-p="L${i}"><b>${e.au?svg('play')+'Écouter '+(i+1):esc(f(k)[0])}</b></button><button class="opt" data-p="R${i}">${esc(f(e.R[i])[1])}</button>`).join('')+'</div>'}
 $('ex').innerHTML=b;foot(e.t=='pr'?'':e.t=='sp'&&!(muet&&e.mq)?btn(can(e.ar)?'Écouter la réponse':'Voir la réponse'):btn('Vérifier',true));
 if(e.t=='ty'&&matchMedia('(pointer:fine)').matches)$('ans').focus()};
const recitV=()=>{const R=COURSE[Q.u].r;$('ex').innerHTML=`<h2 class="tt">${esc(R.t)}</h2><p style="margin-bottom:18px">${hear()?"Écoute l'histoire en entier, sans lire. Tu réponds ensuite à trois questions.":'Lis cette histoire, puis réponds à trois questions.'}</p>${hear()?`<div class="row pls"><button class="cta" data-re="${Q.u}">${svg('play')}Écouter le récit</button><button class="ghost" data-re="${Q.u}" data-slow="1">Plus lent</button></div>`:''}<details style="margin-top:14px" ${hear()?'':'open'}><summary>Voir le texte</summary>${R.l.map(x=>`<div class="li">${spk(x[1])}<div class="m"><span class="dz">${esc(x[0])}</span> <span class="ar">${x[1]}</span><p>${esc(x[2])}</p></div></div>`).join('')}</details>`;foot(btn('Répondre aux questions'));R.l.forEach(x=>load(x[1]))};
// Entraînement oral libre. Les réponses et le tri restent dans la leçon ouverte.
// Les exemples de mise en situation renvoient aux phrases du cours par leur sens.
const portScenes={
 'Salut mon frère':'Tu croises ton frère sur le quai. Salue-le.',
 "Oui, d'accord":'Un ami te propose une balade en bateau. Accepte.',
 'Non, merci':'On te propose un café. Refuse poliment.',
 'Bonsoir à vous':'Le soleil se couche. Salue un groupe sur le port.'
};
const practice=action=>{
 if(Q?.stage!=='intro')return;
 ftok++;hush();
 const l=COURSE[Q.u].l[Q.l];
 if(action==='list'){
  delete Q.practice;intro();$('body').scrollTop=0;$('practice').focus();return;
 }
 if(action==='start')Q.practice={cards:l.s.map(sen),index:0,again:[],shown:false};
 const a=Q.practice;
 if(!a)return;
 if(action==='retry'&&a.again.length){
  a.cards=a.again;a.again=[];a.index=0;a.shown=false;
 }
 const current=a.cards[a.index];
 if(current&&action==='show')a.shown=true;
 if(current&&a.shown&&(action==='again'||action==='known')){
  if(action==='again')a.again.push(current);
  a.index++;a.shown=false;
 }
 const x=a.cards[a.index],total=a.cards.length;
 const scene=x&&Q.u===0&&Q.l===0?portScenes[x.fr]:null;
 const content=x?`
  <p class="eyebrow">À toi de parler · ${a.index+1} / ${total}</p>
  <p class="scene">${esc(scene||muet?'Essaie de le dire en darija, dans ta tête.':'Essaie de le dire en darija à voix haute.')}</p>
  <h2 class="prompt">${esc(x.fr)}</h2>
  ${a.shown?`<div class="solution">
    <strong lang="ar-Latn" class="dz">${esc(x.dz)}</strong>
    <span class="ar" lang="ar">${esc(x.ar)}</span>
    ${pls(x.ar,'Écouter')}
   </div>
   <div class="choices"><button class="ghost" data-practice="again">À revoir</button><button class="cta" data-practice="known">Je savais</button></div>`:
   '<button class="cta reveal" data-practice="show">Voir la réponse</button>'}`:
  `<p class="eyebrow">Fin de la série</p>
   <h2 class="prompt">${total-a.again.length} sur ${total} en mémoire</h2>
   ${a.again.length?`<ul>${a.again.map(c=>`<li>${esc(c.fr)}</li>`).join('')}</ul>
    <button class="cta" data-practice="retry">Reprendre ${a.again.length===1?'cette phrase':'ces '+a.again.length+' phrases'}</button>`:
    '<p>Tu peux passer aux exercices.</p><button class="ghost" data-practice="start">Refaire la série</button>'}`;
 $('ex').innerHTML=`<button class="skip" data-practice="list">← Retour aux mots</button>
  <div class="practice" tabindex="-1" role="group" aria-labelledby="practiceTitle">
   <h3 id="practiceTitle">${esc(l.t)}</h3>${content}
  </div><p class="aside">Entraînement libre, sans micro ni points.</p>`;
 $('body').scrollTop=0;
 $('practiceTitle').parentElement.focus({preventScroll:true});
 foot(btn('Passer aux exercices'));
};
const intro=()=>{const l=COURSE[Q.u].l[Q.l];$('ex').innerHTML=`<p class="eyebrow">${esc(COURSE[Q.u].p)} · Leçon ${Q.l+1}</p><h2 class="tt">${esc(l.t)}</h2><div class="tip">${esc(l.tip)}</div>${sheet(Q.u*3+Q.l)}<div class="warmup">${hear()?`<button class="ghost" id="rept">${svg('spk')}Écouter les mots</button>`:''}${l.s.length?`<button id="practice" data-practice="start">${svg('chat')}Dire ${l.s.length} phrases</button>`:''}</div>${WORDS.filter(w=>w.u==Q.u&&w.l==Q.l).map(w=>`<div class="li">${spk(w.ar)}<div class="m"><span class="dz">${esc(w.dz)}</span> <span class="ar">${w.ar}</span><p>${esc(w.fr)}</p></div>${src(w.s)}</div>`).join('')}<button class="skip" data-voix="${Q.u}-${Q.l}" style="margin-top:12px">Ajouter la voix d'un proche</button>`;foot(btn('Commencer'));items(Q.u,Q.l).forEach(x=>load(x.ar))};
const typed=(v,e)=>{const ok=[e.a,...WORDS.filter(w=>w.fr==e.fr).map(w=>w.dz)],pris=new Set(ok);
 return WahCorrection.darija(v,{ok:[...pris],ar:e.ar,famille:[S.mine[e.k]?.v],voisins:WORDS.filter(w=>w.k!=e.k&&w.fr!=e.fr&&!pris.has(w.dz)).map(w=>({dz:[w.dz],ar:w.ar==e.ar?null:w.ar,code:'mot',dit:''}))}).juste};
const result=(ok,sol,ar)=>{const e=Q.ex[Q.i];Q.st.done=true;beep(ok);if(e.k)grade(e.k,ok,e.t=='sp');if(ok)Q.ok++;else{Q.err++;Q.h--;const w=BY[e.k],m=w?[w.dz,w.fr,w.ar]:e.t=='bd'?[e.a,e.fr,e.ar]:e.full?[e.full,e.fr,e.ar]:[e.dz,e.a,e.ar];if(e.re==null&&!Q.miss?.some(x=>x[0]==m[0]))(Q.miss??=[]).push(m);if(Q.h>0)Q.ex.push({...e,mq:null,again:1})}save();hd();
 foot(`<div class="fb"><div><h3>${ok?'Juste':'Pas ça'}</h3><p>${ok&&!sol?'':(ok?'':'Réponse : ')+esc(sol||'')} ${ar?`<span class="ar">${ar}</span>`:''}</p></div>${ar?spk(ar):''}</div>${btn(Q.h>0?'Continuer':'Voir le résultat')}`,ok?'good':'bad');$('act').focus({preventScroll:true})};
const items=(u,l)=>[...WORDS.filter(w=>w.u==u&&w.l==l).map(w=>({dz:w.dz,ar:w.ar,fr:w.fr})),...COURSE[u].l[l].s.map(sen)];
// Parler : on dit la phrase, on entend le modèle, on s'évalue
const model=x=>`<p class="dz ask">${esc(x.dz)}</p><p class="ar" style="font-size:26px;text-align:left">${x.ar}</p>${FEM[x.dz]?`<p class="fem">Une femme dit : <b>${esc(FEM[x.dz])}</b></p>`:''}${pls(x.ar)}${micro.url?'<button class="ghost" id="mine2" style="margin-top:10px">Me réécouter</button>':''}`;
const rate=g=>{
 const e=Q.ex[Q.i],study=Q.kind==='study';
 if(!Q.st.rev||Q.st.done)return;
 Q.st.done=true;ftok++;hush();
 if(e.k&&g!==1)grade(e.k,g===2,true);
 if(g===2||e.again)Q.ok++;else Q.ex.push({...e,again:1});
 if(!g){Q.err++;if(!Q.miss.some(x=>x[0]===e.dz))Q.miss.push([e.dz,e.fr,e.ar||''])}
 if(!study)save();
 Q.i++;
 if(Q.i<Q.ex.length)return show();
 if(study){Q.stage='recap';return show()}
 finish();
};
let mic=false;const videSeg=()=>{seg.forEach(x=>x.u&&URL.revokeObjectURL(x.u));seg=[]};
const micB=()=>mic?'<button class="ghost" id="rec">M\'enregistrer</button>':'';
const micro=WahMicro.creer({demander:()=>navigator.mediaDevices.getUserMedia({audio:true}),enregistreur:st=>new MediaRecorder(st),creeUrl:(l,type)=>URL.createObjectURL(new Blob(l,{type})),oteUrl:u=>URL.revokeObjectURL(u)});
const recGo=async b=>{if(micro.enCours)return micro.arreter();hush();const r=await micro.demarrer(()=>{if(b.isConnected){b.textContent='Recommencer';b.classList.remove('on');if(Q?.kind=='meth'&&$('mine2'))$('mine2').hidden=false}else if($('rep')&&Q?.st?.rev)$('rep').innerHTML=model(Q.ex[Q.i])});
 if(r=='ok'){b.textContent='Arrêter';b.classList.add('on')}else if(r=='refus'){mic=false;b.replaceWith(Object.assign(document.createElement('p'),{textContent:"Le micro n'est pas disponible ici. Dis-le à voix haute puis compare."}))}};
const check=()=>{const e=Q.ex[Q.i];if(e.re!=null){ftok++;hush()}
 if(e.t==='sense'||e.t==='form')return recallAnswer(e);
 if(e.t=='sp'&&muet&&e.mq){const x=e.mq[Q.st.v];if(!x)return;marqueC(e.mq,Q.st.v,'o');document.querySelector('#ex .sansvoix')?.remove();if(!x.juste)$('ex').insertAdjacentHTML('beforeend',`<p class="dit">${esc(x.dit)}</p>`);say(e.ar);return result(x.juste,e.dz,e.ar)}
 if(e.t=='sp'){Q.st.rev=1;micro.arreter();$('rep').innerHTML=model(e);say(e.ar);return foot('<p style="margin-bottom:10px;color:var(--mute)">Tu l\'as dit comment ?</p><div class="rate"><button class="ghost" data-g="0">Je ne savais pas</button><button class="ghost" data-g="1">Presque</button><button class="cta" data-g="2">Bien dit</button></div>')}
 if(e.t=='mc'){const v=e.o[Q.st.v],ok=v==e.a;document.querySelectorAll('.opt').forEach((b,i)=>{b.disabled=true;if(e.o[i]==e.a)b.classList.add('good');else if(i==Q.st.v)b.classList.add('bad')});result(ok,e.a)}
 if(e.t=='ty'){$('ans').disabled=true;const ok=typed($('ans').value,e);speak(e.ar);result(ok,e.a,e.ar)}
 if(e.t=='bd'){const a=tok(e.a).join(' '),ok=Q.st.pick.map(i=>e.b[i]).join(' ')==a;document.querySelectorAll('.chip').forEach(b=>b.disabled=true);speak(e.ar);result(ok,e.a,e.ar)}};
const line=()=>{const e=Q.ex[Q.i];$('line').innerHTML=Q.st.pick.map((c,j)=>`<button class="chip" data-r="${j}">${esc(e.b[c])}</button>`).join('');document.querySelectorAll('#bank .chip').forEach((b,i)=>{const u=Q.st.pick.includes(i);b.classList.toggle('used',u)});$('act').disabled=!Q.st.pick.length};
const pair=b=>{const e=Q.ex[Q.i],s=Q.st,side=b.dataset.p[0],k=e[side][+b.dataset.p.slice(1)];s.m??=0;
 if(side=='L'){speak(BY[k].ar)}
 const prev=document.querySelector('.opt.sel');if(!prev||prev.dataset.p[0]==side){prev?.classList.remove('sel');if(prev!=b)b.classList.add('sel');return}
 const pk=e[prev.dataset.p[0]][+prev.dataset.p.slice(1)];prev.classList.remove('sel');
 if(pk==k){beep(true);[prev,b].forEach(x=>{x.classList.add('good','gone');x.disabled=true;if(x.dataset.p[0]=='L')x.textContent=BY[k].dz});if(++s.m==e.p.length){if(!s.bad)e.p.forEach(p=>S.w[p[2]]||grade(p[2],true));result(true,'')}}
 else{beep(false);s.bad=1;[prev,b].forEach(x=>{x.classList.add('bad');setTimeout(()=>x.classList.remove('bad'),500)})}};
const dlg=go=>{const D=COURSE[Q.u].d,L=D.l,from=Q.i;while(L[Q.i]&&L[Q.i][0]=='a')Q.i++;Q.vis??={};hd();const cur=L[Q.i];if(!Q.on){Q.on=1;go=true;L.forEach(x=>load(x[3]))}
 if(muet&&cur&&!Q.rev&&Q.dq?.i!==Q.i){const l=choixDe(cur[1],cur[3]);Q.dq=l&&Object.assign(l,{i:Q.i})}const dq=muet&&cur&&!Q.rev&&Q.dq?.i===Q.i?Q.dq:null;
 $('ex').innerHTML=`<h2>${esc(D.n)}</h2><div class="chat">${L.slice(0,Q.i).map((x,i)=>`<div class="${x[0]=='m'?'me':''}">${spk(x[3])}<span>${x[0]=='m'||Q.vis[i]||!can(x[3])||!cur?`<span class="dz">${esc(x[1])}</span><p>${esc(x[2])}</p>`:`<button data-vis="${i}">Voir le texte</button>`}</span></div>`).join('')}</div>`+(cur?`<h2 style="margin-bottom:6px">À toi${muet?'':', à voix haute'}</h2><p class="ask">${esc(cur[2])}</p>${Q.rev?(Q.dq?.dit?`<p class="dit">${esc(Q.dq.dit)}</p>`:'')+model({dz:cur[1],ar:cur[3]}):dq?opts(dq,'dq')+muetB():muetB()}`:hear()?'<button class="ghost" id="replay" style="width:100%">Réécouter toute la conversation</button>':'');
 foot(dq?'':btn(cur?(Q.rev?'Continuer':can(cur[3])?'Écouter la réponse':'Voir la réponse'):'Terminer'));
 requestAnimationFrame(()=>{if(Q?.i>1)$('body').scrollTop=1e5});if(Q.rev&&go)say(cur[3]);else if(go&&Q.i>from)say(L[Q.i-1][3])};
// Mains libres : français, silence pour répondre, darija deux fois
const free=()=>{hd();const x=Q.items[Q.i];$('ex').innerHTML=`<h2>${Q.play?(Q.rev?'Écoute, puis répète':Q.wait?'À toi, dis-le':'Écoute'):'En pause'}</h2><p class="ask">${esc(x.fr)}</p>${Q.rev?`<p class="dz ask" style="color:var(--link)">${esc(x.dz)}</p>`:''}`;foot(btn(Q.play?'Pause':'Lancer'))};
const loop=async()=>{const me=++ftok,q=Q,ok=()=>ftok==me&&Q==q&&q.play;while(ok()&&q.i<q.items.length){const x=q.items[q.i];q.rev=q.wait=0;free();load(x.ar);await sayFr(x.fr);if(!ok())return;q.wait=1;free();await wait(1800+x.dz.length*110);if(!ok())return;q.rev=1;free();await say(x.ar);if(!ok())return;await wait(1500);if(!ok())return;await say(x.ar);if(!ok())return;await wait(1300);if(!ok())return;if(q.i+1>=q.items.length)return finish();q.i++}};
const seq=async(l,gap,mark,slow)=>{const me=++ftok,q=Q;for(let i=0;i<l.length;i++){if(ftok!=me||Q!=q)return;mark?.(i);await say(l[i],slow);await wait(gap);}if(ftok==me)mark?.(-1)};
// Voix d'un proche : un seul vocal, découpé aux silences
const split=(f,n)=>{const w=320,e=[];for(let i=0;i+w<=f.length;i+=w){let s=0;for(let j=i;j<i+w;j++)s+=f[j]*f[j];e.push(10*Math.log10(s/w+1e-9))}const o=[...e].sort((a,b)=>a-b),lo=o[o.length*.1|0],hi=o[o.length*.95|0];let best=null;
 for(const k of[.35,.45,.25,.55])for(let gap=70;gap>=12;gap-=3){const th=lo+(hi-lo)*k,r=[];let a=-1,z=0;e.forEach((v,i)=>{if(v>th){if(a<0)a=i;z=i}else if(a>=0&&i-z>gap){r.push([a,z]);a=-1}});if(a>=0)r.push([a,z]);const g=r.filter(x=>x[1]-x[0]>8);if(!best||Math.abs(g.length-n)<Math.abs(best.length-n))best=g;if(g.length==n)break}
 return(best||[]).map(([a,z])=>f.slice(Math.max(0,(a-7)*w),Math.min(f.length,(z+10)*w,(a-7)*w+96000)))};
const vox=msg=>{const L=items(Q.u,Q.l),has=L.filter(x=>real(x.ar)).length,moi=L.filter(x=>V.a(cid(x.ar),'mes')).length,com=L.filter(x=>V.a(cid(x.ar),'com')).length,deux=L.filter(x=>V.a(cid(x.ar),'mes')&&V.a(cid(x.ar),'com')).length;$('ex').innerHTML=`<h2 class="tt">La voix d'un proche</h2><p>${esc(COURSE[Q.u].l[Q.l].t)} : ${has} sur ${L.length} enregistrés.${com?` ${com>1?com+' sont partagés':'1 est partagé'} avec tous les comptes de cet appareil.`:''}${deux?` Pour ${deux>1?deux+' phrases':'une phrase'}, tu as aussi ta propre voix : c'est elle que tu entends.`:''}</p>
 <h3 style="font-size:18px;margin:26px 0 6px">1. Demande un vocal</h3><p style="margin-bottom:10px">Envoie cette liste à quelqu'un de Mosta. La personne lit tout dans un seul vocal, avec deux secondes de silence entre chaque ligne.</p><button class="ghost" id="copy">Copier le message</button>
 <h3 style="font-size:18px;margin:26px 0 6px">2. Importe-le ici</h3><p style="margin-bottom:10px">L'app coupe le vocal aux silences et range chaque morceau.</p><label class="ghost" style="display:inline-block;padding:12px 18px;cursor:pointer">Choisir le fichier audio<input type="file" id="vf" accept="audio/*,video/mp4,.opus,.ogg,.m4a" style="position:absolute;opacity:0;width:1px;height:1px"></label><p id="vmsg" role="status" style="margin-top:12px">${esc(msg||'')}</p>
 ${seg.length?`<h3 style="font-size:18px;margin:26px 0 4px">3. Vérifie</h3>${seg.map((x,i)=>`<div class="li"><button class="spk" style="display:grid" data-seg="${i}" aria-label="Écouter le morceau ${i+1}">${svg('play')}</button><select class="inp" id="sg${i}" data-sg="${i}" aria-label="Phrase du morceau ${i+1}"><option value="-1">Ignorer</option>${L.map((y,j)=>`<option value="${j}" ${x.j==j?'selected':''}>${esc(y.dz)}</option>`).join('')}</select></div>`).join('')}${sb?'<label class="coche"><input type="checkbox" id="vpart"> Utiliser aussi ces voix pour les autres comptes de cet appareil</label>':''}`:`<div class="row" style="margin-top:20px">${moi?'<button class="ghost" data-vote="moi">Supprimer mes voix de cette leçon</button>':''}${com?`${sb&&com>deux?'<button class="ghost" id="vmoi">Garder les voix partagées pour moi seul</button>':''}<button class="ghost" data-vote="com">Supprimer les voix partagées</button>`:''}</div>`}`;
 foot(seg.length?btn('Enregistrer ces voix'):btn('Fermer'))};
const vfile=async f=>{const L=items(Q.u,Q.l),q=Q;$('vmsg').textContent='Découpage en cours…';try{const b=await new OfflineAudioContext(1,16000,16000).decodeAudioData(await f.arrayBuffer());if(Q!=q)return;const d=new Float32Array(b.length);for(let c=0;c<b.numberOfChannels;c++){const x=b.getChannelData(c);for(let i=0;i<d.length;i++)d[i]+=x[i]/b.numberOfChannels}let m=0;for(const x of d)m=Math.max(m,Math.abs(x));if(m>.001)for(let i=0;i<d.length;i++)d[i]*=.9/m;
 videSeg();seg=split(d,L.length).map((f,i)=>({f,u:wav(f),j:i<L.length?i:-1}));vox(!seg.length?"Aucune voix trouvée dans ce fichier.":seg.length==L.length?`${seg.length} morceaux trouvés, le compte est bon.`:`${seg.length} morceaux trouvés pour ${L.length} lignes. Écoute-les et corrige la ligne si besoin.`)}catch(e){if(Q==q)$('vmsg').textContent="Ce format n'est pas lisible ici. Essaie un fichier MP3 ou M4A."}};
const vsave=async()=>{const L=items(Q.u,Q.l),q=Q,v=V,ou=$('vpart')?.checked?'com':'mes';$('act').disabled=true;let n=0;try{for(const x of seg.filter(x=>x.j>=0)){const y=L[x.j],i=cid(y.ar),a=v.trouve(i),k=await v.range(i,ou,{a:enc(x.f),dz:y.dz});if(v==V){lache(a);mem[k]=x.u;x.u=''}n++}if(v!=V)return;videSeg();setSnd();if(Q==q)vox(n+(n>1?' voix enregistrées.':' voix enregistrée.')+' Les leçons les utilisent dès maintenant.')}catch(e){if(v!=V)return;seg=seg.filter(x=>x.u);if(Q==q)vox(e?.name=='QuotaExceededError'?"L'espace est plein. Supprime des voix pour continuer.":"L'enregistrement s'est interrompu. Réessaie.")}};
// Passe au compte ouvert les voix partagées de la leçon, et dit exactement ce qui reste partagé
const vreserve=L=>{const{pris:p,restent:r}=V.reserve(L.map(x=>cid(x.ar))),noms=[...new Set(L.filter(x=>r.includes(cid(x.ar))).map(x=>x.dz))].join(', ');
 return(p.length>1?p.length+' voix sont maintenant réservées à ton compte.':p.length?'1 voix est maintenant réservée à ton compte.':"Aucune voix n'a changé de place.")+(r.length?` ${r.length>1?r.length+' restent partagées':'1 reste partagée'} avec les autres comptes, parce que tu as déjà ta propre voix : ${noms}. Pour ne plus ${r.length>1?'les':'la'} partager, supprime les voix partagées.`:'')};
const finish=()=>{Q.stage='end';ftok++;const win=soft()||Q.h>0;Q.win=win;Q.xp=0;if(win){Q.xp=Q.kind=='dlg'?15:Q.kind=='free'?10:Q.kind=='pairs'?6:10+(Q.err?0:5);
  if(Q.id!=null)S.done[Q.id]=Math.max(S.done[Q.id]||0,Q.xp);if(Q.kind=='skip')NODES.filter(n=>n.u<Q.u).forEach(n=>S.done[n.id]??=1);
  if(Q.kind=='les')WORDS.filter(w=>w.u==Q.u&&w.l==Q.l).forEach(w=>S.w[w.k]??={b:1,d:day(1),t:Date.now()});gain(Q.xp);save()}show()};
const end=()=>{const pc=Q.n?Math.round(Q.ok/(Q.ok+Q.err)*100):null;$('ex').innerHTML=`<div class="end">${pc!=null?`<div class="pc">${pc}%</div>`:''}<h2 class="tt">${Q.win?(Q.kind=='dlg'?'Dialogue terminé':Q.kind=='free'?'Séance terminée':Q.kind=='skip'?'Test réussi':Q.err?'Terminé':'Aucune erreur'):"Trop d'erreurs"}</h2><p>${Q.win?(Q.kind=='skip'?`Tu commences au chapitre « ${COURSE[Q.u].t} ».`:''):Q.kind=='skip'?"Ce niveau est encore un peu haut. Reprends les leçons d'avant.":'Les mots ratés passent dans tes révisions.'}</p>${Q.win?`<div class="st" style="margin-top:18px"><div><b>+${Q.xp}</b>points</div><div><b>${strk()}</b>${strk()>1?'jours de suite':'jour de suite'}</div></div>`:''}${Q.miss?.length?`<h3 style="font-size:18px;margin:32px 0 4px">À revoir</h3>${Q.miss.map(m=>`<div class="li">${m[2]?spk(m[2]):''}<div class="m"><span class="dz">${esc(m[0])}</span> <span class="ar">${m[2]}</span><p>${esc(m[1])}</p></div></div>`).join('')}`:''}</div>`;foot(btn(Q.win?'Continuer':'Revenir au parcours'));if(Q.win)beep(true)};
const act=()=>{if(!Q||Q.kind==='scene'||(Q.kind==='study'&&Q.stage))return;if(Q.stage=='end')return close();if(Q.stage=='intro'||Q.stage=='rec'){delete Q.practice;ftok++;hush();Q.stage='';return show()}if(Q.kind=='voix')return seg.length?vsave():close();if(Q.kind=='free'){Q.play=!Q.play;if(Q.play)return loop();ftok++;hush();Q.rev=Q.wait=0;return free()}
 if(Q.kind=='dlg'){if(!COURSE[Q.u].d.l[Q.i])return finish();if(!Q.rev)Q.rev=1;else{Q.rev=0;Q.i++}return dlg(true)}
 if(!Q.st.done)return check();if(Q.h<=0)return finish();Q.i++;Q.i>=Q.ex.length?finish():show()};
const tell=(u,slow)=>seq(COURSE[u].r.l.map(x=>x[1]),slow?900:450,null,slow);
const start=n=>{if(Object.values(GEN).includes(String(n.u)))pack(n.u);if(n.d)open({kind:'dlg',u:n.u,id:n.id});else if(n.r){open({kind:'rec',u:n.u,id:n.id,stage:'rec',ex:recit(n.u)});if(hear())tell(n.u)}else open({kind:'les',u:n.u,l:n.l,id:n.id,stage:'intro',ex:lesson(n.u,n.l)})};
const modal=h=>{$('dlg').innerHTML=h;if(!$('dlg').open)$('dlg').showModal()};
// ---- Quoi de neuf (nouveautes.js). Affiché à l'accueil seulement, jamais par-dessus une leçon ou une autre fenêtre
const Nv=WahNouveautes,neufM=(l,accueil)=>{const ou=accueil&&!Nv.vu(S)?Nv.LISTE.at(-1).ou:'',n=Object.keys(S.done).length,pl=x=>x>1?'s':'';
 modal(`<div class="neuf">${l.map((x,i)=>`<h3${i?'':' tabindex="-1" autofocus'}>${x.t}</h3>${accueil&&!i?`<p>Ta progression est intacte${S.xp?` : ${S.xp} point${pl(S.xp)}${n?` et ${n} étape${pl(n)}`:''}`:''}.</p>`:''}<ul>${x.p.map(([a,b])=>`<li><b>${a}</b>${b}</li>`).join('')}</ul>${x.ou&&x.ou!=ou?`<p>${x.ou}</p>`:''}`).join('')}${ou?`<p>${ou}</p>`:''}<div class="row"><button class="cta" data-x>${accueil?'C’est parti':'Fermer'}</button>${accueil&&n&&(ou||l.some(x=>x.ou))?'<button class="ghost" data-neuf="oral">Retrouver mes étapes</button>':''}</div></div>`);
 if(accueil)$('dlg').dataset.neuf=qui||'-'};
// Fermée, de n'importe quelle façon : vue. Sauf si la personne a changé entre-temps
$('dlg').addEventListener('close',()=>{const n=$('dlg').dataset.neuf;delete $('dlg').dataset.neuf;if(n&&n==(qui||'-')){Nv.marque(S,Date.now());save()}});
const nouvelles=async()=>{const q=qui;
 // Avec un compte, on attend l'état commun : la fenêtre a peut-être déjà été vue sur un autre appareil
 const sur=!me||await Promise.race([sync?.envoyer(),wait(3000)]);if(q!=qui)return;
 // Nouveau venu : rien à annoncer. Noté en mémoire, enregistré avec son premier progrès
 if(!Nv.revient(S)){if(sur)Nv.marque(S,Date.now());return}
 const l=Nv.aVoir(S);if(l.length&&libre()&&tab=='path')neufM(l,true)};
const wordM=k=>{const w=BY[k];modal(`<div class="row" style="margin:0;flex-wrap:nowrap">${spk(w.ar)}<div><div class="dz">${esc(w.dz)}</div><span class="ar">${w.ar}</span></div></div><p style="margin:10px 0">${esc(w.fr)}</p>${src(w.s)}<p style="margin:16px 0 6px;font-weight:600"><label for="mine">Ta famille dit autrement ?</label></p><input class="inp" id="mine" maxlength="60" autocapitalize="off" value="${esc(S.mine[k]?.v||'')}" placeholder="Sa version"><div class="row"><button class="cta" data-mine="${esc(k)}">Enregistrer</button><button class="ghost" data-x>Fermer</button></div>`)};

// Avant chaque geste d'une séance : la progression est-elle toujours la même ? L'annonce de l'autre onglet peut arriver après
for(const n of['click','submit','keydown'])document.addEventListener(n,e=>{if(!Q||n=='keydown'&&e.key!='Enter')return;reprend();if(verifie()){e.preventDefault();e.stopImmediatePropagation()}},true);
document.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b){if(ev.target==$('dlg'))$('dlg').close();return}const d=b.dataset;
 if(d.pos!=null){if(d.pos==='ouvrir'&&!Q){ftok++;hush();return open({kind:'positionnement',comptePosition:{qui,r:S.r}})}return positionnement.clic(Q,d)}
 if(seance.clic(d,b,Q))return;
 if(d.subject!=null||d.sheet!=null||d.train!=null||d.studyClose!=null)return studyAction(d);
 if(d.scene!=null)return beginScene(+d.scene);
 if(d.muet!=null)return regleMuet(d.muet);
 if(d.qx!=null&&Q?.kind=='scene'&&Q.answer===null){const x=Q.mc[+d.qx];Q.answer=x.juste?0:-2;Q.choisi=x.dz;Q.dit=x.dit;return sceneView()}
 if(d.dq!=null&&Q?.kind=='dlg'&&!Q.rev){const x=Q.dq[+d.dq];beep(x.juste);Q.dq.dit=x.dit;Q.rev=1;return dlg(true)}
 if(d.turn||d.pick!=null)return sceneAction(d.turn,d.pick);
 if(b.id==='quickReview'){tab='rev';draw();return scrollTo(0,0)}
 if(d.say!=null){ftok++;return say(d.say,!!d.slow,d.voixDe)}
 if(d.re!=null)return tell(+d.re,!!d.slow);
 if(d.g!=null)return rate(+d.g);
 if(d.vis!=null){Q.vis[d.vis]=1;return dlg()}
 if(d.seg!=null){hush();return playU(seg[+d.seg].u)}
 if(d.voix){const[u,l]=d.voix.split('-').map(Number);ftok++;hush();videSeg();return open({kind:'voix',u,l})}
 if(b.id=='rec')return recGo(b);if(b.id=='mine2'){hush();return playU(micro.url)}
 if(b.id=='replay'){const L=COURSE[Q.u].d.l;return seq(L.map(x=>x[3]),500,i=>document.querySelectorAll('.chat>div').forEach((x,j)=>x.style.outline=i==j?'2px solid var(--hot)':''))}
 if(d.practice)return practice(d.practice);
 if(b.id=='rept')return seq(items(Q.u,Q.l).slice(0,COURSE[Q.u].l[Q.l].w.length).flatMap(x=>[x.ar,x.ar]),1600,i=>document.querySelectorAll('#ex .li').forEach((x,j)=>x.style.background=i>=0&&i>>1==j?'var(--soft)':''));
 if(b.id=='copy'){const L=items(Q.u,Q.l),t="Salam ! J'apprends le darija de Mosta. Tu peux m'envoyer un seul vocal où tu dis ces "+L.length+" lignes dans l'ordre, à ta façon, avec 2 secondes de silence entre chaque ? Sa77it !\n\n"+L.map((x,i)=>(i+1)+'. '+x.dz+' ('+x.fr+')').join('\n');return navigator.clipboard.writeText(t).then(()=>b.textContent='Message copié',()=>{$('vmsg').textContent=t;$('vmsg').style.whiteSpace='pre-wrap'})}
 if(b.id=='vmoi'){let m;try{m=vreserve(items(Q.u,Q.l))}catch(e){m="Ça n'a pas marché. Réessaie."}setSnd();return vox(m)}
 if(d.vote){const q=Q,v=V;b.disabled=true;v.ote(items(Q.u,Q.l).map(x=>cid(x.ar)),d.vote).then(()=>'Voix supprimées.',()=>"Ça n'a pas marché. Réessaie.").then(m=>{if(v!=V)return;lacheTout();setSnd();if(Q==q)vox(m)});return}
 if(b.id=='act')return act();
 if(b.id=='quit'){if(!Q||Q.stage||soft())return close();return modal('<h3 style="font-size:24px">Quitter la leçon ?</h3><p style="margin-top:8px">Tu perdras ta progression dans cette leçon.</p><div class="row"><button class="cta" data-x>Rester</button><button class="ghost" id="leave">Quitter</button></div>')}
 if(b.id=='leave'){$('dlg').close();return close()}
 if(b.id=='next'){const n=NODES[curI()];if(n)return start(n);tab='rev';draw();return scrollTo(0,0)}
 if(d.x!=null)return $('dlg').close();
 if(d.neuf=='oral'){$('dlg').close();tab='oral';draw();return scrollTo(0,0)}
 if(d.neuf)return neufM(Nv.LISTE.slice(0,1));
 if(d.tab){tab=d.tab;draw();return scrollTo(0,0)}
 if(d.node){const i=+d.node,n=NODES[i];if(i<=curI()||isDone(n.id))return start(n);return modal(`<h3 style="font-size:24px">Pas encore ouvert</h3><p style="margin-top:8px">Termine les étapes d'avant${n.u?', ou passe le test du chapitre pour sauter ici':''}.</p><div class="row">${n.u&&NODES.findIndex(x=>x.u==n.u)>curI()?`<button class="cta" data-skip="${n.u}">Passer le test</button>`:''}<button class="ghost" data-x>Fermer</button></div>`)}
 if(d.skip){$('dlg').open&&$('dlg').close();return open({kind:'skip',u:+d.skip,h:3,ex:test(+d.skip)})}
 if(d.rev=='free'){open({kind:'free',items:freeSet(),play:true});return loop()}
 if(d.rev=='srs')return open({kind:'rev',ex:review()});
 if(d.rev=='pairs'){const w=shuf(WORDS.filter(x=>S.w[x.k]));return open({kind:'pairs',ex:[0,1,2].map(i=>w.slice(i*5,i*5+5)).filter(x=>x.length>2).map(mk.pr)})}
 if(d.lex){lexMode=d.lex;return dLex()}
 if(d.word)return wordM(d.word);
 if(d.mine){S.mine[d.mine]={v:$('mine').value.trim(),t:Date.now()};save();$('dlg').close();return draw()}
 if(d.set){S[d.set]=d.set=='goal'?+d.v:d.v=='true';S.t=Date.now();save();return draw()}
 if(b.id=='reset')return modal('<h3 style="font-size:24px">Tout effacer ?</h3><p style="margin-top:8px">Points, série, étapes et versions de ta famille seront supprimés pour de bon. Les voix importées restent.</p><div class="row"><button class="cta" data-x>Garder</button><button class="ghost" id="wipe">Tout effacer</button></div>');
 if(b.id=='wipe'){S=WahEtat.zero(S);save();$('dlg').close();tab='path';draw();return scrollTo(0,0)}
 if(!Q||Q.st?.done)return;
 if(d.o!=null){Q.st.v=+d.o;document.querySelectorAll('.opt').forEach(x=>x.classList.toggle('sel',x==b));$('act').disabled=false;return}
 if(d.c!=null){Q.st.pick.push(+d.c);return line()}
 if(d.r!=null){Q.st.pick.splice(+d.r,1);return line()}
 if(d.p)return pair(b);
 
});
document.addEventListener('change',e=>{if(Q?.kind=='meth')return seance.change(e.target,Q);if(e.target.id=='vf'&&e.target.files[0])vfile(e.target.files[0]);if(e.target.dataset?.sg)seg[+e.target.dataset.sg].j=+e.target.value});
document.addEventListener('input',e=>{if(e.target.id=='q')dLex();if(e.target.id=='ans')$('act').disabled=!e.target.value.trim();if(e.target.id=='mot'&&$('ok'))$('ok').disabled=!e.target.value.trim()});
document.addEventListener('keydown',e=>{if(e.key=='Enter'&&['ans','attempt'].includes(e.target.id)&&!$('act').disabled){e.preventDefault();act()}else if(e.key=='Enter'&&e.target.id=='mine')document.querySelector('[data-mine]').click();else if(e.key=='Escape'&&Q&&!$('dlg').open)$('quit').click()});

const boot=d=>{if(d?.tab)tab=d.tab;draw();if(d?.Q){Q=d.Q;Q.play=false;$('ses').hidden=false;document.body.style.overflow='hidden';if(Q.st?.done&&Q.ex&&!Q.stage){Q.i++;if(Q.i>=Q.ex.length)return finish()}show()}};
// ---- Compte et famille
let fam=null,board=[],famSt='';
const ERR={invalid_credentials:'E-mail ou mot de passe incorrect.',user_already_exists:'Un compte existe déjà avec cet e-mail. Connecte-toi.',email_exists:'Un compte existe déjà avec cet e-mail. Connecte-toi.',same_password:'Choisis un mot de passe différent de l\'ancien.',weak_password:'Choisis un mot de passe plus solide, avec au moins 8 caractères.',email_address_invalid:"Cette adresse e-mail n'est pas valide.",validation_failed:"Cette adresse e-mail n'est pas valide.",email_not_confirmed:'Confirme ton adresse avec le lien reçu par e-mail.',over_request_rate_limit:'Trop d\'essais. Attends quelques minutes.',over_email_send_rate_limit:'Trop d\'inscriptions en même temps. Réessaie dans une heure.',signup_disabled:'Les inscriptions sont fermées pour le moment.'};
const FERR={code_inconnu:"Ce code n'existe pas. Vérifie-le avec la personne qui te l'a donné.",deja_membre:'Tu es déjà dans une famille. Quitte-la d\'abord.',complet:'Cette famille est complète (20 personnes).'};
const errT=e=>ERR[e?.code]||Object.entries(FERR).find(([k])=>String(e?.message).includes(k))?.[1]||(navigator.onLine===false?'Tu es hors connexion. Réessaie avec du réseau.':'Ça n\'a pas marché. Réessaie dans un instant.');
const invite=()=>{try{return localStorage.getItem('wah-invite')||''}catch(e){return''}},setInv=c=>{try{c?localStorage.setItem('wah-invite',c):localStorage.removeItem('wah-invite')}catch(e){}};
const acct=()=>!sb?'':me?`<div class="box"><p>Connecté en tant que <b>${esc(me.name)}</b><br><span style="color:var(--mute);font-size:15px">${esc(me.email||'')}</span></p><p style="font-size:15px;color:var(--mute);margin-top:6px">${cloud=='ok'?'Progression sauvegardée.':cloud=='erreur'?"Des progrès attendent d'être envoyés. Ils sont gardés ici, et l'envoi reprendra tout seul.":'Sauvegarde en cours.'}</p><div class="row" style="margin-top:14px"><button class="ghost" id="ren">Changer de prénom</button><button class="ghost" id="out">Se déconnecter</button><button class="skip" id="kill">Supprimer mon compte</button></div></div>`
 :`<div class="box"><p>Crée un compte pour garder ta progression sur tous tes appareils et apprendre avec ta famille.</p><div class="row" style="margin-top:14px"><button class="cta" data-auth="up">Créer un compte</button><button class="ghost" data-auth="in">Se connecter</button></div></div>`;
const authM=up=>{modal(`<form id="fa" data-up="${up?1:''}"><h3>${up?'Créer un compte':'Se connecter'}</h3>${up?'<label class="fld" for="aN">Prénom</label><input class="inp" id="aN" autocomplete="given-name" maxlength="30" required>':''}<label class="fld" for="aE">E-mail</label><input class="inp" id="aE" type="email" autocomplete="email" required><label class="fld" for="aP">Mot de passe${up?' (8 caractères minimum)':''}</label><input class="inp" id="aP" type="password" autocomplete="${up?'new':'current'}-password" minlength="${up?8:1}" required><p class="err" id="aM" role="alert"></p><button class="cta" id="aB" style="width:100%">${up?'Créer mon compte':'Me connecter'}</button><div class="row" style="justify-content:space-between"><button type="button" class="skip" data-auth="${up?'in':'up'}">${up?"J'ai déjà un compte":'Créer un compte'}</button><button type="button" class="skip" data-x>Fermer</button></div>${!up&&window.WAH_CONFIG?.mail?'<button type="button" class="skip" id="oubli">Mot de passe oublié ?</button>':''}</form>`)};
const oubliM=()=>modal(`<form id="fo"><h3>Mot de passe oublié</h3><p style="margin-top:8px">Tu vas recevoir un lien pour en choisir un nouveau.</p><label class="fld" for="oE">E-mail</label><input class="inp" id="oE" type="email" autocomplete="email" required value="${esc($('aE')?.value||'')}"><p class="err" role="alert"></p><p id="oM" role="status"></p><div class="row"><button class="cta">Envoyer le lien</button><button type="button" class="ghost" data-x>Fermer</button></div></form>`);
const nouveauM=()=>modal('<form id="fp"><h3>Nouveau mot de passe</h3><label class="fld" for="pP">Mot de passe (8 caractères minimum)</label><input class="inp" id="pP" type="password" autocomplete="new-password" minlength="8" required><p class="err" role="alert"></p><button class="cta" style="width:100%">Enregistrer</button></form>');
const famLoad=async()=>{if(!sb||!me){fam=null;board=[];return}const id=me.id;famSt='load';try{await sync?.envoyer();const[a,b]=await Promise.all([sb.rpc('my_group'),sb.rpc('group_board')]);if(me?.id!=id)return;if(a.error||b.error)throw a.error||b.error;fam=a.data[0]||null;board=b.data||[];famSt='ok'}catch(e){if(me?.id!=id)return;famSt='err'}if(tab=='fam'&&$('ses').hidden&&!$('dlg').open)dFam(1)};
const link=()=>location.href.split('#')[0]+'#rejoindre-'+fam.code;
const dFam=done=>{const h=x=>$('t-fam').innerHTML='<h2>Famille</h2>'+x,inv=invite();
 if(!sb)return h('<div class="box"><p>Les comptes ne sont pas encore activés sur ce site.</p></div>');
 if(!me)return h(`<div class="box">${inv?'<p style="font-weight:600;margin-bottom:6px">Tu as reçu une invitation.</p>':''}<p>Apprenez ensemble : chacun son compte, et un classement remis à zéro tous les lundis.</p><div class="row" style="margin-top:16px"><button class="cta" data-auth="up">Créer un compte</button><button class="ghost" data-auth="in">Se connecter</button></div></div>`);
 if(done!==1){famLoad();if(!fam&&famSt!='ok')return h('<div class="box"><p>Chargement…</p></div>')}
 if(famSt=='err'&&!fam)return h('<div class="box"><p>Impossible de charger la famille. Vérifie ta connexion.</p><div class="row" style="margin-top:14px"><button class="ghost" data-tab="fam">Réessayer</button></div></div>');
 if(!fam)return h(`<form class="box" id="fj"><h3 style="margin-top:0">Rejoindre une famille</h3><label class="fld" for="jc">Code d'invitation</label><input class="inp" id="jc" maxlength="8" autocapitalize="characters" autocomplete="off" required value="${esc(inv)}"><p class="err" id="jM" role="alert"></p><button class="cta">Rejoindre</button></form><form class="box" id="fc"><h3 style="margin-top:0">Créer la tienne</h3><label class="fld" for="gn">Nom de la famille</label><input class="inp" id="gn" maxlength="40" autocomplete="off" required><p class="err" id="gM" role="alert"></p><button class="ghost">Créer</button></form>`);
 h(`<div class="box"><h3 style="margin-top:0;font-size:22px">${esc(fam.name)}</h3><p style="color:var(--mute)">Points gagnés cette semaine</p>${board.map((x,i)=>`<div class="rank ${x.me?'me':''}"><b>${i+1}</b><span class="m">${esc(x.name)}<small>${+x.streak} j de suite, ${+x.steps} étape${+x.steps>1?"s":""} sur ${NODES.length}</small></span><span class="p">${+x.week}</span></div>`).join('')}</div>
 <div class="box"><h3 style="margin-top:0">Inviter quelqu'un</h3><p>Envoie le lien, ou donne ce code :</p><p class="code">${esc(fam.code)}</p><div class="row"><button class="cta" id="inv">Envoyer l'invitation</button><button class="skip" id="leaveF">Quitter la famille</button></div></div>`)};
const shareIt=async(t,u,b)=>{try{if(navigator.share)return await navigator.share({title:'Wah, darija de Mosta',text:t,url:u})}catch(e){if(e?.name=='AbortError')return}try{await navigator.clipboard.writeText(t+' '+u);b.textContent='Lien copié'}catch(e){modal(`<p style="overflow-wrap:anywhere">${esc(u)}</p><div class="row"><button class="ghost" data-x>Fermer</button></div>`)}};
// Changement de personne : chacun sa copie. La progression sans compte n'est reprise qu'à la création d'un compte.
// Rien de ce que faisait la personne précédente ne doit servir à la suivante : leçon, micro, lecture, fenêtre de confirmation.
const quitte=()=>{if(Q)close();micro.jette();hush();au.onpause?.();au.removeAttribute('src');au.load();$('ex').innerHTML='';foot('')};
const session=async s=>{const u=s?.user;if((u?.id||null)==(me?.id||null))return;if($('dlg').open)$('dlg').close();$('dlg').innerHTML='';quitte();$('revC').innerHTML='';$('t-me').innerHTML='';$('q').value='';$('lex').innerHTML='';lexMode='all';sync?.arreter();sync=null;fam=null;board=[];famSt='';
 if(u){me={id:u.id,email:u.email,name:u.user_metadata?.name||'Moi'};const q=':'+u.id;let take=false;try{take=localStorage.getItem('wah-take')==u.email?.toLowerCase()}catch(e){}jdel('wah-take');
  if(take&&!M.cles('wah2'+q).length&&!jget('wah1'+q)){M.deplacer('wah2','wah2'+q);const g=jget('wah1');if(g){jset('wah1'+q,g);jdel('wah1')}}qui=q;ouvreVoix();if(take)try{V.recueille()}catch(e){}}else{me=null;qui='';ouvreVoix()}
 readS();if($('ses').hidden)draw();if(!u)nouvelles();if(u){relie(u.id);nouvelles();const{data}=await sb.from('profiles').select('name').eq('id',u.id).maybeSingle();if(data&&me?.id==u.id){me.name=data.name;rafraichir()}}};
// Hors connexion avec un jeton expiré, Supabase refuse de déconnecter : on retire la session nous-mêmes, et on ignore
// le renouvellement qui aboutirait après coup (parti).
let parti='',cleSes='';
const sortir=async()=>{sync?.arreter();parti=me?.id||'';await Promise.race([sb.auth.signOut({scope:'local'}).catch(()=>{}),wait(4000)]);jdel(cleSes);return session(null)};
// Profil déjà connu de l'appareil, lu sans réseau. L'attendre de Supabase peut durer plusieurs secondes, ou ne jamais arriver
// hors connexion : la leçon partirait alors dans le profil sans compte.
const memorise=()=>{const u=jget(cleSes)?.user;return u?.id?{user:u}:null};
const recoit=async(ev,s)=>{
 if(parti&&s?.user.id==parti&&/TOKEN_REFRESHED|INITIAL/.test(ev)){jdel(cleSes);sb.auth.signOut({scope:'local'}).catch(()=>{});return}parti='';
 if(!s&&me&&memorise()?.user.id==me.id)return; // pas de réseau pour renouveler le jeton : la même personne est toujours là
 await session(s);if(ev=='TOKEN_REFRESHED')sync?.relire();if(ev=='PASSWORD_RECOVERY'&&s&&me?.id==s.user.id)nouveauM()};
document.addEventListener('submit',async e=>{e.preventDefault();const f=e.target;if(f.id=='position-rep')return positionnement.envoie(Q,f);if(f.id=='rep')return seance.envoie(Q);const b=f.querySelector('button.cta,button.ghost');b.disabled=true;try{
 if(f.id=='fa'){const up=!!f.dataset.up,email=$('aE').value.trim(),password=$('aP').value;$('aM').textContent='';if(up)localStorage.setItem('wah-take',email.toLowerCase());const r=up?await sb.auth.signUp({email,password,options:{data:{name:$('aN').value.trim()}}}):await sb.auth.signInWithPassword({email,password});
  if(r.error){try{localStorage.removeItem('wah-take')}catch(x){}throw r.error}if(!r.data.session){$('aM').textContent='Compte créé. Confirme ton adresse avec le lien reçu par e-mail, puis connecte-toi.';return}await session(r.data.session);if(!$('dlg').dataset.neuf)$('dlg').close();if(invite()){tab='fam';draw()}}
 if(f.id=='fo'){const{error}=await sb.auth.resetPasswordForEmail($('oE').value.trim(),{redirectTo:location.origin+location.pathname});if(error)throw error;$('oM').textContent="Si un compte existe avec cette adresse, le lien vient de partir. Regarde aussi dans les indésirables."}
 if(f.id=='fp'){const{error}=await sb.auth.updateUser({password:$('pP').value});if(error)throw error;modal('<h3>Mot de passe changé</h3><p style="margin-top:8px">Tu es connecté. Utilise le nouveau mot de passe la prochaine fois.</p><div class="row"><button class="cta" data-x>Continuer</button></div>')}
 if(f.id=='fj'){const{error}=await sb.rpc('join_group',{p_code:$('jc').value});if(error)throw error;setInv('');await famLoad()}
 if(f.id=='fc'){const{error}=await sb.rpc('create_group',{p_name:$('gn').value});if(error)throw error;await famLoad()}
 if(f.id=='fn'){const name=$('nn').value.trim(),{error}=await sb.from('profiles').update({name}).eq('id',me.id);if(error)throw error;me.name=name;$('dlg').close();draw()}
 }catch(x){const m=f.querySelector('.err');if(m)m.textContent=errT(x)}finally{b.disabled=false}});
document.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.auth)return authM(b.dataset.auth=='up');
 if(b.id=='oubli')return oubliM();
 if(b.id=='who'){if(!me)return authM(false);tab='me';draw();return scrollTo(0,0)}
 if(b.id=='share')return shareIt('Apprends le darija de Mostaganem avec moi :',location.href.split('#')[0],b);
 if(b.id=='inv')return shareIt(`Rejoins « ${fam.name} » pour apprendre le darija de Mosta avec nous (code ${fam.code}) :`,link(),b);
 if(b.id=='ren')return modal(`<form id="fn"><h3>Changer de prénom</h3><label class="fld" for="nn">Prénom</label><input class="inp" id="nn" maxlength="30" required value="${esc(me.name)}"><p class="err" role="alert"></p><div class="row"><button class="cta">Enregistrer</button><button type="button" class="ghost" data-x>Fermer</button></div></form>`);
 if(b.id=='out'){b.disabled=true;const fait=await Promise.race([sync?.envoyer(),wait(6000)]);if(fait)return sortir();b.disabled=false;return modal("<h3>Te déconnecter maintenant ?</h3><p style=\"margin-top:8px\">Tes derniers progrès ne sont pas encore envoyés. Ils restent sur cet appareil et partiront à ta prochaine connexion ici.</p><div class=\"row\"><button class=\"cta\" data-x>Rester connecté</button><button class=\"ghost\" id=\"outOk\">Me déconnecter</button></div>")}
 if(b.id=='outOk'){$('dlg').close();return sortir()}
 if(b.id=='leaveF')return modal('<h3>Quitter la famille ?</h3><p style="margin-top:8px">Tu gardes ta progression. Il faudra le code pour revenir.</p><div class="row"><button class="cta" data-x>Rester</button><button class="ghost" id="leaveOk">Quitter</button></div>');
 if(b.id=='leaveOk'){b.disabled=true;const{error}=await sb.rpc('leave_group');$('dlg').close();if(!error){fam=null;board=[]}return famLoad()}
 if(b.id=='kill')return modal('<h3>Supprimer ton compte ?</h3><p style="margin-top:8px">Ton compte et ta progression seront effacés pour de bon, sur tous tes appareils.</p><p class="err" id="kM" role="alert"></p><div class="row"><button class="cta" data-x>Garder mon compte</button><button class="ghost" id="killOk">Supprimer</button></div>');
 if(b.id=='killOk'){b.disabled=true;const id=me.id,v=V,{error}=await sb.rpc('delete_account');if(error){b.disabled=false;return $('kM').textContent=errT(error)}$('dlg').close();await v.efface().catch(()=>{});await sortir();jdel('wah1:'+id);return M.effacer('wah2:'+id)}
});
const hash=()=>{const retour={'#jeux':'games','#conversations':'dialogues','#lexique':'lex'}[location.hash];if(retour&&$('ses').hidden){tab=retour;history.replaceState(null,'',location.pathname+location.search);draw();return}const m=/^#rejoindre-([0-9A-Fa-f]{8})$/.exec(location.hash);if(!m)return;setInv(m[1].toUpperCase());history.replaceState(null,'',location.pathname+location.search);tab='fam';if($('ses').hidden)draw()};
addEventListener('hashchange',hash);
// Relire les points gagnés sur un autre appareil : au retour du réseau, de l'onglet ou de la fenêtre, puis chaque minute tant qu'on s'en sert.
// Une page restée affichée sans qu'on y touche s'arrête après un quart d'heure ; après un échec, synchro.js réessaie déjà tout seul
let lu=0,vif=Date.now();const relis=()=>{lu=vif=Date.now();sync?.relire()};
addEventListener('online',relis);document.addEventListener('visibilitychange',()=>{if(document.hidden){sync?.envoyer()}else{reprend();verifie();relis()}});
addEventListener('focus',()=>{if(Date.now()-lu>5000)relis()});for(const e of['pointerdown','keydown'])addEventListener(e,()=>{vif=Date.now()},{passive:true});
setInterval(()=>{const t=Date.now();if(!document.hidden&&navigator.onLine&&cloud!='erreur'&&t-vif<9e5&&t-lu>5e4){lu=t;sync?.relire()}},6e4);
// Page ressortie du cache du navigateur : son verrou a pu être repris par une autre, elle change de compteur
addEventListener('pageshow',e=>{if(e.persisted){M.ouvrir('wah2'+qui);reprend();verifie();rafraichir();relis()}});
addEventListener('storage',e=>{if(!M.concerne(e.key)||!e.newValue)return;reprend();verifie();rafraichir();sync?.modifie()});
{const c=window.WAH_CONFIG||{};if(c.url&&c.key&&window.supabase){cleSes='sb-'+c.url.replace(/^https?:\/\//,'').split('.')[0]+'-auth-token';sb=supabase.createClient(c.url,c.key,{auth:{storageKey:cleSes}});session(memorise());
 if(/error_code=otp_expired/.test(location.hash)){history.replaceState(null,'',location.pathname);modal('<h3>Ce lien a expiré</h3><p style="margin-top:8px">Demandes-en un nouveau depuis « Se connecter ».</p><div class="row"><button class="cta" data-x>Fermer</button></div>')}
 sb.auth.onAuthStateChange((ev,s)=>setTimeout(()=>recoit(ev,s),0))}}
listScenes();draw();hash();if(!me)nouvelles();

{const u=String(NODES[curI()]?.u??0);if(Object.values(GEN).includes(u))pack(u)}
mic=!!navigator.mediaDevices?.getUserMedia&&!!window.MediaRecorder;
if('serviceWorker'in navigator&&location.protocol!='file:')navigator.serviceWorker.register('sw.js').catch(()=>{});
}
