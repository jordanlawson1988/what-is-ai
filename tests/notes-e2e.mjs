// Browser test of the community notes drawer, run against the local server (real /api, in-memory Postgres).
//   node tests/notes-e2e.mjs
//   SIZE=phone node tests/notes-e2e.mjs    one size only, so both can run side by side
import { chromium } from 'playwright';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { startServer } from '../scripts/dev-server.mjs';
import { SECTION_IDS } from '../api/_lib/vocab.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const sizes = [['phone', 390, 844], ['desktop', 1280, 900]].filter(([name]) => !process.env.SIZE || name === process.env.SIZE);
const MOD = 'dev-mod-token';
const XSS = '<img src=x onerror="window.__xss=1">';
const failures = [];
let size = '';
const fail = (msg) => failures.push(`[${size}] ${msg}`);
const check = (cond, msg) => { if (!cond) fail(msg); };
const step = async (name, fn) => {
  try { await fn(); } catch (e) { fail(`${name}: ${String(e.message || e).split('\n')[0]}`); }
};

const browser = await chromium.launch();

let nextIp = 10;
async function newReader(base, width, height, { mod = false, errors } = {}) {
  // Each browser gets its own network address, because limits and report counts work per address.
  const ctx = await browser.newContext({ viewport: { width, height }, extraHTTPHeaders: { 'x-forwarded-for': `203.0.113.${nextIp++}` } });
  if (mod) await ctx.addInitScript((t) => localStorage.setItem('wia-mod', t), MOD);
  ctx.setDefaultTimeout(6000);
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors && errors.push(String(e)));
  await page.goto(base + '/');
  await tabShown(page);
  return { ctx, page };
}
// On a phone the tab hides while it would cover the opening buttons, so scroll past them as a reader would.
async function tabShown(page) {
  await page.waitForSelector('#nt-tab:not([hidden])', { state: 'attached' });
  if (page.viewportSize().width <= 600) await page.evaluate(() => scrollTo({ top: document.querySelector('.routes').getBoundingClientRect().bottom + scrollY, behavior: 'instant' }));
  await page.waitForSelector('#nt-tab');
}
async function openDrawer(page, section) {
  if (await page.locator('#nt-drawer[inert]').count()) await page.click('#nt-tab');
  await page.waitForSelector('#nt-drawer:not([inert])');
  if (section && (await page.inputValue('#nt-section')) !== section) await page.selectOption('#nt-section', section);
  await page.waitForSelector(`#nt-list[data-section="${section}"][data-state="ready"]`);
}
async function post(page, { name = 'Ada', text, kind }) {
  if (await page.isHidden('#nt-comp-body')) await page.click('#nt-comp-open');
  await page.fill('#nt-name', name);
  if (kind) await page.click(`#nt-kind button[data-kind="${kind}"]`);
  await page.fill('#nt-body', text);
  await page.click('#nt-post');
  await page.waitForFunction((t) => [...document.querySelectorAll('.nt-note .nt-text')].some((n) => n.textContent === t), text);
}
const noteBy = (page, text) => page.locator('.nt-note', { has: page.locator('.nt-text', { hasText: text }) }).first();

