// Opens the built page in a real browser at phone and desktop sizes and checks the things
// that have broken before: script errors, sideways scrolling, dead links, blank figures,
// and the chapter list, contents menu and page falling out of step with each other.
//   npm test            (needs: npm install, then npx playwright install chromium)
//   PAGE_URL=https://... node tests/smoke.mjs    runs the same checks against a deployed copy
//   SIZE=phone node tests/smoke.mjs    one size only, so both can run side by side
import { chromium } from 'playwright';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const page_url = process.env.PAGE_URL || pathToFileURL(join(root, 'index.html')).href;
const sizes = [['phone', 390, 844], ['desktop', 1280, 900]].filter(([name]) => !process.env.SIZE || name === process.env.SIZE);
const failures = [];
const fail = (size, msg) => failures.push(`[${size}] ${msg}`);

const browser = await chromium.launch();
for (const [size, width, height] of sizes) {
  const page = await browser.newPage({ viewport: { width, height } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  // Font and network failures are not page bugs, so only script errors count.
  page.on('console', (m) => { if (m.type() === 'error' && !/ERR_|Failed to load resource/.test(m.text())) errors.push(m.text()); });

  await page.goto(page_url);
  await page.waitForTimeout(800);
  await page.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; });

  // Open every 201 and 301 block so the figures inside them are tested too.
  await page.click('.levels [data-open="2"]');
  await page.waitForTimeout(400);

  const facts = await page.evaluate(() => {
    const ids = (sel) => Array.from(document.querySelectorAll(sel));
    const chapters = ids('.path a.ch-card').map((a) => a.getAttribute('href').slice(1));
    return {
      deadLinks: ids('a[href^="#"]').map((a) => a.getAttribute('href')).filter((h) => h.length > 1 && !document.getElementById(h.slice(1))),
      chapters,
      chaptersInPageOrder: ids('section.sec').map((s) => s.id).filter((id) => chapters.includes(id)),
      tiersPerChapter: chapters.map((id) => [id, document.querySelectorAll(`#${id} .tiers > .tier`).length]),
      closedTiers: ids('.tier:not([open])').length,
    };
  });
  if (facts.deadLinks.length) fail(size, `links with no target: ${[...new Set(facts.deadLinks)].join(', ')}`);
  if (facts.chapters.join() !== facts.chaptersInPageOrder.join()) fail(size, `the path lists chapters as ${facts.chapters.join(' ')} but the page has them as ${facts.chaptersInPageOrder.join(' ')}`);
  for (const [id, n] of facts.tiersPerChapter) if (n !== 2) fail(size, `chapter "${id}" has ${n} depth blocks, expected a 201 and a 301`);
  if (facts.closedTiers) fail(size, `${facts.closedTiers} depth blocks did not open from the path switch`);

  // The tab title, description and share card agree with the page, and the files the head points at exist.
  const head = await page.evaluate(() => {
    const meta = (sel) => (document.querySelector(sel) || { content: '' }).content;
    const link = (rel) => { const l = document.querySelector(`link[rel="${rel}"]`); return l ? l.getAttribute('href') : ''; };
    const h1 = document.querySelector('h1');
    return {
      title: document.title, h1: h1 ? h1.textContent.trim() : '',
      description: meta('meta[name="description"]'), ogTitle: meta('meta[property="og:title"]'),
      ogDescription: meta('meta[property="og:description"]'), ogUrl: meta('meta[property="og:url"]'),
      ogImage: meta('meta[property="og:image"]'), icon: link('icon'), touchIcon: link('apple-touch-icon'),
    };
  });
  if (head.title !== head.h1) fail(size, `tab title "${head.title}" does not match the page heading "${head.h1}"`);
  if (head.ogTitle !== head.title) fail(size, `og:title "${head.ogTitle}" does not match the tab title`);
  if (!head.description) fail(size, 'no meta description');
  if (head.ogDescription !== head.description) fail(size, 'og:description does not match the meta description');
  if (!head.icon.startsWith('data:image/png;base64,')) fail(size, 'the favicon is not an inline PNG');
  if (!/^https:\/\/[^/]+\/$/.test(head.ogUrl)) fail(size, `og:url "${head.ogUrl}" is not an absolute https address ending in /`);
  if (!head.ogImage.startsWith(head.ogUrl) || !head.ogUrl) fail(size, `og:image "${head.ogImage}" is not under og:url`);
  for (const served of [head.ogImage.slice(head.ogUrl.length), head.touchIcon.replace(/^\//, ''), 'favicon.ico']) {
    if (!served || !existsSync(join(root, 'public', served))) fail(size, `the head points at "${served}" but public/ has no such file`);
  }

  // The footer names the author, says where to report an error, and states the licence.
  const foot = await page.evaluate(() => {
    const f = document.querySelector('footer.end');
    return { text: f ? f.textContent : '', links: f ? Array.from(f.querySelectorAll('a[href^="http"]')).map((a) => a.href) : [] };
  });
  if (!/Created by Jordan Lawson/.test(foot.text)) fail(size, 'the footer has no byline');
  if (!foot.links.some((h) => /github\.com\/[^/]+\/[^/]+\/issues\/new$/.test(h))) fail(size, 'the footer has no link for reporting an error');
  if (!foot.links.some((h) => h.startsWith('https://creativecommons.org/licenses/by/4.0'))) fail(size, 'the footer does not link the content licence');

  // The contents menu: every route lists something, and every row points at a real element.
  for (const route of await page.$$eval('#toc [data-r]', (bs) => bs.map((b) => b.dataset.r))) {
    await page.click(`#toc [data-r="${route}"]`);
    const rows = await page.$$eval('#toc li a[data-go]', (as) => as.map((a) => a.dataset.go));
    const missing = await page.evaluate((list) => list.filter((id) => !document.getElementById(id)), rows);
    if (!rows.length) fail(size, `contents route "${route}" is empty`);
    if (missing.length) fail(size, `contents route "${route}" points at missing ids: ${missing.join(', ')}`);
    if (route === 'all') {
      const menuChapters = await page.$$eval('#toc li', (lis) => lis.filter((li) => li.querySelector('.toc-n')).map((li) => li.dataset.id));
      if (menuChapters.join() !== facts.chapters.join()) fail(size, `contents menu chapters (${menuChapters.join(' ')}) do not match the path (${facts.chapters.join(' ')})`);
    }
  }

  // The opening figure: Start over closes an open code card and the zoom, and growth plays again from stage 1.
  if (await page.$('#gr-reset')) {
    await page.click('#gr-next'); await page.click('#gr-zoom'); await page.click('#gr-langs button');
    await page.click('#gr-reset');
    const after = await page.evaluate(() => ({ code: !document.getElementById('gr-code').hidden, zoom: document.getElementById('gr-zoom').getAttribute('aria-pressed'), stage: document.getElementById('gr-status').textContent.match(/Stage (\d+)/)[1] }));
    if (after.code || after.zoom === 'true' || after.stage !== '1') fail(size, `Start over left the opening figure at stage ${after.stage}, code card open ${after.code}, zoom ${after.zoom}`);
    await page.waitForTimeout(2000);
    const later = await page.evaluate(() => document.getElementById('gr-status').textContent.match(/Stage (\d+)/)[1]);
    if (later === '1') fail(size, 'after Start over the opening figure did not start growing again');
  }

  // Every figure draws something, and pressing its buttons does not throw.
  const canvases = await page.$$eval('canvas', (cs) => cs.map((c) => c.id));
  for (const id of canvases) {
    await page.evaluate((i) => document.getElementById(i).scrollIntoView({ block: 'center' }), id);
    await page.waitForTimeout(250);
    const drawn = await page.evaluate((i) => {
      const c = document.getElementById(i);
      if (!c.width || !c.height) return false;
      const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
      for (let k = 3; k < d.length; k += 4 * 97) if (d[k]) return true;
      return false;
    }, id);
    if (!drawn) fail(size, `figure #${id} is blank`);
    await page.evaluate((i) => {
      const fig = document.getElementById(i).closest('figure');
      if (fig) fig.querySelectorAll('button:not([disabled])').forEach((b) => b.click());
    }, id);
  }
  await page.waitForTimeout(300);

  // The next-word demo has no canvas: typing changes its guesses, and adding a word makes the text longer.
  await page.fill('#nwt-text', 'the model');
  const guesses = await page.$$eval('#what-is-llm .nw-row', (rows) => rows.map((r) => r.textContent));
  await page.fill('#nwt-text', 'gradient');
  const others = await page.$$eval('#what-is-llm .nw-row', (rows) => rows.map((r) => r.textContent));
  if (!guesses.length || guesses.join() === others.join()) fail(size, 'the next-word demo gives the same guesses for different text');
  await page.click('#nwt-add');
  if ((await page.inputValue('#nwt-text')).trim().split(/\s+/).length !== 2) fail(size, 'the next-word demo did not add one word');

  // The guessing game: trying the keys in turn finishes the sentence and scores both players.
  await page.click('#gg-new');
  const game = await page.evaluate(() => {
    for (let i = 0; i < 1200 && document.querySelector('#gg-sent .now'); i++) document.querySelector('#gg-kb [data-c][aria-disabled="false"]').click();
    return { stuck: !!document.querySelector('#gg-sent .now'), score: document.getElementById('gg-score').textContent };
  });
  if (game.stuck) fail(size, 'the guessing game never finished its sentence');
  if ((game.score.match(/\d+\.\d/g) || []).length !== 2) fail(size, `the guessing game finished with the score "${game.score}"`);

  // Every chapter ends with a quiz in which each question has exactly one right answer, and finishing it is recorded on the path.
  const quizzes = await page.evaluate((ids) => ids.map((id) => {
    const qs = Array.from(document.querySelectorAll(`#${id} .quiz .quiz-q`));
    qs.forEach((q) => q.querySelector('.quiz-opt').click());
    return { id, n: qs.length, bad: qs.filter((q) => q.querySelectorAll('.is-right').length !== 1 || !q.querySelector('.quiz-why').textContent).length };
  }), facts.chapters);
  // Each guess-first box takes a guess and then reveals exactly one right answer.
  const badGuess = await page.$$eval('.guess', (gs) => gs.filter((g) => {
    g.querySelector('.quiz-opt').click();
    g.querySelector(':scope > .btn').click();
    return g.querySelectorAll('.is-right').length !== 1;
  }).map((g) => g.closest('.sec').id));
  if (badGuess.length) fail(size, `guess boxes that did not reveal one right answer: ${badGuess.join(', ')}`);
  const numbered = await page.$$eval('.path .ch-card', (as) => as.filter((a) => /^\d+$/.test(a.querySelector('.badge').textContent)).map((a) => a.getAttribute('href').slice(1)));
  for (const q of quizzes) {
    if (numbered.includes(q.id) && q.n < 2) fail(size, `chapter "${q.id}" has ${q.n} quiz questions`);
    if (q.bad) fail(size, `chapter "${q.id}" has ${q.bad} quiz question(s) without one marked answer and a reason`);
  }
  const counted = await page.textContent('#path .quiz-count');
  if (!counted.startsWith(`${numbered.length} of ${numbered.length} `)) fail(size, `after every quiz the path reads "${counted}"`);

  // Opened from a file there is no API, so the community notes tab and drawer are not rendered. A served copy shows the tab.
  const notesShown = !!(await page.$('#nt-tab') || await page.$('#nt-drawer'));
  if (page_url.startsWith('file:')) { if (notesShown) fail(size, 'the notes tab or drawer is rendered on file://'); }
  else if (!notesShown) fail(size, 'the notes tab is missing on a served copy');

  const [scrollW, innerW] = await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]);
  if (scrollW > innerW) fail(size, `page scrolls sideways (${scrollW}px wide in a ${innerW}px window)`);
  for (const e of errors) fail(size, `script error: ${e}`);
  console.log(`[${size}] checked ${canvases.length} figures, ${facts.chapters.length} chapters`);
  await page.close();
}
await browser.close();

if (failures.length) {
  console.error(`\n${failures.length} problem(s):\n` + failures.map((f) => '  ' + f).join('\n'));
  process.exit(1);
}
console.log('smoke test passed');
