import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const require = createRequire('/workspace/mf/tools/node_modules/');
const puppeteer = require('puppeteer-core');

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const day = JSON.parse(readFileSync(join(root, 'data', 'day.json'), 'utf8'));

const ICONS = {
  ballot: '<rect x="3" y="10" width="20" height="12" fill="none" stroke-width="1.8"/><rect x="9" y="10" width="8" height="4" fill="none" stroke-width="1.8"/><path d="M8 10 L13 4 L18 10" fill="none" stroke-width="1.8" stroke-linejoin="round"/>',
  bomb: '<circle cx="11" cy="15" r="7" fill="none" stroke-width="1.8"/><path d="M15 10 L20 5" stroke-width="1.8"/><path d="M20 5 L22 3 M20 5 L23 5 M20 5 L21 8" stroke-width="1.6"/><circle cx="9" cy="13" r="1.6" fill="currentColor" stroke="none"/>',
  flood: '<rect x="4" y="13" width="18" height="9" fill="none" stroke-width="1.8"/><path d="M13 2 C13 2 8 8 8 11 a5 5 0 0 0 10 0 C18 8 13 2 13 2 Z" fill="none" stroke-width="1.8" stroke-linejoin="round"/>',
  flags: '<path d="M4 22 V4" stroke-width="1.8"/><path d="M4 5 L13 5 L11 8 L13 11 L4 11 Z" fill="none" stroke-width="1.8" stroke-linejoin="round"/><path d="M22 22 V4" stroke-width="1.8"/><path d="M22 5 L13 5 L15 8 L13 11 L22 11 Z" fill="none" stroke-width="1.8" stroke-linejoin="round"/>',
};

let html = readFileSync(join(here, 'page.html'), 'utf8')
  .replace(/\{\{DATE\}\}/g, day.date.toUpperCase())
  .replace(/\{\{STRAPLINE\}\}/g, day.strapline.toUpperCase())
  .replace(/\{\{LEAD_COUNTRY\}\}/g, day.lead.country.toUpperCase())
  .replace(/\{\{LEAD_REGION\}\}/g, day.lead.region.toUpperCase())
  .replace(/\{\{LEAD_FIELD\}\}/g, day.lead.field.toUpperCase())
  .replace(/\{\{LEAD_HEADLINE\}\}/g, day.lead.headline)
  .replace(/\{\{LEAD_DECK\}\}/g, day.lead.deck)
  .replace(/\{\{LEAD_FACTS\}\}/g, day.lead.facts.slice(0, 2).map(f => `<li>${f}</li>`).join('\n'))
  .replace(/\{\{LEAD_GRAPHIC_LABEL\}\}/g, day.lead.graphicLabel)
  .replace(/\{\{LEAD_STATUS\}\}/g, day.lead.status)
  .replace(/\{\{SECONDS\}\}/g, day.seconds.map((s, i) => `
    <article class="card second" id="second-${i}">
      <div class="card-kicker"><span class="chip">${s.region} · ${s.field}</span><span class="status">${s.status}</span><span class="card-country">${s.country}</span></div>
      <h3>${s.headline}</h3>
      <p class="deck">${s.deck}</p>
      <div class="graphic stamp-wrap"><span class="stamp">${s.stamp}</span></div>
      <ul class="facts">${s.facts.slice(0, 2).map(f => `<li>${f}</li>`).join('')}</ul>
    </article>`).join('\n'))
  .replace(/\{\{BRIEFS\}\}/g, day.briefs.map(b => `
    <article class="card brief">
      <div class="card-kicker"><svg class="pict" viewBox="0 0 26 26" aria-hidden="true">${ICONS[b.icon] || ''}</svg><span class="card-country brief-country">${b.country}</span></div>
      <h4>${b.headline}</h4>
      <p>${b.text}</p>
    </article>`).join('\n'))
  .replace(/\{\{NUMBERS\}\}/g, day.numbers.map(n => `
      <div class="num"><div class="num-figure">${n.figure}</div><div class="num-label">${n.label}</div></div>`).join('\n'))
  .replace(/\{\{SPORT\}\}/g, `<strong>SPORT — TOKYO:</strong> ${day.sport.headline}`)
  .replace(/\{\{SOURCES\}\}/g, `Sources: ${day.sources}`);

const css = readFileSync(join(here, 'style.css'), 'utf8');
const js = readFileSync(join(here, 'graphics.js'), 'utf8');
html = html
  .replace('<link rel="stylesheet" href="style.css">', `<style>\n${css}\n</style>`)
  .replace('<script src="graphics.js"></script>', `<script>\n${js}\n</script>`);
writeFileSync(join(here, 'page.rendered.html'), html);

const browser = await puppeteer.launch({
  executablePath: '/usr/bin/chromium',
  headless: 'new',
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--font-render-hinting=none'],
});
const page = await browser.newPage();
await page.setViewport({ width: 1024, height: 1024, deviceScaleFactor: 1 });
await page.setContent(html, { waitUntil: 'networkidle0' });
await page.evaluate(() => document.fonts.ready);
await new Promise(r => setTimeout(r, 300));
const metrics = await page.evaluate(() => {
  const bands = [];
  const page = document.querySelector('.page');
  const kids = [...page.children];
  for (const k of kids) {
    const r = k.getBoundingClientRect();
    bands.push({ cls: k.className, top: Math.round(r.top), bottom: Math.round(r.bottom), h: Math.round(r.height) });
  }
  const r = page.getBoundingClientRect();
  return {
    sw: document.documentElement.scrollWidth,
    sh: document.documentElement.scrollHeight,
    pageBottom: Math.round(r.bottom),
    bands,
  };
});
console.log('page metrics', JSON.stringify(metrics, null, 1));
const guard = await page.evaluate(() => {
  let maxBottom = 0, maxRight = 0, worst = '';
  for (const el of document.querySelectorAll('.page *')) {
    const r = el.getBoundingClientRect();
    if (r.bottom > maxBottom) { maxBottom = r.bottom; worst = el.className || el.tagName; }
    if (r.right > maxRight) maxRight = r.right;
  }
  return {
    scrollH: document.body.scrollHeight,
    scrollW: document.body.scrollWidth,
    maxBottom: Math.round(maxBottom),
    maxRight: Math.round(maxRight),
    worst,
  };
});
console.log('guard', JSON.stringify(guard));
if (guard.scrollH > 1024 || guard.maxBottom > 1024 || guard.maxRight > 1024 || guard.scrollW > 1024) {
  console.error(`GUARD FAIL: scrollHeight=${guard.scrollH} maxBottom=${guard.maxBottom} (${guard.worst}) maxRight=${guard.maxRight}`);
  await browser.close();
  process.exit(1);
}
console.log('guard ok: last element bottom', guard.maxBottom);
await page.screenshot({ path: join(root, 'entry.png'), type: 'png' });
await browser.close();
console.log('wrote entry.png');
