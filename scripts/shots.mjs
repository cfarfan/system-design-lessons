#!/usr/bin/env node
// Screenshots many routes with ONE headless Chromium (cheaper than scripts/shot.sh, which starts a browser per image).
// Usage, from the repo root:
//   node scripts/shots.mjs <outdir> <lesson-id> [more lesson ids...]   every step of each lesson → <outdir>/<id>-<n>.png
//   node scripts/shots.mjs <outdir> '#/' '#/m/step-0'                   given routes → <outdir>/shot-<k>.png
// Options: --dark (dark color scheme), --course=<id> (a course other than the first), --root=<dir> (another checkout,
// e.g. a worktree). Prints console errors.
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync, readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2), opts = args.filter(a => a.startsWith('--')), rest = args.filter(a => !a.startsWith('--'));
const ROOT = resolve((opts.find(o => o.startsWith('--root=')) || '').slice(7) || join(dirname(fileURLToPath(import.meta.url)), '..'));
const [out, ...targets] = rest;
if (!out || !targets.length) { console.error('usage: node scripts/shots.mjs <outdir> <lesson-id | #/route>...'); process.exit(2); }
mkdirSync(out, { recursive: true });
const dark = opts.includes('--dark'), course = (opts.find(o => o.startsWith('--course=')) || '').slice(9);
const base = `file://${ROOT}/index.html${course ? `?course=${course}` : ''}`;
const sleep = ms => new Promise(r => setTimeout(r, ms));

const profile = mkdtempSync(join(tmpdir(), 'shots-'));
const bin = ['/usr/bin/google-chrome-stable', '/usr/bin/google-chrome', '/opt/google/chrome/chrome', '/usr/bin/chromium'].find(existsSync);   // Chrome first; Chromium as a fallback
const chrome = spawn(bin, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', '--no-default-browser-check',
  '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--window-size=1440,1000', 'about:blank'], { stdio: 'ignore', detached: true });   // own process group: killed as a whole
let done = false;
function cleanup() { if (done) return; done = true; try { process.kill(-chrome.pid, 'SIGKILL'); } catch {} try { rmSync(profile, { recursive: true, force: true }); } catch {} }
process.on('exit', cleanup); process.on('SIGINT', () => process.exit(130)); process.on('SIGTERM', () => process.exit(143));

try {
  let port = null;
  for (let k = 0; k < 600 && !port; k++) { try { port = readFileSync(join(profile, 'DevToolsActivePort'), 'utf8').split('\n')[0]; } catch { await sleep(100); } }
  if (!port) throw new Error('Chromium did not start');
  const pages = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  const ws = new WebSocket(pages.find(p => p.type === 'page').webSocketDebuggerUrl);
  await new Promise((ok, bad) => { ws.onopen = ok; ws.onerror = bad; });
  let id = 0; const waiting = new Map(), errors = [];
  ws.onmessage = ev => {
    const m = JSON.parse(ev.data);
    if (m.id && waiting.has(m.id)) { const [ok, bad] = waiting.get(m.id); waiting.delete(m.id); m.error ? bad(new Error(m.error.message)) : ok(m.result); }
    if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
    if (m.method === 'Runtime.consoleAPICalled' && /error|warn/.test(m.params.type)) errors.push(`console.${m.params.type}: ` + m.params.args.map(a => a.value ?? a.description).join(' '));
  };
  const send = (method, params = {}) => new Promise((ok, bad) => { const i = ++id; waiting.set(i, [ok, bad]); ws.send(JSON.stringify({ id: i, method, params })); });
  const evaluate = async expr => (await send('Runtime.evaluate', { expression: expr, returnByValue: true })).result.value;
  await send('Page.enable'); await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
  if (dark) await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'dark' }] });
  let loaded = false;
  async function show(hash) {
    if (!loaded) { await send('Page.navigate', { url: base + hash }); loaded = true; await sleep(1500); }
    else { await evaluate(`location.hash = ${JSON.stringify(hash)}; window.scrollTo(0, 0)`); await sleep(1300); }
  }
  async function snap(file) {
    const { data } = await send('Page.captureScreenshot', { format: 'png' });
    writeFileSync(file, Buffer.from(data, 'base64')); console.log('saved', file);
  }
  let k = 0;
  for (const t of targets) {
    if (t.startsWith('#')) { await show(t); await snap(join(out, `shot-${++k}.png`)); continue; }
    await show(`#/l/${t}/1`);
    const n = await evaluate(`document.querySelectorAll('#pips button').length`);
    if (!n) { errors.push(`no lesson "${t}"`); continue; }
    for (let s = 1; s <= n; s++) { if (s > 1) await show(`#/l/${t}/${s}`); await snap(join(out, `${t}-${s}.png`)); }
  }
  for (const e of errors) console.log('CONSOLE', e);
  ws.close();
} catch (e) { console.error(e.message); process.exitCode = 1; }
// stop Chromium (its whole process group) and let it exit before removing its profile, so nothing writes there afterwards
const exited = new Promise(r => chrome.exitCode !== null || chrome.signalCode ? r() : chrome.once('exit', r));
try { process.kill(-chrome.pid, 'SIGKILL'); } catch {}
await Promise.race([exited, sleep(5000)]); await sleep(300);
cleanup();