for (const [label, width, height] of sizes) {
  size = label;
  const server = await startServer({ port: 0 });
  const base = server.url.replace(/\/$/, '');
  const errors = [];
  const opened = [];
  const reader = async (opts) => { const r = await newReader(base, width, height, { errors, ...opts }); opened.push(r.ctx); return r; };

  await step('the Notes tab steps aside for the opening buttons', async () => {
    const { page } = await reader();
    await page.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; });
    const end = await page.evaluate(() => Math.round(document.querySelector('.routes').getBoundingClientRect().bottom + scrollY));
    const covered = [];
    for (let y = 0; y <= end; y += 40) {
      await page.evaluate((to) => scrollTo(0, to), y);
      await page.waitForTimeout(60);
      covered.push(...await page.evaluate(() => {
        const tab = document.getElementById('nt-tab'), t = tab.getBoundingClientRect();
        if (getComputedStyle(tab).visibility === 'hidden') return [];
        return Array.from(document.querySelectorAll('.routes a')).filter((a) => {
          const r = a.getBoundingClientRect();
          return t.left < r.right && t.right > r.left && t.top + 6 < r.bottom && t.bottom - 6 > r.top;
        }).map((a) => a.textContent);
      }));
    }
    check(!covered.length, `the Notes tab covers ${[...new Set(covered)].join(', ')}`);
    await page.evaluate((to) => scrollTo(0, to), end + 300);
    await page.waitForTimeout(100);
    check(await page.isVisible('#nt-tab'), 'the Notes tab did not come back after the opening buttons');
    await page.close();
  });

  await step('tab and drawer open and close', async () => {
    const { page } = await reader();
    await page.waitForTimeout(300);
    check(await page.isVisible('#nt-tab'), 'the Notes tab is not visible');
    check((await page.getAttribute('#nt-drawer', 'inert')) !== null, 'the closed drawer is not inert');
    const w0 = await page.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
    check(w0[0] <= w0[1], `page scrolls sideways with the drawer closed (${w0[0]} in ${w0[1]})`);
    // The tab never covers the Contents button.
    await page.evaluate(() => { const f = document.getElementById('toc-fab'); f.hidden = false; });
    const [tb, fb] = await page.evaluate(() => ['nt-tab', 'toc-fab'].map((id) => { const r = document.getElementById(id).getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; }));
    const overlap = tb.x < fb.x + fb.w && tb.x + tb.w > fb.x && tb.y < fb.y + fb.h && tb.y + tb.h > fb.y;
    check(!overlap, `the Notes tab overlaps the Contents button (${JSON.stringify(tb)} vs ${JSON.stringify(fb)})`);
    await page.click('#nt-tab');
    await page.waitForSelector('#nt-drawer:not([inert])');
    check(await page.evaluate(() => document.getElementById('nt-drawer').contains(document.activeElement)), 'focus did not move into the drawer');
    await page.waitForTimeout(300);
    const w1 = await page.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
    check(w1[0] <= w1[1], `page scrolls sideways with the drawer open (${w1[0]} in ${w1[1]})`);
    const dw = await page.evaluate(() => document.getElementById('nt-drawer').getBoundingClientRect().width);
    check(dw <= Math.min(440, width) + 1, `the drawer is ${dw}px wide`);
    if (width <= 600) {
      const small = await page.evaluate(() => [...document.querySelectorAll('#nt-drawer button, #nt-drawer select, #nt-drawer input')]
        .filter((e) => e.offsetParent && !e.disabled).map((e) => [e, e.getBoundingClientRect()]).filter(([, r]) => r.height < 39.5)
        .map(([e, r]) => `${e.tagName}.${e.className}#${e.id} ${Math.round(r.height)}px`));
      check(!small.length, `touch targets under 40px: ${small.join('; ')}`);
    }
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => document.getElementById('nt-drawer').hasAttribute('inert'));
    check(await page.evaluate(() => document.activeElement && document.activeElement.id === 'nt-tab'), 'focus did not return to the tab after Esc');
  });

  await step('script text is shown as text', async () => {
    const { page } = await reader();
    await openDrawer(page, 'neuron');
    await post(page, { text: XSS });
    check((await noteBy(page, 'onerror').locator('.nt-text').textContent()) === XSS, 'the note text was altered');
    check(await page.evaluate(() => window.__xss === undefined), 'script in a note ran');
    check((await page.locator('.nt-text img').count()) === 0, 'an img element was created from note text');
    await page.reload();
    await tabShown(page);
    await openDrawer(page, 'neuron');
    check((await noteBy(page, 'onerror').count()) === 1, 'the note is gone after a reload');
  });

  await step('the tab counts notes on the section in view', async () => {
    // A new browser, so no cached counts from before the note was posted.
    const { page } = await reader();
    await page.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; document.getElementById('neuron').scrollIntoView(); });
    await page.waitForFunction(() => document.getElementById('nt-tab-n').textContent === '1', null, { timeout: 8000 });
    await page.click('#nt-tab');
    await page.waitForSelector('#nt-list[data-state="ready"]');
    check((await page.inputValue('#nt-section')) === 'neuron', 'the drawer did not open on the section in view');
  });

  await step('votes between two browsers', async () => {
    const a = await reader();
    await openDrawer(a.page, 'history');
    await post(a.page, { text: 'A note to vote on' });
    const own = noteBy(a.page, 'A note to vote on');
    check(await own.locator('[data-act="up"]').isDisabled(), 'the author can press vote up on their own note');
    const b = await reader();
    await openDrawer(b.page, 'history');
    const theirs = noteBy(b.page, 'A note to vote on');
    await theirs.locator('[data-act="up"]').click();
    await b.page.waitForFunction(() => [...document.querySelectorAll('.nt-note .nt-score')].some((s) => s.textContent.trim() === '1'));
    check((await theirs.locator('[data-act="up"]').getAttribute('aria-pressed')) === 'true', 'vote up is not marked pressed');
    check(/Vote up, score 1/.test((await theirs.locator('[data-act="up"]').getAttribute('aria-label')) || ''), 'vote button label does not give the score');
    await a.page.reload(); await tabShown(a.page); await openDrawer(a.page, 'history');
    check((await noteBy(a.page, 'A note to vote on').locator('.nt-score').first().textContent()).trim() === '1', 'the author does not see score 1');
    await theirs.locator('[data-act="up"]').click();
    await b.page.waitForFunction(() => [...document.querySelectorAll('.nt-note .nt-score')].some((s) => s.textContent.trim() === '0'));
  });

  await step('reactions', async () => {
    const { page } = await reader();
    await openDrawer(page, 'descent');
    await post(page, { text: 'A note to react to' });
    const n = noteBy(page, 'A note to react to');
    await n.locator('[data-act="react-add"]').click();
    await page.click('.nt-pick button[data-emoji="💡"]');
    await page.waitForSelector('.nt-chip[data-emoji="💡"]');
    check((await page.locator('.nt-chip[data-emoji="💡"] .nt-chip-n').textContent()).trim() === '1', 'the reaction chip does not read 1');
    await page.click('.nt-chip[data-emoji="💡"]');
    await page.waitForFunction(() => !document.querySelector('.nt-chip[data-emoji="💡"]'));
  });

  await step('replies and suggestions', async () => {
    const { page } = await reader();
    await openDrawer(page, 'backprop');
    await post(page, { text: 'Parent note' });
    await post(page, { text: 'Please add a worked example', kind: 'suggestion' });
    const parent = noteBy(page, 'Parent note');
    await parent.locator('[data-act="reply"]').click();
    await parent.locator('.nt-reply-form textarea').fill('A reply to the parent');
    await parent.locator('[data-act="reply-send"]').click();
    await page.waitForFunction(() => [...document.querySelectorAll('.nt-replies .nt-text')].some((t) => t.textContent === 'A reply to the parent'));
    check((await noteBy(page, 'Parent note').locator('.nt-replies .nt-text').count()) === 1, 'the reply is not under its note');
    check((await noteBy(page, 'Please add').locator('.nt-badge').textContent()).trim() === 'Suggestion', 'the suggestion has no Suggestion badge');
    await page.click('#nt-filter button[data-filter="suggestion"]');
    check((await page.locator('#nt-list > .nt-note').count()) === 1, 'the Suggestions filter does not show only the suggestion');
    check((await page.getAttribute('#nt-filter button[data-filter="suggestion"]', 'aria-pressed')) === 'true', 'the filter is not marked pressed');
    await page.click('#nt-filter button[data-filter="all"]');
    check((await page.locator('#nt-list > .nt-note').count()) === 2, 'the All filter does not show both notes');
  });

  await step('composer is one line until opened', async () => {
    const { page } = await reader();
    await openDrawer(page, 'attention');
    check(await page.isHidden('#nt-comp-body'), 'the composer is open before it was asked for');
    check((await page.textContent('#nt-comp-open')).trim() === 'Add a note about this section', 'the collapsed composer has the wrong text');
    const order = await page.evaluate(() => { const y = (s) => document.querySelector(s).getBoundingClientRect().top; return y('#nt-filter') < y('#nt-comp-open') && y('#nt-comp-open') < y('#nt-list'); });
    check(order, 'the composer is not between the filter row and the list');
    await page.focus('#nt-comp-open'); await page.keyboard.press('Enter');
    await page.waitForSelector('#nt-comp-body:not([hidden])');
    check(await page.evaluate(() => document.activeElement.id === 'nt-name'), 'focus did not go to the name field when no name is saved');
    if (width <= 600) {
      const small = await page.evaluate(() => [...document.querySelectorAll('#nt-comp button, #nt-comp input')].filter((e) => e.offsetParent).map((e) => [e, e.getBoundingClientRect()]).filter(([, r]) => r.height < 39.5).map(([e]) => e.id || e.className));
      check(!small.length, `composer targets under 40px: ${small.join('; ')}`);
    }
    await page.fill('#nt-name', 'Ada'); await page.fill('#nt-body', 'Draft text');
    await page.click('#nt-cancel');
    check(await page.isHidden('#nt-comp-body'), 'Cancel did not collapse the composer');
    await page.click('#nt-comp-open');
    check(await page.evaluate(() => document.activeElement.id === 'nt-body'), 'focus did not go to the text box when a name is saved');
    check((await page.inputValue('#nt-body')) === 'Draft text', 'Cancel threw away the draft');
    await page.keyboard.press('Escape');
    await page.click('#nt-tab');
    check(await page.isVisible('#nt-body'), 'the composer collapsed although a draft exists');
    await page.click('#nt-post');
    await page.waitForFunction(() => document.getElementById('nt-comp-body').hidden);
    const w = await page.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
    check(w[0] <= w[1], 'page scrolls sideways with the composer open');
    await page.click('#nt-list [data-act="reply"]');
    await page.fill('#nt-list .nt-reply-form textarea', 'abc');
    check(/3 \/ \d+/.test(await page.textContent('#nt-list .nt-reply-form .nt-count')), 'the reply form has no character counter');
  });

  await step('three reports hide a note', async () => {
    const a = await reader();
    await openDrawer(a.page, 'conv');
    await post(a.page, { text: 'A note nobody likes' });
    for (let i = 0; i < 3; i++) {
      const r = await reader();
      await openDrawer(r.page, 'conv');
      const n = noteBy(r.page, 'A note nobody likes');
      await n.locator('[data-act="report"]').click();
      await n.locator('[data-act="report-yes"]').click();
      await r.page.waitForFunction(() => /Reported\. Thank you\./.test(document.getElementById('nt-live').textContent));
    }
    const d = await reader();
    await openDrawer(d.page, 'conv');
    check((await noteBy(d.page, 'A note nobody likes').count()) === 0, 'a note with three reports is still shown to a fourth reader');
  });

  await step('moderator hide and unhide', async () => {
    const a = await reader();
    await openDrawer(a.page, 'tokens');
    await post(a.page, { text: 'A note to moderate' });
    const m = await reader({ mod: true });
    await openDrawer(m.page, 'tokens');
    await noteBy(m.page, 'A note to moderate').locator('[data-act="hide"]').click();
    await m.page.waitForSelector('.nt-note.nt-hidden [data-act="unhide"]');
    await a.page.reload(); await tabShown(a.page); await openDrawer(a.page, 'tokens');
    check((await noteBy(a.page, 'A note to moderate').count()) === 0, 'a hidden note is still shown to a reader');
    await m.page.locator('[data-act="unhide"]').click();
    await m.page.waitForSelector('.nt-note:not(.nt-hidden) [data-act="hide"]');
    await a.page.reload(); await tabShown(a.page); await openDrawer(a.page, 'tokens');
    check((await noteBy(a.page, 'A note to moderate').count()) === 1, 'an unhidden note does not come back');
  });

  await step('moderator token field is inline', async () => {
    const { page } = await reader();
    let dialog = false;
    page.on('dialog', async (d) => { dialog = true; await d.dismiss(); });
    await openDrawer(page, 'neuron');
    await page.click('#nt-mod-link');
    await page.fill('#nt-mod-input', MOD);
    await page.click('#nt-mod-save');
    await page.waitForFunction(() => localStorage.getItem('wia-mod') === 'dev-mod-token');
    check(!dialog, 'a browser dialog was used');
  });

  await step('failure state', async () => {
    const { page } = await reader();
    let down = true;
    await page.route('**/api/notes?section=*', (route) => down ? route.fulfill({ status: 503, contentType: 'application/json', body: '{"error":{"code":"no_database","message":"x"}}' }) : route.continue());
    await page.click('#nt-tab');
    await page.waitForSelector('#nt-list[data-state="error"]');
    check(/That did not go through\. Try again\./.test(await page.textContent('#nt-list')), 'the failure message is missing');
    down = false;
    await page.click('#nt-list [data-act="retry"]');
    await page.waitForSelector('#nt-list[data-state="ready"]');
    await page.unroute('**/api/notes?section=*');
    await page.route('**/api/notes?section=*', (route) => route.abort());
    await page.selectOption('#nt-section', 'history');
    await page.waitForSelector('#nt-list[data-state="error"]');
  });

  await step('section list matches the API', async () => {
    const { page } = await reader();
    await page.click('#toc [data-r="all"]');
    const ids = await page.$$eval('#toc li[data-id]', (ls) => ls.map((l) => l.dataset.id));
    check(ids.slice().sort().join() === SECTION_IDS.slice().sort().join(), `contents menu ids differ from SECTION_IDS: ${ids.join(' ')}`);
    await page.click('#nt-tab');
    await page.waitForSelector('#nt-drawer:not([inert])');
    const opts = await page.$$eval('#nt-section option', (o) => o.map((x) => x.value));
    check(opts.join() === ids.join(), 'the drawer select does not list the same sections in the same order as the contents menu');
  });

  for (const e of errors) fail(`script error: ${e}`);
  for (const c of opened) await c.close();
  await server.close();
  console.log(`[${label}] notes drawer checked`);
}

// Opened from a file, there is no API, so there is no tab.
{
  size = 'file';
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await page.goto(pathToFileURL(join(root, 'index.html')).href);
  await page.waitForTimeout(500);
  check((await page.locator('#nt-tab').count()) === 0, 'the Notes tab is rendered on file://');
  check((await page.locator('#nt-drawer').count()) === 0, 'the drawer is rendered on file://');
  await page.close();
}
await browser.close();

if (failures.length) {
  console.error(`\n${failures.length} problem(s):\n` + failures.map((f) => '  ' + f).join('\n'));
  process.exit(1);
}
console.log('notes e2e passed');
