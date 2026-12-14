// Shared by the scripts: the site's course list, and running a script once per course.
const fs = require('fs'), path = require('path'), vm = require('vm'), { spawnSync } = require('child_process');
const root = path.join(__dirname, '..');
function site() {
  const ctx = {}; ctx.window = ctx; vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(root, 'courses/index.js'), 'utf8'), ctx);
  return ctx.FR_SITE;
}
// Re-run `script` with each course id as its first argument (plus any other arguments), then exit with 1 if any failed.
function forEachCourse(script, extra = []) {
  let failed = 0;
  for (const c of site().courses) {
    const r = spawnSync(process.execPath, [script, c.id, ...extra], { stdio: 'inherit' });
    if (r.status !== 0) failed++;
  }
  process.exit(failed ? 1 : 0);
}
module.exports = { root, site, forEachCourse };
