import test from 'node:test';
import assert from 'node:assert/strict';
import M from '../methode.js';
import E from '../exercices.js';
import C from '../correction.js';

test('17 guides en situation, 51 productions libres avec modèles et explications',()=>{
  const ids=['pers','ra','accord','montrer','article','poss','v-famille','pr-reg','nie','encours','pr-creux','pr-fin','pr-part','question','v-maison','v-manger','v-courses'];
  assert.deepEqual(Object.keys(M.GUIDES),ids);
  for(const id of ids){
    const g=E.guide(id);assert.ok(g.situation&&g.repere,id);
    assert.equal(g.comparaison.length,2);
    assert.ok(g.comparaison.every(r=>r.length===3&&r.every(x=>typeof x==='string'&&x.length>0)));
    assert.equal(g.essais.length,3);
    for(const q of g.essais){
      assert.equal(q.lecon,id);assert.equal(q.sens,'dz');assert.equal(q.genre,'trad');
      assert.ok(q.lu.cue&&q.ok.length&&q.ar&&q.regle,id);assert.ok(!q.choix&&!q.forme&&!q.tuiles);
      assert.ok(q.voisins.length,'une confusion concrète');
      assert.ok(!C.darija('zzz',q).juste);assert.ok(!C.darija('',q).juste);
    }
    assert.deepEqual(E.guide(id),g,'le guide est stable et ne dépend pas du hasard');
  }
  assert.equal(E.LECONS.length,46,'aucun nouvel identifiant de progression');
  for(const id of ['pa-reg','absent','__proto__','constructor'])assert.equal(E.guide(id),null);
});
test('les formes enseignées et leurs variantes passent ; les erreurs de personne, temps, genre, négation ou sens sont refusées',()=>{
  let n=0,v=0;
  for(const id of Object.keys(M.GUIDES))for(const q of E.guide(id).essais){
    for(const a of [...q.ok,...q.aussi||[],q.ar]){assert.ok(C.darija(a,q).juste,id+' : '+a);n++}
    for(const x of q.voisins)for(const d of x.dz){assert.ok(!C.darija(d,q).juste,id+' : '+d+' / '+q.ok[0]);v++}
  }
  assert.ok(n>=60&&v>=50);
});
test('en train de : quand la consigne demande explicitement ra-, le présent seul ne suffit pas',()=>{
  for(const q of E.guide('encours').essais){
    assert.match(q.lu.cue,/utilise ra-/);
    const v=q.voisins.find(x=>x.dit.includes('explicitement ra-'));assert.ok(v);
    assert.equal(C.darija(v.dz[0],q).juste,false);
  }
});
