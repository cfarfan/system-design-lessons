/* Loader and i18n: picks the course and the language, loads the course's files, and overlays translations
 * on the English content.
 *
 * Course: index.html?course=<id> (ids in courses/index.js), else the first course. Its folder courses/<id>/ holds
 * course.js, ui.js, roadmap.js, lessons/stepNN.js and i18n/<lang>/. English is the source. A translation never
 * copies structure, only text:
 *   i18n/ui.js                          shared interface strings for every language   -> FR_I18N.ui[lang]
 *   courses/<id>/ui.js                  the course's own strings (landing copy, title) -> FR_I18N.courseUi[lang]
 *   courses/<id>/i18n/<lang>/roadmap.js step titles, phases and intros   -> Object.assign(FR_I18N.roadmap, {...})
 *   courses/<id>/i18n/<lang>/stepNN.js  lesson text, keyed by lesson id   -> Object.assign(FR_I18N.lessons, {...})
 * Anything missing falls back to English. See CONTENT.md, "Translations" and "Adding a course".
 */
(function (root) {
  'use strict';
  const LANGS = [
    { code: 'en', name: 'English' },
    { code: 'es', name: 'Español' },
    { code: 'pt-BR', name: 'Português (Brasil)' },
    { code: 'de', name: 'Deutsch' },
    { code: 'fr', name: 'Français' },
    { code: 'it', name: 'Italiano' },
    { code: 'nl', name: 'Nederlands' },
    { code: 'pl', name: 'Polski' },
    { code: 'tr', name: 'Türkçe' },
    { code: 'id', name: 'Bahasa Indonesia' },
    { code: 'vi', name: 'Tiếng Việt' },
    { code: 'el', name: 'Ελληνικά' },
    { code: 'uk', name: 'Українська' },
    { code: 'ru', name: 'Русский' },
    { code: 'ja', name: '日本語' },
  ];

  function pick() {                               // saved choice, else the browser's languages, else English
    let saved = null;
    try { saved = root.localStorage && root.localStorage.getItem('fr.lang'); } catch (e) { /* storage blocked */ }
    if (saved && LANGS.some(l => l.code === saved)) return saved;
    const wanted = (root.navigator && (root.navigator.languages || [root.navigator.language])) || [];
    for (const w of wanted) {
      const lw = String(w).toLowerCase();
      const hit = LANGS.find(l => l.code.toLowerCase() === lw) || LANGS.find(l => l.code.split('-')[0] === lw.split('-')[0]);
      if (hit) return hit.code;
    }
    return 'en';
  }

  const has = v => v != null && v !== '';
  // Overlay a translation on one lesson. Arrays are matched by index, nodes/edges/groups by id.
  function applyLesson(l, tr) {
    if (!tr) return l;
    if (has(tr.title)) l.title = tr.title;
    if (has(tr.summary)) l.summary = tr.summary;
    (l.nodes || []).forEach(n => {
      const t = (tr.nodes || {})[n.id]; if (!t) return;
      if (has(t.label)) n.label = t.label;
      if (has(t.sub)) n.sub = t.sub;
      if (has(t.tag)) n.tag = t.tag;
    });
    (l.edges || []).forEach(e => { const t = (tr.edges || {})[e.id]; if (has(t)) e.label = t; });
    (l.groups || []).forEach(g => { const t = (tr.groups || {})[g.id]; if (has(t)) g.label = t; });
    (l.steps || []).forEach((s, i) => {
      const t = (tr.steps || [])[i]; if (!t) return;
      for (const k of ['title', 'text', 'takeaway']) if (has(t[k])) s[k] = t[k];
      for (const k of ['subs', 'labels']) if (s[k] && t[k]) for (const id of Object.keys(s[k])) if (has(t[k][id])) s[k][id] = t[k][id];
      if (s.metrics && t.metrics) s.metrics.forEach((m, k) => { const x = t.metrics[k]; if (x) { if (has(x.label)) m.label = x.label; if (has(x.value)) m.value = x.value; } });
      if (s.flows && t.flows) s.flows.forEach((f, k) => { if (has(t.flows[k])) f.label = t.flows[k]; });
      if (s.callout && has(t.callout)) {
        const cs = [].concat(s.callout), ts = [].concat(t.callout);
        cs.forEach((c, k) => { if (has(ts[k])) c.text = ts[k]; });
      }
    });
    (l.quiz || []).forEach((q, i) => {
      const t = (tr.quiz || [])[i]; if (!t) return;
      if (has(t.q)) q.q = t.q;
      if (has(t.why)) q.why = t.why;
      if (Array.isArray(t.options) && t.options.length === q.options.length) q.options = t.options.slice();
    });
    return l;
  }
  // The English text a translator works from: same shape as a translation.
  function extractLesson(l) {
    const o = { title: l.title, summary: l.summary || '' };
    o.nodes = {}; (l.nodes || []).forEach(n => { const x = { label: n.label }; if (n.sub) x.sub = n.sub; if (n.tag) x.tag = n.tag; o.nodes[n.id] = x; });
    o.edges = {}; (l.edges || []).forEach(e => { if (e.label) o.edges[e.id] = e.label; });
    if ((l.groups || []).length) { o.groups = {}; l.groups.forEach(g => { if (g.label) o.groups[g.id] = g.label; }); }
    o.steps = (l.steps || []).map(s => {
      const x = { title: s.title, text: s.text };
      if (s.takeaway) x.takeaway = s.takeaway;
      if (s.subs && Object.keys(s.subs).length) x.subs = { ...s.subs };
      if (s.labels && Object.keys(s.labels).length) x.labels = { ...s.labels };
      if (s.metrics && s.metrics.length) x.metrics = s.metrics.map(m => ({ label: m.label, value: m.value }));
      if (s.flows && s.flows.some(f => f.label)) x.flows = s.flows.map(f => f.label || null);
      if (s.callout) x.callout = Array.isArray(s.callout) ? s.callout.map(c => c.text) : s.callout.text;
      return x;
    });
    if ((l.quiz || []).length) o.quiz = l.quiz.map(q => ({ q: q.q, options: q.options.slice(), why: q.why || '' }));
    return o;
  }
  function applyRoadmap(R, tr) {
    if (!tr) return R;
    (R.steps || []).forEach(s => {
      const t = (tr.steps || {})[s.id]; if (!t) return;
      if (has(t.title)) s.title = t.title;
      if (has(t.phase)) s.phase = t.phase;
      if (Array.isArray(t.intro) && t.intro.length === s.intro.length) s.intro = t.intro.slice();
    });
    return R;
  }
  function extractRoadmap(R) {
    const o = { steps: {} };
    R.steps.forEach(s => { o.steps[s.id] = { title: s.title, phase: s.phase, intro: s.intro.slice() }; });
    return o;
  }

  const I = root.FR_I18N = { LANGS, ui: {}, courseUi: {}, roadmap: {}, lessons: {}, applyLesson, extractLesson, applyRoadmap, extractRoadmap };
  I.lang = root.document ? pick() : 'en';

  // translate an interface string: t('key', {n: 3}); plural keys are objects {one, other}
  I.t = function (key, vars) {
    const look = [I.courseUi[I.lang], I.ui[I.lang], I.courseUi.en, I.ui.en];   // course text first, then shared
    const tab = look.find(x => x && key in x);
    let s = tab ? tab[key] : key;
    if (s && typeof s === 'object') {
      const form = new Intl.PluralRules(I.lang).select(vars && vars.n != null ? vars.n : 1);
      s = s[form] || s.other;
    }
    return String(s).replace(/\{(\w+)\}/g, (m, k) => (vars && k in vars ? vars[k] : m));
  };

  // Which course: ?course=<id>, else the first one listed in courses/index.js.
  I.pickCourse = function (site, search) {
    const ids = ((site && site.courses) || []).map(c => c.id);
    let want = null;
    try { want = new URLSearchParams(search || '').get('course'); } catch (e) { /* old browser */ }
    return ids.includes(want) ? want : ids[0];
  };
  // The files of a course, in load order. lang 'en' (or a language the course has no translation for) loads English only.
  I.courseFiles = function (course, lang) {
    const step = n => 'step' + String(n).padStart(2, '0') + '.js';
    const files = [];
    for (let n = 0; n < course.stepFiles; n++) files.push('lessons/' + step(n));
    if (lang !== 'en' && (course.translations || []).includes(lang)) {
      files.push('i18n/' + lang + '/roadmap.js');
      for (let n = 0; n < course.stepFiles; n++) files.push('i18n/' + lang + '/' + step(n));
    }
    return files;
  };

  // In the browser, load the course now, in order, before the app runs: course.js first (it says how many
  // lesson files there are), then the rest from a second write once course.js has run.
  if (root.document) {
    I.course = I.pickCourse(root.FR_SITE, root.location && root.location.search);
    I.base = 'courses/' + I.course + '/';
    root.LESSONS = [];
    const tag = src => '<script src="' + I.base + src + '"><\/script>';
    I.loadCourse = function () {
      root.document.write(I.courseFiles(root.COURSE, I.lang).map(tag).join(''));
    };
    root.document.write(['course.js', 'ui.js', 'roadmap.js'].map(tag).join('') + '<script>FR_I18N.loadCourse()<\/script>');
  }
  if (root.document) root.document.documentElement.lang = I.lang;
})(typeof window !== 'undefined' ? window : globalThis);
