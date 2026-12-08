#!/usr/bin/env node
/**
 * test_site_counter.js: the anonymous visit counter (GoatCounter).
 *
 *   node test_site_counter.js
 *
 * Guards: every page loads the counter exactly once, from https (so it also
 * stays harmless when a page is opened from a file), pointed at this site's
 * GoatCounter code; it is the only outside script on any page; and the pages
 * with a footer say that visits are counted anonymously, without cookies.
 * Exits non-zero on any failure.
 */
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const TAG = '<script data-goatcounter="https://prosodytrainer.goatcounter.com/count" async src="https://gc.zgo.at/count.js"></script>';
const NOTE = 'Visits are counted anonymously, without cookies.';
const SKIP = new Set(['node_modules', 'eval', 'Claude outputs', '.git']);

function pages(dir) {
  let out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP.has(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out = out.concat(pages(p));
    else if (e.name === 'index.html') out.push(p);
  }
  return out;
}

let pass = 0, fail = 0;
function ok(c, m) { if (c) pass++; else { fail++; console.log('  FAIL  ' + m); } }

const all = pages(ROOT);
ok(all.length >= 14, `found the site's pages (${all.length})`);
for (const p of all) {
  const rel = path.relative(ROOT, p);
  const html = fs.readFileSync(p, 'utf8');
  ok(html.split(TAG).length === 2, rel + ': loads the counter exactly once');
  ok(html.indexOf(TAG) > html.lastIndexOf('</footer>') && html.indexOf(TAG) < html.indexOf('</body>'), rel + ': counter sits at the end of the page');
  const outside = (html.match(/<script[^>]*\ssrc="(https?:)?\/\/[^"]*"/g) || []);
  ok(outside.length === 1 && outside[0].includes('gc.zgo.at/count.js'), rel + ': the counter is the only outside script');
  if (/class="site-footer-note"|<footer/.test(html)) ok(html.includes(NOTE), rel + ': footer says visits are counted anonymously');
}
console.log(`\ntest_site_counter.js: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
