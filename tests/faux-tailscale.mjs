// Fausse commande tailscale pour les tests : mêmes sorties JSON et même relais HTTPS que « tailscale serve » au premier plan (d'après ipn/serve.go et ipnlocal/serve.go).
// L'état est dans le fichier FAUX_TS ; chaque commande reçue est notée pour vérifier qu'aucune ne modifie la configuration existante.
import fs from 'node:fs';import http from 'node:http';import https from 'node:https';
const E=process.env.FAUX_TS,lis=()=>JSON.parse(fs.readFileSync(E,'utf8')),ecris=x=>{const t=E+'.'+process.pid;fs.writeFileSync(t,JSON.stringify(x));fs.renameSync(t,E)},a=process.argv.slice(2),e=lis();
// Journal à part, et remplacement d'un seul coup : plusieurs commandes tournent en même temps
fs.appendFileSync(E+'.log',a.join(' ')+'\n');
if(a[0]=='version')console.log('1.98.0\n  faux');
else if(a[0]=='status')console.log(JSON.stringify(e.status));
else if(a[0]=='ping')console.log('pong');
else if(a.join(' ')=='serve status --json')console.log(JSON.stringify(e.serve));
else if(a[0]=='serve'&&/^--https=\d+$/.test(a[1])&&a.length==3){
 if(e.consentement){console.log('Serve is not enabled on your tailnet.\nTo enable, visit:\n\n         https://login.tailscale.com/f/serve?node=nX');setInterval(()=>{},1e3)}
 else{const port=a[1].slice(8),hote=e.status.Self.DNSName.replace(/\.$/,''),cible=new URL(a[2]),x=lis();x.serve.Foreground={...x.serve.Foreground,sess1:{TCP:{[port]:{HTTPS:true}},Web:{[hote+':'+port]:{Handlers:{'/':{Proxy:a[2]}}}}}};if(e.derange)x.serve.Web={};
  const fin=()=>{const y=lis();delete y.serve.Foreground.sess1;if(!Object.keys(y.serve.Foreground).length)delete y.serve.Foreground;ecris(y);process.exit(0)};process.on('SIGINT',fin);
  const srv=e.tls?https.createServer({key:fs.readFileSync(e.tls.key),cert:fs.readFileSync(e.tls.cert)},(q,r)=>{const h={...q.headers};for(const k of Object.keys(h))if(/^tailscale-/.test(k))delete h[k];
   Object.assign(h,{'x-forwarded-host':q.headers.host,'x-forwarded-proto':'https','x-forwarded-for':'100.64.0.9'});const qui=lis().visiteur;if(qui)Object.assign(h,{'tailscale-user-login':qui,'tailscale-user-name':'Essai'});
   const p=http.request({host:cible.hostname,port:cible.port,path:q.url,method:q.method,headers:h},s=>{if(!e.remplace||!q.url.startsWith('/app.js')){r.writeHead(s.statusCode,s.headers);return s.pipe(r)}
    // Le test a besoin de gagner des points : seul app.js est retouché en chemin
    const L=[];s.on('data',d=>L.push(d)).on('end',()=>{const t=Buffer.from(Buffer.concat(L).toString().replace(e.remplace[0],()=>e.remplace[1]));r.writeHead(s.statusCode,{...s.headers,'content-length':t.length});r.end(t)})});p.on('error',()=>{r.writeHead(502);r.end()});q.pipe(p)}):null;
  const pret=()=>{ecris(x);console.log('Available within your tailnet:\n\nhttps://'+hote+':'+port+'/\n|-- proxy '+a[2]+'\n\nPress Ctrl+C to exit.');setInterval(()=>{},1e3)};srv?srv.listen(e.tls.port,'127.0.0.1',pret):pret()}}
else{console.error('commande non prévue : '+a.join(' '));process.exit(2)}
