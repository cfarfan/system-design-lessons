#!/usr/bin/env node
// Validates lesson files: run `node scripts/validate.js [course]` from the repo root (no course: every course).
// Checks ids, references, canvas bounds, box overlaps, quiz answers and readMore URLs, in English and every translation.
const fs = require('fs'), path = require('path'), vm = require('vm');
const { root, site, forEachCourse } = require('./course');
const id = process.argv[2];
if (!id) forEachCourse(__filename);                         // runs this script once per course, then exits
if (!site().courses.some(c => c.id === id)) { console.error(`unknown course "${id}"; see courses/index.js`); process.exit(2); }
const dir = path.join(root, 'courses', id);
const ctx = {}; ctx.window = ctx; vm.createContext(ctx);   // lesson files and i18n files use window.* and bare globals
for (const f of ['layout.js', 'i18n/core.js', 'i18n/ui.js', `courses/${id}/course.js`, `courses/${id}/ui.js`, `courses/${id}/roadmap.js`])
  vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx, { filename: f });
ctx.window.LESSONS = [];
const files = ctx.FR_I18N.courseFiles(ctx.COURSE, 'en').map(f => `courses/${id}/${f}`);
let errors = 0, warnings = 0;
const err = (l, m) => { errors++; console.log(`ERROR  ${l}: ${m}`); };
const warn = (l, m) => { warnings++; console.log(`warn   ${l}: ${m}`); };
for (const f of files) {
  const before = ctx.window.LESSONS.length;
  try { vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx, { filename: f }); }
  catch (e) { err(f, 'does not load: ' + e.message); continue; }
  const want = parseInt(f.match(/step(\d+)/)[1], 10);
  ctx.window.LESSONS.slice(before).forEach(l => { if (l.step !== want) err(l.id, `step ${l.step} is in ${f}`); });
}
const steps = ctx.window.ROADMAP.steps;
// allowed readMore targets: every reading-list link plus links written inside the step intros
const urls = new Set([...steps.flatMap(s => s.links.map(k => k.url)),
  ...steps.flatMap(s => s.intro.flatMap(t => [...t.matchAll(/\((https?:[^)]+)\)/g)].map(m => m[1])))]);
