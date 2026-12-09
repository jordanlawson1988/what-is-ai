#!/usr/bin/env node
// Joins the files listed in src/manifest.json, in order, into one self-contained index.html.
//   node build.mjs          write index.html
//   node build.mjs --check  fail if index.html is out of date (used by tests and CI)
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const root = dirname(fileURLToPath(import.meta.url));
const { out, parts } = JSON.parse(readFileSync(join(root, 'src/manifest.json'), 'utf8'));

const texts = parts.map((p) => {
  const file = join(root, p);
  if (!existsSync(file)) {
    console.error(`build: ${p} is listed in src/manifest.json but does not exist`);
    process.exit(1);
  }
  return readFileSync(file, 'utf8');
});
const html = texts.join('');

// The script files are fragments of one closure, so they can only be syntax-checked once joined.
const jsParts = parts.map((p, i) => ({ p, text: texts[i] })).filter((x) => x.p.endsWith('.js'));
const script = jsParts.map((x) => x.text).join('');
try {
  new vm.Script(script, { filename: 'joined-script.js' });
} catch (err) {
  const hit = /joined-script\.js:(\d+)/.exec(String(err.stack));
  let where = '';
  if (hit) {
    let line = Number(hit[1]);
    for (const x of jsParts) {
      const count = x.text.split('\n').length - 1;
      if (line <= count + 1) { where = ` (${x.p}, about line ${line})`; break; }
      line -= count;
    }
  }
  console.error(`build: JavaScript syntax error${where}\n${err.message}`);
  process.exit(1);
}

const target = join(root, out);
if (process.argv.includes('--check')) {
  const current = existsSync(target) ? readFileSync(target, 'utf8') : '';
  if (current !== html) {
    console.error(`build: ${out} is out of date. Run "npm run build" and commit the result.`);
    process.exit(1);
  }
  console.log(`build: ${out} is up to date (${parts.length} parts, ${(html.length / 1024).toFixed(0)} KB)`);
} else {
  writeFileSync(target, html);
  console.log(`build: wrote ${out} from ${parts.length} parts (${(html.length / 1024).toFixed(0)} KB)`);
}
