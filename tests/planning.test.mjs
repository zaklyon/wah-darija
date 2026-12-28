import test from 'node:test';
import assert from 'node:assert/strict';
import S from '../suivi.js';
import E from '../exercices.js';
import Etat from '../etat.js';

const date='2026-12-28', J=n=>S.jour(date,n);
const L=(...ids)=>ids.map(id=>({id}));
const seen=(d,b=1)=>({n:3,b,d,o:2,j:[date],g:['trad']});
const rev=id=>({id,type:'revision',minutes:2});
const neu=id=>({id,type:'nouvelle',minutes:5});
const plan=(w,ls,b=10,d=date)=>S.planSemaine(w,ls,d,b);
const acts=(p,i=0)=>p.jours[i].activites;
const flat=p=>p.jours.flatMap(j=>j.activites);

test('Planning : sept dates consecutives et changement d annee',()=>{
 const p=plan({},[]);
 assert.deepEqual(p,{jours:Array.from({length:7},(_,i)=>({date:J(i),minutes:0,activites:[]})),reste:0});
});
test('Planning : une seule nouvelle lecon par jour et ordre du cours',()=>{
 const p=plan({},L('a','b','c'));
 assert.deepEqual(p.jours.map(j=>j.activites),[[neu('a')],[neu('b')],[neu('c')],[],[],[],[]]);
});
test('Planning : revisions avant nouveaute et budget respecte',()=>{
 const p=plan({'#b':seen(J(0)),'#c':seen(J(-1))},L('a','b','c','d'),10);
 assert.deepEqual(acts(p),[rev('c'),rev('b'),neu('a')]);
 assert.equal(p.jours[0].minutes,9);
 assert.deepEqual(acts(p,1),[neu('d')]);
});
test('Planning : priorite date puis fragilite puis ordre du cours',()=>{
 const w={'#d':seen(J(-3),5),'#z':seen(J(-2),1),'#a':seen(J(-2),1),'#c':seen(J(-2),3)};
 assert.deepEqual(acts(plan(w,L('z','a','c','d'),10)),[rev('d'),rev('z'),rev('a'),rev('c')]);
});
test('Planning : les retards debordent sur le lendemain',()=>{
 const ls=L('a','b','c','d','e','f','g');
 const w=Object.fromEntries(ls.slice(0,6).map(x=>['#'+x.id,seen(J(-1))]));
 const p=plan(w,ls,5);
 assert.deepEqual(p.jours.slice(0,4).map(j=>j.activites),[[rev('a'),rev('b')],[rev('c'),rev('d')],[rev('e'),rev('f')],[neu('g')]]);
 assert.equal(p.reste,0);
});
test('Planning : jamais de revision avant son echeance',()=>{
 const p=plan({'#a':seen(J(2)),'#b':seen(J(6)),'#c':seen(J(7))},L('a','b','c'));
 assert.deepEqual(p.jours.map(j=>j.activites),[[],[],[rev('a')],[],[],[],[rev('b')]]);
 assert.equal(p.reste,0);
});
test('Planning : retard restant apres sept jours',()=>{
 const ls=L(...Array.from({length:20},(_,i)=>'l'+i));
 const w=Object.fromEntries(ls.map(x=>['#'+x.id,seen(J(-1))]));
 const p=plan(w,ls,5);
 assert.equal(flat(p).length,14);
 assert.equal(p.reste,6);
 assert.ok(p.jours.every(j=>j.minutes===4));
});
test('Planning : aucune repetition artificielle dans la semaine',()=>{
 const p=plan({'#a':seen(J(-1))},L('a','b','a','c','b'),15);
 assert.deepEqual(flat(p),[rev('a'),neu('b'),neu('c')]);
});
test('Planning : ne compte ni erreurs ni mots ni lecons retirees',()=>{
 const w={'!temps':{n:9},'=salam':seen(J(-1)),'salam':seen(J(-1)),'#inconnue':seen(J(-1))};
 assert.deepEqual(flat(plan(w,L('a'))),[neu('a')]);
});
test('Planning : ancienne progression sans echeance',()=>{
 const p=plan({'#a':{n:3,b:2},'#b':seen('2026-02-30')},L('a','b'));
 assert.deepEqual(acts(p),[rev('b'),rev('a')]); // b est plus fragile (b=1)
});
test('Planning : zero essai est une nouveaute',()=>{
 assert.deepEqual(acts(plan({'#a':{n:0,d:J(-4),b:0}},L('a'))),[neu('a')]);
});
test('Planning : budget par defaut et modes 5 10 15',()=>{
 const ls=L('a','b','c','d','e','f','g','h');
 const w=Object.fromEntries(ls.map(x=>['#'+x.id,seen(J(-2))]));
 assert.deepEqual(S.planSemaine(w,ls,date),plan(w,ls,10));
 for(const b of [5,10,15]){
  const p=plan(w,ls,b);
  assert.equal(acts(p).length,Math.floor(b/2));
  for(const j of p.jours){assert.equal(j.minutes,j.activites.reduce((n,a)=>n+a.minutes,0));assert.ok(j.minutes<=b);}
 }
});
test('Planning : refus des budgets et dates invalides',()=>{
 for(const b of [0,6,9,20,NaN,'10'])assert.throws(()=>plan({},[],b),RangeError);
 for(const d of ['2026-02-30','2026-13-01','hier','2026-2-1'])assert.throws(()=>plan({},[],10,d),RangeError);
});
test('Planning : ne modifie jamais la sauvegarde ni le catalogue',()=>{
 const w=Object.freeze({'#a':Object.freeze(seen(J(0)))}),ls=Object.freeze([Object.freeze({id:'a'}),Object.freeze({id:'b'})]);
 const avant=JSON.stringify([w,ls]),p=plan(w,ls);
 assert.equal(JSON.stringify([w,ls]),avant);
 p.jours[0].activites[0].id='modifie';
 assert.equal(JSON.stringify([w,ls]),avant);
 assert.equal(acts(plan(w,ls))[0].id,'a');
});
test('Planning : aucune progression simulee sur les jours futurs',()=>{
 const state=Etat.fresh();S.noter(state.w,'#a',{juste:true,genre:'trad'},J(0),100);
 const before=Etat.canon(state);
 const p=plan(state.w,L('a','b'),10);
 assert.deepEqual(acts(p,0),[neu('b')]);assert.deepEqual(acts(p,1),[rev('a')]);
 assert.equal(Etat.canon(state),before);
});
test('Planning : vrai catalogue et sauvegarde fusionnee',()=>{
 const ls=E.LECONS,ids=ls.slice(0,3).map(l=>l.id);
 assert.ok(ls.length>30);
 const a=Etat.fresh(),b=Etat.fresh();
 a.w['#'+ids[0]]=seen(J(-1));
 b.w['#'+ids[1]]=seen(J(0));
 const s=Etat.merge(a,b),p=plan(s.w,ls,10);
 assert.deepEqual(acts(p),[rev(ids[0]),rev(ids[1]),neu(ids[2])]);
 assert.equal(new Set(flat(p).map(x=>x.id)).size,flat(p).length);
});
test('Planning : charge melangee stable independante de l ordre des cles',()=>{
 const ls=E.LECONS;const pairs=ls.slice(0,26).map((l,i)=>['#'+l.id,seen(J((i%11)-4),i%6)]);
 const w=Object.fromEntries(pairs),r=Object.fromEntries([...pairs].reverse());
 const p=plan(w,ls,5);
 assert.deepEqual(p,plan(r,ls,5));
 assert.equal(p.reste,pairs.filter(([k,v])=>v.d<=J(6)&&!flat(p).some(a=>'#'+a.id===k)).length);
 for(const j of p.jours)for(const a of j.activites)if(a.type==='revision')assert.ok(w['#'+a.id].d<=j.date);
});
