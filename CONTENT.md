# Writing lessons

Each roadmap step has one file, `courses/<course>/lessons/stepNN.js`, that pushes lesson objects onto
`window.LESSONS`. Files are plain scripts (no modules, no build) so the app runs from `file://`.

```js
window.LESSONS.push({
  id: 'rag-pipeline',            // unique, kebab-case; used in the URL (#/l/rag-pipeline/1)
  step: 5,                       // roadmap step number (0–14)
  title: 'How a RAG answer is built',
  summary: 'One sentence shown under the title and in lists.',
  width: 960, height: 540,       // optional diagram canvas (default 960×540)

  groups: [                      // optional dashed regions drawn behind nodes
    { id: 'offline', label: 'Indexing (offline)', x: 20, y: 20, w: 400, h: 200, appear: 0 },
  ],
  nodes: [                       // x,y = CENTER of the box; w,h default 150×58
    { id: 'user', label: 'Support agent', sub: 'asks a question', kind: 'user', x: 100, y: 270 },
  ],
  edges: [                       // arrows from → to; bend curves the arrow (px, +/-)
    { id: 'u-app', from: 'user', to: 'app', label: 'question', bend: 0, dashed: false, appear: 0 },
  ],
  steps: [
    {
      title: 'Short step title',
      text: ['Paragraph one (trusted HTML allowed: <b>, <code>, <em>).', 'Paragraph two.'],
      focus: ['user', 'u-app'],          // highlight these nodes/edges, dim the rest (optional)
      flows: [                           // animated tokens moving along edges, looping
        { edge: 'u-app', label: 'Q', tone: 'accent', reverse: false, delay: 0, duration: 1.6, count: 1 },
      ],
      states: { app: 'good' },           // per-node look: good | bad | warn | pulse
      subs: { app: 'new sub text' },     // change a node's sub text (carries forward to later steps)
      labels: { 'u-app': 'new label' },  // change an edge label (carries forward)
      metrics: [{ label: 'Latency', value: '420 ms', tone: 'warn' }], // shown as chips across the top of the diagram; tone: good|bad|warn|info
      callout: { node: 'app', text: 'Speech bubble near a node', below: false }, // or an array
      takeaway: 'One-line lesson to remember.',
    },
  ],
  quiz: [{ q: 'Question?', options: ['A', 'B', 'C'], answer: 1, why: 'Explanation shown when right.' }],
  readMore: [{ title: 'How does RAG work?', url: 'https://outcomeschool.com/blog/retrieval-augmented-generation-rag' }],
});
```

**Node kinds** set the slab color and the small tag above the label:
`user, client, customer, human, app, service, agent, model, tool, data, infra, external, metric, note, cell`.

**Icons.** Every node except a `note` gets an icon tile on its left. `icons.js` picks the icon from the node's label
(then its tag, then its kind). To choose one yourself, add `icon: 'database'` to the node; the names are the keys of
`window.ICONS` in `icons.js`. Arrow labels place themselves where they cover no box, arrowhead or other label.
Override the tag text with `tag: 'vector db'` (or `tag: ''` to hide it).

**Cells.** `kind: 'cell'` is a compact solid box with centered, larger text and no icon: an array slot, a tree node,
a variable, a pointer. It shows a tag only if you give one (`tag: '3'` for an index); its default height is 40.
Typical widths: 56–70 for one value, 90–140 for a short word.

**Code panel.** A lesson may carry its solution as `code: { py, ts, js, java }` (strings; any subset). The panel shows
under the diagram with a tab per language; the reader's choice is remembered. End a line with a marker comment,
`#@loop` in Python or `//@loop,ret` in the others, to tag it (the marker is not shown). A step's `code: 'loop'` or
`code: ['loop', 'ret']` lights those lines in whichever language is open and dims the rest; a step with no `code` lights
nothing. The validator reports a step tag that is missing from any language. Code is not translated.

**Appearing over time:** give a node, edge or group `appear: N` to show it from step index N
(0-based), and `hide: N` to remove it from step N on. Edges hide automatically when either end is hidden.

## Style guide

- Each lesson teaches one idea in 4–7 steps; the diagram changes visibly on every step.
- Use a concrete customer scenario (a bank, an insurer, a support team) and realistic numbers.
- Text per step: 2–4 short sentences. Plain words. Explain it the way you would to a friend preparing for an interview.
- Keep nodes inside the canvas with ≥ 20 px margins; leave ≥ 30 px between boxes.
- End with 1–2 quiz questions whose wrong answers are plausible.
- `readMore` links come from the roadmap's reading list for that step (`courses/<course>/roadmap.js`).

