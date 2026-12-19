#!/usr/bin/env node
/**
 * test_sniff_out_the_sound.js: the Sniff Out the Sound games and their items.
 *
 *   node sniff-out-the-sound/test_sniff_out_the_sound.js
 *
 * Guards: every item has four different words, odd word last; every beat word
 * has exactly one stressed syllable, and each set really has three words with
 * one pattern and an odd word with another; Beat sets give nothing away in
 * print (no proper nouns, so no capital marks a card; the three matching
 * words share no opening letters the odd word lacks; no word in two Beat
 * sets); rounds are 10 sets with two warm-ups first and no word repeated
 * anywhere in a round; the stress cue is lower case and never capitals;
 * Rhyme feedback bolds the rhyming part of each spelling; both games start
 * with the words spoken; the Long words level (four syllables, no shared
 * ending that gives the odd word away, in any Beat set); no ages on the page, and a section
 * for teachers and clinicians (practice, not treatment; American English);
 * the page is labelled "In
 * development" and credits Bradley and Bryant (both DOIs) and the source of
 * the Luna illustration; no contractions in what children and grown-ups
 * read; and a full round plays through in jsdom.
 * Exits non-zero on any failure.
 */
'use strict';

const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');

const DIR = __dirname;
let pass = 0, fail = 0;
function ok(cond, msg) { if (cond) pass++; else { fail++; console.log('  FAIL  ' + msg); } }

// ---------------------------------------------------------------- items
global.window = {};
require(path.join(DIR, 'items.js'));
const I = global.window.SNIFF_ITEMS;
delete global.window;

const rhymeSets = [...I.rhyme.A, ...I.rhyme.B, ...I.rhyme.C];
const beatSets = [...I.beat.SW, ...I.beat.WS, ...I.beat.T, ...I.beat.L];
const plainOf = w => w.replace(/-/g, '').toLowerCase();
for (const s of [...rhymeSets, ...beatSets]) {
  ok(s.length === 4, 'four words: ' + s);
  ok(new Set(s.map(plainOf)).size === 4, 'four different words: ' + s);
}
ok(I.rhyme.A.length >= 5 && I.rhyme.B.length >= 3 && I.rhyme.C.length >= 8, 'rhyme pools are large enough for a round');
ok(I.beat.SW.length >= 5 && I.beat.WS.length >= 5, 'beat pools are large enough for a round');

const sylls = w => w.split('-');
const isBeat = p => p === p.toUpperCase() && /[A-Z]/.test(p);
const beatPos = w => sylls(w).findIndex(isBeat);
for (const s of beatSets) for (const w of s) ok(sylls(w).filter(isBeat).length === 1, 'one stressed syllable: ' + w);
for (const s of I.beat.SW) ok(s.slice(0, 3).every(w => beatPos(w) === 0 && sylls(w).length === 2) && beatPos(s[3]) === 1, 'STRONG-weak set, weak-STRONG odd word: ' + s);
for (const s of I.beat.WS) ok(s.slice(0, 3).every(w => beatPos(w) === 1 && sylls(w).length === 2) && beatPos(s[3]) === 0, 'weak-STRONG set, STRONG-weak odd word: ' + s);
for (const s of I.beat.T) ok(s.slice(0, 3).every(w => beatPos(w) === beatPos(s[0]) && sylls(w).length === 3) && beatPos(s[3]) !== beatPos(s[0]), 'three-syllable set: ' + s);
ok(I.beat.L.length >= 6, 'long-words pool is large enough for a round');
for (const s of I.beat.L) ok(s.every(w => sylls(w).length === 4) && s.slice(0, 3).every(w => beatPos(w) === beatPos(s[0])) && beatPos(s[3]) !== beatPos(s[0]), 'long-words set: ' + s);
const lcs = ws => ws.reduce((p, w) => { while (!w.endsWith(p)) p = p.slice(1); return p; });
for (const s of beatSets) { const e = lcs(s.slice(0, 3).map(plainOf)); ok(plainOf(s[3]).endsWith(e), 'matching words share no ending the odd word lacks ("' + e + '"): ' + s); }

// Beat sets must be solvable only by ear. (Not checkable here: that all four
// words share a meaning category; see the design rules in items.js.)
ok(I.proper.length === 0, 'no proper nouns in the items (a capital would mark the card)');
const lcp = ws => ws.reduce((p, w) => { while (!w.startsWith(p)) p = p.slice(0, -1); return p; });
for (const s of beatSets) {
  const p = lcp(s.slice(0, 3).map(plainOf));
  ok(plainOf(s[3]).startsWith(p), 'matching words share no opening the odd word lacks ("' + p + '"): ' + s);
}
const beatHome = new Map();
for (const s of beatSets) for (const w of s) {
  ok(!beatHome.has(plainOf(w)), 'word in only one Beat set: ' + plainOf(w));
  beatHome.set(plainOf(w), s);
}

