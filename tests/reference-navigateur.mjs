import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs/promises';
import {chromium,webkit} from 'playwright';
const valid = new Set(['/labo-reference/index.html','/labo-reference/reference.js','/labo-reference/interface.js','/labo-reference/notes-mosta.js','/labo-reference/reference.css','/cours.js','/themes.js','/langue.js']);
const server = http.createServer(async(req,res)=>{
  const path = req.url;
  if(!valid.has(path)){res.writeHead(404);res.end();return;}
  try{const b=await fs.readFile(new URL('..'+path,import.meta.url));
    res.writeHead(200,{'content-type':path.endsWith('.html')?'text/html; charset=utf-8':path.endsWith('.css')?'text/css; charset=utf-8':'text/javascript; charset=utf-8'});res.end(b);
  }catch{res.writeHead(500);res.end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
let browser;
try {
  const engine=process.env.NAVIGATEUR==='webkit'?webkit:chromium;
  browser=await engine.launch(process.env.CHROMIUM&&engine===chromium?{executablePath:process.env.CHROMIUM,args:['--no-sandbox']}:{});
  for(const width of [320,390,1280]){
    const context=await browser.newContext({viewport:{width,height:800},serviceWorkers:'block'});
    const p=await context.newPage(),errors=[],requests=[];
    p.on('pageerror',e=>errors.push(String(e)));
    // Les polices sont dans le cache de l'application ; ici, hors connexion, celle du téléphone prend le relais
    p.on('request',r=>{if(!r.url().endsWith('.woff2'))requests.push(r.url())});
    await p.goto('http://127.0.0.1:'+server.address().port+'/labo-reference/index.html');
    assert.equal(await p.locator('#forms tr').count(),8);
    await context.setOffline(true);
    const start=requests.length;
    await p.locator('#query').fill('maison');assert.equal(await p.locator('#words h3').first().textContent(),'dar');
    await p.locator('#lang').selectOption('ar');assert.equal(await p.locator('#words article').count(),0);
    await p.locator('#query').fill('دَار');assert.equal(await p.locator('#words h3').first().textContent(),'dar');
    await p.locator('#lang').selectOption('all');await p.locator('#query').fill('travailler');
    await p.getByRole('button',{name:'Conjuguer : travailler',exact:true}).click();
    assert.equal(await p.locator('#verb').inputValue(),'khdem');
    await p.locator('#tense').selectOption('fut');assert.match(await p.locator('#forms tr').first().innerText(),/ghadi nekhdem/);
    await p.locator('#query').fill('ma nekhdemch');
    await p.getByRole('button',{name:'Conjuguer : travailler · ma nekhdemch',exact:true}).click();
    assert.equal(await p.locator('#verb').inputValue(),'khdem');
    assert.equal(await p.locator('#tense').inputValue(),'pres');
    assert.equal(await p.locator('#polarity').inputValue(),'neg');
    assert.match(await p.locator('#forms tr').first().innerText(),/ma nekhdemch/);
    await p.locator('#tense').selectOption('imp');assert.equal(await p.locator('#forms tr').count(),3);
    assert.ok(await p.locator('#polarity').isDisabled());
    await p.locator('#verb').selectOption('lqa');assert.equal(await p.locator('#tense').inputValue(),'pres');
    assert.equal(await p.locator('#forms tr').count(),8);
    await p.locator('#query').fill('el-7emma');
    const note=p.locator('#words .local').first();assert.match(await note.innerText(),/fièvre/);
    assert.match(await note.innerText(),/Écriture arabe non validée/);assert.equal(await note.locator('[lang=ar]').count(),0);
    await p.locator('#query').fill('a');assert.ok(await p.locator('#words article').count()>0);
    if(await p.locator('#more').isVisible()){const n=await p.locator('#words article').count();await p.locator('#more').click();assert.ok(await p.locator('#words article').count()>n);}
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth <= document.documentElement.clientWidth+1),'aucun débordement');
    assert.deepEqual(await p.evaluate(()=>[localStorage.length,sessionStorage.length]),[0,0]);
    assert.equal(requests.length,start);assert.deepEqual(errors,[]);await context.close();console.log('OK : '+width+' px, recherche, conjugaison et consultation après coupure réseau');
  }
}finally{await browser?.close();server.close()}
