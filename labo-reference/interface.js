(() => {
  const data = WahReference.build(COURSE, THEMES, WahLangue);
  const el = id => document.getElementById(id);
  const add = (parent, tag, contents, attrs = {}) => {
    const n = document.createElement(tag); n.textContent = contents;
    Object.entries(attrs).forEach(([k, v]) => n.setAttribute(k, v)); parent.append(n); return n;
  };
  let limit = 20;
  const renderForms = () => {
    const body = el('forms'); body.replaceChildren();
    for (const r of WahReference.table(WahLangue, el('verb').value, el('tense').value)) {
      const row = add(body, 'tr', '');
      for (const field of ['person', 'fr', 'dz', 'ar']) add(row, 'td', r[field], field === 'ar' ? { dir: 'rtl', lang: 'ar' } : {});
    }
  };
  const renderSearch = () => {
    const words = el('words'), verbs = el('verbs'), input = el('query').value;
    words.replaceChildren(); verbs.replaceChildren();
    const matches = WahReference.search(data, input, el('lang').value);
    const n = matches.words.length, v = matches.verbs.length;
    el('status').textContent = !WahReference.clean(input) ? 'Saisis un mot ou une expression.' :
      n + v === 0 ? 'Aucun résultat dans le corpus actuel. Essaie une autre graphie.' : n + ' entrées de vocabulaire · ' + v + ' verbes';
    for (const word of matches.verbs) {
      const b = add(verbs, 'button', 'Conjuguer : ' + word.fr, { type: 'button' });
      b.addEventListener('click', () => { el('verb').value = word.id; renderForms(); el('verb').focus(); });
    }
    for (const w of matches.words.slice(0, limit)) {
      const entry = add(words, 'article', '', { class: 'entry' });
      add(entry, 'h3', w.dz);
      add(entry, 'p', w.ar, { class: 'ar', dir: 'rtl', lang: 'ar' });
      add(entry, 'p', w.fr);
      const region = w.region === 'M' ? 'Mosta (annotation du cours)' : w.region === 'O' ? 'Oran (annotation du cours)' : 'Région non précisée';
      add(entry, 'small', w.source + ' · ' + region);
      if (w.example) {
        const example = add(entry, 'div', '', { class: 'example' });
        add(example, 'p', w.example.dz); add(example, 'p', w.example.ar, { dir: 'rtl', lang: 'ar' }); add(example, 'p', w.example.fr);
      }
    }
    el('more').hidden = n <= limit;
  };
  for (const verb of [...data.verbs].sort((a, b) => a.fr.localeCompare(b.fr, 'fr'))) {
    add(el('verb'), 'option', verb.fr + ' · ' + verb.dz, { value: verb.id });
  }
  for (const id of ['query', 'lang']) el(id).addEventListener(id === 'query' ? 'input' : 'change', () => { limit = 20; renderSearch(); });
  el('more').addEventListener('click', () => { limit += 20; renderSearch(); });
  for (const id of ['verb', 'tense']) el(id).addEventListener('change', renderForms);
  renderForms(); renderSearch();
})();
