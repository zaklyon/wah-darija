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
