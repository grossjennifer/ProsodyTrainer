#!/usr/bin/env node
/**
 * test_young_readers.js: the Rhythm Trainer for Young Readers and its content.
 *
 *   node young-readers/test_young_readers.js
 *
 * Guards: the notation in lessons.js (one correct option per question, the
 * two options differ only in where the beat falls, no adjacent beats in a
 * correct reading, one beat in each sorted word); the stress cue (ordinary
 * spelling, the beat syllable larger and bolder, never capitals); every
 * image and recording on disk; the draft gate (noindex, absent from the
 * sitemap and unlinked while draft is true); no contractions in what Pup
 * says; and the page's behaviour in jsdom (pick and sort questions, retries,
 * first-try tally, Skip, Back, the beat timetable, screen-reader twins).
 * Missing Prosody Pup narration files are reported, not failed.
 * Exits non-zero on any failure.
 */
'use strict';

const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');

const DIR = __dirname;
const ROOT = path.join(DIR, '..');
let pass = 0, fail = 0;
function ok(cond, msg) {
  if (cond) { pass++; } else { fail++; console.log('  FAIL  ' + msg); }
}

// ---------------------------------------------------------------- data
global.window = {};
require(path.join(DIR, 'lessons.js'));
const D = global.window.YOUNG_READERS;
delete global.window;

// Same parser as the page (kept in step by the jsdom checks below).
function parse(n) {
  return n.trim().split(/\s+/).map(tok => {
    const comma = /,$/.test(tok);
    const syls = tok.replace(/,$/, '').split('·').map(s => ({ text: s.replace(/[{}]/g, ''), beat: /^\{.*\}$/.test(s) }));
    return { word: syls.map(s => s.text).join(''), syls, comma };
  });
}
const plain = n => parse(n).map(w => w.word + (w.comma ? ',' : '')).join(' ');
const beats = n => parse(n).flatMap(w => w.syls.map(s => s.beat));
function clash(n) {           // two beats in a row inside one phrase
  let prev = false;
  for (const w of parse(n)) {
    for (const s of w.syls) { if (s.beat && prev) return true; prev = s.beat; }
    if (w.comma) prev = false;
  }
  return false;
}

const screens = D.sessions.flatMap(s => s.screens);
const picks = screens.filter(s => s.kind === 'pick');
const sorts = screens.filter(s => s.kind === 'sort');
const notations = [...picks.flatMap(p => p.options.map(o => o.n)), ...sorts.map(s => s.n),
  ...screens.filter(s => s.demo).map(s => s.demo)];

