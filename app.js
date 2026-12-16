/* The lesson player: static, offline, step by step. The same engine runs every course.
 * Data: window.FR_SITE (courses/index.js), and for the open course window.COURSE, window.ROADMAP and
 * window.LESSONS, loaded from courses/<id>/ by i18n/core.js. Lesson schema: see CONTENT.md.
 */
(() => {
  'use strict';
  const I = window.FR_I18N, t = I.t;
  const SITE = window.FR_SITE, C = window.COURSE;
  if (C.color) document.documentElement.style.setProperty('--course', C.color);   // the course's own color (also on its hub card)
  const R = I.applyRoadmap(window.ROADMAP, I.lang === 'en' ? null : I.roadmap);
  const L = (window.LESSONS || []).map(l => I.lang === 'en' ? l : I.applyLesson(l, I.lessons[l.id]));
  const $ = (s, el = document) => el.querySelector(s);
  const main = $('#main'), nav = $('#nav'), search = $('#search');
  const SVGNS = 'http://www.w3.org/2000/svg';
  const KIND = {               // stripe color + tag per node kind
    user: ['--info', 'user'], client: ['--info', 'client'], app: ['--accent', 'app'], service: ['--accent', 'service'],
    model: ['--warn', 'model'], agent: ['--accent', 'agent'], tool: ['--good', 'tool'], data: ['--good', 'data'],
    infra: ['--ink-3', 'infra'], external: ['--ink-3', 'external'], metric: ['--info', 'metric'], note: ['--ink-3', ''], cell: ['--ink-3', ''],
    customer: ['--info', 'customer'], human: ['--info', 'human'],
  };
  const TONE = { accent: '--accent', good: '--good', bad: '--bad', info: '--info', warn: '--warn' };

  // ---------- data indexes ----------
  const steps = R.steps;
  const byStep = new Map(steps.map(s => [s.number, []]));
  L.forEach(l => { if (!byStep.has(l.step)) byStep.set(l.step, []); byStep.get(l.step).push(l); });
  const ordered = steps.flatMap(s => byStep.get(s.number));
  const lessonById = new Map(ordered.map(l => [l.id, l]));

  // ---------- storage ----------
  // progress is kept per course (fr.<course>.progress ...); theme and language are shared by all courses
  const KEY = { progress: `fr.${C.id}.progress`, read: `fr.${C.id}.read`, last: `fr.${C.id}.last` };
  if (C.id === SITE.courses[0].id) for (const k of ['progress', 'read', 'last']) {      // progress saved before courses existed
    const old = localStorage.getItem('fr.' + k);
    if (old != null) { if (localStorage.getItem(KEY[k]) == null) localStorage.setItem(KEY[k], old); localStorage.removeItem('fr.' + k); }
  }
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
    set(k, v) { localStorage.setItem(k, JSON.stringify(v)); },
  };
  let progress = store.get(KEY.progress, {});
  const lessonState = id => progress[id] || { seen: -1, done: false };
  function markSeen(l, i) {
    const p = lessonState(l.id);
    p.seen = Math.max(p.seen, i);
    if (i >= l.steps.length - 1) p.done = true;
    progress[l.id] = p; store.set(KEY.progress, progress); store.set(KEY.last, l.id);
  }
  const stepDone = s => { const ls = byStep.get(s.number); return ls.filter(l => lessonState(l.id).done).length; };

  // ---------- helpers ----------
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const md = s => esc(s).replace(/\[([^\]]+)\]\((https?:[^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>')
    .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/`([^`]+)`/g, '<code>$1</code>');
  const para = t => (Array.isArray(t) ? t : [t]).map(p => `<p>${p}</p>`).join(''); // lesson text is trusted, authored HTML
  const css = v => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
  const el = (tag, attrs = {}, parent) => {
    const n = document.createElementNS(SVGNS, tag);
    for (const [k, v] of Object.entries(attrs)) if (v != null) n.setAttribute(k, v);
    if (parent) parent.appendChild(n);
    return n;
  };
  const stepLabel = s => t('step', { n: s.number });

  // ---------- sidebar ----------
  function renderNav(route) {
    const q = search.value.trim().toLowerCase();
    const curStep = route.lesson ? route.lesson.step : route.step ? route.step.number : null;
    let html = '';
    for (const s of steps) {
      const ls = byStep.get(s.number);
      const hits = q ? ls.filter(l => (l.title + ' ' + (l.summary || '') + ' ' + l.steps.map(x => x.title).join(' ')).toLowerCase().includes(q)) : ls;
      const modHit = q && (s.title.toLowerCase().includes(q) || s.links.some(k => k.title.toLowerCase().includes(q)));
      if (q && !hits.length && !modHit) continue;
      const open = q || curStep === s.number;
      html += `<div class="nav-mod"><a href="#/m/${s.id}" class="${route.step && route.step.number === s.number ? 'on' : ''}">
        <span class="num">${String(s.number).padStart(2, '0')}</span><span>${esc(s.title)}</span>
        <span class="cnt">${stepDone(s)}/${ls.length}</span></a>`;
      if (open && hits.length) {
        html += '<ul class="nav-les">' + hits.map(l => {
          const p = lessonState(l.id), cls = p.done ? 'done' : p.seen >= 0 ? 'part' : '';
          const on = route.lesson && route.lesson.id === l.id ? 'on' : '';
          return `<li><a class="${on}" href="#/l/${l.id}/1"><span class="dot ${cls}"></span>${esc(l.title)}</a></li>`;
        }).join('') + '</ul>';
      }
      html += '</div>';
    }
    nav.innerHTML = html || `<p class="empty">${esc(t('nav.empty'))}</p>`;
    const total = ordered.length, done = ordered.filter(l => lessonState(l.id).done).length;
    $('#overall').innerHTML = `${esc(t('overall', { done, total }))}<div class="bar"><i style="width:${total ? done / total * 100 : 0}%"></i></div>`;
    const on = nav.querySelector('.nav-les a.on');
    if (on && !q) on.scrollIntoView({ block: 'nearest' });
  }

  // ---------- views ----------
  // ---------- course home (#/): the course's steps and your progress. The site-wide landing is the hub (FR_SITE.home) ----------
  const landIcon = name => `<svg viewBox="0 0 24 24" aria-hidden="true">${window.ICONS[name] || ''}</svg>`;
  function viewHome() {
    const last = lessonById.get(store.get(KEY.last, null));
    const first = ordered[0];
    const startHref = last ? `#/l/${last.id}/${Math.max(1, lessonState(last.id).seen + 1)}` : first ? `#/l/${first.id}/1` : '#/';
    const startText = last ? t('home.continue', { title: last.title }) : t('land.start');
    const name = (SITE.courses.find(x => x.id === C.id) || {}).name || t('roadmap.name');
    const keys = esc(t('home.keys', { left: '\u0001', right: '\u0002', slash: '\u0003', theme: '\u0004' }))
      .replace('\u0001', '<span class="kbd">←</span>').replace('\u0002', '<span class="kbd">→</span>').replace('\u0003', '<span class="kbd">/</span>')
      .replace('\u0004', '<span class="kbd">Alt+T</span>');
    const roadmapLink = `<a href="${R.source}" target="_blank" rel="noopener">${esc(t('roadmap.name'))}</a>`;
    const total = ordered.length, done = ordered.filter(l => lessonState(l.id).done).length;
    main.innerHTML = `
      <div class="topbar"><div class="crumbs">${SITE.home ? `<a href="${esc(SITE.home)}">${esc(t('land.allCourses'))}</a> / ` : ''}${esc(name)}</div>${topTools()}</div>
      <section class="course-head">
        <span class="chip phase">${esc(t('land.kicker', { n: total }))}</span>
        <h1>${esc(t('land.title'))}</h1>
        <p class="lede">${esc(t('land.lede', { n: total, steps: steps.length }))}</p>
        <div class="cta"><a class="btn primary" href="${startHref}">${esc(startText)}</a>
          <span class="course-progress">${esc(t('overall', { done, total }))}<span class="bar"><i style="width:${total ? done / total * 100 : 0}%"></i></span></span></div>
      </section>
      <h2>${esc(t('land.steps.title', { n: steps.length }))}</h2>
      <p class="lede">${esc(t('land.steps.lede'))}</p>
      <div class="grid step-grid">${steps.map(s => {
        const ls = byStep.get(s.number), d = stepDone(s), pct = ls.length ? d / ls.length * 100 : 0;
        return `<a class="card ${ls.length && d === ls.length ? 'done' : ''}" href="#/m/${s.id}">
          <div class="card-top"><span class="num">${String(s.number).padStart(2, '0')} · ${esc(s.phase)}</span><span class="ic">${landIcon((C.stepIcons || [])[s.number] || 'book')}</span></div>
          <h3>${esc(s.title)}</h3>
          <p>${esc(t('n.lessons', { n: ls.length }))}</p>
          <span class="bar" aria-label="${esc(t('land.done', { d, n: ls.length }))}"><i style="width:${pct}%"></i></span></a>`;
      }).join('')}</div>
      <footer class="course-foot">
        <p>${keys}</p>
        <p>${esc(t('land.credit', { roadmap: '\u0000' })).replace('\u0000', roadmapLink)}</p>
        ${reportRow()}
      </footer>`;
  }
  // Calls fn(now) about fps times a second, lined up with display frames, and asks for no frames in between: a
  // requestAnimationFrame loop that skips frames still wakes the page at the display's full rate. Returns a stop function.
  function throttledLoop(fps, fn) {
    const gap = 1000 / fps;
    let last = 0, early = 0, timer = 0, raf = 0, live = true;
    const frame = () => {
      raf = 0;
      const now = performance.now();
      if (last) early = Math.min(gap / 2, Math.max(0, early + (now - last - gap) / 2));   // frames came late: ask earlier
      last = now;
      fn(now);
      if (live) timer = setTimeout(() => { timer = 0; raf = requestAnimationFrame(frame); }, gap - 1 - early);
    };
    raf = requestAnimationFrame(frame);
    return () => { live = false; cancelAnimationFrame(raf); clearTimeout(timer); };
  }
  document.addEventListener('visibilitychange', syncFlows);

  // course, language and theme pickers: the landing nav and the top bar of every other page share them
  function pickers() {
    return `${SITE.courses.length > 1 ? `<label><span class="sr-only">${esc(t('course'))}</span><select class="pick-course">${SITE.courses.map(x =>
        `<option value="${x.id}" ${x.id === C.id ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></label>` : ''}
      <label><span class="sr-only">${esc(t('language'))}</span><select class="pick-lang">${I.LANGS.map(x =>
        `<option value="${x.code}" ${x.code === I.lang ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></label>
      <button type="button" class="lghost pick-theme" title="${esc(t('theme.hint'))}">${landIcon('bulb')}<span>${esc(themeName(currentTheme()))}</span></button>`;
  }
  const topTools = () => `<div class="top-tools"><a class="lghost" href="${R.source}" target="_blank" rel="noopener">${esc(t('roadmap.name'))} ↗</a>${pickers()}</div>`;
  document.addEventListener('change', e => {
    if (e.target.matches('.pick-lang')) { localStorage.setItem('fr.lang', e.target.value); location.reload(); }
    if (e.target.matches('.pick-course')) location.href = `?course=${encodeURIComponent(e.target.value)}#/`;
  });
  document.addEventListener('click', e => { if (e.target.closest('.pick-theme')) cycleTheme(1); });

  // ---------- report a problem: a short form that opens a prefilled GitHub issue (no account data passes through here) ----------
  const REPORT = [  // kind → issue form in .github/ISSUE_TEMPLATE, and the English title prefix the maintainer sees
    { k: 'data', form: 'report-data.yml', tag: 'Wrong info' },
    { k: 'translation', form: 'report-translation.yml', tag: 'Translation' },
    { k: 'display', form: 'report-display.yml', tag: 'Display' },
    { k: 'other', form: 'report-other.yml', tag: 'Report' },
  ];
  const reportRow = () => '';
  if (SITE.issues && !document.querySelector('.report-fab')) {
    const fab = document.createElement('button');
    fab.type = 'button';
    fab.className = 'report-fab report-open';
    fab.setAttribute('aria-label', t('report.link'));
    fab.title = t('report.link');
    fab.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg><span>${esc(t('report.link'))}</span>`;
    document.body.appendChild(fab);
  }
  function reportWhere() {                       // what the maintainer needs to find the spot: ids, not translated titles
    const h = location.hash.replace(/^#\/?/, '').split('/');
    if (h[0] === 'l' && current) return `${C.id} · step ${current.l.step} · lesson ${current.l.id} · lesson step ${current.i + 1}`;
    if (h[0] === 'm') return `${C.id} · ${h[1]}`;
    return `${C.id} · home`;
  }
  function openReport() {
    let dlg = document.querySelector('.report-dlg');
    if (!dlg) {
      dlg = document.createElement('dialog');
      dlg.className = 'report-dlg';
      dlg.innerHTML = `<form method="dialog">
        <h2>${esc(t('report.title'))}</h2>
        <fieldset><legend>${esc(t('report.kind'))}</legend>${REPORT.map((r, n) =>
          `<label><input type="radio" name="kind" value="${r.k}" ${n ? '' : 'checked'}> ${esc(t('report.kind.' + r.k))}</label>`).join('')}</fieldset>
        <label class="report-details">${esc(t('report.details'))}
          <textarea name="details" rows="5" maxlength="3000" placeholder="${esc(t('report.placeholder'))}"></textarea></label>
        <p class="report-note">${esc(t('report.note'))}</p>
        <div class="controls"><button class="btn" value="cancel">${esc(t('report.cancel'))}</button><span class="spacer"></span>
          <button class="btn primary" value="send">${esc(t('report.send'))}</button></div></form>`;
      document.body.appendChild(dlg);
      dlg.addEventListener('close', () => {
        if (dlg.returnValue !== 'send') return;
        const f = dlg.querySelector('form'), r = REPORT.find(x => x.k === f.kind.value) || REPORT[3];
        const page = (main.querySelector('h1')?.textContent || SITE.name).trim().slice(0, 120);
        const lang = I.LANGS.find(x => x.code === I.lang);
        const q = new URLSearchParams({
          template: r.form, title: `[${r.tag}] ${page}`, page: location.href, where: reportWhere(),
          language: `${lang ? lang.name : I.lang} (${I.lang})`, details: f.details.value.trim(),
        });
        window.open(`${SITE.issues}?${q}`, '_blank', 'noopener');
        f.details.value = '';
      });
    }
    dlg.returnValue = '';
    dlg.showModal();
  }
  document.addEventListener('click', e => { if (e.target.closest('.report-open')) openReport(); });

  function viewStep(s) {
    const ls = byStep.get(s.number);
    main.innerHTML = `
      <div class="topbar"><div class="crumbs"><a href="#/">${esc(t('crumbs.home'))}</a> / ${stepLabel(s)}</div>${topTools()}</div>
      <h1>${stepLabel(s)}: ${esc(s.title)}</h1>
      <p><span class="chip phase">${esc(s.phase)}</span><span class="chip">${esc(t('n.lessons', { n: ls.length }))}</span></p>
      <div class="intro">${s.intro.filter(x => !x.startsWith('•')).map(x => `<p>${md(x)}</p>`).join('')}
        ${s.intro.some(x => x.startsWith('•')) ? '<ul>' + s.intro.filter(x => x.startsWith('•')).map(x => `<li>${md(x.slice(2))}</li>`).join('') + '</ul>' : ''}</div>
      <h2>${esc(t('step.lessons'))}</h2>
      ${ls.length ? `<ol class="lesson-list">${ls.map((l, i) => {
        const p = lessonState(l.id), cls = p.done ? 'done' : p.seen >= 0 ? 'part' : '';
        return `<li><a href="#/l/${l.id}/1"><span class="dot ${cls}"></span><span><b>${i + 1}. ${esc(l.title)}</b>
          <small>${esc(l.summary || '')} · ${esc(t('n.steps', { n: l.steps.length }))}</small></span></a></li>`;
      }).join('')}</ol>` : `<p class="empty">${esc(t('step.noLessons'))}</p>`}
      ${s.links.length ? `<details class="deeper"><summary>${esc(t('more.title'))} · ${esc(t('n.readings', { n: s.links.length }))}</summary>
      <p class="lede">${esc(t('step.readingNote'))}</p>
      <ul class="reading">${s.links.map(k => `<li><a href="${esc(k.url)}" target="_blank" rel="noopener">${esc(k.title)}</a>${k.video ? `<span class="vid">${esc(t('video'))}</span>` : ''}</li>`).join('')}</ul></details>` : ''}
      ${reportRow()}`;
  }

  // ---------- diagram ----------
  let anim = null, paused = false, stageSeen = true, stageIO = null;
  const DEPTH = 9;                               // slab thickness of a node, in diagram units

  const UI = {
    replay: 'M4 12a8 8 0 1 0 2.6-5.9M4 4v4.5h4.5',
    pause: 'M8 5v14M16 5v14',
    play: 'M7 4.5l12 7.5-12 7.5z',
    full: 'M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7',
  };
  const svgIcon = (d, size = 16) => `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
  function pill(parent, cls) {                    // outlined label; setPill() sizes it to its text
    const g = el('g', { class: 'pill ' + (cls || '') }, parent);
    el('rect', { class: 'pill-shadow', rx: 11, height: 22 }, g);
    el('rect', { class: 'pill-box', rx: 11, height: 22 }, g);
    el('text', { 'text-anchor': 'middle', y: 4 }, g);
    return g;
  }
  function setPill(g, text) {
    const t = g.querySelector('text'), w = FRLayout.width(text || '') * 6.7 + 20;
    t.textContent = text || '';
    g.dataset.w = w;
    g.style.display = text ? '' : 'none';
    g.querySelectorAll('rect').forEach((r, k) => { r.setAttribute('width', w); r.setAttribute('x', -w / 2 + (k ? 0 : 2)); r.setAttribute('y', k ? -11 : -8); });
  }
  function geometry(l) {
    const nodes = new Map();
    (l.nodes || []).forEach(n => {
      const subs = [n.sub || '', ...(l.steps || []).map(s => (s.subs || {})[n.id]).filter(Boolean)];
      nodes.set(n.id, { w: 150, ...n, h: FRLayout.height(n, subs) });
    });
    return nodes;
  }
  function borderPoint(n, tx, ty) {          // where the ray from n's center toward (tx,ty) leaves its box
    const dx = tx - n.x, dy = ty - n.y;
    if (!dx && !dy) return [n.x, n.y];
    const below = dy > 0 && n.kind !== 'note' ? DEPTH : 0;   // arrows from below stop at the slab's side, not its top
    const sx = (n.w / 2 + 5) / Math.abs(dx || 1e-9), sy = (n.h / 2 + below + 5) / Math.abs(dy || 1e-9);
    const s = Math.min(sx, sy);
    return [n.x + dx * s, n.y + dy * s];
  }
  function edgePath(e, nodes) {
    const a = nodes.get(e.from), b = nodes.get(e.to);
    if (!a || !b) { console.warn('edge with unknown node', e); return null; }
    const bend = e.bend || 0;
    const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    const cx = mx + (-(b.y - a.y) / len) * bend, cy = my + ((b.x - a.x) / len) * bend;
    const [x1, y1] = borderPoint(a, bend ? cx : b.x, bend ? cy : b.y);
    const [x2, y2] = borderPoint(b, bend ? cx : a.x, bend ? cy : a.y);
    const d = bend ? `M${x1},${y1} Q${cx},${cy} ${x2},${y2}` : `M${x1},${y1} L${x2},${y2}`;
    const lx = bend ? (x1 + 2 * cx + x2) / 4 : (x1 + x2) / 2, ly = bend ? (y1 + 2 * cy + y2) / 4 : (y1 + y2) / 2;
    return { d, lx, ly };
  }
  const wrap = FRLayout.wrap;

  function buildDiagram(l) {
    const W = l.width || 960, H = l.height || 540, P = 22;   // padding leaves room for slab depth and icon tiles
    const svg = el('svg', { viewBox: `${-P} ${-P} ${W + 2 * P} ${H + 2 * P}`, role: 'img', 'aria-label': t('diagram.aria', { title: l.title }) });
    const defs = el('defs', {}, svg);
    for (const id of ['arrow', 'arrow-on']) {
      const m = el('marker', { id: `${id}-${l.id}`, viewBox: '0 0 10 10', refX: 8.5, refY: 5, markerWidth: 6.5, markerHeight: 6.5, orient: 'auto-start-reverse' }, defs);
      el('path', { d: 'M0,0.5 L10,5 L0,9.5 L2.5,5 z', class: id === 'arrow' ? 'm-off' : 'm-on' }, m);
    }
    const sheen = el('linearGradient', { id: `sheen-${l.id}`, x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    el('stop', { offset: 0, class: 'sheen-a' }, sheen); el('stop', { offset: .7, class: 'sheen-b' }, sheen);
    const blur = el('filter', { id: `soft-${l.id}`, x: '-30%', y: '-30%', width: '160%', height: '160%' }, defs);
    el('feGaussianBlur', { stdDeviation: 7 }, blur);
    const nodes = geometry(l), parts = { nodes: new Map(), edges: new Map(), groups: new Map(), paths: new Map() };
    const gGroups = el('g', {}, svg), gEdges = el('g', {}, svg), gNodes = el('g', {}, svg), gLabels = el('g', {}, svg);
    // Moving tokens and the callouts above them live in a second, transparent SVG laid exactly over the first and kept
    // in its own compositor layer (styles.css: .d-over). A token step then repaints only that layer, not the page
    // and the whole diagram with its blurred shadows and gradients under it.
    const over = el('svg', { class: 'd-over', viewBox: svg.getAttribute('viewBox'), 'aria-hidden': 'true' });
    const gTokens = el('g', {}, over), gCall = el('g', {}, over);
    const box = document.createElement('div'); box.className = 'diagram'; box.append(svg, over);
    (l.groups || []).forEach(g => {
      const gg = el('g', { class: 'd-group' }, gGroups);
      el('rect', { class: 'side', x: g.x, y: g.y + 6, width: g.w, height: g.h, rx: 16 }, gg);
      el('rect', { class: 'top', x: g.x, y: g.y, width: g.w, height: g.h, rx: 16 }, gg);
      const t = el('text', { x: g.x + 14, y: g.y + 19 }, gg); t.textContent = g.label || '';
      parts.groups.set(g.id, { el: gg, def: g });
    });
    (l.edges || []).forEach(e => {
      const p = edgePath(e, nodes); if (!p) return;
      const g = el('g', { class: 'd-edge' + (e.dashed ? ' dashed' : '') }, gEdges);
      const path = el('path', { d: p.d, 'marker-end': e.oneway === false ? null : `url(#arrow-${l.id})`,
        'marker-start': e.both ? `url(#arrow-${l.id})` : null }, g);
      const lg = el('g', { class: 'd-edge-label', transform: `translate(${p.lx},${p.ly})` }, gLabels);
      const label = pill(lg); setPill(label, e.label || '');
      parts.edges.set(e.id, { el: g, lg, path, label, def: e });
      parts.paths.set(e.id, path);
    });
    nodes.forEach(n => {
      const [color] = KIND[n.kind] || KIND.app;
      const g = el('g', { class: `d-node k-${n.kind || 'app'}`, style: `--k: var(${color})`, transform: `translate(${n.x - n.w / 2},${n.y - n.h / 2})` }, gNodes);
      if (n.kind !== 'note') {
        el('rect', { class: 'shadow', x: 6, y: DEPTH + 8, width: n.w - 12, height: n.h - 4, rx: 14, filter: `url(#soft-${l.id})` }, g);
        el('rect', { class: 'side', y: DEPTH, width: n.w, height: n.h, rx: 12 }, g);
      }
      const top = el('g', { class: 'top' }, g);
      el('rect', { class: 'box', width: n.w, height: n.h, rx: 12 }, top);
      if (n.kind !== 'note') el('rect', { class: 'sheen', x: 1, y: 1, width: n.w - 2, height: n.h - 2, rx: 11, fill: `url(#sheen-${l.id})` }, top);
      const icon = window.pickIcon(n);
      if (icon) {                                 // a raised, glossy app-style tile with the entity's icon
        const T = FRLayout.TILE, ic = el('g', { class: 'icon', transform: `translate(${FRLayout.PAD},${(n.h - T) / 2 - 1})` }, top);
        el('rect', { class: 'icon-side', y: 3, width: T, height: T, rx: 10 }, ic);
        el('rect', { class: 'icon-box', width: T, height: T, rx: 10 }, ic);
        el('rect', { class: 'icon-gloss', x: 2, y: 2, width: T - 4, height: T / 2 - 2, rx: 8, fill: `url(#sheen-${l.id})` }, ic);
        const glyph = el('g', { class: 'glyph', transform: `translate(${(T - 22) / 2},${(T - 22) / 2}) scale(${22 / 24})` }, ic);
        glyph.innerHTML = window.ICONS[icon];
      }
      const textG = el('g', { class: 'txt' }, top);
      const part = { el: g, top, textG, def: n, cur: null };
      drawText(part, n.sub || '');
      part.cur = n.sub || '';
      parts.nodes.set(n.id, part);
    });
    return { svg, box, parts, nodes, gTokens, gCall };
  }

  function drawText(part, sub) {               // (re)draw a node's tag, label and sub text, centered vertically
    const n = part.def, t = FRLayout.lines(n, sub), f = t.f;
    part.textG.innerHTML = '';
    let y = n.h / 2 - FRLayout.blockH(t) / 2 + 10;
    const line = (cls, s) => { const e = el('text', { class: cls, x: f.tx, y, 'text-anchor': f.anchor }, part.textG); e.textContent = s; };
    t.tag.forEach(s => { line('tag', s); y += 12; }); if (t.tag.length) y += 2;
    y += 1; t.label.forEach(s => { line('', s); y += 17; }); y -= 1;
    t.sub.forEach(s => { line('sub', s); y += 15; });
  }

  function applyStep(D, l, i) {
    const st = l.steps[i], focus = new Set(st.focus || []), states = st.states || {};
    const subs = {}; // carry sub-text overrides forward until changed
    for (let k = 0; k <= i; k++) Object.assign(subs, l.steps[k].subs || {});
    const labels = {};
    for (let k = 0; k <= i; k++) Object.assign(labels, l.steps[k].labels || {});
    const flowEdges = new Set((st.flows || []).map(f => f.edge));
    const visible = def => (def.appear ?? 0) <= i && (def.hide == null || i < def.hide);
    D.parts.groups.forEach(p => p.el.classList.toggle('hidden', !visible(p.def)));
    D.parts.nodes.forEach((p, id) => {
      const c = p.el.classList;
      c.toggle('hidden', !visible(p.def));
      c.toggle('active', focus.has(id));
      c.toggle('dim', focus.size > 0 && !focus.has(id) && !states[id]);
      ['good', 'bad', 'warn', 'pulse'].forEach(s => c.toggle(s, states[id] === s || (Array.isArray(states[id]) && states[id].includes(s))));
      const want = id in subs ? subs[id] : p.def.sub || '';
      if (p.cur !== want) { drawText(p, want); p.cur = want; }
    });
    D.parts.edges.forEach((p, id) => {
      const from = D.parts.nodes.get(p.def.from), to = D.parts.nodes.get(p.def.to);
      const vis = visible(p.def) && from && to && visible(from.def) && visible(to.def);
      const on = focus.has(id) || flowEdges.has(id);
      const dim = (focus.size > 0 || flowEdges.size > 0) && !on && !(focus.has(p.def.from) && focus.has(p.def.to));
      for (const node of [p.el, p.lg]) { node.classList.toggle('hidden', !vis); node.classList.toggle('active', on); node.classList.toggle('dim', dim); }
      p.path.setAttribute('marker-end', p.def.oneway === false ? '' : `url(#${on ? 'arrow-on' : 'arrow'}-${l.id})`);
      if (p.def.both) p.path.setAttribute('marker-start', `url(#${on ? 'arrow-on' : 'arrow'}-${l.id})`);
      setPill(p.label, id in labels ? labels[id] : p.def.label || '');
    });
    placeLabels(D, l);
    // callouts
    D.gCall.innerHTML = '';
    [].concat(st.callout || []).forEach(c => {
      const n = D.nodes.get(c.node); if (!n) return;
      const lines = wrap(c.text, 34), w = Math.min(260, Math.max(...lines.map(s => FRLayout.width(s))) * 6.6 + 20), h = lines.length * 16 + 12;
      const W = l.width || 960;
      let x = n.x - w / 2, y = c.below ? n.y + n.h / 2 + DEPTH + 12 : n.y - n.h / 2 - h - 16;
      x = Math.max(6, Math.min(W - w - 6, x)); if (y < -12) y = n.y + n.h / 2 + DEPTH + 12;
      const g = el('g', { class: 'd-callout' }, D.gCall);
      el('rect', { class: 'c-shadow', x: x + 3, y: y + 3, width: w, height: h, rx: 10 }, g);
      el('rect', { class: 'c-box', x, y, width: w, height: h, rx: 10 }, g);
      lines.forEach((s, k) => { const t = el('text', { x: x + 10, y: y + 19 + k * 16 }, g); t.textContent = s; });
    });
    startFlows(D, st.flows || []);
  }

  // Put each visible arrow label where it covers no box, arrowhead or other label:
  // try points along the arrow, on the line or just beside it, and keep the cheapest.
  function placeLabels(D, l) {
    const W = l.width || 960, H = l.height || 540, P = 18;
    const shown = e => !e.classList.contains('hidden');
    const ov = (A, B) => Math.max(0, Math.min(A[2], B[2]) - Math.max(A[0], B[0])) * Math.max(0, Math.min(A[3], B[3]) - Math.max(A[1], B[1]));
    const boxes = [], heads = [], placed = [];
    D.parts.nodes.forEach((p, id) => {
      if (!shown(p.el)) return;
      const n = D.nodes.get(id), pad = n.kind === 'note' ? 3 : 5;
      boxes.push([n.x - n.w / 2 - pad, n.y - n.h / 2 - 8, n.x + n.w / 2 + pad, n.y + n.h / 2 + (n.kind === 'note' ? 3 : DEPTH + 4)]);
    });
    const edges = [...D.parts.edges.values()].filter(p => shown(p.el));
    edges.forEach(p => {
      const L = p.path.getTotalLength(), ends = [L];
      if (p.def.both) ends.push(0);
      ends.forEach(at => { const a = p.path.getPointAtLength(at); heads.push([a.x - 11, a.y - 11, a.x + 11, a.y + 11]); });
    });
    const todo = edges.filter(p => p.label.style.display !== 'none')
      .sort((a, b) => b.el.classList.contains('active') - a.el.classList.contains('active'));   // focused arrows pick first
    for (const p of todo) {
      const w = +p.label.dataset.w, h = 22, L = p.path.getTotalLength();
      let best = null;
      for (const t of [0.5, 0.42, 0.58, 0.34, 0.66, 0.26, 0.74]) {
        const c = p.path.getPointAtLength(t * L), a = p.path.getPointAtLength(Math.max(0, t * L - 3)), b = p.path.getPointAtLength(Math.min(L, t * L + 3));
        const len = Math.hypot(b.x - a.x, b.y - a.y) || 1, nx = -(b.y - a.y) / len, ny = (b.x - a.x) / len;
        const d = Math.abs(nx) * w / 2 + Math.abs(ny) * h / 2 + 5;    // clears the line when moved off it
        for (const off of [0, -d, d, -d - 14, d + 14]) {
          const x = c.x + nx * off, y = c.y + ny * off, R = [x - w / 2 - 2, y - h / 2 - 2, x + w / 2 + 2, y + h / 2 + 2];
          let cost = Math.abs(t - 0.5) * 60 + (off ? 25 : 0) + Math.abs(off) * 0.4;
          for (const B of boxes) cost += ov(R, B) * 20;
          for (const B of heads) cost += ov(R, B) * 20;
          for (const B of placed) cost += ov(R, B) * 20;
          if (R[0] < -P || R[1] < -P || R[2] > W + P || R[3] > H + P) cost += 1e5;
          if (!best || cost < best.cost) best = { cost, x, y, R };
        }
      }
      p.lg.setAttribute('transform', `translate(${best.x},${best.y})`);
      placed.push(best.R);
    }
  }

  // Flowing tokens. The loop runs only while someone can see it: not when paused, not in a hidden tab, not when the
  // diagram is scrolled off screen (an IntersectionObserver sets stageSeen), and never with reduced motion. Time freezes
  // while it is stopped, so tokens continue where they were. Frames are capped (30 fps, 20 fps for the 8bit grid) and
  // token positions come from a lookup table per path instead of getPointAtLength every frame.
  const LUT_N = 160, luts = new WeakMap();
  function pathLUT(path, len) {                  // LUT_N + 1 evenly spaced points along the path, as x,y pairs
    let t = luts.get(path); if (t) return t;
    t = new Float32Array((LUT_N + 1) * 2);
    for (let k = 0; k <= LUT_N; k++) { const p = path.getPointAtLength(len * k / LUT_N); t[2 * k] = p.x; t[2 * k + 1] = p.y; }
    luts.set(path, t); return t;
  }
  function stopFlows() {
    if (anim && anim.stop) { anim.stop(); anim.stop = null; }
  }
  function syncFlows() {                         // start or stop the loop to match pause, tab visibility and scroll
    if (!anim) return;
    const run = !anim.reduce && !paused && !document.hidden && stageSeen, now = performance.now();
    if (run && anim.pausedAt != null) { anim.t0 += now - anim.pausedAt; anim.pausedAt = null; }
    if (!run && anim.pausedAt == null) anim.pausedAt = now;
    if (!run) stopFlows();
    else if (!anim.stop) { const a = anim; a.stop = throttledLoop(a.fps, now => a.draw((now - a.t0) / 1000)); }
  }
  function startFlows(D, flows) {
    stopFlows(); anim = null;
    D.gTokens.innerHTML = '';
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const pixel = document.documentElement.dataset.theme === '8bit';   // square tokens that hop on a 6px grid
    const toks = [];
    flows.forEach((f, idx) => {
      const path = D.parts.paths.get(f.edge); if (!path) { console.warn('flow on unknown edge', f); return; }
      const len = path.getTotalLength();
      const color = css(TONE[f.tone || 'accent']);
      const count = f.count || 1;
      for (let k = 0; k < count; k++) {
        const g = el('g', { class: 'd-token' }, D.gTokens);
        if (f.label && k === 0) { const lp = pill(g, 'tok'); lp.setAttribute('transform', 'translate(0,-20)'); setPill(lp, f.label); }
        if (pixel) el('rect', { x: -6, y: -6, width: 12, height: 12, fill: color }, g);
        else el('circle', { r: f.size || 6.5, fill: color }, g);
        toks.push({ g, lut: pathLUT(path, len), f, offset: (f.delay ?? idx * 0.35) + k * ((f.duration || 1.6) / count), x: null, y: null, o: null });
      }
    });
    renderLegend(flows);
    if (!toks.length) return;
    const draw = s => {
      for (const tk of toks) {
        const dur = tk.f.duration || 1.6, cycle = dur + (tk.f.pause ?? 0.6);
        let u = reduce ? 0.5 : ((s - tk.offset) % cycle + cycle) % cycle / dur;
        const before = !reduce && s < tk.offset;
        let o = 0;
        if (!(u > 1 || before)) {
          if (tk.f.reverse) u = 1 - u;
          const q = u * LUT_N, k = Math.min(LUT_N - 1, q | 0), r = q - k, t = tk.lut;
          let x = t[2 * k] + (t[2 * k + 2] - t[2 * k]) * r, y = t[2 * k + 1] + (t[2 * k + 3] - t[2 * k + 1]) * r;
          x = pixel ? Math.round(x / 6) * 6 : Math.round(x * 10) / 10; y = pixel ? Math.round(y / 6) * 6 : Math.round(y * 10) / 10;
          if (x !== tk.x || y !== tk.y) { tk.g.setAttribute('transform', `translate(${x},${y})`); tk.x = x; tk.y = y; }
          o = tk.f.once && s - tk.offset > dur ? 0 : 1;
        }
        if (o !== tk.o) { tk.g.style.opacity = o; tk.o = o; }
      }
    };
    anim = { t0: performance.now(), pausedAt: null, stop: null, reduce, draw, fps: pixel ? 20 : 30 };   // 8bit hops on a grid anyway
    draw(0);                                     // first frame right away, also when the loop will not run
    syncFlows();
  }
  function setPaused(v) {
    paused = v;
    syncFlows();
    const b = $('#pause'); if (b) { b.innerHTML = svgIcon(v ? UI.play : UI.pause); b.title = t(v ? 'stage.play' : 'stage.pause'); b.setAttribute('aria-label', b.title); }
  }
  function renderLegend(flows) {                 // one entry per labeled token in this step
    const box = $('#legend'); if (!box) return;
    const seen = new Set(), items = [];
    flows.forEach(f => { const key = (f.tone || 'accent') + '|' + (f.label || ''); if (f.label && !seen.has(key)) { seen.add(key); items.push(f); } });
    box.innerHTML = items.slice(0, 5).map(f => `<span><i style="background:var(${TONE[f.tone || 'accent']})"></i>${esc(f.label)}</span>`).join('');
  }

  // ---------- code panel: the lesson's solution in several languages, with the lines the current step runs lit ----------
  // Lesson field code: { py, ts, js, java } (any subset). A line ending in a marker comment, "#@loop" or "//@loop,ret",
  // belongs to those tags; the marker is not shown. Step field code: 'loop' or ['loop', 'ret'] lights those lines.
  const CODE_LANGS = [
    { k: 'py', name: 'Python', cmt: '#', kw: 'and as break class continue def elif else False for from if import in is lambda None not or pass return self True while with yield nonlocal' },
    { k: 'ts', name: 'TypeScript', cmt: '//', kw: 'break class const continue else false for function if in let new null of return this true type undefined while number string boolean void' },
    { k: 'js', name: 'JavaScript', cmt: '//', kw: 'break class const continue else false for function if in let new null of return this true undefined while' },
    { k: 'java', name: 'Java', cmt: '//', kw: 'boolean break char class continue else false final for if int long new null private public return static this true void while var' },
  ];
  const MARK = /\s*(?:#|\/\/)@([\w,-]+)\s*$/;
  function parseCode(src) {                      // → [{ text, tags }], without blank edges and common indentation
    const raw = String(src).replace(/\t/g, '    ').split('\n');
    while (raw.length && !raw[0].trim()) raw.shift();
    while (raw.length && !raw[raw.length - 1].trim()) raw.pop();
    const ind = Math.min(...raw.filter(x => x.trim()).map(x => x.match(/^ */)[0].length));
    return raw.map(x => {
      const m = x.match(MARK);
      return { text: (m ? x.slice(0, m.index) : x).slice(ind), tags: m ? m[1].split(',') : [] };
    });
  }
  function hiCode(line, lang) {                  // tiny highlighter: comments, strings, numbers, keywords
    const kw = new Set(lang.kw.split(' '));
    const c = lang.cmt === '#' ? '#.*' : '\\/\\/.*';
    const re = new RegExp(`(${c})|("(?:\\\\.|[^"\\\\])*"|'(?:\\\\.|[^'\\\\])*'|\`(?:\\\\.|[^\`\\\\])*\`)|(\\b\\d+(?:\\.\\d+)?\\b)|([A-Za-z_]\\w*)`, 'g');
    let out = '', last = 0, m;
    while ((m = re.exec(line))) {
      out += esc(line.slice(last, m.index)); last = re.lastIndex;
      const cls = m[1] ? 'c' : m[2] ? 's' : m[3] ? 'n' : kw.has(m[4]) ? 'k' : '';
      out += cls ? `<span class="t-${cls}">${esc(m[0])}</span>` : esc(m[0]);
    }
    return out + esc(line.slice(last));
  }
  const codeLangs = l => CODE_LANGS.filter(x => l.code && l.code[x.k]);
  function renderCode(l) {
    const box = $('#code'); if (!box) return;
    const langs = codeLangs(l), want = localStorage.getItem('fr.codeLang');
    const lang = langs.find(x => x.k === want) || langs[0];
    if (!lang) return;
    const lines = parseCode(l.code[lang.k]);
    box.innerHTML = `<div class="code-head"><div class="code-tabs" role="tablist" aria-label="${esc(t('code.lang'))}">${langs.map(x =>
        `<button type="button" role="tab" aria-selected="${x === lang}" data-k="${x.k}">${x.name}</button>`).join('')}</div>
      <button type="button" class="code-copy">${esc(t('code.copy'))}</button></div>
      <pre class="code-body" aria-label="${esc(t('code.title'))}"><code>${lines.map((x, k) =>
        `<span class="ln" data-tags="${x.tags.join(' ')}"><i>${k + 1}</i>${hiCode(x.text, lang) || ' '}</span>`).join('')}</code></pre>`;
    box.querySelectorAll('.code-tabs button').forEach(b => b.onclick = () => {
      localStorage.setItem('fr.codeLang', b.dataset.k); renderCode(l); if (current) litCode(l.steps[current.i]);
    });
    box.querySelector('.code-copy').onclick = e => {
      const b = e.currentTarget;
      navigator.clipboard?.writeText(lines.map(x => x.text).join('\n')).then(() => {
        b.textContent = t('code.copied'); setTimeout(() => { b.textContent = t('code.copy'); }, 1400);
      }).catch(() => {});
    };
  }
  function litCode(st) {                         // light the current step's lines; dim the rest only when something is lit
    const box = $('#code'); if (!box) return;
    const want = new Set([].concat(st.code || []));
    let first = null;
    box.querySelectorAll('.ln').forEach(n => {
      const on = n.dataset.tags.split(' ').some(x => want.has(x));
      n.classList.toggle('hl', on);
      if (on && !first) first = n;
    });
    box.classList.toggle('lit', !!first);
    const pre = box.querySelector('.code-body');
    if (first && pre.scrollHeight > pre.clientHeight) {
      const top = first.offsetTop;
      if (top < pre.scrollTop || top > pre.scrollTop + pre.clientHeight - 40) pre.scrollTop = Math.max(0, top - 40);
    }
  }

  // ---------- lesson view ----------
  let current = null;
  function viewLesson(l, i) {
    const s = steps.find(x => x.number === l.step);
    const idx = ordered.indexOf(l), prev = ordered[idx - 1], next = ordered[idx + 1];
    if (!current || current.l !== l) {
      main.innerHTML = `
        <div class="topbar"><div class="crumbs"><a href="#/">${esc(t('crumbs.home'))}</a> / <a href="#/m/${s.id}">${stepLabel(s)}: ${esc(s.title)}</a></div>${topTools()}</div>
        <h1>${esc(l.title)}</h1>
        <p class="lede">${esc(l.summary || '')}</p>
        <div class="player${l.code ? ' has-code' : ''}">
          <div class="stage" id="stage">
            <div class="hud" id="hud"></div>
            <div class="canvas" id="canvas"></div>
            <div class="stage-foot">
              <div class="legend" id="legend"></div>
              <div class="stage-ctl">
                <button type="button" id="replay" title="${esc(t('stage.replay'))}" aria-label="${esc(t('stage.replay'))}">${svgIcon(UI.replay)}</button>
                <button type="button" id="pause" title="${esc(t('stage.pause'))}" aria-label="${esc(t('stage.pause'))}">${svgIcon(UI.pause)}</button>
                <button type="button" id="full" title="${esc(t('stage.full'))}" aria-label="${esc(t('stage.full'))}">${svgIcon(UI.full)}</button>
              </div>
            </div>
          </div>
          <div class="panel" aria-live="polite">
            <div class="step-count" id="count"></div>
            <h2 id="stitle"></h2>
            <div class="text" id="stext"></div>
            <div id="stake"></div>
            <div class="pips" id="pips"></div>
            <div class="controls">
              <button class="btn" id="back" type="button">${esc(t('lesson.back'))}</button>
              <span class="spacer"></span>
              <button class="btn primary" id="next" type="button">${esc(t('lesson.next'))}</button>
            </div>
          </div>
          ${l.code ? '<div class="code" id="code"></div>' : ''}
        </div>
        <div id="after"></div>
        ${reportRow()}`;
      const D = buildDiagram(l);
      $('#canvas').appendChild(D.box);
      if (l.code) renderCode(l);
      current = { l, D, i: -1 };
      stageIO?.disconnect(); stageSeen = true;   // pause the tokens while the diagram is scrolled off screen
      stageIO = new IntersectionObserver(es => { stageSeen = es[es.length - 1].isIntersecting; syncFlows(); });
      stageIO.observe($('#stage'));
      $('#back').onclick = () => go(l, current.i - 1);
      $('#next').onclick = () => go(l, current.i + 1);
      $('#replay').onclick = () => { setPaused(false); applyStep(current.D, l, current.i); };
      $('#pause').onclick = () => setPaused(!paused);
      $('#full').onclick = () => document.fullscreenElement ? document.exitFullscreen() : $('#stage').requestFullscreen?.();
    }
    current.i = i;
    const st = l.steps[i];
    markSeen(l, i);
    $('#count').textContent = t('lesson.stepOf', { i: i + 1, n: l.steps.length });
    $('#stitle').textContent = st.title;
    $('#stext').innerHTML = para(st.text || '');
    $('#hud').innerHTML = (st.metrics || []).map(m => `<div class="chip-m ${m.tone || ''}"><span>${esc(m.label)}</span><b>${esc(m.value)}</b></div>`).join('');
    setPaused(false);
    $('#stake').innerHTML = st.takeaway ? `<div class="takeaway">${st.takeaway}</div>` : '';
    $('#pips').innerHTML = l.steps.map((_, k) => `<button type="button" class="${k === i ? 'on' : k <= lessonState(l.id).seen ? 'seen' : ''}" aria-label="${esc(t('pips.go', { n: k + 1 }))}" data-k="${k}"></button>`).join('');
    $('#pips').querySelectorAll('button').forEach(b => b.onclick = () => go(l, +b.dataset.k));
    $('#back').disabled = i === 0;
    const last = i === l.steps.length - 1;
    $('#next').textContent = t(last ? (next ? 'lesson.nextLesson' : 'lesson.finish') : 'lesson.next');
    $('#next').onclick = last ? () => { location.hash = next ? `#/l/${next.id}/1` : `#/m/${s.id}`; } : () => go(l, current.i + 1);
    applyStep(current.D, l, i);
    litCode(st);
    $('#after').innerHTML = last ? afterLesson(l, prev, next) : '';
    if (last) wireQuiz(l);
    renderNav({ lesson: l });
  }
  function go(l, i) { if (i >= 0 && i < l.steps.length) location.hash = `#/l/${l.id}/${i + 1}`; }

  // Quiz options are shown in a fixed shuffled order per question (seeded by lesson id and question number), so the
  // right answer is not always in the same place. Same order on every visit and in every language; data-k keeps the
  // original index, so `answer` and translations are unchanged.
  function optionOrder(seed, n) {
    let h = 2166136261;
    for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    const a = [...Array(n).keys()];
    for (let i = n - 1; i > 0; i--) { h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0; const j = h % (i + 1); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  function afterLesson(l, prev, next) {
    const q = (l.quiz || []).map((qq, n) => `<div class="quiz" data-n="${n}"><h3>${esc(t('quiz.check', { q: qq.q }))}</h3>
      <ol>${optionOrder(l.id + '#' + n, qq.options.length).map(k => `<li><button class="opt" type="button" data-k="${k}">${esc(qq.options[k])}</button></li>`).join('')}</ol>
      <div class="why" hidden></div></div>`).join('');
    const more = (l.readMore || []).length ? `<div class="more"><h2>${esc(t('more.title'))}</h2>${t('more.note') ? `<p class="lede" style="font-size:13px">${esc(t('more.note'))}</p>` : ''}<ul>${l.readMore.map(r =>
      `<li><a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.title)}</a></li>`).join('')}</ul></div>` : '';
    return q + more + `<div class="next-lesson">
      ${prev ? `<a class="btn" href="#/l/${prev.id}/1">← ${esc(prev.title)}</a>` : '<span></span>'}
      ${next ? `<a class="btn primary" href="#/l/${next.id}/1">${esc(next.title)} →</a>` : `<a class="btn primary" href="#/">${esc(t('nav.backAll'))}</a>`}</div>`;
  }
  function wireQuiz(l) {
    main.querySelectorAll('.quiz').forEach(box => {
      const qq = l.quiz[+box.dataset.n];
      box.querySelectorAll('button.opt').forEach(b => b.onclick = () => {
        const k = +b.dataset.k, ok = k === qq.answer;
        b.classList.add(ok ? 'right' : 'wrong');
        if (ok) box.querySelectorAll('button.opt').forEach(x => x.disabled = true);
        const why = box.querySelector('.why'); why.hidden = false;
        why.innerHTML = ok ? `<b>${esc(t('quiz.right'))}</b> ${esc(qq.why || '')}` : esc(t('quiz.wrong'));
      });
    });
  }

  // ---------- router ----------
  function route() {
    const h = location.hash.replace(/^#\/?/, '').split('/');
    if (h[0] === 'l' && lessonById.has(h[1])) {
      const l = lessonById.get(h[1]);
      const i = Math.min(Math.max(0, (parseInt(h[2], 10) || 1) - 1), l.steps.length - 1);
      const same = current && current.l === l;
      viewLesson(l, i);
      if (!same) { document.title = `${l.title} · ${SITE.name}`; main.focus({ preventScroll: true }); window.scrollTo(0, 0); }
      return;
    }
    current = null; stopFlows(); anim = null; stageIO?.disconnect(); stageIO = null;
    const s = h[0] === 'm' && steps.find(x => x.id === h[1]);
    if (s) { viewStep(s); renderNav({ step: s }); document.title = `${stepLabel(s)}: ${s.title} · ${SITE.name}`; }
    else { viewHome(); renderNav({}); document.title = t('site.title', { site: SITE.name }); }
    window.scrollTo(0, 0);
    $('#sidebar').classList.remove('open');
  }

  window.addEventListener('hashchange', route);
  search.addEventListener('input', () => renderNav(current ? { lesson: current.l } : {}));
  document.addEventListener('keydown', e => {
    const typing = /INPUT|TEXTAREA/.test(document.activeElement.tagName);
    if (e.key === '/' && !typing) { e.preventDefault(); search.focus(); return; }
    if (e.key === 'Escape' && document.activeElement === search) { search.value = ''; search.blur(); renderNav(current ? { lesson: current.l } : {}); return; }
    if (typing || !current || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); $('#next').click(); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(current.l, current.i - 1); }
  });
  // ---------- themes ----------
  // ids match [data-theme] blocks in styles.css / themes.css; no data-theme means "follow the system" (light or dark)
  const THEMES = ['light', 'dark', 'citrus', 'bubblegum', 'synthwave', 'volt', '8bit'];
  const root = document.documentElement;
  const currentTheme = () => root.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  const themeName = id => t('theme.' + id);
  let toastTimer = null;
  function toast(html) {
    let el = $('#toast');
    if (!el) { el = document.createElement('div'); el.id = 'toast'; el.className = 'toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
    el.innerHTML = html; el.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 1600);
  }
  function labelThemeButton() {
    document.querySelectorAll('.pick-theme span').forEach(x => { x.textContent = themeName(currentTheme()); });
  }
  function setTheme(id) {
    root.dataset.theme = id;
    localStorage.setItem('fr.theme', id);
    labelThemeButton();
    toast(`${esc(t('theme.button', { name: themeName(id) }))}<small>Alt+T</small>`);
    if (current) { const { l, i } = current; current = null; viewLesson(l, i); }   // rebuild: token colors and shapes follow the theme
  }
  const cycleTheme = step => setTheme(THEMES[(THEMES.indexOf(currentTheme()) + step + THEMES.length) % THEMES.length]);
  document.addEventListener('keydown', e => {                    // Alt+T next theme, Alt+Shift+T previous; works anywhere
    if (e.altKey && !e.ctrlKey && !e.metaKey && e.code === 'KeyT') { e.preventDefault(); cycleTheme(e.shiftKey ? -1 : 1); }
  });
  labelThemeButton();
  let resetArmed = null;                     // two clicks to reset, no blocking dialog
  $('#resetBtn').onclick = e => {
    const b = e.currentTarget;
    if (!resetArmed) { b.textContent = t('reset.confirm'); resetArmed = setTimeout(() => { resetArmed = null; b.textContent = t('reset'); }, 3000); return; }
    clearTimeout(resetArmed); resetArmed = null; b.textContent = t('reset');
    progress = {}; store.set(KEY.progress, progress); localStorage.removeItem(KEY.read); localStorage.removeItem(KEY.last); route();
  };
  $('#siteName').textContent = SITE.name;
  if (SITE.home) $('.brand').href = SITE.home;   // the site name goes to the hub, the landing for every course
  $('#navToggle').onclick = () => $('#sidebar').classList.toggle('open');
  // static text in index.html: data-i18n="key" sets the text, data-i18n-attr="attr:key;attr:key" sets attributes
  document.querySelectorAll('[data-i18n]').forEach(e => { e.textContent = t(e.dataset.i18n); });
  document.querySelectorAll('[data-i18n-attr]').forEach(e => e.dataset.i18nAttr.split(';').forEach(pair => {
    const [attr, key] = pair.split(':'); e.setAttribute(attr, t(key));
  }));
  route();
})();
