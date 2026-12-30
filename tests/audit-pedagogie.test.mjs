import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {echantillon} from '../outils/audit-pedagogie.mjs';
import E from '../exercices.js';
const require=createRequire(import.meta.url),{analyse}=require('../outils/audit-pedagogie.js');
const CODES=['choix-insuffisants','nombre-bonnes','doublon','correction-incoherente','distracteur-lointain','longueur-indice'];
const o=(texte,juste=false,acceptee=juste)=>({texte,juste,acceptee});
const q=(id='a',options=[o('rani',true),o('rana'),o('raki')],lecon='pers',palier=0,forme='qcm')=>({id,lecon,palier,forme,options});
const codes=r=>r.alertes.map(x=>x.code);
const zero=()=>Object.fromEntries(CODES.map(c=>[c,0]));
test('Audit : entrée absente ou vide, rapport vide et compteurs explicites',()=>{
 for(const a of [null,undefined,{},[],42])assert.deepEqual(analyse(a),{total:0,libres:0,qcm:0,invalides:0,parCode:zero(),groupes:[],alertes:[]});
});
test('Audit : production écrite sans choix, aucune alerte QCM',()=>{
 const r=analyse([q('e',undefined,'pr-reg',2,'libre')]);
 assert.deepEqual([r.total,r.libres,r.qcm,r.invalides],[1,1,0,0]);assert.deepEqual(codes(r),[]);
 assert.deepEqual(r.groupes,[{lecon:'pr-reg',palier:2,total:1,libres:1,qcm:0,parCode:zero()}]);
});
test('Audit : choix proches et sains, aucune alerte',()=>{
 const r=analyse([q()]);assert.deepEqual([r.total,r.libres,r.qcm,r.invalides],[1,0,1,0]);assert.deepEqual(codes(r),[]);
});
test('Audit : trop peu de réponses proposées, même sans autre défaut',()=>{
 const r=analyse([q('peu',[o('rani',true),o('rana')])]);assert.deepEqual(codes(r),['choix-insuffisants']);
});
test('Audit : une bonne unique obligatoire, zéro ou deux signalés',()=>{
 const r=analyse([q('zero',[o('rani'),o('rana'),o('raki')]),q('deux',[o('rani',true),o('rana',true),o('raki')])]);
 assert.equal(r.parCode['nombre-bonnes'],2);assert.equal(r.alertes.filter(x=>x.code==='nombre-bonnes').length,2);
});
test('Audit : doublons après normalisation de casse, ponctuation et espaces',()=>{
 const r=analyse([q('dup',[o('  Rani ! ',true),o('rani'),o('raki')])]);assert.equal(r.parCode.doublon,1);
});
test('Audit : correction incohérente, mauvaise acceptée ou bonne refusée',()=>{
 const r=analyse([q('m',[o('rani',true,false),o('rana',false,true),o('raki')])]);
 assert.equal(r.parCode['correction-incoherente'],1,'une alerte par question et code');
});
test('Audit : distracteur éloigné détecté par distance normalisée',()=>{
 const r=analyse([q('d',[o('rani',true),o('rana'),o('zzzz')])]);assert.equal(r.parCode['distracteur-lointain'],1);
 assert.equal(analyse([q()]).parCode['distracteur-lointain'],0);
});
test('Audit : longueur très distinctive et unique de la bonne réponse',()=>{
 const r=analyse([q('long',[o('rani f ed-dar',true),o('rana'),o('raki')]),q('court',[o('rani',true),o('rana f ed-dar'),o('raki f ed-dar')]),q('exaequo',[o('rani f ed-dar',true),o('rana f ed-dar'),o('raki')])]);
 assert.equal(r.parCode['longueur-indice'],2);
});
test('Audit : entrées mal formées rejetées sans inventer des mesures',()=>{
 const r=analyse([null,{},q('',[]),q('x',[],'pers',9),q('x2',[{texte:'a',juste:'oui',acceptee:true}]),q('x3',[{texte:'a',juste:true}]),q('x4',[],'pers',1,'autre'),q('valide')]);
 assert.deepEqual([r.total,r.qcm,r.libres,r.invalides],[1,1,0,7]);
});
test('Audit : regroupement par compétence et palier, ordre stable et entrées non modifiées',()=>{
 const a=[q('b',[o('rani',true),o('rana')],'ra',2),q('a',[],'pers',4,'libre'),q('c',[],'ra',0,'libre'),q('d',[o('rani',true),o('rana'),o('raki')],'ra',2)];
 const avant=structuredClone(a),r=analyse(a);assert.deepEqual(a,avant);assert.deepEqual(r,analyse([...a].reverse()));
 assert.deepEqual(r.groupes.map(x=>[x.lecon,x.palier,x.total,x.libres,x.qcm]),[['pers',4,1,1,0],['ra',0,1,1,0],['ra',2,2,0,2]]);
 assert.deepEqual(r.alertes,[{id:'b',lecon:'ra',palier:2,code:'choix-insuffisants'}]);
 assert.equal(r.groupes[2].parCode['choix-insuffisants'],1);
});
test('Audit : échantillon généré des leçons actuelles, rapport cohérent',()=>{
 const a=echantillon(),r=analyse(a);
 assert.equal(new Set(a.map(x=>x.lecon)).size,E.LECONS.length);
 assert.equal(a.filter(x=>x.source==='simulation-generateur').length,6*E.LECONS.length);
 assert.equal(a.filter(x=>x.source==='cours-guide').length,E.LECONS.reduce((n,l)=>n+(E.guide?.(l.id)?.essais.length||0),0));
 assert.deepEqual(a,echantillon());
 assert.equal(r.invalides,0);assert.equal(r.total,a.length);assert.equal(r.total,r.qcm+r.libres);
 assert.equal(r.groupes.reduce((s,x)=>s+x.total,0),r.total);
 for(const code of CODES)assert.equal(r.parCode[code],r.alertes.filter(x=>x.code===code).length);
 assert.deepEqual(r,analyse(a),'reproductible');
});
test('Audit : lettres Unicode hors BMP comptées par point de code',()=>{
 const r=analyse([q('unicode',[o('𐐀𐐁𐐂',true),o('𐐀'),o('𐐁')])]);
 assert.equal(r.parCode['longueur-indice'],0);
 assert.equal(r.parCode['distracteur-lointain'],1);
 const r2=analyse([q('unicode2',[o('𐐀𐐁',true),o('𐐂𐐃'),o('𐐄𐐅')])]);
 assert.equal(r2.parCode['distracteur-lointain'],1);
});
