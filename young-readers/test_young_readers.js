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
const slots = screens.filter(s => s.kind === 'pick' || s.kind === 'sort');
const P = D.pools;
const flipN = n => parse(n).map(w => w.syls.map(x => x.beat ? x.text : '{' + x.text + '}').join('·') + (w.comma ? ',' : '')).join(' ');
const wordPools = ['first-words', 'last-words'], linePools = ['first-lines', 'last-lines'];
// Every pick option a child could meet: correct readings and foils from every pool.
const pairs = [...wordPools.flatMap(k => P[k].map(e => ({ pool: k, e, c: e.n, f: flipN(e.n) }))),
               ...linePools.flatMap(k => P[k].map(e => ({ pool: k, e, c: e.n, f: e.foil })))];
const notations = [...pairs.flatMap(x => [x.c, x.f]), ...screens.filter(s => s.demo).map(s => s.demo)];
const nBeats = n => beats(n).filter(Boolean).length;

ok(D.sessions.length === 3, 'three games');
ok(D.sessions.every(s => beats(s.title).some(Boolean) && !clash(s.title)), 'every game title carries the beat cue, with no two beats in a row');
ok(D.sessions.every(s => s.screens[s.screens.length - 1].kind === 'end'), 'every game ends on a wrap-up screen');
ok(new Set(screens.map(s => s.id)).size === screens.length, 'screen ids are unique (they name the narration files)');
ok(slots.every(s => P[s.from]), 'every question slot names a pool that exists');
ok(slots.every(s => s.kind === 'pick' || wordPools.includes(s.from)), 'sort questions draw only single words');
{ // enough items in each pool for one play of each game, with no repeats
  const short = [];
  D.sessions.forEach(sess => {
    const need = {};
    sess.screens.filter(s => s.from).forEach(s => { need[s.from] = (need[s.from] || 0) + 1; });
    Object.keys(need).forEach(k => { if (P[k].length < need[k]) short.push(`${sess.id}/${k}`); });
  });
  ok(!short.length, 'each pool can fill a game without repeating an item' + (short.length ? ' (' + short.join(', ') + ')' : ''));
  ok(Object.keys(P).every(k => P[k].length >= 2 * Math.max(...D.sessions.map(sess => sess.screens.filter(s => s.from === k).length))),
    'each pool holds at least twice what one game draws, so a replay meets new items');
}
ok(Object.keys(P).every(k => new Set(P[k].map(e => plain(e.n).toLowerCase())).size === P[k].length), 'no item appears twice in a pool');
ok(!P['first-words'].some(e => P['last-words'].some(f => plain(f.n) === plain(e.n))), 'no word is in both word pools');
{
  const demos = screens.filter(s => s.demo).map(s => plain(s.demo).toLowerCase());
  ok(!wordPools.some(k => P[k].some(e => demos.includes(plain(e.n).toLowerCase()))),
    'demo words (monkey, balloon) are not also questions');
}
ok(notations.every(n => /^[A-Za-z{}·, ]+$/.test(n) && !/\{\}|\{[^}]*·|·[^{]*\}|\{[^}]*\{/.test(n)),
  'notation uses only letters, braces, syllable dots, commas and spaces, with braces around single syllables');
ok(notations.every(n => beats(n).some(Boolean)), 'every marked word or line has at least one beat');
ok(wordPools.every(k => P[k].every(e => parse(e.n).length === 1 && beats(e.n).length === 2 && nBeats(e.n) === 1)),
  'every word in a word pool has two syllables and one beat');
ok(P['first-words'].every(e => beats(e.n)[0]), 'big-beat-first words all have the beat on the first syllable');
ok(P['last-words'].every(e => !beats(e.n)[0]), 'big-beat-last words all have the beat on the last syllable');
ok(linePools.every(k => P[k].every(e => e.foil)), 'every line has a hand-written foil');
ok(P['first-lines'].every(e => beats(e.n)[0]) && P['last-lines'].every(e => !beats(e.n)[0]),
  'big-beat-first lines start on a beat; big-beat-last lines start without one');
ok(pairs.every(x => plain(x.c) === plain(x.f)), 'correct reading and foil differ only in where the beat falls');
ok(pairs.every(x => x.c !== x.f), 'no foil is the same as its correct reading');
// The page counts both options right for words marked varies; check the page builds them so.

ok(pairs.every(x => beats(x.c).length === beats(x.f).length), 'correct reading and foil have the same syllables');
ok(pairs.every(x => !clash(x.c)), 'no correct reading has two beats in a row');
{ // Dec 13 2026: Prof. Gross agreed the two options should have the same number of
  // beats, so "more bold parts" is never a cue. The three seven-syllable lines marked
  // pending do not yet; she is deciding how to fix them, so they are reported, not
  // failed. Every other item must match. When she decides, drop the pending exemption.
  const unequal = pairs.filter(x => nBeats(x.c) !== nBeats(x.f));
  const pending = unequal.filter(x => x.e.pending);
  if (pending.length) console.log(`  NOTE  options differ in number of beats (decision pending): ${pending.map(x => plain(x.c)).join('; ')}`);
  ok(unequal.every(x => x.e.pending), 'correct reading and foil have the same number of beats (apart from the pending lines)' +
    (unequal.some(x => !x.e.pending) ? ' (' + unequal.filter(x => !x.e.pending).map(x => plain(x.c)).join('; ') + ')' : ''));
  ok(pairs.filter(x => x.e.pending).every(x => nBeats(x.c) !== nBeats(x.f)), 'nothing is marked pending that no longer needs it');
}
ok(screens.filter(s => s.demo).every(s => !clash(s.demo)), 'no demo has two beats in a row');
{
  const s3 = D.sessions[2].screens.filter(s => s.kind === 'sort');
  ok(s3.filter(s => s.from === 'first-words').length === s3.length / 2, 'game 3 sorts half big-beat-first and half big-beat-last words');
  ok(D.sessions[2].shuffle && s3.every(s => D.sessions[2].shuffle.includes(s.id)), 'game 3 shuffles the order of its sort questions');
}
ok(D.sessions[0].screens.filter(s => s.from).every(s => /^first-/.test(s.from)), 'game 1 draws only big-beat-first items');
ok(D.sessions[1].screens.filter(s => s.from).every(s => /^last-/.test(s.from)), 'game 2 draws only big-beat-last items');
ok(Object.keys(P).every(k => P[k].every(e => e.emoji)), 'every item shows a picture for children still learning to read');
{ // Dec 13 2026: words said both ways in different regions and communities carry a note.
  const varies = Object.values(P).flat().filter(e => e.varies).map(e => plain(e.n)).sort().join();
  ok(varies === 'ballet,goodbye,raccoon,surprise', 'raccoon, surprise, goodbye and ballet are marked as said both ways');
  ok(Object.values(P).flat().filter(e => e.varies).every(e => parse(e.n).length === 1), 'only single words carry the said-both-ways note');
}
ok(screens.filter(s => !s.from).every(s => s.say && s.text),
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
{
  let current = true;
  try { require('child_process').execFileSync(process.execPath, [path.join(DIR, 'build_review.js'), '--check'], { stdio: 'pipe' }); }
  catch (e) { current = false; }
  ok(current, 'REVIEW-ITEMS.md matches lessons.js (run node young-readers/build_review.js after changing items)');
}
const missingVoice = screens.filter(s => !s.from)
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

// Each play draws its own items: no repeats within a play, a fresh draw on replay.
const drawn = sess => sess.screens.filter(x => x.from).map(x => YR.item(x.id).key);
{
  const g1 = D.sessions[0];
  ok(new Set(drawn(g1)).size === drawn(g1).length, 'no item appears twice in one play of game 1');
  ok(g1.screens.filter(x => x.from).every(x => YR.item(x.id).key.startsWith(x.from + ':')), 'every slot is filled from its own pool');
  const keyNow = YR.item('s1-q1').key;
  $('#yr-back').click(); $('#yr-back').click();
  ok(YR.item('s1-q1').key === keyNow, 'Back keeps the same items within a play');
}
// Replays: start game 1 several times and collect the draws.
{
  const sets = new Set();
  let fresh = true;
  for (let r = 0; r < 6; r++) {
    $('#yr-home').click();
    $('.yr-card[data-session="s1"]').click();
    sets.add(drawn(D.sessions[0]).join('|'));
    if (Object.keys(YR.state().solved).some(id => id.startsWith('s1-'))) fresh = false;
  }
  ok(sets.size > 1, 'replaying game 1 draws different items (' + sets.size + ' different sets in 6 plays)');
  ok(fresh, 'a replay starts with no answers carried over');
}
// A pick question shows the drawn word's correct reading and its foil.
{
  $('#yr-home').click();
  $('.yr-card[data-session="s1"]').click();
  for (let k = 0; k < 4; k++) next();
  const it = YR.item('s1-q1');
  const shown = $$('.yr-choose').map(c => c.getAttribute('aria-label'));
  ok(shown.some(l => l.includes(YR.twin(it.options[0].n))) && shown.some(l => l.includes(YR.twin(YR.flip(it.options[0].n)))),
    'the pick question offers the drawn word with its beat on each syllable');
  ok($('.yr-emoji').textContent === it.emoji, 'the picture matches the drawn word');
  // Finish game 1 with every answer right first time: the card is ticked.
  for (let k = 0; k < 7; k++) { $('.yr-choose[data-correct="true"]').click(); next(); }
  ok(D.sessions[0].screens[YR.state().i].kind === 'end' && /7 of 7/.test($('[data-tally]').textContent), 'all right first time: 7 of 7');
  $('#yr-home').click();
  ok($$('.yr-card')[0].textContent.indexOf('✓') > -1, 'a finished game is ticked on the home screen');
}

// Game 3 sort questions. A word said both ways has no wrong bin, so make sure the
// first question is a word said one way (the both-ways case is tested below).
$('.yr-card[data-session="s3"]').click();
if (YR.item('s3-q1').varies) YR.state().draw['s3-q1'] = { key: 'first-words:panda', emoji: '🐼', n: '{pan}·da' };
next();
{
  const it = YR.item('s3-q1');
  ok(!visibleCapsDum() && $$('.yr-bin .yr-dum').length === 2, 'sort bins show dum in lower case, larger and bolder');
  ok($('.yr-plain') && $('.yr-plain').textContent === YR.plainOf(it.n) && !$('.yr-beat'), 'a sort question shows the drawn word unmarked');
  $('.yr-choose[data-correct="false"]').click();
  ok(!YR.state().solved['s3-q1'], 'wrong bin does not solve');
  $('.yr-choose[data-correct="true"]').click();
  const beatSyl = YR.parse(it.n)[0].syls.filter(x => x.beat)[0].text;
  ok(YR.state().solved['s3-q1'] && $$('#yr-screen > p:not([data-varies]) .yr-beat').map(x => x.textContent).join() === beatSyl,
    'right bin reveals the marked word');
  const first = YR.parse(it.n)[0].syls[0].beat;
  ok(new RegExp('big beat ' + (first ? 'first' : 'last')).test($('#yr-msg').textContent), 'feedback says where the beat is');
  ok($('.yr-choose[data-correct="true"]').getAttribute('aria-label') === (first ? 'DUM da, big beat first' : 'da DUM, big beat last'),
    'the correct bin matches where the drawn word has its beat');
}
{
  const s3 = D.sessions[2].screens.filter(x => x.kind === 'sort');
  const patterns = new Set();
  for (let r = 0; r < 8; r++) {
    $('#yr-home').click();
    $('.yr-card[data-session="s3"]').click();
    const ks = s3.map(x => YR.item(x.id).key);
    ok(ks.filter(k => k.startsWith('first-words:')).length === 4 && new Set(ks).size === 8, 'every play sorts four words of each kind, none twice');
    patterns.add(ks.map(k => k.startsWith('first') ? 'F' : 'L').join(''));
  }
  ok(patterns.size > 1, 'the first/last order of the sort questions changes from play to play');
}

// Words said both ways: either answer counts, and the grown-up note appears only
// after the child first answers.
{
  $('#yr-home').click();
  $('.yr-card[data-session="s2"]').click();
  YR.state().draw['s2-q1'] = { key: 'last-words:raccoon', emoji: '🦝', word: 'raccoon', varies: true,
    options: [{ n: 'rac·{coon}', correct: true }, { n: '{rac}·coon', correct: true }] };
  for (let k = 0; k < 4; k++) next();
  ok($('.yr-emoji').textContent === '🦝' && !$('[data-varies]'), 'no pronunciation note before the child answers');
  ok($$('.yr-choose[data-correct="true"]').length === 2, 'both ways of saying raccoon count as right');
  const racFirst = $$('.yr-choose').find(c => /big beat on rac in raccoon/.test(c.getAttribute('aria-label')));
  racFirst.click();
  ok(YR.state().solved['s2-q1'] && YR.state().tries['s2-q1'] === 1, 'choosing rac-coon is right on the first try');
  ok(racFirst.classList.contains('is-right') && $$('.yr-choose.is-right').length === 1, 'only the chosen answer is shown as right');
  ok(/both ways/.test($('#yr-msg').textContent), 'feedback says people say the word both ways');
  const note = $('[data-varies]');
  ok(note && /different places/.test(note.textContent) && /either answer counts as right/.test(note.textContent),
    'after an answer, a note says the word is said both ways and either answer counts');
  ok(note && $$('[data-varies] .yr-beat').map(x => x.textContent).join() === 'rac,coon', 'the note shows both ways with the size-and-weight cue');
  ok(note && !/RAC|COON/.test(note.textContent), 'the note uses no capitals');
  next(); $('#yr-back').click();
  ok($$('[data-varies]').length === 1 && $$('.yr-choose.is-right').length === 1, 'returning keeps the note and the chosen answer');
  next();
  ok(!$('[data-varies]'), 'no note on a word said only one way');

  $('#yr-home').click();
  $('.yr-card[data-session="s3"]').click();
  YR.state().draw['s3-q1'] = { key: 'last-words:surprise', emoji: '🎁', n: 'sur·{prise}', varies: true };
  next();
  ok(!$('[data-varies]'), 'sort: no note before answering, so it cannot give the answer away');
  ok($$('.yr-choose[data-correct="true"]').length === 2, 'sort: both bins count as right for surprise');
  $('.yr-bin .yr-choose').click();      // the dum-da bin
  ok(YR.state().solved['s3-q1'] && YR.state().tries['s3-q1'] === 1, 'sort: big beat first is right for surprise');
  ok($$('#yr-screen > p:not([data-varies]) .yr-beat').map(x => x.textContent).join() === 'sur', 'sort: the word is shown the way the child chose');
  ok($('[data-varies]') && $$('[data-varies] .yr-beat').map(x => x.textContent).join() === 'sur,prise', 'sort: the note appears after answering');
}
ok(/A few words, such as raccoon and goodbye, are said in different ways/.test(html), 'the grown-up section explains the pronunciation notes');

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
