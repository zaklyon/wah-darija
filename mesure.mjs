import http from 'node:http';import pw from 'playwright';
const N=process.argv[2],recus=[];
const html=`<!doctype html><title>x</title><button>a</button><script>
const m=n=>{try{localStorage.setItem('ev',(localStorage.getItem('ev')||'')+' '+n)}catch(e){}navigator.sendBeacon('/ev?'+n)};
document.addEventListener('visibilitychange',()=>m('vis-'+document.visibilityState));addEventListener('pagehide',()=>m('pagehide'));addEventListener('beforeunload',()=>m('beforeunload'));addEventListener('unload',()=>m('unload'));</script>`;
const srv=http.createServer((q,r)=>{if(q.url.startsWith('/ev?')){recus.push(q.url.slice(4));r.writeHead(204);return r.end()}r.writeHead(200,{'content-type':'text/html'});r.end(html)});await new Promise(r=>srv.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+srv.address().port+'/';
const nav=await pw[N].launch(),att=ms=>new Promise(r=>setTimeout(r,ms));
const fins={'fermer sans prévenir':p=>p.close(),'fermer en prévenant':p=>p.close({runBeforeUnload:true}),'window.close()':p=>p.evaluate(()=>{setTimeout(()=>window.close(),0)}),'aller ailleurs':p=>p.goto(url+'autre').then(()=>p.close()),'recharger':p=>p.reload().then(()=>p.close())};
for(const garde of[false,true])for(const[nom,f]of Object.entries(fins)){const c=await nav.newContext();let temoin;if(garde){temoin=await c.newPage();await temoin.goto('about:blank')}
 let p;if(nom=='window.close()'){const o=temoin||await c.newPage();await o.goto(url+'o');const a=c.waitForEvent('page');await o.evaluate(u=>{window.open(u)},url);p=await a;await p.waitForLoadState()}else{p=await c.newPage();await p.goto(url)}
 await p.click('button');await p.evaluate(()=>localStorage.setItem('ev',''));recus.length=0;await f(p).catch(e=>console.log('  ',e.message));
 const L=async()=>{const q=await c.newPage();await q.route('**/lire',r=>r.fulfill({contentType:'text/html',body:'x'}));await q.goto(url+'lire');const x=await q.evaluate(()=>localStorage.getItem('ev'));await q.close();return x};
 const tot=await L();await att(2500);const tard=await L();console.log(`${N} | ${garde?'autre onglet ouvert':'seul onglet'} | ${nom} | ferme ${p.isClosed()} | annonce: ${recus.join(' ')||'RIEN'} | stockage tout de suite:${tot||' RIEN'} | apres 2,5 s:${tard||' RIEN'}`);await c.close()}
await nav.close();srv.close();
