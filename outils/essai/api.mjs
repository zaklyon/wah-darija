// API du serveur d'essai multi-appareils. Séparée du double de test (tests/serveur.mjs), qui fait confiance au navigateur et ne doit servir qu'aux tests.
// Ici le navigateur n'envoie ni identité ni SQL : il nomme une opération de la liste, et l'identité vient de la session gardée côté serveur.
import {randomBytes,scrypt,timingSafeEqual,createHash} from 'node:crypto';import {promisify} from 'node:util';
const derive=promisify(scrypt),COUT={N:32768,r:8,p:1,maxmem:64*1024*1024},JOUR=864e5;
export class Refus extends Error{constructor(statut,code){super(code);this.statut=statut;this.code=code}}
const empreinte=t=>createHash('sha256').update(t).digest('hex');
const hacher=async(mdp,sel=randomBytes(16))=>`scrypt$${sel.toString('base64url')}$${(await derive(mdp,sel,32,COUT)).toString('base64url')}`;
const LEURRE=await hacher(randomBytes(16).toString('hex'));
const verifier=async(mdp,garde)=>{const[,sel,h]=(garde||LEURRE).split('$'),a=Buffer.from(h,'base64url'),b=await derive(mdp,Buffer.from(sel,'base64url'),32,COUT);return timingSafeEqual(a,b)&&!!garde};
// Adresses inventées seulement : .test est réservé aux essais, aucun courrier ne peut y arriver
const EMAIL=/^[a-z0-9][a-z0-9._-]{0,39}@essai\.test$/;
const texte=(max,min=1)=>v=>typeof v=='string'&&v.length<=max&&v.trim().length>=min&&!/[\u0000-\u001f\u007f]/.test(v);
const entier=v=>Number.isSafeInteger(v)&&v>=0,objet=v=>!!v&&typeof v=='object'&&!Array.isArray(v),chaine=v=>typeof v=='string'&&v.length<=200;
// Messages prévus par le schéma ; tout autre refus de la base reste dans le journal du serveur
const CONNUS=['code_inconnu','deja_membre','complet'];

