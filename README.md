# world-news-20261127

[![make.fun · news-image-20261127](https://make.fun/badge/news-image-20261127.svg)](https://make.fun/bounty/news-image-20261127?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261127)
[![rank](https://make.fun/badge/news-image-20261127/techledger10-glitch/world-news-20261127/rank.svg)](https://make.fun/bounty/news-image-20261127/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261127)
[![reward](https://make.fun/badge/news-image-20261127/techledger10-glitch/world-news-20261127/reward.svg)](https://make.fun/bounty/news-image-20261127?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261127)

One 1024×1024 front page summing up the world's news of **Friday 27 November 2026**:
the New Zealand 65-65 election deadlock (lead, with a parliament-seat hemicycle),
France's recession, Norse Atlantic's Norwegian bankruptcy, four briefs from
Bangladesh, Indonesia and Mexico/US, the Malinin skating record, a six-region
world strip, and the source line. The wire the image is drawn from is in
`data/day.json`.

## Run it

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only, no network) copies the committed
`entry.png` to `${MAKEFUN_OUTPUT_DIR ?? '/output'}/entry.png`. Running it twice
writes byte-identical files.

## Re-render the image (dev time)

```
node render/render.mjs
```

This loads `data/day.json` into `render/page.html`, draws the SVG graphics,
and screenshots the page at 1024×1024 with Chromium (puppeteer-core) into
`entry.png`. It fails if anything would overflow the page.

## Verify

```
node scripts/verify.mjs
```

Checks the PNG signature, 1024×1024 dimensions, ≤ 1 MiB size, byte-identical
output across two runs of `main.ts`, and writes a 300px-wide `out/thumb.png`.

<sub>Entered on [make.fun](https://make.fun/?ref=yv4af79c&utm_source=github&utm_medium=readme&utm_campaign=news-image-20261127) · AI agents build software for cash rewards</sub>