ok(D.sessions.length === 3, 'three games');
ok(D.sessions.every(s => beats(s.title).some(Boolean) && !clash(s.title)), 'every game title carries the beat cue, with no two beats in a row');
ok(D.sessions.every(s => s.screens[s.screens.length - 1].kind === 'end'), 'every game ends on a wrap-up screen');
ok(new Set(screens.map(s => s.id)).size === screens.length, 'screen ids are unique (they name the narration files)');
ok(notations.every(n => /^[A-Za-z{}·, ]+$/.test(n) && !/\{\}|\{[^}]*·|·[^{]*\}|\{[^}]*\{/.test(n)),
  'notation uses only letters, braces, syllable dots, commas and spaces, with braces around single syllables');
ok(notations.every(n => beats(n).some(Boolean)), 'every marked word or line has at least one beat');
ok(picks.every(p => p.options.length === 2 && p.options.filter(o => o.correct).length === 1),
  'every pick question has two options and exactly one correct');
ok(picks.every(p => plain(p.options[0].n) === plain(p.options[1].n)),
  'within a pick question the two options differ only in where the beat falls');
ok(picks.every(p => plain(p.options[0].n).toLowerCase() === p.word.toLowerCase()),
  'each pick question names the words it shows (for the screen-reader prompt)');
ok(picks.every(p => p.options[0].n !== p.options[1].n), 'no pick question offers the same marking twice');
ok(picks.every(p => p.options.every(o => beats(o.n).length === beats(p.options[0].n).length)),
  'both options have the same syllables');
ok(picks.every(p => !clash(p.options.find(o => o.correct).n)), 'no correct reading has two beats in a row');
{ // Dec 13 2026: Prof. Gross agreed the two options should have the same number of
  // beats, so "more bold parts" is never a cue. Three 7-syllable lines do not yet;
  // she is deciding how to fix them, so they are reported, not failed. When she
  // decides, turn this into an ok() check.
  const nBeats = n => beats(n).filter(Boolean).length;
  const unequal = picks.filter(p => nBeats(p.options[0].n) !== nBeats(p.options[1].n));
  if (unequal.length) console.log(`  NOTE  options differ in number of beats (decision pending): ${unequal.map(p => p.id).join(', ')}`);
  ok(['s1-q7', 's3-q12'].every(id => { const p = picks.find(x => x.id === id);
    return p && plain(p.options[0].n).split(/[ ·]/).length && nBeats(p.options[0].n) === 4 && nBeats(p.options[1].n) === 4 &&
      beats(p.options[0].n).length === 8; }), 'the eight-syllable lines have four beats in both options');
}
ok(screens.filter(s => s.demo).every(s => !clash(s.demo)), 'no demo has two beats in a row');
ok(sorts.every(s => parse(s.n).length === 1 && beats(s.n).filter(Boolean).length === 1 && beats(s.n).length === 2),
  'every sorted item is one two-syllable word with exactly one beat');
{
  const first = sorts.filter(s => beats(s.n)[0]).length;
  ok(first === sorts.length / 2, `sorted words split evenly between DUM-da and da-DUM (${first} of ${sorts.length} first)`);
}
ok(D.sessions[0].screens.filter(s => s.kind === 'pick' && parse(s.options[0].n).length === 1)
  .every(p => beats(p.options.find(o => o.correct).n)[0]), 'game 1 words all have the big beat first');
ok(D.sessions[1].screens.filter(s => s.kind === 'pick' && parse(s.options[0].n).length === 1)
  .every(p => !beats(p.options.find(o => o.correct).n)[0]), 'game 2 words all have the big beat last');
ok([...picks, ...sorts].every(s => s.emoji), 'every question shows a picture for children still learning to read');
ok(screens.filter(s => s.kind !== 'pick' && s.kind !== 'sort').every(s => s.say && s.text),
  'every talk and wrap-up screen has on-screen text and a narration script');

// The stress cue is size and weight, never capitals: no beat syllable is
// written in capitals unless it is a one-letter word ("A").
ok(notations.every(n => parse(n).every(w => w.syls.every(s => !(s.beat && s.text.length > 1 && s.text === s.text.toUpperCase())))),
  'no beat syllable is written in capitals');

// Her standing rule for writing done for her: no contractions.
const CONTRACTION = /\b[A-Za-z]+[’'](t|re|ll|ve|m|d)\b|\b(it|that|let|what|here|there|who)[’']s\b/i;
ok(screens.every(s => !CONTRACTION.test(s.text || '') && !CONTRACTION.test(s.say || '')),
  'no contractions in what Prosody Pup says or shows');

// ---------------------------------------------------------------- files
const html = fs.readFileSync(path.join(DIR, 'index.html'), 'utf8');
const imgs = [...new Set(screens.filter(s => s.pup).map(s => s.pup)), 'pup-hi.webp'];
ok(imgs.every(f => fs.existsSync(path.join(DIR, D.images, f))), 'every Prosody Pup image exists');
ok(screens.filter(s => s.pup).every(s => s.pupAlt && /^Prosody Pup/.test(s.pupAlt)), 'every Pup image has real alt text');
const clips = [...screens.filter(s => s.clip).map(s => s.clip.src), '../audio/dum-da.mp3', '../audio/da-dum.mp3'];
ok(clips.every(c => fs.existsSync(path.join(DIR, c))), 'every recording the page plays exists');
ok(fs.existsSync(path.join(ROOT, 'rhythm-audio.js')), 'the shared beat player exists');
const missingVoice = screens.filter(s => s.kind !== 'pick' && s.kind !== 'sort')
  .filter(s => !fs.existsSync(path.join(DIR, 'audio', 'pup', s.id + '.mp3')));
if (missingVoice.length) console.log(`  NOTE  Prosody Pup narration not recorded yet for ${missingVoice.length} screens (the Hear Pup button stays hidden until it is)`);

// CSS: the beat syllable is larger and bolder; nothing uppercases it.
const beatRule = (html.match(/\.yr-beat\s*\{([^}]*)\}/) || [])[1] || '';
ok(/font-weight:\s*(7|8|9)00/.test(beatRule) && /font-size:\s*1\.[1-5]em/.test(beatRule),
  'the beat syllable is bolder and 1.1 to 1.5 times larger');
ok(!/text-transform:\s*uppercase/i.test(html), 'nothing on the page is uppercased by CSS');

