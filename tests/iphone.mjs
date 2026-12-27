// Le vrai Safari d'iOS, dans le simulateur d'iPhone d'Apple (GitHub Actions, machine Mac). Pas un iPhone physique :
// ni le micro, ni le haut-parleur, ni l'installation sur l'écran d'accueil ne sont vérifiés ici.
import assert from 'node:assert/strict';import http from 'node:http';import fs from 'node:fs';import {spawn,execFileSync} from 'node:child_process';
const R=new URL('../',import.meta.url),T={js:'text/javascript',css:'text/css',html:'text/html',json:'application/json',woff2:'font/woff2',png:'image/png',webmanifest:'application/json'};
const app=fs.readFileSync(new URL('app.js',R),'utf8').replace('// ---- Session\nlet Q=null','window.__q=()=>Q&&Q.ex&&Q.ex[Q.i];\nlet Q=null');
const page=fs.readFileSync(new URL('index.html',R),'utf8').replace('<script src="','<script>window.fautes=[];addEventListener("error",e=>fautes.push(e.message));addEventListener("unhandledrejection",e=>fautes.push(String(e.reason)))</script><script src="');
const srv=http.createServer((q,r)=>{const p=q.url.split('?')[0],f=p=='/'?'/index.html':p;let b;try{b=f=='/config.js'?'window.WAH_CONFIG={}':f=='/app.js'?app:f=='/index.html'?page:f=='/sw.js'?(()=>{throw 0})():fs.readFileSync(new URL('.'+f,R))}catch(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[f.split('.').pop()]||'text/plain'});r.end(b)}).listen(8123);
const D='http://127.0.0.1:4723',dors=ms=>new Promise(r=>setTimeout(r,ms)),pilote=spawn('safaridriver',['-p','4723'],{stdio:'inherit'});await dors(2000);fs.mkdirSync('ecrans',{recursive:true});
const go=async(m,u,b)=>{const r=await fetch(D+u,{method:m,headers:{'content-type':'application/json'},body:m=='POST'?JSON.stringify(b||{}):undefined}),j=await r.json();if(!r.ok)throw Error(u+' '+JSON.stringify(j.value).slice(0,400));return j.value};
// Un iPhone de chaque version d'iOS, la plus récente d'abord : démarré, puis Safari ouvert, avant de demander la session.
const sim=(...a)=>execFileSync('xcrun',['simctl',...a],{encoding:'utf8',timeout:400000}),tous=JSON.parse(sim('list','devices','available','-j')).devices;
const essais=Object.entries(tous).filter(([r])=>/iOS/.test(r)).sort(([a],[b])=>b.localeCompare(a,'en',{numeric:true})).map(([r,l])=>[r.split('.').pop(),l.find(d=>/^iPhone \d+$/.test(d.name))||l.find(d=>/iPhone/.test(d.name))]).filter(x=>x[1]);
let S;for(const[ios,d]of essais){if(S)break;console.log('démarrage',ios,d.name);
 try{sim('boot',d.udid);sim('bootstatus',d.udid,'-b');sim('openurl',d.udid,'http://localhost:8123/');await dors(20000)}catch(e){console.log('démarrage raté',String(e.message).slice(0,300));continue}
 for(let i=0;i<4&&!S;i++)try{S=await go('POST','/session',{capabilities:{alwaysMatch:{browserName:'safari',platformName:'iOS','safari:useSimulator':true,'safari:deviceUDID':d.udid}}})}catch(e){console.log('essai',i,e.message.slice(0,260));await dors(10000)}
 if(!S)try{sim('shutdown',d.udid)}catch{}}
assert.ok(S,'pas de simulateur');const c=S.capabilities;console.log('Safari',c.browserVersion,'sur iOS',c['safari:platformVersion']||c.platformVersion,c['safari:deviceName']||'');
const s='/session/'+S.sessionId,js=(f,...a)=>go('POST',s+'/execute/sync',{script:'return ('+f+')(...arguments)',args:a}),el=async x=>Object.values(await go('POST',s+'/element',{using:'css selector',value:x}))[0];
const attend=async(x,n=60)=>{for(let i=0;i<n;i++){if(await js(x=>!!document.querySelector(x),x))return;await dors(250)}throw Error('jamais apparu : '+x)};
// Un doigt posé puis levé. Le simulateur perd parfois le lever du doigt : on ne recommence que si la page n'a reçu aucun « pointerup », et on le compte.
let perdus=0;const espion=()=>js(()=>{window.touches=[];if(!window.espion){window.espion=1;for(const n of['pointerdown','pointerup','pointercancel','click'])document.addEventListener(n,e=>touches.push(n),true)}});
const tape=async x=>{await attend(x);await js(x=>document.querySelector(x).scrollIntoView({block:'center'}),x);await dors(120);
 for(let k=0;k<4;k++){await espion();const id=await el(x);await go('POST',s+'/actions',{actions:[{type:'pointer',id:'doigt',parameters:{pointerType:'touch'},actions:[{type:'pointerMove',duration:0,origin:{'element-6066-11e4-a52e-4f735466cecf':id},x:0,y:0},{type:'pointerDown',button:0},{type:'pause',duration:90},{type:'pointerUp',button:0}]}]});
  let t=[];for(let i=0;i<15;i++){t=await js(()=>window.touches||['page changée']);if(t.includes('click')||t[0]=='page changée')return;await dors(100)}
  if(t.includes('pointerup'))throw Error('doigt levé sans clic sur '+x+' : '+t);perdus++;console.log('geste perdu par le simulateur',x,JSON.stringify(t));await go('DELETE',s+'/actions').catch(()=>{});await dors(400)}
 throw Error('aucun geste reçu : '+x)},ecrit=async(x,t)=>go('POST',s+`/element/${await el(x)}/value`,{text:t});
