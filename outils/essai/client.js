// Prend la place de vendor/supabase.js sur le serveur d'essai : les appels que fait app.js, vers une liste fermée d'opérations.
// Aucune identité n'est déclarée : le serveur la retrouve avec le jeton de session.
window.supabase={createClient(url,cle,o){const CS=o.auth.storageKey,cb=[];let s=null;try{s=JSON.parse(localStorage.getItem(CS)||'null')}catch(e){}if(!s?.jeton||!s.user?.id)s=null;
const dit=ev=>cb.forEach(f=>f(ev,s)),pose=(v,ev)=>{s=v;try{v?localStorage.setItem(CS,JSON.stringify(v)):localStorage.removeItem(CS)}catch(e){}dit(ev)};
addEventListener('storage',e=>{if(e.key!=CS)return;try{s=JSON.parse(e.newValue||'null')}catch(x){s=null}dit(s?'SIGNED_IN':'SIGNED_OUT')});
const va=async(nom,corps={})=>{const jeton=s?.jeton;let r,x;try{r=await fetch('/api/'+nom,{method:'POST',credentials:'omit',cache:'no-store',headers:{'content-type':'application/json',...(jeton?{authorization:'Bearer '+jeton}:{})},body:JSON.stringify(corps)});x=await r.json()}catch(e){return{data:null,error:{code:'reseau',message:'réseau'}}}
 // Session terminée côté serveur : on la retire ici, la progression reste sur l'appareil
 if(r.status==401&&x.error?.code=='session_absente'&&jeton&&s?.jeton==jeton)pose(null,'SIGNED_OUT');
 return r.ok?{data:x.data,error:null}:{data:null,error:x.error||{code:'inconnu',message:'inconnu'}}};
const entre=async(nom,corps)=>{const{data,error}=await va(nom,corps);if(error)return{data:{session:null},error};pose(data,'SIGNED_IN');return{data:{session:s},error:null}};
const RPC={save_progress:'enregistrer',my_group:'famille',group_board:'classement',create_group:'creer_famille',join_group:'rejoindre',leave_group:'quitter_famille',delete_account:'supprimer_compte'},LIRE={progress:'progression',profiles:'profil'};
return{auth:{getSession:async()=>({data:{session:s}}),signUp:({email,password,options})=>entre('inscription',{email,password,name:options.data.name}),signInWithPassword:({email,password})=>entre('connexion',{email,password}),
 resetPasswordForEmail:async()=>({error:{code:'over_email_send_rate_limit',message:'aucun e-mail pendant l’essai'}}),updateUser:({password})=>va('mot_de_passe',{password}),
 signOut:async()=>{if(s)await va('deconnexion');pose(null,'SIGNED_OUT');return{error:null}},onAuthStateChange(f){cb.push(f);setTimeout(()=>f('INITIAL_SESSION',s))}},
 rpc:(n,a={})=>va(RPC[n],a),from:t=>({select:()=>({eq:()=>({maybeSingle:()=>va(LIRE[t])})}),update:({name})=>({eq:()=>va('renommer',{name})})})}}};