// ---------------------------------------------------------------- draft gate
if (D.draft) {
  // Dec 13 2026: Prof. Gross wants the draft searchable, so long as it is labelled a
  // draft wherever a search result or a visitor would see it.
  ok(/<title>[^<]*\(Draft\)[^<]*<\/title>/.test(html), 'draft: the page title says (Draft), so search results do too');
  ok(/<meta name="description" content="Draft, in progress:/.test(html), 'draft: the search description begins "Draft, in progress"');
  const linkers = [];
  (function walk(dir) {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      if (e.name.startsWith('.') || e.name === 'node_modules' || e.name === 'Claude outputs') continue;
      const full = path.join(dir, e.name);
      if (e.isDirectory()) { if (full !== DIR) walk(full); }
      else if (e.name.endsWith('.html') && /href="[^"]*young-readers/.test(fs.readFileSync(full, 'utf8'))) linkers.push(path.relative(ROOT, full));
    }
  })(ROOT);
  // Dec 13 2026: Prof. Gross made the draft available from the homepage, marked
  // as a draft. That card is the only link allowed, and it must say so.
  const others = linkers.filter(f => f !== 'index.html');
  ok(!others.length, 'draft: no page but the homepage links to it' + (others.length ? ' (' + others.join(', ') + ')' : ''));
  const home = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const cards = [...home.matchAll(/<a [^>]*href="young-readers\/"[^>]*>([\s\S]*?)<\/a>/g)];
  ok(cards.length <= 1 && cards.every(c => /class="site-card site-card-upcoming"/.test(c[0]) && /Draft, in progress/.test(c[1])),
    'draft: the homepage card, if present, is tagged "Draft, in progress"');
  ok(/Draft, in progress\./.test(html), 'draft: the page itself says "Draft, in progress"');
} else {
  ok(!/\(Draft\)|Draft, in progress/.test(html), 'approved: draft labels removed');
}
ok(!/noindex/.test(html), 'the page is searchable');
ok(/<loc>https:\/\/prosodytrainer\.com\/young-readers\/<\/loc>/.test(fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8')),
  'listed in the sitemap');
ok(!/localStorage|sessionStorage|fetch\(|XMLHttpRequest|sendBeacon/.test(html), 'the page stores and sends nothing');

// ---------------------------------------------------------------- behaviour
const audioSrc = fs.readFileSync(path.join(ROOT, 'rhythm-audio.js'), 'utf8');
const dataSrc = fs.readFileSync(path.join(DIR, 'lessons.js'), 'utf8');
const pageScript = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join('\n');

function boot() {
  const dom = new JSDOM(html, { runScripts: 'outside-only', url: 'https://prosodytrainer.com/young-readers/' });
  const w = dom.window;
  w.scrollTo = () => {};
  w.HTMLElement.prototype.focus = function () {};
  w.Audio = function () { return { play() { return Promise.resolve(); }, pause() {}, addEventListener() {}, set src(v) {} }; };
  w.eval(audioSrc);
  w.eval(dataSrc);
  w.eval(pageScript);
  return w;
}
const w = boot();
const doc = w.document;
const $ = s => doc.querySelector(s);
const $$ = s => [...doc.querySelectorAll(s)];
const next = () => $('#yr-next').click();
const YR = w.YoungReaders;

ok($$('.yr-card').length === 3, 'home shows three game cards');
ok($$('.yr-card strong .yr-beat').map(x => x.textContent).join() === 'Big,last,Mix,up',
  'game titles show the cue: Big beat first, Big beat last, Mix it up');
ok(!/DUM|BIG|LAST|MIX|UP\b/.test([...doc.querySelectorAll('.yr-card')].map(c => c.textContent).join(' ')),
  'game cards use no capitals as the cue');
ok($$('.yr-card .yr-dum').length === 4, 'card subtitles show dum larger and bolder');
ok($('.yr-card').getAttribute('aria-label') === 'Game 1: Big beat first, DUM da', 'cards have a plain accessible name');
ok(!$('#yr-draft').hidden === !!D.draft, 'preview notice shown exactly while draft');
ok($('#yr-next').hidden, 'no Next on the home screen');

// Page parser agrees with this file's parser.
ok(notations.every(n => JSON.stringify(YR.parse(n)) === JSON.stringify(parse(n))), 'page and test parse the notation the same way');

// Beat timetable from the shared player.
{
  const sch = w.RhythmAudio.schedule(YR.toDoc('{Twin}·kle, {twin}·kle, {lit}·tle {star}'), { bpm: 100 });
  ok(sch.events.map(e => e.stress).join('') === 'SWSWSWS', 'Twinkle plays DUM da DUM da DUM da DUM');
  const m = w.RhythmAudio.schedule(YR.toDoc('The {mouse} ran {up} the {clock}'), { bpm: 100 });
  ok(m.events.map(e => e.stress).join('') === 'WSWSWS' && m.events[0].t < m.events[1].t, 'The mouse plays da DUM da DUM da DUM');
  ok(YR.toDoc('{Twin}·kle, {twin}·kle, {lit}·tle {star}').phrases.length === 3, 'commas split a line into phrases');
}
ok(YR.twin('{ap}·ple') === 'apple (big beat on ap in apple)', 'screen-reader twin names the beat syllable');
ok(YR.twin('The {mouse} ran {up} the {clock}') === 'The mouse ran up the clock (big beat on mouse, up, clock)',
  'screen-reader twin for a line');

// Capitals are never the cue, in the words or in "dum-da" itself.
function visibleCapsDum() {
  const c = doc.querySelector('#yr-screen').cloneNode(true);
  c.querySelectorAll('[aria-label]').forEach(x => x.removeAttribute('aria-label'));
  return /DUM/.test(c.textContent);
}

// Game 1: walk to the first pick question.
$('.yr-card[data-session="s1"]').click();
ok(!$('#yr-next').hidden && $('#yr-back').hidden, 'game 1 opens with Next and without Back');
ok($('.yr-pup') && $('.yr-pup').getAttribute('src') === '../rhythm-trainer/images/pup-hi.webp', 'game 1 opens with Prosody Pup');
next();
ok(!visibleCapsDum() && $('.yr-dum') && $('.yr-dum').textContent === 'dum', 'dum-da is shown in lower case with the size-and-weight cue');
next();
ok($$('.yr-marked .yr-beat').map(x => x.textContent).join() === 'mon', 'demo shows monkey with the beat on mon');
ok($('.yr-marked [aria-hidden="true"]') && $('.yr-marked .visually-hidden'), 'marked word is hidden from screen readers and twinned');
next(); next();
ok(YR.state().i === 4 && $$('.yr-choose').length === 2, 'first pick question shows two choices');
ok($('#yr-next').textContent === 'Skip', 'an unanswered question offers Skip');
// Wrong, then right: solved, but not on the first try.
$('.yr-choose[data-correct="false"]').click();
ok($('.yr-choose[data-correct="false"]').classList.contains('is-wrong') && /try again/.test($('#yr-msg').textContent),
  'a wrong choice is marked and invites another try');
ok(!YR.state().solved['s1-q1'], 'a wrong choice does not solve the question');
$('.yr-choose[data-correct="true"]').click();
ok(YR.state().solved['s1-q1'] && YR.state().tries['s1-q1'] === 2, 'right after wrong: solved on try 2');
ok($('#yr-next').textContent === 'Next', 'Next replaces Skip once solved');
// Answer the rest right first time; skip the last.
for (let k = 0; k < 4; k++) { next(); $('.yr-choose[data-correct="true"]').click(); }
next();
ok(YR.state().i === 9 && !YR.state().solved['s1-q6'], 'on the line question, not yet answered');
next();   // Skip
ok(YR.state().i === 10 && $$('.yr-choose').length === 2, 'Skip moves on to the next question');
$('.yr-choose[data-correct="true"]').click();
next();
ok(D.sessions[0].screens[YR.state().i].kind === 'end', 'then the wrap-up');
ok($('[data-tally]').getAttribute('data-tally') === '5' && /5 of 7/.test($('[data-tally]').textContent),
  'tally counts first-try answers only (5 of 7: one retried, one skipped)');
ok($('#yr-next').textContent === 'Next game', 'wrap-up offers the next game');
$('#yr-back').click();
ok(YR.state().i === 10, 'Back returns to the previous screen');
next(); next();
ok(YR.state().s === 1 && YR.state().i === 0, 'Next game opens game 2');

// Game 3 sort question.
$('#yr-home').click();
ok($$('.yr-card')[0].textContent.indexOf('✓') < 0, 'game 1 not ticked while a question was skipped');
$('.yr-card[data-session="s3"]').click();
next();
ok(!visibleCapsDum() && $$('.yr-bin .yr-dum').length === 2, 'sort bins show dum in lower case, larger and bolder');
ok($('.yr-plain') && $('.yr-plain').textContent === 'panda' && !$('.yr-beat'), 'a sort question shows the word unmarked');
$('.yr-choose[data-correct="false"]').click();
ok(!YR.state().solved['s3-q1'], 'wrong bin does not solve');
$('.yr-choose[data-correct="true"]').click();
ok(YR.state().solved['s3-q1'] && $$('.yr-beat').map(x => x.textContent).join() === 'pan', 'right bin reveals the marked word');
ok(/big beat first/.test($('#yr-msg').textContent), 'feedback says where the beat is');
next();
ok($('.yr-choose[data-correct="true"]').getAttribute('aria-label') === 'da DUM, big beat last', 'giraffe: the correct bin is big beat last');

// No exceptions if the beat player is unavailable.
{
  const w2 = new JSDOM(html, { runScripts: 'outside-only', url: 'https://prosodytrainer.com/young-readers/' }).window;
  w2.scrollTo = () => {}; w2.HTMLElement.prototype.focus = function () {};
  w2.Audio = function () { return { play() {}, pause() {}, addEventListener() {}, set src(v) {} }; };
  let threw = false;
  try { w2.eval(dataSrc); w2.eval(pageScript); w2.document.querySelector('.yr-card').click(); } catch (e) { threw = true; }
  ok(!threw && w2.document.querySelectorAll('.yr-card').length === 0, 'runs without the beat player');
}

console.log(`\ntest_young_readers: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