let nb=0;const photo=async n=>fs.writeFileSync(`ecrans/${String(++nb).padStart(2,'0')}-${n}.png`,Buffer.from(await go('GET',s+'/screenshot'),'base64')),dit=x=>console.log('ok ',x);
const net=async ou=>assert.deepEqual(await js(()=>({deborde:document.documentElement.scrollWidth>innerWidth+1,fautes:window.fautes})),{deborde:false,fautes:[]},ou);
try{
 await go('POST',s+'/url',{url:'http://localhost:8123/'});await attend('#seance');await photo('accueil');await net('accueil');dit('accueil');
 for(const t of['cours','rev','lex','me','path']){await tape(`nav [data-tab=${t}]`);for(let i=0;i<20&&!await js(t=>!document.getElementById('t-'+t).hidden,t);i++)await dors(200);assert.equal(await js(()=>[...document.querySelectorAll('main>section')].filter(x=>!x.hidden).map(x=>x.id).join()),'t-'+t,'onglet affiché');await net(t)}dit('les cinq onglets');
 await tape('#seance');let n=0;while(await js(()=>!!document.querySelector('#mot'))){const r=await js(()=>{const q=__q();return q.sens=='fr'?q.fr[0]:q.ok[0]});await tape('#mot');await ecrit('#mot',r);assert.equal(await js(()=>document.querySelector('#mot').value),r,'saisie modifiée par iOS');if(n==1)await photo('question');await tape('#ok');await attend('.ret');assert.ok(await js(()=>!!document.querySelector('.ret.bon')),r);if(!n)await photo('juste');await net('question');await tape('[data-suite]');n++;await dors(150)}
 await photo('fin');dit('séance entière au doigt et au clavier : '+n+' questions');await tape('[data-ferme]');
 await tape('nav [data-tab=cours]');await photo('cours');await tape('[data-lecon="pr-reg"]');await photo('lecon');await tape('[data-entrainer]');await tape('#mot');await ecrit('#mot','nchouf');await tape('#ok');await attend('.ret.non');await photo('erreur');dit('leçon, erreur expliquée');
 await tape('[data-refaire]');await tape('[data-ltr="kh"]');assert.equal(await js(()=>document.querySelector('#mot').value),'kh');dit('barre de lettres');await tape('#quit');
 await tape('[data-conv="k-table"]');await tape('#mot');await ecrit('#mot','klit bezzaf');await tape('#ok');await attend('#cr .bon');await photo('conversation');await tape('#quit');dit('conversation');
 await tape('[data-verbes]');await photo('verbes');await tape('[data-tps=past]');await tape('[data-ferme]');dit('tableau des verbes');
 // Le son : Safari sait-il décoder et lancer nos voix ?
 const son=await go('POST',s+'/execute/async',{script:`const f=arguments[arguments.length-1];fetch('voix/0.json').then(r=>r.json()).then(l=>{const b=Uint8Array.from(atob(l[0].a),c=>c.charCodeAt(0)),a=new Audio(URL.createObjectURL(new Blob([b],{type:'audio/mpeg'})));a.onloadedmetadata=()=>f(a.duration);a.onerror=()=>f(-1);a.load();setTimeout(()=>f(-2),8000)}).catch(e=>f(-3))`,args:[]});assert.ok(son>.2,'voix illisible : '+son);dit('voix décodée par Safari, '+son.toFixed(1)+' s');
 await go('POST',s+'/url',{url:'http://localhost:8123/'});await attend('#seance');const k=await js(()=>Object.keys(localStorage).filter(k=>k.startsWith('wah2')).map(k=>JSON.parse(localStorage.getItem(k)).s).reduce((a,b)=>WahEtat.merge(a,b),null));assert.ok(k.w['#pers'].n>0);dit('progression retrouvée après rechargement');
 await net('fin');dit('aucune erreur JavaScript');console.log('gestes perdus par le simulateur puis refaits :',perdus);
}catch(e){await photo('echec').catch(()=>{});console.error(e);console.log('écran :',await js(()=>document.body.innerText.slice(0,600)).catch(()=>''));process.exitCode=1}finally{await go('DELETE',s).catch(()=>{});pilote.kill();srv.close();setTimeout(()=>process.exit(),500)}
