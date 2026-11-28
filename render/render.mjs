import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const require = createRequire('/workspace/mf/tools/node_modules/');
const puppeteer = require('puppeteer-core');

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const day = JSON.parse(readFileSync(join(root, 'data', 'day.json'), 'utf8'));

let html = readFileSync(join(here, 'page.html'), 'utf8')
  .replace(/\{\{DATE\}\}/g, day.date.toUpperCase())
  .replace(/\{\{STRAPLINE\}\}/g, day.strapline.toUpperCase())
  .replace(/\{\{LEAD_COUNTRY\}\}/g, day.lead.country.toUpperCase())
  .replace(/\{\{LEAD_REGION\}\}/g, day.lead.region.toUpperCase())
  .replace(/\{\{LEAD_FIELD\}\}/g, day.lead.field.toUpperCase())
  .replace(/\{\{LEAD_HEADLINE\}\}/g, day.lead.headline)
  .replace(/\{\{LEAD_DECK\}\}/g, day.lead.deck)
  .replace(/\{\{LEAD_FACTS\}\}/g, day.lead.facts.map(f => `<li>${f}</li>`).join('\n'))
  .replace(/\{\{LEAD_GRAPHIC_LABEL\}\}/g, day.lead.graphicLabel)
  .replace(/\{\{SECONDS\}\}/g, day.seconds.map((s, i) => `
    <article class="card second" id="second-${i}">
      <div class="card-kicker"><span class="chip">${s.region} · ${s.field}</span><span class="card-country">${s.country}</span></div>
      <h3>${s.headline}</h3>
      <p class="deck">${s.deck}</p>
      <div class="graphic" id="graphic-${i}"></div>
      <ul class="facts">${s.facts.map(f => `<li>${f}</li>`).join('')}</ul>
    </article>`).join('\n'))
  .replace(/\{\{BRIEFS\}\}/g, day.briefs.map(b => `
    <article class="card brief">
      <div class="card-kicker"><span class="chip">${b.region}</span><span class="card-country">${b.country}</span></div>
      <h4>${b.headline}</h4>
      <p>${b.text}</p>
    </article>`).join('\n'))
  .replace(/\{\{SPORT\}\}/g, `
    <article class="sport">
      <span class="chip">${day.sport.region} · Sport</span>
      <p><strong>${day.sport.headline}.</strong> ${day.sport.text}</p>
    </article>`)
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
await page.screenshot({ path: join(root, 'entry.png'), type: 'png' });
await browser.close();
console.log('wrote entry.png');
