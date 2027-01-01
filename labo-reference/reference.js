// Référence de consultation : ne réutilise pas la logique permissive du correcteur.
const WahReference = (() => {
  const clean = s => String(s ?? '').toLowerCase().normalize('NFD')
    .replace(/[\u0300-\u036f\u064b-\u065f\u0670]/g, '')
    .replace(/œ/g, 'oe').replace(/æ/g, 'ae').replace(/ـ/g, '').replace(/[’‘']/g, ' ')
    .replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const build = (course, themes, langue) => {
    const words = [];
    // Une ligne par source : deux sens ou graphies identiques ne sont jamais fusionnés
    // en variantes régionales sans preuve.
    for (const unit of course) for (const lesson of unit.l) for (const w of lesson.w) {
      words.push({ dz: w[0], ar: w[1], fr: w[2], region: w[3] || null,
        source: unit.t + ' · ' + lesson.t, kind: 'cours', aliases: w[4] ? [w[4]] : [] });
    }
    for (const theme of themes) for (const w of theme.mots) {
      words.push({ dz: w[0], ar: w[1], fr: w[2], region: null,
        source: 'Thème · ' + theme.t, kind: 'theme', aliases: [],
        example: w[3] && w[4] && w[5] ? { dz: w[3], ar: w[4], fr: w[5] } : null });
    }
    const verbs = Object.values(langue.V).map(v => ({
      id: v.id, fr: v.fr.inf, dz: v.past[3], ar: v.pastA[3], status: v.sur,
      forms: [...v.pres, ...v.past, ...v.presA, ...v.pastA, ...(v.imp || []), ...(v.impA || [])]
    }));
    return { words, verbs };
  };
  const ranking = (q, fields) => {
    let best = 0;
    for (const field of fields.map(clean)) {
      if (!field) continue;
      if (field === q) best = Math.max(best, 100);
      else if (field.split(' ').includes(q)) best = Math.max(best, 80);
      else if ((' ' + field + ' ').includes(' ' + q + ' ')) best = Math.max(best, 75);
      else if (field.startsWith(q)) best = Math.max(best, 60);
      else if (q.length >= 2 && field.split(' ').some(word => word.startsWith(q))) best = Math.max(best, 50);
    }
    return best;
  };
  const search = (data, input, language = 'all') => {
    const q = clean(input);
    if (!q) return { words: [], verbs: [] };
    const f = w => language === 'fr' ? [w.fr] : language === 'ar' ? [w.ar] :
      language === 'dz' ? [w.dz, ...(w.aliases || [])] :
      [w.fr, w.dz, w.ar, ...(w.aliases || [])];
    const rank = (items, fields) => items.map((item, index) => ({ item, index, rank: ranking(q, fields(item)) }))
      .filter(x => x.rank).sort((a, b) => b.rank - a.rank || a.index - b.index).map(x => x.item);
    return { words: rank(data.words, f), verbs: rank(data.verbs, v => {
      const forms = v.forms.filter(x => language === 'all' || (language === 'ar' ? /\p{Script=Arabic}/u.test(x) : language === 'dz' && !/\p{Script=Arabic}/u.test(x)));
      return language === 'fr' ? [v.fr] : language === 'ar' ? [v.ar, ...forms] :
        language === 'dz' ? [v.dz, v.id, ...forms] : [v.fr, v.dz, v.ar, v.id, ...forms];
    }) };
  };
  // On ne fabrique pas un temps supplémentaire : seules les formes du moteur sont affichées.
  const table = (langue, id, tense) => {
    if (!Object.hasOwn(langue.V, id) || !['pres', 'past', 'fut'].includes(tense)) return [];
    return langue.PERS.map((person, p) => {
      const r = langue.phrase({ v: id, p, t: tense, c: 99 });
      return { person, fr: r.fr, dz: r.dz[0], ar: r.ar };
    });
  };
  return { clean, build, search, table };
})();
if (typeof module !== 'undefined') module.exports = WahReference;
