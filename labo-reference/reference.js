// Référence de consultation : ne réutilise pas la logique permissive du correcteur.
const WahReference = (() => {
  const clean = s => String(s ?? '').toLowerCase().normalize('NFD')
    .replace(/[\u0300-\u036f\u064b-\u065f\u0670]/g, '')
    .replace(/œ/g, 'oe').replace(/æ/g, 'ae').replace(/ـ/g, '').replace(/[’‘']/g, ' ')
    .replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const split = s => typeof s === 'string' ? [...new Set(s.split('|').map(x => x.trim()).filter(Boolean))] : [];
  const times = ['pres','past','fut','cont','impf','imp','impneg'];
  const labels = {pres:'Présent',past:'Passé',fut:'Futur',cont:'En train de',impf:'Imparfait',imp:'Ordre',impneg:'Interdiction'};
  const order = t => t === 'imp' || t === 'impneg';
  const people = t => order(t) ? [1,2,6] : [0,1,2,3,4,5,6,7];
  const canShow = (langue, id, tense) => Object.hasOwn(langue.V, id) && times.includes(tense)
    && (tense !== 'imp' || Array.isArray(langue.V[id].imp));
  // Formes construites uniquement par le moteur de cours ; pas de nouvelle règle linguistique.
  const table = (langue, id, tense, neg = false) => {
    if (!canShow(langue,id,tense)) return [];
    return people(tense).map(p => {
      const r = langue.phrase({ v:id, p, t:tense, c:99, ...(neg && !order(tense) ? {neg:true} : {}) });
      return { person:langue.PERS[p], fr:r.fr, dz:r.dz[0], ar:r.ar };
    });
  };
  const makeIndex = (langue,v) => {
    const index = {dz:new Map(),ar:new Map(),fr:new Map()};
    for (const t of times) {
      if (!canShow(langue,v.id,t)) continue;
      for (const neg of order(t) ? [false] : [false,true]) for (const p of people(t)) {
        const r = langue.phrase({v:v.id,p,t,c:99,...(neg ? {neg:true} : {})});
        for (const [k,forms] of [['fr',[r.fr]],['dz',r.dz],['ar',[r.ar]]]) for (const form of forms) {
          const key = clean(form);
          if (key && !index[k].has(key)) index[k].set(key,{tense:t,neg,person:p,form});
        }
      }
    }
    return index;
  };
  const build = (course, themes, langue, localNotes=[]) => {
    const words = [];
    // Une ligne par source : deux sens ou graphies identiques ne sont jamais fusionnés.
    for (const unit of course) for (const lesson of unit.l) for (const w of lesson.w) {
      words.push({ dz:w[0], ar:w[1], fr:w[2], region:w[3] || null,
        source:unit.t+' · '+lesson.t, kind:'cours', aliases:split(w[4]), contextAliases:[] });
    }
    for (const theme of themes) for (const w of theme.mots) {
      words.push({ dz:w[0], ar:w[1], fr:w[2], region:null,
        source:'Thème · '+theme.t, kind:'theme', aliases:split(w[6]), contextAliases:split(w[7]),
        example:w[3] && w[4] && w[5] ? {dz:w[3],ar:w[4],fr:w[5]} : null });
    }
    // Les retours de terrain sont des notes à part, avec leur contexte exact.
    // Ne jamais leur attribuer une graphie arabe, une région générale ni une règle déduite.
    for (const n of localNotes) words.push({dz:n.dz,ar:'',fr:n.fr,region:null,kind:'local',
      source:n.source,aliases:split(n.aliases),contextAliases:[],note:n.note});
    const verbs = Object.values(langue.V).map(v => ({
      id:v.id, fr:v.fr.inf, dz:v.past[3], ar:v.pastA[3], status:v.sur, note:v.note || '',
      index:makeIndex(langue,v)
    }));
    return {words,verbs};
  };
  const score = (q,field) => {
    if (!field) return 0;
    if (field===q) return 100;
    if (field.split(' ').includes(q)) return 80;
    if ((' '+field+' ').includes(' '+q+' ')) return 75;
    if (field.startsWith(q)) return 60;
    if (q.length>=2 && field.split(' ').some(word=>word.startsWith(q))) return 50;
    return 0;
  };
  const ranking = (q,fields) => fields.reduce((best,f)=>Math.max(best,score(q,clean(f))),0);
  const search = (data,input,language='all') => {
    const q=clean(input);
    if (!q) return {words:[],verbs:[]};
    const langs = ['fr','dz','ar'].includes(language) ? [language] : ['fr','dz','ar'];
    const words=data.words.map((item,index)=>{
      let rank=0, context=false;
      for (const l of langs) {
        const primary=ranking(q,l==='dz' ? [item.dz,...item.aliases] : [item[l]]);
        // Context-only variants are searchable, but never indexed as synonyms of a bare word.
        // Match a complete word/phrase in the contextual string, below lexical hits.
        const secondary=l==='dz' ? Math.min(70,ranking(q,item.contextAliases)) : 0;
        if(primary>rank){rank=primary;context=false;}
        if(secondary>rank){rank=secondary;context=true;}
      }
      return {item,rank,index,context};
    }).filter(x=>x.rank).sort((a,b)=>b.rank-a.rank || a.index-b.index)
      .map(x=>({...x.item,contextMatch:x.context}));
    const verbs=data.verbs.map((item,index)=>{
      let rank=0,match=null;
      for (const l of langs){
        const primary=ranking(q,l==='dz' ? [item.dz,item.id] : [item[l]]);
        if(primary>rank){rank=primary;match=null}
        const exact=item.index[l].get(q);
        if(exact && primary<100 && rank<100){rank=100;match=exact;continue}
        if(rank===100)continue;
        // The entire indexed expression must match exactly to select a specific conjugation.
        // Prefix / partial matches still locate the verb without claiming a particular form.
        for(const field of item.index[l].keys())rank=Math.max(rank,Math.min(70,score(q,field)));
      }
      return {item,rank,index,match};
    }).filter(x=>x.rank).sort((a,b)=>b.rank-a.rank || a.index-b.index)
      .map(x=>({...x.item,match:x.match}));
    return {words,verbs};
  };
  return {clean,build,search,table,times,labels,order,canShow};
})();
if (typeof module !== 'undefined') module.exports=WahReference;
