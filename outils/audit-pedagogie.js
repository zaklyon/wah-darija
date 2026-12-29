// Mission Monstro : module autonome d'audit, sans aucun changement de l'application.
const CODES = ['choix-insuffisants', 'nombre-bonnes', 'doublon', 'correction-incoherente', 'distracteur-lointain', 'longueur-indice'];

function normaliser(texte) {
  if (typeof texte !== 'string') return '';
  return texte
    .normalize('NFC')
    .toLowerCase()
    .replace(/[\p{P}\p{S}]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function levenshtein(a, b) {
  const m = a.length, n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)
      );
    }
  }
  return dp[m][n];
}

function validerOption(opt) {
  if (typeof opt !== 'object' || opt === null) return false;
  if (typeof opt.texte !== 'string' || opt.texte.trim() === '') return false;
  if (typeof opt.juste !== 'boolean') return false;
  if (typeof opt.acceptee !== 'boolean') return false;
  return true;
}

function validerQuestion(q) {
  if (typeof q !== 'object' || q === null) return false;
  if (typeof q.id !== 'string' || q.id.trim() === '') return false;
  if (typeof q.lecon !== 'string' || q.lecon.trim() === '') return false;
  if (typeof q.palier !== 'number' || !Number.isInteger(q.palier) || q.palier < 0 || q.palier > 5) return false;
  if (q.forme !== 'qcm' && q.forme !== 'libre') return false;
  if (q.forme === 'qcm') {
    if (!Array.isArray(q.options)) return false;
    for (const opt of q.options) {
      if (!validerOption(opt)) return false;
    }
  }
  return true;
}

function calculerAlertes(q) {
  const alertes = [];
  if (q.forme !== 'qcm') return alertes;
  const options = q.options;
  const n = options.length;

  if (n < 3) {
    alertes.push('choix-insuffisants');
  }

  const nbBonnes = options.filter(o => o.juste).length;
  if (nbBonnes !== 1) {
    alertes.push('nombre-bonnes');
  }

  const norm = options.map(o => normaliser(o.texte));
  const vus = new Set();
  let doublon = false;
  for (const t of norm) {
    if (vus.has(t)) {
      doublon = true;
      break;
    }
    vus.add(t);
  }
  if (doublon) {
    alertes.push('doublon');
  }

  let incoherente = false;
  for (const o of options) {
    if (o.acceptee !== o.juste) {
      incoherente = true;
      break;
    }
  }
  if (incoherente) {
    alertes.push('correction-incoherente');
  }

  if (nbBonnes === 1) {
    const idxBonne = options.findIndex(o => o.juste);
    const texteBonne = Array.from(norm[idxBonne]);
    let lointain = false;
    for (let i = 0; i < n; i++) {
      if (i === idxBonne) continue;
      const texteMauvaise = Array.from(norm[i]);
      const dist = levenshtein(texteBonne, texteMauvaise);
      const maxLen = Math.max(texteBonne.length, texteMauvaise.length);
      const ratio = maxLen === 0 ? 0 : dist / maxLen;
      if (ratio > 0.6) {
        lointain = true;
        break;
      }
    }
    if (lointain) {
      alertes.push('distracteur-lointain');
    }

    if (n >= 2) {
      const lenBonne = texteBonne.length;
      let plusLong = true;
      let plusCourt = true;
      for (let i = 0; i < n; i++) {
        if (i === idxBonne) continue;
        const lenMauvaise = Array.from(norm[i]).length;
        if (lenBonne < lenMauvaise + 3) plusLong = false;
        if (lenBonne > lenMauvaise - 3) plusCourt = false;
      }
      if (plusLong || plusCourt) {
        alertes.push('longueur-indice');
      }
    }
  }

  return alertes;
}

function analyse(questions) {
  const rapport = {
    total: 0,
    libres: 0,
    qcm: 0,
    invalides: 0,
    parCode: Object.fromEntries(CODES.map(c => [c, 0])),
    groupes: [],
    alertes: []
  };

  if (!Array.isArray(questions)) {
    return rapport;
  }

  const groupesMap = new Map();

  for (const q of questions) {
    if (!validerQuestion(q)) {
      rapport.invalides++;
      continue;
    }

    rapport.total++;
    if (q.forme === 'libre') {
      rapport.libres++;
    } else {
      rapport.qcm++;
    }

    const key = `${q.lecon}|${q.palier}`;
    if (!groupesMap.has(key)) {
      groupesMap.set(key, {
        lecon: q.lecon,
        palier: q.palier,
        total: 0,
        libres: 0,
        qcm: 0,
        parCode: Object.fromEntries(CODES.map(c => [c, 0]))
      });
    }
    const g = groupesMap.get(key);
    g.total++;
    if (q.forme === 'libre') {
      g.libres++;
    } else {
      g.qcm++;
    }

    if (q.forme === 'qcm') {
      const codes = calculerAlertes(q);
      for (const code of codes) {
        rapport.parCode[code]++;
        g.parCode[code]++;
        rapport.alertes.push({
          id: q.id,
          lecon: q.lecon,
          palier: q.palier,
          code: code
        });
      }
    }
  }

  rapport.groupes = Array.from(groupesMap.values()).sort((a, b) => {
    if (a.lecon !== b.lecon) return a.lecon < b.lecon ? -1 : 1;
    return a.palier - b.palier;
  });

  rapport.alertes.sort((a, b) => {
    if (a.id !== b.id) return a.id < b.id ? -1 : 1;
    if (a.lecon !== b.lecon) return a.lecon < b.lecon ? -1 : 1;
    if (a.palier !== b.palier) return a.palier - b.palier;
    return a.code === b.code ? 0 : a.code < b.code ? -1 : 1;
  });

  return rapport;
}

module.exports = { analyse };
