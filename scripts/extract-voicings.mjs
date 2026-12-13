// Temporary: extract the "Chords in this tune" palette (guitar + piano diagrams) for ten tunes, as the app draws them.
import { createServer } from 'node:http';
import { readFileSync, writeFileSync, existsSync, statSync } from 'node:fs';
import { join, extname, normalize } from 'node:path';
import { chromium } from 'playwright-core';
const root = process.cwd();
const types = { '.html': 'text/html', '.js': 'text/javascript', '.woff2': 'font/woff2' };
const server = createServer((req, res) => { const p = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^[\\/]+/, ''); const f = join(root, p || 'index.html'); if (!existsSync(f) || statSync(f).isDirectory()) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'content-type': types[extname(f)] || 'application/octet-stream' }); res.end(readFileSync(f)); });
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const b = await chromium.launch({ channel: 'msedge' });
const p = await b.newPage({ viewport: { width: 390, height: 844 } });
await p.addInitScript(() => { try { localStorage.clear(); } catch {} });
await p.goto(`http://127.0.0.1:${server.address().port}/index.html`); await p.waitForFunction(() => document.querySelector('.chart'));
const TUNES = ['Autumn Leaves', 'All the Things You Are', 'Blue Bossa', 'Fly Me to the Moon', 'The Girl from Ipanema', 'Misty', 'Satin Doll', 'Take the A Train', 'Summertime', 'All of Me'];
const r = await p.evaluate((TUNES) => {
  const cs = getComputedStyle(document.documentElement); const vars = {};
  for (const v of ['--root', '--acc', '--key', '--ink', '--blk', '--line', '--panel', '--muted', '--bg', '--text', '--fg']) vars[v] = cs.getPropertyValue(v).trim();
  const rules = [...document.styleSheets].flatMap((ss) => { try { return [...ss.cssRules]; } catch { return []; } }).map((x) => x.cssText)
    .filter((t) => /(^|[ ,])(svg|\.s\b|\.t\b|\.pn|line|text|circle|rect)/.test(t)).slice(0, 60);
  S.view = 'clean'; S.inst = 'both'; S.shift = 0;
  const tunes = TUNES.map((t) => {
    const i = SONGS.findIndex((s) => s.t === t); if (i < 0) return { t, missing: true };
    pick(i);
    const key = document.querySelector('#key').selectedOptions[0].text;
    const form = (document.body.innerText.match(/[A-E]+ · \d+ bars|\d+ bars/) || [''])[0];
    const chords = [...document.querySelectorAll('.pal button')].map((bt) => ({
      name: bt.getAttribute('aria-label'), sym: bt.querySelector('.sym').outerHTML,
      svgs: [...bt.querySelectorAll('svg')].map((s) => s.outerHTML), desc: [...bt.querySelectorAll('svg')].map((s) => s.getAttribute('aria-label')),
    }));
    return { t, note: SONGS[i].note || '', key, form, chords };
  });
  return { vars, rules, tunes };
}, TUNES);
writeFileSync(process.argv[2], JSON.stringify(r, null, 1));
console.log(r.tunes.map((x) => `${x.t}: ${x.missing ? 'MISSING' : `${x.key} | ${x.form} | ${x.chords.length} chords`}`).join('\n'));
console.log(r.vars); console.log(r.rules.join('\n'));
await b.close(); server.close();
