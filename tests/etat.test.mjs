import test from 'node:test';import assert from 'node:assert/strict';import E from '../etat.js';
const H='2026-12-25',J='2026-12-26';
export const ancien=(xp=100)=>({r:0,t:0,xp,days:{[H]:xp},streak:1,last:H,done:{'0-0':15},w:{salam:{b:2,d:J,t:5}},mine:{salam:{v:'slam',t:6}},goal:60,arab:true,ecr:false,snd:false});
const joue=(s,id,xp,etape,j=J)=>{E.gain(s,id,xp,j);s.done[etape]=xp;return s};
const total=s=>[s.xp,s.days[J],Object.keys(s.done).sort().join(' ')];

test('scénario 1 : deux appareils hors ligne, les gains s’additionnent dans les deux ordres',()=>{
 const A=joue(E.lire(ancien()),'A',15,'0-1'),B=joue(E.lire(ancien()),'B',10,'0-2');
 for(const m of[E.merge(A,B),E.merge(B,A)])assert.deepEqual(total(m),[125,25,'0-0 0-1 0-2']);
 assert.equal(E.canon(E.merge(A,B)),E.canon(E.merge(B,A)));
});
test('refusionner la même copie, ou une copie périmée, ne change rien',()=>{
 const A=joue(E.lire(ancien()),'A',15,'0-1'),vieux=E.copy(A),B=joue(E.lire(ancien()),'B',10,'0-2');joue(A,'A',5,'0-d');
 const m=E.merge(A,B);assert.equal(m.xp,130);
 for(const x of[A,B,vieux,m])assert.equal(E.canon(E.merge(m,x)),E.canon(m));
});
test('fusion associative et commutative, même à dates égales',()=>{
 const f=(id,xp,b)=>{const s=joue(E.lire(ancien()),id,xp,'0-'+id);s.w.salam={b,d:J,t:9};s.mine.salam={v:'v'+id,t:9};s.goal=xp;s.t=3;return s};
 const a=f('a',1,1),b=f('b',2,2),c=f('c',3,3),k=E.canon;
 assert.equal(k(E.merge(E.merge(a,b),c)),k(E.merge(a,E.merge(c,b))));assert.equal(E.merge(E.merge(b,a),c).xp,106);
});
test('une vieille copie ne ressuscite pas une progression remise à zéro',()=>{
 const vieux=joue(E.lire(ancien()),'A',15,'0-1'),z=E.zero(vieux);
 for(const m of[E.merge(vieux,z),E.merge(z,vieux),E.merge(E.merge(z,vieux),ancien())])assert.deepEqual([m.xp,Object.keys(m.done).length,Object.keys(m.w).length],[0,0,0]);
 const futur=E.fresh(Date.now()+1e9);assert.ok(E.zero(futur).r>futur.r,'même avec une horloge en retard');
});
test('migration : tout ce qui existe est conservé',()=>{
 const a=ancien(),s=E.lire(a);
 for(const k of['xp','days','streak','last','done','w','mine','goal','arab','snd'])assert.deepEqual(s[k],a[k],k);
 assert.equal(E.canon(E.lire(s)),E.canon(s),'relire ne remigre pas');
 assert.equal(E.lire(null),null);assert.equal(E.lire({}).xp,0);
});
test('série de jours recalculée après fusion',()=>{
 const x=E.lire({...ancien(),streak:4,last:H,days:{[H]:20}}),A=E.gain(E.copy(x),'A',5,J),B=E.gain(E.copy(x),'B',5,'2026-12-27');
 assert.equal(A.streak,5);assert.equal(B.streak,1);const m=E.merge(A,B);assert.deepEqual([m.streak,m.last],[6,'2026-12-27']);
 assert.equal(E.gain(E.fresh(),'A',5,'2027-01-01').streak,1);
});
test('révisions et variantes familiales : la plus récente par mot',()=>{
 const a=E.lire(ancien()),b=E.lire(ancien());a.w.salam={b:3,d:J,t:10};b.w.wah={b:1,d:J,t:2};b.mine.salam={v:'salamou',t:20};
 const m=E.merge(a,b);assert.equal(m.w.salam.b,3);assert.equal(m.w.wah.b,1);assert.equal(m.mine.salam.v,'salamou');
});
// ---- Suivi des compétences : on réunit les réponses des appareils, on n'en garde pas « le dernier »
import S from '../suivi.js';
const R=(s,cle,d,x={juste:true,genre:'trad'},t)=>{S.noter(s.w,cle,x,d,t??Date.parse(d+'T10:00Z'));return s};
const commun=()=>['2026-12-24','2026-12-25','2026-12-26'].reduce((s,d)=>R(s,'#nie',d),E.fresh());
const memes=(l,dit)=>{const k=l.map(E.canon);k.forEach(x=>assert.equal(x,k[0],dit))};
test('deux réussites hors ligne, deux jours différents : aucune ne se perd',()=>{
 const c=commun(),A=R(E.copy(c),'#nie','2026-12-27'),B=R(E.copy(c),'#nie','2026-12-28',{juste:true,genre:'dictee'}),m=E.merge(A,B),x=m.w['#nie'];
 assert.deepEqual([x.o,x.n,x.b,x.j.length,x.d],[5,5,5,5,S.jour('2026-12-28',35)]);assert.deepEqual(x.g,['dictee','trad']);
 memes([m,E.merge(B,A),E.merge(m,A),E.merge(B,m),E.merge(m,m),E.merge(E.merge(c,B),A)],'ordre et répétitions sans effet');
 assert.equal(E.canon(E.lire(JSON.parse(JSON.stringify(m)))),E.canon(m),'relire ne change rien');
});
test('un échec sur un appareil n’est pas effacé par une réussite sur l’autre',()=>{
 const c=commun(),A=R(E.copy(c),'#nie','2026-12-27',{juste:false}),B=R(E.copy(c),'#nie','2026-12-28'),m=E.merge(A,B).w['#nie'];
 assert.deepEqual([m.n,m.o,m.b],[5,4,3]);
 // Le même jour : la réussite d'abord, puis l'échec. On reste prudent, à revoir aujourd'hui
 const C=R(E.copy(c),'#nie','2026-12-28',{juste:false},Date.parse('2026-12-28T18:00Z')),n=E.merge(B,C);assert.deepEqual([n.w['#nie'].b,n.w['#nie'].d],[2,'2026-12-28']);memes([n,E.merge(C,B)]);
});
test('une réussite le même jour sur deux appareils ne vaut qu’un palier',()=>{
 const c=commun(),A=R(E.copy(c),'#nie','2026-12-27'),B=R(E.copy(c),'#nie','2026-12-27',undefined,Date.parse('2026-12-27T20:00Z')),x=E.merge(A,B).w['#nie'];assert.deepEqual([x.b,x.n,x.j.length],[4,5,4]);
});
test('suivi : commutatif, associatif et idempotent sur 300 histoires tirées au hasard',()=>{
 let g=7;const h=n=>(g=(g*1103515245+12345)%2147483648)%n,cles=['#nie','=kteb','!personne','salam'];
 const histoire=(s,id)=>{for(let i=h(40);i>=0;i--){const d=S.jour('2026-12-01',h(40)),t=Date.parse(d+'T00:00Z')+h(864e5),k=cles[h(4)];
   if(k=='salam')s.w[k]={b:h(5),d,t};else if(k[0]=='!')h(3)?S.erreur(s.w,'personne',['je pour nous','il pour elle'][h(2)],t):S.apaise(s.w,'personne',t);
   else S.noter(s.w,k,[{juste:true,genre:['trad','conj','dictee'][h(3)]},{juste:true,genre:'oral',oral:1},{presque:true},{juste:false}][h(4)],d,t)}E.gain(s,id,5,J);return s};
 for(let i=0;i<300;i++){const c=histoire(E.fresh(),'c'),a=histoire(E.copy(c),'a'),b=histoire(E.copy(c),'b'),x=histoire(E.fresh(),'x'),m=E.merge(E.merge(a,b),x);
  memes([m,E.merge(a,E.merge(b,x)),E.merge(E.merge(x,b),a),E.merge(m,a),E.merge(m,m)]);const y=m.w['#nie'];if(y){assert.ok(y.b>=0&&y.b<=5&&y.o<=y.n&&y.j.length<=y.o);assert.ok(Object.keys(y.e).length<=12&&Object.values(y.e).every(l=>l.length<=6))}}
});
test('suivi d’avant ce format : gardé, puis complété par les nouvelles réponses',()=>{
 const v={b:3,d:J,t:9,n:6,o:4,j:['2026-12-20','2026-12-23'],g:['trad'],m:'2026-12-23'},a=E.fresh();a.w={'#nie':{...v},'!personne':{n:3,c:{'je pour nous':3},t:5}};
 const l=E.lire(a);for(const k in v)assert.deepEqual(l.w['#nie'][k],v[k],k);assert.equal(l.w['!personne'].n,3);assert.equal(E.canon(E.lire(l)),E.canon(l));
 const A=R(E.copy(l),'#nie','2026-12-27'),B=R(E.copy(a),'#nie','2026-12-28'),m=E.merge(A,B);assert.deepEqual([m.w['#nie'].b,m.w['#nie'].o,m.w['#nie'].j.length],[5,6,4]);memes([m,E.merge(B,A),E.merge(m,a)]);
});
test('remise à zéro : le suivi d’un appareil resté hors ligne ne revient pas, l’XP non plus',()=>{
 const c=E.gain(commun(),'A',20,J),z=E.zero(c),A=R(E.copy(c),'#nie','2026-12-28'),m=E.merge(A,z);assert.deepEqual([m.xp,Object.keys(m.w).length],[0,0]);
 const n=E.merge(R(E.copy(z),'#nie','2026-12-28'),A);assert.deepEqual([n.w['#nie'].n,n.w['#nie'].b],[1,1]);
});
test('confusions : les erreurs vues sur deux appareils s’ajoutent',()=>{
 const a=E.fresh(),b=E.fresh();S.erreur(a.w,'personne','je pour nous',1);S.erreur(b.w,'personne','je pour nous',2);S.erreur(b.w,'personne','il pour elle',3);S.apaise(b.w,'personne',4);
 const x=E.merge(a,b).w['!personne'];assert.deepEqual([x.n,x.c],[2.5,{'je pour nous':2,'il pour elle':1}]);
});
test('même milliseconde, même exercice, deux appareils : deux réponses, pas une',()=>{
 const a=E.fresh(),b=E.fresh(),t=Date.parse(J+'T10:00Z');for(const s of[a,b]){S.noter(s.w,'#nie',{juste:true,genre:'trad'},J,t);S.erreur(s.w,'personne','je pour nous',t)}
 const m=E.merge(a,b);assert.deepEqual([m.w['#nie'].n,m.w['#nie'].o,m.w['#nie'].b,m.w['!personne'].n],[2,2,1,2]);memes([m,E.merge(b,a),E.merge(m,a),E.merge(b,E.merge(m,m))]);
 // Réponses notées avant les identifiants : toujours lues
 const v=E.fresh();v.w['#nie']={e:{[J]:[t.toString(36)+'+trad']}};const x=E.merge(E.merge(v,v),a).w['#nie'];assert.deepEqual([x.n,x.o,x.t],[2,2,t]);
});