const ids = new Set();
function check(lessons, lang) {
for (const l of lessons) {
  const id = (lang === 'en' ? '' : `[${lang}] `) + (l.id || '(no id)');
  if (!/^[a-z0-9-]+$/.test(l.id || '')) err(id, 'id must be kebab-case');
  if (ids.has(id)) err(id, 'duplicate id'); ids.add(id);
  for (const k of ['title', 'summary', 'steps', 'nodes']) if (!l[k]) err(id, `missing ${k}`);
  if (!l.steps || !l.nodes) continue;
  if (l.steps.length < 3) warn(id, `only ${l.steps.length} steps`);
  const W = l.width || 960, H = l.height || 540;
  const nodes = new Map(), edges = new Map();
  for (const n of l.nodes) {
    if (nodes.has(n.id)) err(id, `duplicate node ${n.id}`);
    const w = n.w || 150, subs = [n.sub || '', ...l.steps.map(s => (s.subs || {})[n.id]).filter(Boolean)];
    const h = ctx.window.FRLayout.height(n, subs);   // same sizing as the app
    nodes.set(n.id, { ...n, w, h });
    if (n.x - w / 2 < 10 || n.x + w / 2 > W - 10 || n.y - h / 2 < 10 || n.y + h / 2 > H - 10) err(id, `node ${n.id} outside the ${W}×${H} canvas (box ${n.x - w / 2 | 0},${n.y - h / 2 | 0} → ${n.x + w / 2 | 0},${n.y + h / 2 | 0})`);
  }
  const vis = (d, i) => (d.appear ?? 0) <= i && (d.hide == null || i < d.hide);
  const arr = [...nodes.values()];
  for (let a = 0; a < arr.length; a++) for (let b = a + 1; b < arr.length; b++) {
    const A = arr[a], B = arr[b];
    const together = l.steps.some((_, i) => vis(A, i) && vis(B, i));
    if (together && Math.abs(A.x - B.x) < (A.w + B.w) / 2 + 12 && Math.abs(A.y - B.y) < (A.h + B.h) / 2 + 12 + 9) err(id, `nodes ${A.id} and ${B.id} overlap or touch`);
  }
  for (const e of l.edges || []) {
    if (edges.has(e.id)) err(id, `duplicate edge ${e.id}`); edges.set(e.id, e);
    if (!nodes.has(e.from) || !nodes.has(e.to)) err(id, `edge ${e.id} refers to unknown node`);
  }
  const groupIds = new Set((l.groups || []).map(g => g.id));
  (l.groups || []).forEach(g => { if (g.x < 0 || g.y < 0 || g.x + g.w > W || g.y + g.h > H) err(id, `group ${g.id} outside canvas`); });
  l.steps.forEach((s, i) => {
    const where = `${id} step ${i + 1}`;
    if (!s.title || !s.text) err(where, 'missing title or text');
    for (const f of s.focus || []) if (!nodes.has(f) && !edges.has(f) && !groupIds.has(f)) err(where, `focus on unknown ${f}`);
    for (const f of s.flows || []) {
      const e = edges.get(f.edge);
      if (!e) { err(where, `flow on unknown edge ${f.edge}`); continue; }
      if (!vis(e, i) || !vis(nodes.get(e.from) || {}, i) || !vis(nodes.get(e.to) || {}, i)) err(where, `flow on edge ${f.edge} that is not visible yet`);
    }
    for (const k of Object.keys(s.states || {})) if (!nodes.has(k)) err(where, `state on unknown node ${k}`);
    for (const [k, v] of Object.entries(s.states || {})) for (const x of [].concat(v)) if (!['good', 'bad', 'warn', 'pulse'].includes(x)) err(where, `state "${x}" on ${k} is not one of good, bad, warn, pulse`);
    for (const k of Object.keys(s.subs || {})) if (!nodes.has(k)) err(where, `subs on unknown node ${k}`);
    for (const k of Object.keys(s.labels || {})) if (!edges.has(k)) err(where, `label on unknown edge ${k}`);
    for (const c of [].concat(s.callout || [])) if (!nodes.has(c.node)) err(where, `callout on unknown node ${c.node}`);
    for (const f of s.focus || []) if (nodes.has(f) && !vis(nodes.get(f), i)) warn(where, `focus on hidden node ${f}`);
  });
  if (l.code) {                                   // code panel: every tag a step lights exists in every language
    const tags = {};
    for (const [k, src] of Object.entries(l.code)) {
      if (!['py', 'ts', 'js', 'java'].includes(k)) err(id, `unknown code language ${k}`);
      tags[k] = new Set(String(src).split('\n').flatMap(x => { const m = x.match(/\s*(?:#|\/\/)@([\w,-]+)\s*$/); return m ? m[1].split(',') : []; }));
    }
    for (const k of ['py', 'ts', 'js', 'java']) if (!l.code[k]) warn(id, `no ${k} code`);
    l.steps.forEach((s, i) => { for (const tg of [].concat(s.code || [])) for (const k of Object.keys(tags)) if (!tags[k].has(tg)) err(`${id} step ${i + 1}`, `code tag "${tg}" not in the ${k} code`); });
  }
  for (const q of l.quiz || []) if (!(q.answer >= 0 && q.answer < q.options.length)) err(id, `quiz answer out of range: ${q.q}`);
  if (!(l.quiz || []).length) warn(id, 'no quiz');
  for (const r of l.readMore || []) if (!urls.has(r.url)) warn(id, `readMore URL not in the roadmap: ${r.url}`);
}
}
check(ctx.window.LESSONS, 'en');
// every translation: same checks on the translated text (box sizes and overlaps change with longer or wider text)
const I = ctx.window.FR_I18N;
for (const { code } of I.LANGS) {
  const tdir = path.join(dir, 'i18n', code);
  if (code === 'en' || !fs.existsSync(tdir)) continue;
  I.lessons = {}; I.lang = code;
  for (const f of fs.readdirSync(tdir).filter(f => /^step\d+\.js$/.test(f))) {
    try { vm.runInContext(fs.readFileSync(path.join(tdir, f), 'utf8'), ctx, { filename: `${code}/${f}` }); }
    catch (e) { err(`${code}/${f}`, 'does not load: ' + e.message); }
  }
  check(ctx.window.LESSONS.map(l => I.applyLesson(JSON.parse(JSON.stringify(l)), I.lessons[l.id])), code);
}
I.lang = 'en';
const per = steps.map(s => `${s.number}:${ctx.window.LESSONS.filter(l => l.step === s.number).length}`).join(' ');
console.log(`\n${id}: ${ctx.window.LESSONS.length} lessons (${per}) · ${errors} errors · ${warnings} warnings`);
process.exit(errors ? 1 : 0);
