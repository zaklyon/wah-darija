import test from 'node:test';
import assert from 'node:assert/strict';
import C from '../carnet.js';
import K from '../suivi.js';
const t=Date.UTC(2026,11,28), e=(w,code,detail,n=1,deb=t)=>{for(let i=0;i<n;i++)K.erreur(w,code,detail,deb+i);return w};
const esc=s=>String(s).replace(/[&<>"']/g,x=>'&#'+x.charCodeAt(0)+';');
const codes=w=>C.resume(w).map(x=>x.code);
test('Carnet : une première erreur apparaît sans prétendre être récurrente',()=>{
 const w=e({},'personne','je pour tu'),r=C.resume(w);
 assert.equal(r.length,1);assert.deepEqual(r[0],{code:'personne',nom:K.NOMS.personne,poids:1,priorite:'a-revoir',detail:'je pour tu',t});
});
test('Carnet : une confusion répétée est prioritaire',()=>{
 const w=e(e({},'temps','passé',1,t+100),'negation','ma … ch',3);
 assert.deepEqual(codes(w),['negation','temps']);assert.equal(C.resume(w)[0].priorite,'prioritaire');
});
test('Carnet : les erreurs apaisées disparaissent sans effacer le suivi',()=>{
 const w=e({},'genre','masculin',1);
 K.apaise(w,'genre',t+1);assert.equal(C.resume(w)[0].poids,.5);
 K.apaise(w,'genre',t+2);assert.equal(w['!genre'].n,0);assert.deepEqual(C.resume(w),[]);
});
test('Carnet : égalités départagées par date puis code',()=>{
 const w={'!temps':{n:2,t},'!genre':{n:2,t},'!article':{n:2,t:t+1}};
 assert.deepEqual(codes(w),['article','genre','temps']);
 assert.deepEqual(C.resume(Object.fromEntries(Object.entries(w).reverse())),C.resume(w));
});
test('Carnet : détail dominant et égalités déterministes',()=>{
 const w={'!personne':{n:4,t,c:{'tu':2,'je':2,'il':1}}};
 assert.equal(C.resume(w)[0].detail,'je');
});
test('Carnet : entrées inconnues ou invalides ignorées',()=>{
 const w={'#ra':{n:9},salam:{n:2},'!inconnu':{n:8},'!vide':{n:3},'!personne':{n:'7'},'!genre':null,'!temps':{n:0},'!negation':{n:Infinity},'!article':{n:1,t:'x',c:{bad:'5'}}};
 assert.deepEqual(C.resume(w),[{code:'article',nom:K.NOMS.article,poids:1,priorite:'a-revoir',detail:'',t:0}]);
 assert.deepEqual(C.resume(null),[]);assert.deepEqual(C.resume(4),[]);
});
test('Carnet : détails bornés et compteurs stricts',()=>{
 const w={'!genre':{n:3,t,c:{}}};
 // Une chaîne anormalement longue ne doit pas être copiée dans le carnet.
 w['!genre'].c={['x'.repeat(5000)]:100,'masculin':2,'femme':0,'homme':-1};
 assert.equal(C.resume(w)[0].detail,'masculin');
});
test('Carnet : limite par défaut six, plafonnée à douze',()=>{
 const w=Object.fromEntries(Object.keys(K.NOMS).map((code,i)=>['!'+code,{n:i+1,t}]));
 assert.equal(C.resume(w).length,6);assert.equal(C.resume(w,3).length,3);assert.equal(C.resume(w,1000).length,12);assert.equal(C.resume(w,0).length,0);assert.equal(C.resume(w,'x').length,6);
});
test('Carnet : fusion de deux appareils sans double compte ni attribution inventée',()=>{
 const a=e({},'personne','je pour tu',2),b=e({},'personne','il pour elle',1,t+100);
 const fusion=K.fusion('!personne',a['!personne'],b['!personne']),w={'!personne':fusion};
 assert.equal(C.resume(w)[0].poids,3);assert.equal(C.resume(w)[0].detail,'je pour tu');
 assert.deepEqual(C.resume({'!personne':K.fusion('!personne',fusion,fusion)}),C.resume(w));
 assert.equal(Object.hasOwn(C.resume(w)[0],'lecon'),false);
});
test('Carnet : lecture pure et compte courant uniquement',()=>{
 const a=e({},'temps','passé',2),b=e({},'article','el',1),avant=JSON.stringify(a);
 Object.freeze(a);Object.freeze(a['!temps']);Object.freeze(a['!temps'].c);
 const r=C.resume(a);C.rendu(a,esc);
 assert.equal(JSON.stringify(a),avant);assert.deepEqual(codes(b),['article']);assert.deepEqual(codes({}),[]);assert.deepEqual(codes(a),['temps']);assert.equal(r.length,1);
});
test('Carnet : rendu utile et boutons de remédiation existants',()=>{
 const w=e(e({},'genre','masculin',3),'temps','passé'),h=C.rendu(w,esc);
 assert.match(h,/Carnet d.erreurs/i);assert.match(h,/data-cible="genre"/);assert.match(h,/data-cible="temps"/);
 assert.ok(h.indexOf('data-cible="genre"')<h.indexOf('data-cible="temps"'));
 assert.match(h,/Prioritaire/i);assert.match(h,/À revoir/i);assert.match(h,/masculin/);
 assert.equal((h.match(/<button\b/g)||[]).length,2);
});
test('Carnet : vide, sans bouton factice',()=>{
 const h=C.rendu({},esc);assert.match(h,/Carnet d.erreurs/i);assert.match(h,/aucune|pas encore/i);assert.doesNotMatch(h,/data-cible|<button/);
});
test('Carnet : texte échappé, pas de HTML utilisateur',()=>{
 const w={'!personne':{n:3,t,c:{'<img src=x onerror=alert(1)>':2}}},h=C.rendu(w,esc);
 assert.doesNotMatch(h,/<img|<script/);assert.match(h,/&#60;img/);
});

test('Revue : limites négatives sont plafonnées à zéro, pas au défaut',()=>{
 const w={'!genre':{n:2,t}};
 assert.deepEqual(C.resume(w,-1),[]);assert.deepEqual(C.resume(w,-100),[]);
 assert.equal(C.resume(w,-.5).length,1);
});
test('Revue : un détail vide ne masque pas un vrai détail',()=>{
 const w={'!genre':{n:2,t,c:{'':100,'masculin':2}}};
 assert.equal(C.resume(w)[0].detail,'masculin');
});
test('Revue : échappement de secours si esc absent',()=>{
 const w={'!personne':{n:3,t,c:{'<img src=x onerror=alert(1)>':2}}},h=C.rendu(w);
 assert.doesNotMatch(h,/<img|<script/);assert.match(h,/&#60;img/);
});
