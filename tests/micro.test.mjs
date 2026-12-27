import test from 'node:test';import assert from 'node:assert/strict';import W from '../micro.js';
// Micro dont l'autorisation et l'arrêt n'arrivent que lorsque le test le décide
const banc=()=>{const x={pistes:[],urls:new Set(),autorise:[],arrets:[],finis:0,casse:false};let n=0;
 const flux=()=>{const t={vive:true,stop(){t.vive=false}};x.pistes.push(t);return{getTracks:()=>[t]}};
 x.m=W.creer({demander:()=>new Promise((ok,no)=>x.autorise.push({oui:()=>ok(flux()),non:()=>no(Error('refusé'))})),
  enregistreur:()=>{if(x.casse)throw Error('format');const r={state:'inactive',mimeType:'audio/webm',start(){r.state='recording'},stop(){r.state='inactive';x.arrets.push(()=>{r.ondataavailable({data:'son'});r.onstop()})}};return r},
  creeUrl:l=>{const u='blob:'+ ++n+':'+l.join();x.urls.add(u);return u},oteUrl:u=>x.urls.delete(u)});
 x.go=()=>x.m.demarrer(()=>x.finis++);x.vives=()=>x.pistes.filter(t=>t.vive).length;x.net=()=>assert.deepEqual([x.vives(),x.urls.size,x.m.url,x.m.enCours],[0,0,'',false]);return x};

test('prise normale, puis « Recommencer » : une seule réponse gardée, aucune piste active',async()=>{
 const x=banc();for(let i=0;i<2;i++){const p=x.go();x.autorise[i].oui();assert.equal(await p,'ok');assert.equal(x.vives(),1);x.m.arreter();x.arrets[i]();assert.deepEqual([x.vives(),x.urls.size,x.finis],[0,1,i+1]);assert.match(x.m.url,/son/)}
 x.m.jette();x.net();
});
test('jetée pendant l’enregistrement : piste arrêtée tout de suite, l’arrêt tardif ne crée rien',async()=>{
 const x=banc(),p=x.go();x.autorise[0].oui();await p;x.m.jette();x.net();x.arrets[0]();x.net();assert.equal(x.finis,0);
});
test('arrêt demandé puis jetée avant qu’il n’arrive',async()=>{
 const x=banc(),p=x.go();x.autorise[0].oui();await p;x.m.arreter();x.m.jette();x.net();x.arrets[0]();x.net();assert.equal(x.finis,0);
});
test('autorisation tardive : la piste est arrêtée aussitôt ; un refus tardif ne désactive rien',async()=>{
 const x=banc(),p=x.go();x.m.jette();x.autorise[0].oui();assert.equal(await p,'');assert.equal(x.pistes.length,1);x.net();
 const q=x.go();x.m.arreter();x.autorise[1].non();assert.equal(await q,'');x.net();
});
test('l’arrêt tardif d’une prise jetée ne touche pas à la suivante',async()=>{
 const x=banc(),p=x.go();x.autorise[0].oui();await p;x.m.jette();const q=x.go();x.autorise[1].oui();await q;x.arrets[0]();assert.deepEqual([x.vives(),x.m.enCours,x.urls.size],[1,true,0]);x.m.arreter();x.arrets[1]();assert.equal(x.urls.size,1);
});
test('deux appuis avant l’autorisation : une seule piste reste',async()=>{
 const x=banc(),p=x.go(),q=x.go();x.autorise[0].oui();x.autorise[1].oui();assert.deepEqual([await p,await q],['','ok']);assert.equal(x.vives(),1);x.m.jette();x.net();
});
test('refus et enregistreur en panne : signalés, sans piste oubliée',async()=>{
 const x=banc(),p=x.go();x.autorise[0].non();assert.equal(await p,'refus');x.casse=true;const q=x.go();x.autorise[1].oui();assert.equal(await q,'refus');x.net();
});
