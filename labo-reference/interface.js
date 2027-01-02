(() => {
  const data = WahReference.build(COURSE,THEMES,WahLangue,WahMostaNotes);
  const el=id=>document.getElementById(id);
  const add=(parent,tag,contents,attrs={})=>{
    const n=document.createElement(tag); n.textContent=contents;
    Object.entries(attrs).forEach(([k,v])=>n.setAttribute(k,v));parent.append(n);return n;
  };
  let limit=20;
  const renderForms=()=>{
    const verb=el('verb').value, v=data.verbs.find(x=>x.id===verb);
    for(const o of el('tense').options)o.disabled=!WahReference.canShow(WahLangue,verb,o.value);
    if(!WahReference.canShow(WahLangue,verb,el('tense').value))el('tense').value='pres';
    const tense=el('tense').value,order=WahReference.order(tense);
    el('polarity').disabled=order;
    if(order)el('polarity').value=tense==='impneg'?'neg':'pos';
    const neg=el('polarity').value==='neg';
    el('verbSource').textContent=(v?.status==='A'?'Forme caractéristique relevée dans les études du cours.':'Formes construites à partir des règles du cours ; à confirmer.')+(v?.note?' '+v.note:'');
    const body=el('forms'); body.replaceChildren();
    for(const r of WahReference.table(WahLangue,verb,tense,neg)){
      const row=add(body,'tr','');
      add(row,'th',r.person,{scope:'row'});
      for(const field of ['fr','dz','ar'])add(row,'td',r[field],field==='ar'?{dir:'rtl',lang:'ar'}:{});
    }
  };
  const renderSearch=()=>{
    const words=el('words'),verbs=el('verbs'),input=el('query').value;
    words.replaceChildren();verbs.replaceChildren();
    const matches=WahReference.search(data,input,el('lang').value);
    const n=matches.words.length,v=matches.verbs.length,local=matches.words.filter(w=>w.kind==='local').length;
    el('status').textContent=!WahReference.clean(input)?'Saisis un mot ou une expression.':
      n+v===0?'Aucun résultat dans le corpus actuel. Essaie une autre graphie.':
      [[n-local,'entrée'],[local,'retour'],[v,'verbe']].map(([x,mot])=>x+' '+mot+(x>1?'s':'')+(mot==='entrée'?' de vocabulaire':mot==='retour'?' de terrain':'')).join(' · ');
    for(const verb of matches.verbs){
      const b=add(verbs,'button','Conjuguer : '+verb.fr+(verb.match?' · '+verb.match.form:''),{type:'button'});
      b.addEventListener('click',()=>{
        el('verb').value=verb.id;
        el('tense').value=verb.match?.tense||'pres';
        el('polarity').value=verb.match?.neg?'neg':'pos';
        renderForms();el('verb').focus();
      });
    }
    for(const w of matches.words.slice(0,limit)){
      const entry=add(words,'article','',{class:'entry'+(w.kind==='local'?' local':'')});
      add(entry,'h3',w.dz);
      if(w.ar)add(entry,'p',w.ar,{class:'ar',dir:'rtl',lang:'ar'});
      else if(w.kind==='local')add(entry,'small','Écriture arabe non validée');
      if(w.contextMatch)add(entry,'p','La recherche correspond à une formulation de l’exemple, pas au mot isolé.',{class:'note'});
      add(entry,'p',w.fr);
      const region=w.region==='M'?'Mosta (annotation du cours)':w.region==='O'?'Oran (annotation du cours)':'Région non précisée';
      add(entry,'small',w.kind==='local'?w.source:w.source+' · '+region);
      if(w.aliases.length)add(entry,'p','Autres formes acceptées dans ce cours : '+w.aliases.join(' · '),{class:'muted'});
      if(w.note)add(entry,'p',w.note,{class:'note'});
      if(w.example){
        const example=add(entry,'div','',{class:'example'});
        add(example,'p',w.contextMatch?'Exemple correspondant à la recherche':'Exemple du cours',{class:'muted'});
        add(example,'p',w.example.dz);add(example,'p',w.example.ar,{dir:'rtl',lang:'ar'});add(example,'p',w.example.fr);
        if(w.contextAliases.length)add(example,'p','Autres formulations dans ce contexte seulement : '+w.contextAliases.join(' · '),{class:'note'});
      }
    }
    el('more').hidden=n<=limit;
  };
  for(const verb of [...data.verbs].sort((a,b)=>a.fr.localeCompare(b.fr,'fr'))){
    add(el('verb'),'option',verb.fr+' · '+verb.dz,{value:verb.id});
  }
  for(const t of WahReference.times)add(el('tense'),'option',WahReference.labels[t],{value:t});
  for(const id of ['query','lang'])el(id).addEventListener(id==='query'?'input':'change',()=>{limit=20;renderSearch()});
  el('more').addEventListener('click',()=>{limit+=20;renderSearch()});
  for(const id of ['verb','tense','polarity'])el(id).addEventListener('change',()=>{
    if(id==='tense')el('polarity').value='pos';
    renderForms();
  });
  renderForms();renderSearch();
})();
