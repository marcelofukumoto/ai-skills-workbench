#!/usr/bin/env node
// Plays a guided tour through the Workbench's own player (window.__devTour) in this workspace's browser, every way a
// presenter reaches its steps, and says whether it is ready to save. Writes nothing: the player stops every write while
// a tour plays, and this page's own routes refuse any that get past it.
//
//   node /workspace/.claude/skills/my-guided-tour/tour-check.mjs <tour.json> [options]
//
//   --live               play it in a Live tab (`?dev-channel=live`); a tour whose channel is "live" needs it
//   --sizes WxH,WxH      the screens to play it on (default 1440x900,1280x720: a laptop, and a shared screen)
//   --out DIR            where the pictures and the report go (default /workspace/artifacts/tours/<id>)
//   --save               when every check passes, save it to this Rancher's tours (PUT $CLAUDE_HARNESS_API/tours/<id>)
//
// For each size it plays: Next from the first step to the last (a picture of each step), Back to the first, a jump to
// every step from another, a reload in the middle (the step must come back), and the end (the page must be back where
// the tour started, the card gone). A step fails when it cannot set up the page or find what it points at, when its
// card covers its spotlight or is cut by the screen's edge, when it tried to save something, or when it does not look
// the same however it was reached. Words that read as advice, a time, or an em dash are warnings.
//
// Environment: RANCHER_URL and RANCHER_TOKEN (from /workspace/.env when the shell has not set them), CLAUDE_BROWSER_CDP,
// CLAUDE_HARNESS_API. PLAYWRIGHT_CORE may name playwright-core's folder where a plain import cannot find it.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const HELP = 'usage: tour-check.mjs <tour.json> [--live] [--sizes 1440x900,1280x720] [--out DIR] [--save]';
const argv = process.argv.slice(2);
const opt = { file: '', live: false, sizes: '1440x900,1280x720', out: '', save: false };

for (let i = 0; i < argv.length; i++) {
  const a = argv[i];

  if (a === '--live') opt.live = true;
  else if (a === '--save') opt.save = true;
  else if (a === '--sizes') opt.sizes = argv[++i] || '';
  else if (a === '--out') opt.out = argv[++i] || '';
  else if (a === '-h' || a === '--help') { console.log(HELP); process.exit(0); }
  else if (!opt.file) opt.file = a;
  else { console.error(`unknown argument ${ a }\n${ HELP }`); process.exit(2); }
}
if (!opt.file) {
  console.error(HELP);
  process.exit(2);
}

// -- the environment -------------------------------------------------------------------------------------------------

const env = { ...process.env };

try {
  for (const line of fs.readFileSync('/workspace/.env', 'utf8').split('\n')) {
    const m = /^([A-Z_]+)=(.*)$/.exec(line);

    if (m && !env[m[1]]) env[m[1]] = m[2];
  }
} catch { /* no .env here: the environment has to carry them */ }

const rancher = String(env.RANCHER_URL || env.API || '').replace(/\/+$/, '');
const token = env.RANCHER_TOKEN || '';
const harness = String(env.CLAUDE_HARNESS_API || 'http://dev-api.dev-system.svc.cluster.local:8080').replace(/\/+$/, '');

if (!rancher || !token) {
  console.error('tour-check: RANCHER_URL and RANCHER_TOKEN are needed (they are in /workspace/.env in a workspace)');
  process.exit(2);
}

