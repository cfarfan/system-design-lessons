/* Node text layout shared by the app (app.js) and the validator (scripts/validate.js).
 * A node with an icon has a 38px icon tile on the left and left-aligned text beside it;
 * a note has centered text and no icon; a cell (an array slot, a tree node, a variable) is a compact solid box with
 * centered text, no icon, and a tag only when one is given. The box grows taller until all text fits. */
(function (root) {
  'use strict';
  const TILE = 38, PAD = 10;                 // icon tile size and inner padding
  const KIND_TAG = { user: 'user', client: 'client', customer: 'customer', human: 'human', app: 'app', service: 'service', agent: 'agent',
    model: 'model', tool: 'tool', data: 'data', infra: 'infra', external: 'external', metric: 'metric', note: '', cell: '' };
  // Width in "mono characters": CJK and full-width characters take about two.
  const WIDE = /[ᄀ-ᅟ⺀-〾ぁ-㏿㐀-䶿一-鿿ꥠ-꥿가-힣豈-﫿︰-﹏＀-｠￠-￦]/;
  const NO_START = /^[、。，．・：；！？）」』】〕〉》ーぁぃぅぇぉっゃゅょァィゥェォッャュョ,.;:!?)\]}]/;   // never begins a line
  const width = s => { let n = 0; for (const ch of String(s)) n += WIDE.test(ch) ? 1.8 : 1; return n; };
  // Break text into pieces a line may end after: words for spaced scripts, single characters for CJK.
  function pieces(text) {
    const out = [];
    // spaces break; a no-break space (U+00A0) does not, so "84\u00a0%" stays together
    String(text).split(/[ \t\r\n]+/).filter(Boolean).forEach((word, wi) => {
      let buf = '', first = true;
      const push = t => { out.push({ t, space: first && wi > 0 }); first = false; };
      const chars = [...word];
      chars.forEach((ch, k) => {
        if (WIDE.test(ch)) { if (buf) { push(buf); buf = ''; } push(ch); return; }
        buf += ch;
        // a line may also end after a hyphen inside a word ("Support-|Lead"), not at a leading or trailing one
        if (ch === '-' && k > 0 && k < chars.length - 1 && /\p{L}/u.test(chars[k - 1]) && /\p{L}/u.test(chars[k + 1])) { push(buf); buf = ''; }
      });
      if (buf) push(buf);
    });
    return out;
  }
  function wrap(text, max) {                  // word wrap by width; splits words longer than a line with a hyphen
    const lines = []; let cur = '';
    for (let { t, space } of pieces(text)) {
      while (width(t) > max && !WIDE.test(t)) {             // a word too long for any line: hyphenate it
        if (cur) { lines.push(cur); cur = ''; }
        const cut = Math.max(2, Math.floor(max) - 1);
        lines.push(t.slice(0, cut) + '-'); t = t.slice(cut); space = false;
      }
      const joined = cur + (cur && space ? ' ' : '') + t;
      if (cur && width(joined) > max && !NO_START.test(t)) { lines.push(cur); cur = t; } else cur = joined;
    }
    if (cur) lines.push(cur);
    return lines;
  }
  const tagOf = k => {                        // default tag for a kind, in the current language
    const I = root.FR_I18N, v = I && I.ui && I.ui[I.lang] && I.ui[I.lang]['kind.' + k];
    return v || KIND_TAG[k];
  };
  function frame(n) {                         // where the text column sits inside the box
    const w = n.w || 150, icon = n.kind !== 'note' && n.kind !== 'cell';
    const x0 = icon ? PAD + TILE + 10 : 0, tw = icon ? w - x0 - PAD : w;
    return { w, icon, x0, tw, anchor: icon ? 'start' : 'middle', tx: icon ? x0 : w / 2,
      tagChars: Math.max(8, Math.floor(tw / 6.6)), labelChars: Math.max(n.kind === 'cell' ? 2 : 6, Math.floor(tw / (icon ? 7.7 : n.kind === 'cell' ? 10.4 : 8.2))),
      subChars: Math.max(8, Math.floor(tw / 6.5)) };
  }
  function lines(n, sub) {                    // the text lines a node shows for a given sub text
    const f = frame(n), tag = n.kind === 'note' ? '' : n.kind === 'cell' ? (n.tag || '') : (n.tag ?? tagOf(n.kind) ?? tagOf('app'));
    return { f, tag: tag ? wrap(tag, f.tagChars) : [], label: wrap(n.label, f.labelChars), sub: sub ? wrap(sub, f.subChars) : [] };
  }
  const blockH = t => t.tag.length * 12 + (t.tag.length ? 2 : 0) + t.label.length * 17 + t.sub.length * 15;
  function height(n, subs) {                  // box height that fits the tag, label and the longest sub text it ever shows
    const f = frame(n);
    const need = Math.max(...(subs.length ? subs : ['']).map(s => blockH(lines(n, s)))) + 18;
    return Math.max(n.h || (n.kind === 'cell' ? 40 : 58), need, f.icon ? TILE + 2 * PAD : 0);
  }
  root.FRLayout = { TILE, PAD, wrap, width, frame, lines, blockH, height };
})(typeof window !== 'undefined' ? window : globalThis);