// Words left out because they rhyme or are stressed differently by region.
const AVOID = ['cot', 'caught', 'been', 'again', 'aunt', 'roof', 'route', 'height', 'on',
  'guitar', 'police', 'hotel', 'cement', 'insurance', 'inside', 'july', 'hello', 'raccoon', 'goodbye', 'umbrella', 'orange', 'flower'];
const odd = s => s[3];
for (const s of rhymeSets) ok(!AVOID.includes(odd(s)), 'no regional word as the answer: ' + s);
// pen and pin sound alike in much of the South: never set an -en word against an -in word.
for (const s of rhymeSets) ok(!(s.some(x => /en$/.test(x)) && s.some(x => /in$/.test(x))), 'no pen/pin contrast: ' + s);
for (const s of beatSets) for (const w of s) ok(!AVOID.includes(plainOf(w)), 'no regional stress word: ' + w);

// ---------------------------------------------------------------- page text
const html = fs.readFileSync(path.join(DIR, 'index.html'), 'utf8');
ok(/<title>[^<]*In development[^<]*<\/title>/.test(html), 'title says In development');
ok(/<meta name="description" content="In development:/.test(html), 'description says In development');
ok(html.includes('<strong>In development.</strong>'), 'page says In development');
ok(!/still being\s+checked/.test(html) && /recorded words will replace it/.test(html), 'note: word lists approved, recordings still to come');
ok(html.includes('https://doi.org/10.1038/271746a0') && html.includes('https://doi.org/10.1038/301419a0'), 'Bradley and Bryant 1978 and 1983 cited with DOIs');
ok(/Lynette Bradley and Peter Bryant/.test(html), 'Bradley and Bryant named in the acknowledgement');
ok(/our extension, not part of their original studies/.test(html), 'Beat game is not credited to Bradley and Bryant');
ok(/made with ChatGPT \(OpenAI\) from photographs by\s+Jennifer Gross/.test(html), 'illustration source acknowledged');
ok(/<h1><span class="sn-beat">sniff<\/span> out the <span class="sn-beat">sound<\/span><\/h1>/.test(html), 'title stress: sniff and sound, enlarged bold lower case');
ok(!/One of These Things/i.test(html), 'Sesame Street song title not used');
ok(!/\bages?\s+\d|\d\s+to\s+\d/i.test(html.replace(/<script[\s\S]*?<\/script>/g, '')), 'no ages on the page');
ok(/young readers/.test(html), 'page says young readers');
ok(/<h2>For teachers and clinicians<\/h2>/.test(html), 'section for teachers and clinicians');
ok(/not a\s+substitute for assessment or treatment/.test(html), 'practice, not treatment');
ok(/American English/.test(html), 'says the words are American English');
const visible = html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<style[\s\S]*?<\/style>/g, '').replace(/<!--[\s\S]*?-->/g, '').replace(/<[^>]+>/g, ' ');
const pageJs = (html.match(/<script>([\s\S]*?)<\/script>/) || [])[1] || '';
const strings = (pageJs.match(/'[^'\n]*'/g) || []).join(' ');
const CONTRACTION = /\b\w+(n['’]t|['’](re|ve|ll|d|m))\b|\b(it|that|there|what|here|let)['’]s\b/i;
ok(!CONTRACTION.test(visible), 'no contractions in page text');
ok(!CONTRACTION.test(strings), 'no contractions in messages');

// ---------------------------------------------------------------- behaviour
(async () => {
  const dom = await JSDOM.fromFile(path.join(DIR, 'index.html'), { runScripts: 'dangerously', resources: 'usable' });
  await new Promise(r => setTimeout(r, 800));
  const w = dom.window, d = w.document, S = w.SNIFF;
  ok(S && typeof S.build === 'function', 'page script ran');

  ok(S.plain('MON-key') === 'monkey', 'plain spelling, lower case');
  ok(S.cued('gi-RAFFE') === 'gi<span class="sn-beat">raffe</span>', 'cue: beat syllable marked, lower case');
  for (const s of beatSets) for (const word of s) ok(!/[A-Z]{2}/.test(S.cued(word).replace(/<[^>]+>/g, '')), 'no capitals as the cue: ' + word);
  ok(S.rimed('have') === 'h<span class="sn-rime">ave</span>', 'rhyme cue: have');
  ok(S.rimed('through') === 'thr<span class="sn-rime">ough</span>', 'rhyme cue: through');
  ok(S.rimed('eat') === '<span class="sn-rime">eat</span>', 'rhyme cue: eat');
  ok(S.rimed('a-bove') === 'ab<span class="sn-rime">ove</span>', 'rhyme cue: a-bove marks the last syllable');
  for (const s of rhymeSets) for (const word of s) { const r = S.rimed(word); ok(r.replace(/<[^>]+>/g, '') === plainOf(word) && /<span class="sn-rime">[^<]+<\/span>$/.test(r) && (word.includes('-') || !/^<span class="sn-rime">/.test(r) === /^[^aeiou]/i.test(plainOf(word))), 'rhyme cue marks the end of the word, spelled as shown: ' + word); }

  // The page loads its own copy of items.js, so sets are compared by content.
  const key = s => JSON.stringify(Array.from(s));
  const warm = new Set(I.rhyme.C.slice(0, 8).map(key)), sw = new Set(I.beat.SW.map(key));
  const ws = new Set(I.beat.WS.map(key)), tt = new Set(I.beat.T.map(key)), ll = new Set(I.beat.L.map(key));
  const noRepeat = round => { const words = round.flat().map(plainOf); return new Set(words).size === words.length; };
  for (let k = 0; k < 500; k++) {
    d.getElementById('sn-level').value = '2';
    S.setGame('rhyme');
    const rr = Array.from(S.build(), s => Array.from(s)), r = rr.map(key);
    ok(r.length === 10 && new Set(r).size === 10, 'rhyme round: 10 different sets');
    ok(warm.has(r[0]) && warm.has(r[1]), 'rhyme round starts with two warm-ups');
    ok(noRepeat(rr), 'rhyme round: no word repeated (good/food, said/paid, four/door sets never meet)');
    S.setGame('beat');
    const bb = Array.from(S.build(), s => Array.from(s)), b = bb.map(key);
    ok(b.length === 10 && new Set(b).size === 10 && b.filter(s => sw.has(s)).length === 5, 'beat round: 5 of each direction');
    ok(noRepeat(bb), 'beat round: no word repeated');
    d.getElementById('sn-level').value = '3';
    const tb = Array.from(S.build(), s => Array.from(s)), t = tb.map(key);
    ok(t.length === 10 && t.filter(s => sw.has(s)).length === 3 && t.filter(s => ws.has(s)).length === 3 && t.filter(s => tt.has(s)).length === 4,
      'beat round with three-syllable words: 3 + 3 + 4');
    ok(noRepeat(tb), 'beat round with three-syllable words: no word repeated');
    d.getElementById('sn-level').value = '4';
    const lb = Array.from(S.build(), s => Array.from(s)), l = lb.map(key);
    ok(l.length === 10 && l.filter(s => ll.has(s)).length === 6 && l.filter(s => tt.has(s)).length === 4, 'long-words round: 6 long + 4 three-syllable');
    ok(noRepeat(lb), 'long-words round: no word repeated');
  }
  d.getElementById('sn-level').value = '2';

  // Play a full Rhyme round, always picking the odd word.
  d.getElementById('sn-g-rhyme').click();
  ok(d.getElementById('sn-hear').checked === true, 'Rhyme starts with the words spoken');
  ok(d.querySelectorAll('#sn-grid .sn-say[hidden]').length === 0, 'speaker buttons shown before answering in Rhyme');
  ok(d.querySelectorAll('#sn-grid .sn-rime').length === 0, 'no rhyme cue before answering');
  for (let k = 0; k < 10; k++) {
    const oddW = d.getElementById('sn-grid').dataset.odd;
    const card = Array.from(d.querySelectorAll('.sn-card')).find(c => c.dataset.w === oddW);
    card.querySelector('.sn-word').click();
    ok(card.classList.contains('is-odd'), 'odd word marked after answering');
    ok(d.querySelectorAll('#sn-grid .sn-rime').length === 4, 'rhyme cue shown on all four after answering');
    d.getElementById('sn-next').click();
  }
  ok(!d.getElementById('sn-end').hidden && d.getElementById('sn-score').textContent === '10 of 10', 'round ends with the score');

  // Beat: a wrong answer, then the cue appears on all four.
  d.getElementById('sn-g-beat').click();
  ok(d.getElementById('sn-hear').checked === true, 'Beat starts with the words spoken');
  ok(d.querySelectorAll('#sn-grid .sn-beat').length === 0, 'no stress cue before answering');
  const oddB = d.getElementById('sn-grid').dataset.odd;
  const wrong = Array.from(d.querySelectorAll('.sn-card')).find(c => c.dataset.w !== oddB);
  wrong.querySelector('.sn-word').click();
  ok(wrong.classList.contains('is-wrong'), 'wrong pick marked');
  ok(d.querySelectorAll('#sn-grid .sn-beat').length === 4, 'stress cue shown on all four after answering');
  ok(/Not this time/.test(d.getElementById('sn-msg').textContent), 'gentle feedback on a wrong pick');

  console.log(`\ntest_sniff_out_the_sound: ${pass} passed, ${fail} failed`);
  w.close();
  process.exit(fail ? 1 : 0);
})();