## Translations

English is the source. The app ships Spanish (`es`), Brazilian Portuguese (`pt-BR`), German (`de`), French (`fr`),
Italian (`it`), Dutch (`nl`), Polish (`pl`), Turkish (`tr`), Indonesian (`id`), Vietnamese (`vi`), Greek (`el`),
Ukrainian (`uk`), Russian (`ru`) and Japanese (`ja`); the language comes from the picker at the top of every page, else
from the browser's languages. Plural strings may use every form `Intl.PluralRules` gives for the language
(`one`/`few`/`many`/`other` in Polish, Ukrainian and Russian).

- `i18n/core.js` picks the language, loads its files and overlays translated text on the English lessons and roadmap.
- `i18n/ui.js` holds the interface strings shared by every course, including the default node tags (`kind.*`).
- `courses/<course>/ui.js` holds the course's own strings (tab title, sidebar subtitle, landing copy); a key there
  overrides the shared one for that course.
- `courses/<course>/i18n/<lang>/roadmap.js` translates step titles, phases and intros. Reading-list titles stay in English
  because the posts and videos they link to are in English.
- `courses/<course>/i18n/<lang>/stepNN.js` translates the lessons in `courses/<course>/lessons/stepNN.js`, keyed by lesson id.

A translation holds text only, never structure. Get the English source of a file, in exactly the shape its
translation uses, with `node scripts/i18n.js sysdesign source step05` (or `sysdesign source roadmap`), translate the values, and keep
every key, id, list length, `null` and HTML tag. Anything missing falls back to English; a lesson with no translation at all is a checker warning, not an error, so new lessons can ship before their translations.

When you change an English lesson, update its translations too, then run:

```
node scripts/i18n.js check        # every course and language: same shape, tags, links and placeholders as English
node scripts/validate.js          # layout checks in every course and language (translated text can make boxes taller)
```

To add a language, add it to `LANGS` in `i18n/core.js`, add its strings to `i18n/ui.js` and to each course's `ui.js`,
then create `courses/<course>/i18n/<code>/` and list the code in that course's `translations`. Keep diagram text short in every language; Japanese and other CJK text wraps per character
and counts about twice the width of a Latin letter.

## Problem reports

Step, lesson and landing pages end with a "Report a problem" link. It opens a short form (what is wrong, details) and then a
prefilled GitHub issue in a new tab, using one of the issue forms in `.github/ISSUE_TEMPLATE/report-*.yml`: wrong info,
translation, display, or other. The issue gets the page link, the course/step/lesson ids and the language, and the labels
set in that form. Nothing is sent from the site itself; the reader submits the issue on GitHub with their own account.
Set the target in `courses/index.js` (`issues: '<repo>/issues/new'`); leave it out to hide the link.

## Adding a course

A course is a folder under `courses/`; the engine, themes, icons and shared interface strings are reused as they are.

1. Create `courses/<id>/` (short, kebab-case, e.g. `crypto`) with:
   - `course.js`: `window.COURSE = { id, stepFiles, translations, color, stepIcons }`. `stepFiles` is the number
     of lesson files (`lessons/step00.js` …). `color` is the course's own color (the stripe on the course home, the
     sidebar mark, and its card on the hub at https://cfarfan.github.io/), and `stepIcons` gives one icon per step
     (names from `icons.js`, shown on the step cards of the course home). Copy `courses/sysdesign/course.js` and change the values.
   - `ui.js`: the course's text in every language: `site.title` (use `{site}` for the site name), `brand.sub`,
     `roadmap.name` and the `land.*` landing copy. Copy `courses/sysdesign/ui.js`.
   - `roadmap.js`: `window.ROADMAP = { source, steps: [{ number, id: 'step-N', phase, title, intro: [...], links:
     [{ title, url }] }] }`. Steps are numbered from 0; consecutive steps with the same `phase` share a label.
   - `lessons/stepNN.js`: lessons as described above, with lesson ids unique within the course.
   - `i18n/<lang>/`: translations, when you have them (list them in `translations`).
2. Add `{ id, name }` to `courses` in `courses/index.js`. The first entry opens by default; the landing page shows a
   course picker once there are two or more.
3. Open `index.html?course=<id>` and run `node scripts/validate.js <id>` and `node scripts/i18n.js <id> check`.
   Credit the course's source in its `ui.js` (`land.credit`), in the README and, if its license asks, in `NOTICE`.
