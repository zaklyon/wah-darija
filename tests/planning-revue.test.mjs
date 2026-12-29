import test from 'node:test';
import assert from 'node:assert/strict';
import S from '../suivi.js';
import E from '../exercices.js';
const ls=[{id:'a'},{id:'b'}],d='2026-12-28';
test('Revue planning : date impossible future rattrapee aujourd hui',()=>{
 const p=S.planSemaine({'#a':{n:2,b:2,d:'2027-02-30'}},ls,d);
 assert.deepEqual(p.jours[0].activites,[{id:'a',type:'revision',minutes:2},{id:'b',type:'nouvelle',minutes:5}]);
});
test('Revue planning : date non canonique rattrapee aujourd hui',()=>{
 const p=S.planSemaine({'#a':{n:2,b:2,d:'2027-01-02T00:00Z'}},ls,d);
 assert.equal(p.jours[0].activites[0].id,'a');
});
test('Revue planning : compteur non numerique non commence',()=>{
 assert.deepEqual(S.planSemaine({'#a':{n:'2',d}},ls,d).jours[0].activites,[{id:'a',type:'nouvelle',minutes:5}]);
});
test('Revue planning : annee bissextile et jours calendaires',()=>{
 assert.equal(S.planSemaine({},[],'2028-02-29').jours[1].date,'2028-03-01');
 assert.throws(()=>S.planSemaine({},[],'2027-02-29'),RangeError);
 assert.throws(()=>S.planSemaine({},[],'2026-04-31'),RangeError);
});