/** playwright-core, as the other skills import it; else from the global roots, or PLAYWRIGHT_CORE. */
async function playwright() {
  try {
    return (await import('playwright-core')).chromium;
  } catch { /* not beside this script: look further */ }
  const require = createRequire(import.meta.url);
  const roots = [env.PLAYWRIGHT_CORE ? path.dirname(env.PLAYWRIGHT_CORE) : '', '/usr/local/lib/node_modules'];

  try {
    roots.push(execSync('npm root -g', { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim());
  } catch { /* no npm */ }
  for (const root of roots.filter(Boolean).flatMap((r) => [r, `${ r }/@playwright/cli/node_modules`])) {
    try {
      const m = await import(pathToFileURL(require.resolve(`${ root }/playwright-core`)).href);

      return m.chromium || m.default?.chromium;
    } catch { /* not there */ }
  }
  throw new Error('playwright-core is not installed where this can find it (set PLAYWRIGHT_CORE to its folder)');
}

/** This workspace's own context in the shared browser (cdp.mjs), or the browser's first one. */
async function browserContext(chromium) {
  let cdp = { cdpEndpoint: async(c) => c || 'http://localhost:9222', workspaceContext: async(b) => b.contexts()[0] || b.newContext() };

  for (const where of ['/workspace/bin/cdp.mjs', '/workspace/cdp.mjs']) {
    try {
      cdp = await import(where);
      break;
    } catch { /* not laid out here */ }
  }
  const endpoint = await cdp.cdpEndpoint(env.CLAUDE_BROWSER_CDP);
  const browser = await chromium.connectOverCDP(endpoint);

  return { browser, context: await cdp.workspaceContext(browser, endpoint) };
}

// -- the tour ----------------------------------------------------------------------------------------------------------

let tour;

try {
  tour = JSON.parse(fs.readFileSync(opt.file, 'utf8'));
} catch (e) {
  console.error(`tour-check: ${ opt.file } is not JSON: ${ e.message }`);
  process.exit(1);
}
const id = String(tour?.id || 'tour');
const steps = Array.isArray(tour?.steps) ? tour.steps : [];
const out = opt.out || (fs.existsSync('/workspace') ? `/workspace/artifacts/tours/${ id }` : path.resolve(`tour-check-${ id }`));
const channel = opt.live ? 'live' : 'stable';
const start = tour?.start || '/dev/c/_/my-work';
const sizes = opt.sizes.split(',').map((s) => s.trim()).filter(Boolean).map((s) => {
  const [w, h] = s.split('x').map(Number);

  return { label: s, width: w, height: h };
}).filter((s) => s.width >= 320 && s.height >= 320);

fs.mkdirSync(out, { recursive: true });

const failures = [];
const warnings = [];
const fail = (where, what) => failures.push(`${ where }: ${ what }`);
const warn = (where, what) => warnings.push(`${ where }: ${ what }`);

// The words: what the presentations' rules call advice, a time on a card, an em dash
const words = (s) => [s.body, s.info, s.story?.from, s.story?.did].filter(Boolean).join('\n');

steps.forEach((s, i) => {
  const w = words(s);
  const where = `step ${ i + 1 } "${ s.title }"`;

  if (/—/.test(w)) warn(where, 'an em dash; use a colon, a comma or two sentences');
  if (/\b(should|make sure|we recommend|you may want|feel free|don't forget)\b/i.test(w)) warn(where, 'words that read as advice; cards state facts');
  if (/\b\d+\s*(seconds?|secs?|minutes?|mins?)\b/i.test(w)) warn(where, 'a time on the card; tours never show one');
});
if (channel !== 'live' && tour?.channel === 'live') {
  fail('tour', 'its channel is "live": check it with --live, in a Live tab');
}

// -- playing it --------------------------------------------------------------------------------------------------------

const chromium = await playwright();
const { browser, context } = await browserContext(chromium);
const host = new URL(rancher).hostname;

await context.addCookies([{ name: 'R_SESS', value: token, domain: host, path: '/', secure: true, httpOnly: true }]);
const page = await context.newPage();

// The person's own usage meters are never in a picture (the private group of the status footer)
await page.addInitScript(() => {
  const hide = () => {
    if (!document.getElementById('tour-check-private')) {
      const style = document.createElement('style');

      style.id = 'tour-check-private';
      style.textContent = '[data-meter-group="claude"]{visibility:hidden!important}';
      (document.head || document.documentElement).appendChild(style);
    }
  };

  document.addEventListener('DOMContentLoaded', hide);
  try { hide(); } catch { /* no document yet */ }
});
const leftThePage = [];
const visitWrites = new Set();
const pageErrors = [];

// A workspace page's own visit writes (POST prepare, presence and status/refresh on /workspaces/<name>/, prepare only
// unforced), which a player that has tour-writes.mjs's rule for them lets through, as the page sends them for any visit,
// are refused and noted rather than failed
const VISIT_WRITE = /\/(?:devapis\/workspaces\/proxy|proxy\/workspaces)\/[a-z0-9][a-z0-9-]*\/(prepare|presence|status\/refresh)(?:\?([^#]*))?$/;
const visitWrite = (m, u) => {
  const match = m === 'POST' ? VISIT_WRITE.exec(u) : null;

  return !!match && !(match[1] === 'prepare' && new URLSearchParams(match[2] || '').get('force') === '1');
};
// And the page's seen mark, the fourth visit write: a preferences PATCH that only sets `seen.<workspace>`. The page
// batches it for five seconds, so a tour that ends sooner sends it after the player's guard is gone
const seenMark = (m, u, body) => {
  if (m !== 'PATCH' || !/\/(?:devapis\/prefs\/proxy|proxy\/prefs)\/[^/?#]+(?:\?[^#]*)?$/.test(u)) {
    return false;
  }
  try {
    const { ops } = JSON.parse(body || '{}');

    return Array.isArray(ops) && ops.length > 0 && ops.every((o) => o?.op === 'set' && /^seen\.[a-z0-9][a-z0-9-]*$/.test(String(o.path || '')));
  } catch {
    return false;
  }
};

// Nothing written, by this page at least: Rancher's who-am-I goes, its own preference saves are answered with their
// own body, a workspace page's visit writes are refused and noted (the player let them out on purpose), every other
// write is refused and listed (the player should have stopped it before it got here)
await page.route('**/*', (route) => {
  const r = route.request();
  const m = r.method();

  if (['GET', 'HEAD', 'OPTIONS'].includes(m) || (m === 'POST' && /\/v1\/ext\.cattle\.io\.selfuser/.test(r.url()))) {
    return route.continue();
  }
  if (m === 'PUT' && /\/v1\/userpreferences\//.test(r.url())) {
    return route.fulfill({ status: 200, contentType: 'application/json', body: r.postData() || '{}' });
  }
  if (visitWrite(m, r.url()) || seenMark(m, r.url(), r.postData())) {
    visitWrites.add(`${ m } ${ r.url().replace(/^https?:\/\/[^/]+/, '') }`);

    return route.abort();
  }
  leftThePage.push(`${ m } ${ r.url().replace(/^https?:\/\/[^/]+/, '') }`);

  return route.abort();
});
page.on('pageerror', (e) => pageErrors.push(e.message.slice(0, 200)));

const url = (p) => `${ rancher }/dashboard${ p }${ p.includes('?') ? '&' : '?' }dev-channel=${ channel }`;
const state = () => page.evaluate(() => {
  const s = window.__devTour?.state;
  const card = document.querySelector('[data-testid="ui-coach-card"]')?.getBoundingClientRect();

  return s ? {
    on: !!s.tour, index: s.index, ready: s.ready, error: s.error, blocked: [...s.blocked], boxes: s.boxes.map((b) => ({ ...b })),
    card: card ? { x: card.left, y: card.top, width: card.width, height: card.height } : null, view: { width: innerWidth, height: innerHeight },
  } : null;
});

async function ready(i) {
  await page.waitForFunction((n) => {
    const s = window.__devTour?.state;

    return s?.tour && s.index === n && s.ready;
  }, i, { timeout: 45000 });
  await page.waitForTimeout(500);
}

const overlap = (a, b) => Math.max(0, Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y));
const seen = {};

/** One step as it shows now: the checks every way of reaching it shares. */
async function look(i, how, size) {
  const s = await state();
  const step = steps[i];
  const where = `${ size.label } ${ how } step ${ i + 1 } "${ step.title }"`;

  if (!s?.on) {
    fail(where, 'the tour is not playing');

    return;
  }
  if (s.error) fail(where, s.error);
  if (s.blocked.length) fail(where, `it tried to save something: ${ s.blocked.join('; ') }`);
  const targets = Array.isArray(step.target) ? step.target.length : step.target ? 1 : 0;

  if (targets && s.boxes.length < targets) {
    (s.boxes.length ? warn : fail)(where, `${ s.boxes.length } of its ${ targets } spotlight(s) on the screen`);
  }
  if (s.card) {
    const c = s.card;

    if (c.x < 0 || c.y < 0 || c.x + c.width > s.view.width + 1 || c.y + c.height > s.view.height + 1) {
      fail(where, 'its card is cut by the edge of the screen');
    }
    if (s.boxes.some((b) => overlap(c, b) > 16)) {
      fail(where, 'its card covers what it points at');
    }
  }
  const key = `${ size.label } ${ i }`;
  const shape = s.boxes.map((b) => [b.x, b.y, b.width, b.height]);

  if (!seen[key]) {
    seen[key] = shape;
  } else if (seen[key].length !== shape.length || seen[key].some((b, k) => b.some((v, j) => Math.abs(v - shape[k][j]) > 8))) {
    fail(where, 'it does not look the same as when it was reached by Next');
  }
}

let exitCode = 0;

try {
  await page.goto(url(start), { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.__devTour, null, { timeout: 90000 }).catch(() => {
    throw new Error(`this ${ channel } Workbench has no guided-tour player (window.__devTour); ${ channel === 'stable' ? 'a Live tab (--live) may have it' : 'the Live build has none either' }`);
  });
  await page.waitForTimeout(2500);
  const problems = await page.evaluate((t) => window.__devTour.read(t), tour);

  problems.forEach((p) => fail('format', p));
  if (!problems.length) {
    for (const size of sizes) {
      const dir = path.join(out, size.label);

      fs.mkdirSync(dir, { recursive: true });
      await page.setViewportSize({ width: size.width, height: size.height });
      await page.goto(url(start), { waitUntil: 'domcontentloaded' });
      await page.waitForFunction(() => window.__devTour, null, { timeout: 90000 });
      await page.waitForTimeout(2000);
      const startPath = new URL(page.url()).pathname;

      // Next, from the first step to the last, with a picture of each
      await page.evaluate((t) => window.__devTour.play(t).catch((e) => { window.__tourCheckError = e.message; }), tour);
      for (let i = 0; i < steps.length; i++) {
        await ready(i);
        await look(i, 'next', size);
        // A script's Next leaves a keyboard's focus ring on the card's title; a person's press does not
        await page.evaluate(() => document.activeElement?.blur?.());
        await page.screenshot({ path: path.join(dir, `${ String(i + 1).padStart(2, '0') }-${ steps[i].id }.png`) });
        if (i < steps.length - 1) {
          await page.evaluate(() => window.__devTour.next());
        }
      }
      // Back, to the first
      for (let i = steps.length - 2; i >= 0; i--) {
        await page.evaluate(() => window.__devTour.back());
        await ready(i);
        await look(i, 'back', size);
      }
      // A jump to every step, each from another (a stride that visits them all)
      let stride = Math.max(1, Math.floor(steps.length / 2) + 1);

      while (steps.length > 1 && gcd(stride, steps.length) !== 1) stride += 1;
      for (let k = 1; k <= steps.length; k++) {
        const j = (k * stride) % steps.length;

        await page.evaluate((n) => window.__devTour.jump(n), j);
        await ready(j);
        await look(j, 'jump', size);
      }
      // A reload in the middle: the same step comes back
      const mid = Math.floor(steps.length / 2);

      await page.evaluate((n) => window.__devTour.jump(n), mid);
      await ready(mid);
      await page.reload({ waitUntil: 'domcontentloaded' });
      await ready(mid).catch(() => fail(`${ size.label } reload step ${ mid + 1 }`, 'the tour did not come back after a reload'));
      await look(mid, 'reload', size);
      // The end: the page back where the tour started, nothing of the tour left
      await page.evaluate(() => window.__devTour.stop());
      await page.waitForFunction(() => !window.__devTour.state.tour, null, { timeout: 30000 }).catch(() => fail(`${ size.label } end`, 'the tour did not end'));
      await page.waitForTimeout(800);
      if (new URL(page.url()).pathname !== startPath) {
        fail(`${ size.label } end`, `the page is at ${ new URL(page.url()).pathname }, not back at ${ startPath }`);
      }
      if (await page.$('[data-testid="ui-coach-card"]')) {
        fail(`${ size.label } end`, 'the card is still on the page');
      }
      await page.screenshot({ path: path.join(dir, 'zz-ended.png') });
    }
  }
} catch (e) {
  fail('run', e.message);
} finally {
  leftThePage.forEach((w) => fail('writes', `left the page: ${ w }`));
  visitWrites.forEach((w) => warn('writes', `a workspace page's own visit write (prepare, presence or status/refresh, which the player lets through, or the seen mark it batches, which can go after the tour ends), as a person's visit sends it; not sent by this check: ${ w }`));
  pageErrors.forEach((e) => fail('page', `error: ${ e }`));
  await page.close().catch(() => {});
  await browser.close().catch(() => {});
}

function gcd(a, b) {
  return b ? gcd(b, a % b) : a;
}

// -- the verdict -------------------------------------------------------------------------------------------------------

const seconds = steps.reduce((sum, s) => sum + (Number(s.seconds) || 0), 0);
const passed = !failures.length;
const report = {
  tour: id, title: tour?.title || '', channel, steps: steps.length, seconds, sizes: sizes.map((s) => s.label), at: new Date().toISOString(), passed, failures, warnings,
};

fs.writeFileSync(path.join(out, 'check.json'), `${ JSON.stringify(report, null, 2) }\n`);
fs.writeFileSync(path.join(out, 'report.md'), [
  `# ${ tour?.title || id }: ${ passed ? 'ready to save' : 'not ready' }`,
  '',
  `${ steps.length } steps, ${ seconds } s, played in a ${ channel } tab at ${ sizes.map((s) => s.label).join(' and ') }: Next, Back, a jump to every step, a reload, the end.`,
  '',
  ...(failures.length ? ['## Failures', '', ...failures.map((f) => `- ${ f }`), ''] : []),
  ...(warnings.length ? ['## Warnings', '', ...warnings.map((w) => `- ${ w }`), ''] : []),
  `Pictures: ${ sizes.map((s) => `${ s.label }/`).join(', ') } (one per step, in order, and the page after the end).`,
  '',
].join('\n'));

console.log(`${ passed ? 'PASS' : 'FAIL' } ${ id }: ${ steps.length } steps, ${ seconds } s, ${ sizes.map((s) => s.label).join(' + ') }, ${ channel } tab`);
failures.forEach((f) => console.log(`  FAIL ${ f }`));
warnings.forEach((w) => console.log(`  warn ${ w }`));
console.log(`  report and pictures: ${ out }`);

if (!passed) {
  exitCode = 1;
} else if (opt.save) {
  const body = { ...tour, checked: { at: report.at, sizes: report.sizes, channel, orders: ['next', 'back', 'jump', 'reload', 'end'] } };

  try {
    let r;
    let text = '';

    // A 503 is dev-api between pods (the write lease moving to a new one): it says when to send it again
    for (let tries = 0; tries < 6; tries++) {
      r = await fetch(`${ harness }/tours/${ encodeURIComponent(id) }`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      text = await r.text();
      if (r.status !== 503) {
        break;
      }
      await new Promise((resolve) => setTimeout(resolve, 5000));
    }

    if (r.ok) {
      console.log(`  saved: ${ id } is on this Rancher's Guided tours`);
    } else {
      console.log(`  NOT saved (${ r.status }): ${ text.slice(0, 200) }`);
      exitCode = 1;
    }
  } catch (e) {
    console.log(`  NOT saved: ${ e.message }`);
    exitCode = 1;
  }
}
process.exit(exitCode);