export async function creerApi(b,{maintenant=Date.now,comptesMax=20,journal=()=>{}}={}){
 await b.db.exec(`create schema if not exists essai;revoke all on schema essai from public;
 create table if not exists essai.sessions(h text primary key,user_id uuid not null references auth.users(id) on delete cascade,expire bigint not null);
 update auth.users set pw=null where pw is not null and pw not like 'scrypt$%';`);
 // Freins en mémoire : par adresse, et pour tout le serveur
 const freins=new Map(),frein=(cle,max,duree=15*6e4)=>{const t=maintenant(),L=(freins.get(cle)||[]).filter(x=>x>t-duree);if(L.length>=max)throw new Refus(429,'over_request_rate_limit');L.push(t);freins.set(cle,L);if(freins.size>1000)for(const[k,v]of freins)if(!v.some(x=>x>t-duree))freins.delete(k)};
 const ouvrir=async u=>{const jeton=randomBytes(32).toString('base64url');await b.admin('delete from essai.sessions where expire<$1',[maintenant()]);await b.admin('insert into essai.sessions values($1,$2,$3)',[empreinte(jeton),u.id,maintenant()+30*JOUR]);return{jeton,user:{id:u.id,email:u.email,user_metadata:{name:u.nom}}}};
 const qui=async jeton=>{if(typeof jeton!='string'||!/^[\w-]{43}$/.test(jeton))return null;const[s]=await b.admin('select user_id from essai.sessions where h=$1 and expire>$2',[empreinte(jeton),maintenant()]);return s?.user_id||null};
 const sql=(q,f=()=>[])=>(a,s)=>b.comme(s.uid,q,f(a,s));
 // nom : [champs attendus, action(arguments, {uid, jeton}), publique]
 const OPS=new Map(Object.entries({
  inscription:[{email:chaine,password:chaine,name:texte(30)},async a=>{frein('tout',60);const email=a.email.trim().toLowerCase();if(!EMAIL.test(email))throw new Refus(400,'email_address_invalid');if(a.password.length<8)throw new Refus(400,'weak_password');
   if((await b.admin('select count(*)::int n from auth.users'))[0].n>=comptesMax)throw new Refus(403,'signup_disabled');const pw=await hacher(a.password);
   const[u]=await b.admin("insert into auth.users(email,pw,raw_user_meta_data) values($1,$2,$3) on conflict(email) do nothing returning id,email,raw_user_meta_data->>'name' nom",[email,pw,{name:a.name.trim()}]);if(!u)throw new Refus(409,'user_already_exists');return ouvrir(u)},true],
  connexion:[{email:chaine,password:chaine},async a=>{const email=a.email.trim().toLowerCase();frein('tout',60);frein('c:'+empreinte(email),10);const[u]=await b.admin("select id,email,pw,raw_user_meta_data->>'name' nom from auth.users where email=$1",[email]);if(!await verifier(a.password,u?.pw))throw new Refus(401,'invalid_credentials');return ouvrir(u)},true],
  deconnexion:[{},async(a,s)=>{await b.admin('delete from essai.sessions where h=$1',[empreinte(s.jeton)]);return null}],
  mot_de_passe:[{password:chaine},async(a,s)=>{if(a.password.length<8)throw new Refus(400,'weak_password');const[u]=await b.admin('select pw from auth.users where id=$1',[s.uid]);if(await verifier(a.password,u?.pw))throw new Refus(400,'same_password');await b.admin('update auth.users set pw=$2 where id=$1',[s.uid,await hacher(a.password)]);await b.admin('delete from essai.sessions where user_id=$1 and h<>$2',[s.uid,empreinte(s.jeton)]);return null}],
  progression:[{},async(a,s)=>(await b.comme(s.uid,'select state,version,data from public.progress where user_id=$1',[s.uid]))[0]||null],
  enregistrer:[{p_state:objet,p_version:entier},sql('select * from public.save_progress($1,$2)',a=>[a.p_state,a.p_version])],
  profil:[{},async(a,s)=>(await b.comme(s.uid,'select name from public.profiles where id=$1',[s.uid]))[0]||null],
  renommer:[{name:texte(30)},async(a,s)=>{await b.comme(s.uid,'update public.profiles set name=$2 where id=$1',[s.uid,a.name.trim()]);return null}],
  famille:[{},sql('select * from public.my_group()')],
  classement:[{},sql('select * from public.group_board()')],
  creer_famille:[{p_name:texte(60)},sql('select public.create_group($1)',a=>[a.p_name])],
  rejoindre:[{p_code:texte(20)},async(a,s)=>{frein('f:'+s.uid,20);return b.comme(s.uid,'select public.join_group($1)',[a.p_code])}],
  quitter_famille:[{},sql('select public.leave_group()')],
  supprimer_compte:[{},sql('select public.delete_account()')]}));
 return{operations:[...OPS.keys()],
  async repondre(nom,corps,jeton){const op=OPS.get(nom);if(!op)throw new Refus(404,'operation_inconnue');const[champs,action,publique]=op;
   // L'identité d'abord : un visiteur n'apprend rien sur la forme attendue
   const uid=publique?null:await qui(jeton);if(!publique&&!uid)throw new Refus(401,'session_absente');
   if(!objet(corps))throw new Refus(400,'demande_invalide');const K=Object.keys(corps);if(K.length!=Object.keys(champs).length||!K.every(k=>Object.hasOwn(champs,k)&&champs[k](corps[k])))throw new Refus(400,'demande_invalide');
   try{return await action(corps,{uid,jeton})}catch(e){if(e instanceof Refus)throw e;const c=CONNUS.find(x=>String(e?.message).includes(x));if(c)throw new Refus(409,c);journal(nom,e);throw new Refus(500,'erreur_interne')}}}}
