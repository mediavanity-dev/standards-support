// Builds voicings/*.html from scripts/voicings.json: the "Chords in this tune" diagrams exactly as the Standards app
// draws them (guitar shape + piano voicing, chosen across the tune so each chord moves as little as possible).
// Refresh the data from the app first if its voicing engine changes:
//   cd ../LIVE_Standards && node ../SITE_standards-support/scripts/extract-voicings.mjs ../SITE_standards-support/scripts/voicings.json
// then: node scripts/make-voicings.mjs   (and update sitemap.xml if tunes were added)
// Only the chords of each tune are shown, never a bar-by-bar chart, melody or lyrics.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const BASE = 'https://mediavanity-dev.github.io/standards-support/';
const APP = 'https://apps.apple.com/app/id6835298078';
const d = JSON.parse(readFileSync(new URL('./voicings.json', import.meta.url), 'utf8'));
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const flat = (s) => s.replace(/([A-G])b/g, '$1♭').replace(/([A-G])#/g, '$1♯');
const slug = (t) => t.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const keyName = (k) => { const m = /^([A-G][b#]?)(m?)/.exec(k); return `${flat(m[1])} ${m[2] ? 'minor' : 'major'}`; };
const lastmod = '2026-12-12';

const head = (title, desc, path) => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="apple-itunes-app" content="app-id=6835298078">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${BASE}${path}">
<link rel="stylesheet" href="../style.css">
<style>
.vg{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;margin:16px 0 24px}
.vc{--root:#D9822B;--acc:#2447D8;--key:#fff;--ink:#16202B;--blk:#16202B;background:#fff;color:#16202B;border:1px solid var(--line);border-radius:12px;padding:10px 8px 8px;text-align:center}
.vc h3{margin:0 0 4px;font-size:1.15rem}
.vc .sym sup{font-size:.7em}
.vc svg{display:block;margin:4px auto;height:auto}
.vc svg:not(.pn){width:84px}
.vc svg.pn{width:128px}
.vc .s{stroke:var(--ink);stroke-width:.8;fill:none}
.vc .t{fill:var(--ink)}
.vc p{margin:4px 0 0;font-size:.78rem;line-height:1.35;color:#3a4654}
.legend span{display:inline-block;width:.8em;height:.8em;border-radius:50%;vertical-align:-.05em;margin-right:3px}
.tunes{padding-left:1.2em}
@media (min-width:560px){.tunes{columns:2}}
</style>
</head>
<body>
<main>
<p class="eyebrow"><a href="../">Standards</a> · <a href="./">Jazz voicings</a></p>
`;
const foot = `<h2>About these voicings</h2>
<p>The chords are the common-practice harmony for each tune, the changes jazz musicians widely play on it, written out independently. No melodies or lyrics are included. Titles are used only to identify the tunes; each composition belongs to its composers and publishers. Players and recordings vary, so you may hear other changes on some recordings.</p>
<p class="foot"><a href="../">Standards support</a> · <a href="../privacy.html">Privacy policy</a></p>
</main>
</body>
</html>
`;
const legend = `<p class="legend"><b>Reading the diagrams.</b> Guitar: strings run from low E on the left to high E on the right; a thick top line is the nut, and for a shape higher up the neck the number beside it is the fret of its top row; × means don't play that string. The frets are also written under each diagram. Piano: the left hand plays the bass note, the right hand the other keys. <span style="background:#D9822B"></span>Orange is the root; <span style="background:#2447D8"></span>blue are the other chord tones.</p>`;
const badge = `<p class="badge"><a href="${APP}"><img src="https://toolbox.marketingtools.apple.com/api/v2/badges/download-on-the-app-store/black/en-us" alt="Download on the App Store" height="54"></a></p>`;

mkdirSync(new URL('../voicings/', import.meta.url), { recursive: true });
const pages = [];
for (const t of d.tunes) {
  const s = slug(t.t), key = keyName(t.key), form = t.form.replace(' · ', ', ');
  const names = t.chords.map((c) => flat(c.name));
  const cards = t.chords.map((c) => {
    const [g, p] = c.desc.map((x) => flat(x.replace(/^Guitar, strings low to high: /, '').replace(/^Piano: /, '')));
    return `<div class="vc"><h3>${c.sym}</h3>${c.svgs.join('')}<p>Guitar: ${esc(g)}<br>Piano: ${esc(p)}</p></div>`;
  }).join('\n');
  const title = `${t.t}: jazz guitar and piano voicings`;
  const desc = `Guitar shapes and piano voicings for every chord in ${t.t} (${key}): ${names.slice(0, 6).join(', ')}${names.length > 6 ? ' and more' : ''}, chosen so each chord moves smoothly to the next.`;
  writeFileSync(new URL(`../voicings/${s}.html`, import.meta.url), head(title, desc, `voicings/${s}.html`) + `<h1>${esc(t.t)}: guitar and piano voicings</h1>
<p>Every chord in <b>${esc(t.t)}</b> in its usual key, ${key} (${form}), with a guitar shape and a piano voicing for each. The voicings are chosen across the whole tune so that each chord moves as little as possible from the one before, which is how jazz players comp through changes.</p>
${legend}
<div class="vg">
${cards}
</div>
<h2>The whole chart, in any key</h2>
<p>These are the voicings the <b>Standards</b> app shows for this tune. In the app you get the full chart, bar by bar, in any key and for guitar, piano or a horn part, with playback to practice over. ${esc(t.t)} is one of its 30 free tunes; Pro adds 129 more.</p>
${badge}
<p><a href="./">Voicings for nine more standards</a></p>
` + foot);
  pages.push({ t: t.t, s, key });
}
writeFileSync(new URL('../voicings/index.html', import.meta.url), head('Jazz standards: guitar and piano voicings for 10 tunes', 'Guitar shapes and piano voicings for every chord in ten jazz standards, from Autumn Leaves to All of Me, chosen so each chord moves smoothly to the next.', 'voicings/') + `<h1>Guitar and piano voicings for ten jazz standards</h1>
<p>For each tune: every chord, with a guitar shape and a piano voicing chosen so each chord moves as little as possible from the one before. Free to use for practice and lessons.</p>
<ul class="tunes">
${pages.map((p) => `<li><a href="${p.s}.html">${esc(p.t)}</a> <span class="mute">(${p.key})</span></li>`).join('\n')}
</ul>
<p>All ten are among the 30 free tunes in <b>Standards</b>, which has full charts for 159 standards in any key, with playback.</p>
${badge}
` + foot);
const sm = readFileSync(new URL('../sitemap.xml', import.meta.url), 'utf8').replace(/\s*<url><loc>[^<]*\/voicings\/[^<]*<\/loc>.*?<\/url>/g, '');
const add = ['voicings/', ...pages.map((p) => `voicings/${p.s}.html`)].map((p) => `  <url><loc>${BASE}${p}</loc><lastmod>${lastmod}</lastmod></url>`).join('\n');
writeFileSync(new URL('../sitemap.xml', import.meta.url), sm.replace('</urlset>', `${add}\n</urlset>`));
console.log(pages.map((p) => p.s).join('\n'));
