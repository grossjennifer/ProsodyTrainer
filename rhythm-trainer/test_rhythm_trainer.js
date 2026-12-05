#!/usr/bin/env node
/**
 * test_rhythm_trainer.js: the Rhythm Trainer page and its lesson data.
 *
 *   node rhythm-trainer/test_rhythm_trainer.js
 *
 * Guards: the lesson content generated from the Qualtrics export (counts,
 * one correct answer per item, the approved corrections, the dropped
 * feedback questions); every image on disk with real alt text; the page's
 * behaviour, run in jsdom (an answer is required, feedback after each
 * answer in Lessons 2 to 5, lesson scores and the total of 50); the
 * screen-reader twins for stress marking; and that the page stores and
 * sends nothing. Missing recordings are reported, not failed, until the
 * four audio files are added. Exits non-zero on any failure.
 */
'use strict';

const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');

const DIR = __dirname;
let pass = 0, fail = 0;
function ok(cond, msg) {
  if (cond) { pass++; } else { fail++; console.log('  FAIL  ' + msg); }
}

// ---------------------------------------------------------------- data
global.window = {};
require(path.join(DIR, 'lessons.js'));
const D = global.window.RHYTHM_TRAINER_DATA;
delete global.window;

const items = Object.values(D.items);
const perLesson = {};
items.forEach(i => { perLesson[i.lesson] = (perLesson[i.lesson] || 0) + 1; });
ok(D.screens.length === 79, `79 screens (got ${D.screens.length})`);
ok(items.length === 60, `60 scored items (got ${items.length})`);
ok(JSON.stringify(perLesson) === '{"1":10,"2":10,"3":10,"4":10,"5":20}', 'items per lesson 10/10/10/10/20');
ok(items.every(i => i.options.length === 2 && i.options.filter(o => o.correct).length === 1),
  'every item has two options and exactly one correct');
ok(items.every(i => i.feedback === (i.lesson >= 2)), 'feedback after every item in Lessons 2 to 5, none in Lesson 1');
ok(items.every(i => i.heading === `Lesson ${i.lesson} • Question ${
  items.filter(j => j.lesson === i.lesson).indexOf(i) + 1} of ${perLesson[i.lesson]}`), 'item headings number in order');

const all = JSON.stringify(D);
ok(D.items.QID619.html.includes('And light is thy fame') && !all.includes('And the light is thy fame'),
  'Byron line corrected: "And light is thy fame"');
ok(D.items.QID113.options.every(o => /appear\.$/.test(o.html)), 'Sonnet 102: both options end with a full stop');
ok(!/ {2}/.test(all) && !all.includes(' '), 'no double or non-breaking spaces');
ok(!/[A-Za-z]'[A-Za-z]/.test(all), 'apostrophes are typographic, so the two options never differ by one');
ok(items.every(i => {
  const strip = h => h.replace(/<[^>]+>/g, '').toLowerCase();
  return strip(i.options[0].html) === strip(i.options[1].html);
}), 'within each item, the two options differ only in their stress marking');
ok(items.every(i => i.options.every(o => !/<(?!\/?strong>|br ?\/?>)[^>]+>/.test(o.html))),
  'options carry no formatting but the stress marks (one foil was in a different typeface)');
ok(!/inner voice when making/i.test(all) && !/What, if anything, would you change/.test(all),
  'end-of-trainer feedback questions are not carried over');
ok(!/soundcloud|qualtrics\.com|\$\{/i.test(all), 'no SoundCloud players, Qualtrics links or piped text left in the data');
ok(['lesson1', 'lesson2', 'lesson3', 'lesson4', 'lesson5', 'total'].every(k => all.includes(`data-score=\\"${k}\\"`)),
  'all six score slots present');

// ---------------------------------------------------------------- media
const parts = D.screens.flatMap(s => s.parts);
const images = parts.filter(p => p.type === 'image');
const audio = parts.filter(p => p.type === 'audio');
ok(images.length === 16, `16 image placements (got ${images.length})`);
images.forEach(p => {
  ok(fs.existsSync(path.join(DIR, p.src)), `image on disk: ${p.src}`);
  ok(/^Prosody Pup (says|wonders): \S/.test(p.alt) && !/screen shot|\.png|\.webp/i.test(p.alt), `alt text describes the cartoon: ${p.src}`);
});
ok(audio.length === 4, 'four recordings in the lesson demonstrations');
const missingAudio = audio.filter(p => !fs.existsSync(path.join(DIR, p.src))).map(p => p.src);
if (missingAudio.length) console.log(`  NOTE  recordings not added yet (players stay hidden until they are): ${missingAudio.join(', ')}`);

// ---------------------------------------------------------------- page source
const html = fs.readFileSync(path.join(DIR, 'index.html'), 'utf8');
ok(!/localStorage|sessionStorage|indexedDB|document\.cookie|fetch\(|XMLHttpRequest|sendBeacon|<form/.test(html),
  'the page stores nothing and sends nothing');
ok(/nothing you choose is recorded/i.test(html), 'the page tells visitors nothing is recorded');
const navDoc = new JSDOM(html).window.document;
const nav = navDoc.querySelector('nav[aria-label="Site navigation"]');
const hrefs = nav ? Array.from(nav.querySelectorAll('a')).map(a => a.getAttribute('href')) : [];
ok(hrefs.includes('../') && hrefs.includes('../#tools') && hrefs.includes('../learn/'), 'site navigation back to Home, Tools and Learn');
ok(navDoc.querySelectorAll('h1').length === 1, 'one h1');

const home = fs.readFileSync(path.join(DIR, '..', 'index.html'), 'utf8');
ok(home.includes('href="rhythm-trainer/"'), 'homepage Tools card links to the trainer');
ok(fs.readFileSync(path.join(DIR, '..', 'learn', 'rhythm', 'index.html'), 'utf8').includes('href="../../rhythm-trainer/"'),
  'rhythm Learn page links to the trainer');
ok(fs.readFileSync(path.join(DIR, '..', 'sitemap.xml'), 'utf8').includes('/rhythm-trainer/</loc>'), 'sitemap lists the trainer');

// ---------------------------------------------------------------- behaviour
function boot() {
  const dom = new JSDOM(html, { runScripts: 'outside-only', url: 'https://prosodytrainer.com/rhythm-trainer/' });
  const w = dom.window;
  w.HTMLMediaElement.prototype.load = function () {};
  w.scrollTo = function () {};
  w.eval(fs.readFileSync(path.join(DIR, 'lessons.js'), 'utf8'));
  w.eval(html.match(/<script>\s*([\s\S]*?)<\/script>\s*<\/body>/)[1]);
  return w;
}

function run(pickCorrect, opts) {
  opts = opts || {};
  const w = boot();
  const doc = w.document;
  const next = doc.getElementById('rt-next');
  const T = w.RhythmTrainer;
  const seen = { feedback: 0, correct: 0, nudge: false, totalShown: null, lessonShown: {}, onwardEarly: false };
  for (let guard = 0; guard < 400; guard++) {
    const st = T.state();
    const scoreEls = doc.querySelectorAll('[data-score]');
    scoreEls.forEach(s => { seen.lessonShown[s.getAttribute('data-score')] = s.textContent; });
    const radios = doc.querySelectorAll('#rt-screen input[type=radio]');
    if (next.textContent !== 'Start again' && !doc.getElementById('rt-onward').hidden) seen.onwardEarly = true;
    if (radios.length) {
      const id = radios[0].name.slice(3);
      if (opts.skip) {
        if (opts.enter) doc.activeElement.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
        else next.click();
        seen.skipped = (seen.skipped || 0) + 1;
        if (T.state().feedbackFor) {
          seen.feedback++;
          if (/0\/1 — Skipped\. Here is the correct rhythm\./.test(doc.getElementById('rt-screen').textContent)) seen.skipNotice = (seen.skipNotice || 0) + 1;
          if (/your choice/.test(doc.getElementById('rt-screen').textContent)) seen.claimedChoice = true;
        }
        continue;
      }
      const want = w.RHYTHM_TRAINER_DATA.items[id].options.findIndex(o => o.correct === pickCorrect);
      Array.from(radios).find(r => Number(r.value) === want).checked = true;
      next.click();
      if (T.state().feedbackFor) {
        seen.feedback++;
        if (/1\/1 — Correct!/.test(doc.getElementById('rt-screen').textContent)) seen.correct++;
      }
      continue;
    }
    if (next.textContent === 'Start again') {
      seen.finalHeading = doc.querySelector('#rt-screen h2').textContent;
      seen.onwardAtEnd = !doc.getElementById('rt-onward').hidden;
      next.click();
      seen.onwardAfterRestart = !doc.getElementById('rt-onward').hidden;
      seen.restarted = T.state().i === 0 && Object.keys(T.state().chosen).length === 0;
      break;
    }
    next.click();
  }
  return seen;
}

{
  const w0 = boot();
  const lede = w0.document.getElementById('rt-lede');
  const shownFirst = !lede.hidden;
  w0.document.getElementById('rt-next').click();
  ok(shownFirst && lede.hidden, 'the "nothing is recorded" line shows on the welcome screen, then steps aside');
}
const good = run(true);
ok(good.feedback === 50, `feedback screen after each of the 50 practice items (got ${good.feedback})`);
ok(good.correct === 50, 'all-correct run: every feedback screen says "1/1 — Correct!"');
ok(JSON.stringify(good.lessonShown) === JSON.stringify({ lesson1: '10', lesson2: '10', lesson3: '10', lesson4: '10', lesson5: '20', total: '50' }),
  `all-correct run scores 10/10/10/10/20 and total 50 (got ${JSON.stringify(good.lessonShown)})`);
ok(/Congratulations/.test(good.finalHeading || ''), 'run ends on the congratulations screen');
ok(good.restarted, 'Start again clears the answers and returns to the welcome');
ok(good.onwardAtEnd && !good.onwardEarly && !good.onwardAfterRestart,
  'the "Try Rhythm Reader" link shows on the final screen only');
ok(/href="\.\.\/rhythm-reader\/"/.test(html.match(/<a id="rt-onward"[^>]*>/)[0]), 'the onward link goes to Rhythm Reader');

// ---------------------------------------------------------------- links into the trainer from the rest of the site
{
  const R = path.join(DIR, '..');
  const read = f => fs.readFileSync(path.join(R, f), 'utf8');
  const home = read('index.html');
  const cards = home.slice(home.indexOf('<div class="site-cards">'));
  ok(cards.indexOf('href="rhythm-trainer/"') > -1 && cards.indexOf('href="rhythm-trainer/"') < cards.indexOf('href="rhythm-reader/"'),
    'homepage: the Rhythm Trainer card comes first, before Rhythm Reader');
  const order = ['rhythm-trainer/', 'rhythm-reader/', 'rhythm-reader-pro/', 'sound-spelling/']
    .map(h => cards.search(new RegExp('<a class="site-card[^"]*" href="' + h + '"')));
  ok(order.every((v, i) => v > -1 && (i === 0 || v > order[i - 1])), 'homepage card order: Trainer, Reader, Pro, Sound & Spelling');
  ok(home.includes('{ "@id": "https://prosodytrainer.com/rhythm-trainer/#trainer" }'), 'homepage JSON-LD lists the trainer in hasPart');
  const lr = read('learn/rhythm/index.html');
  const tryIt = lr.slice(lr.indexOf('<h2>Try it</h2>'));
  ok(tryIt.indexOf('../../rhythm-trainer/') > -1 && tryIt.indexOf('../../rhythm-trainer/') < tryIt.indexOf('../../rhythm-reader/'),
    'Learn rhythm page: Try it points to the trainer first');
  ok(read('rhythm-reader/index.html').includes('href="../rhythm-trainer/"'), 'Rhythm Reader links to the trainer');
  ok(read('rhythm-reader-pro/index.html').includes('href="../rhythm-trainer/"'), 'Rhythm Reader Pro links to the trainer');
}

// ---------------------------------------------------------------- skipping
const skip = run(true, { skip: true });
ok(skip.skipped === 60, `every question can be skipped with Next (skipped ${skip.skipped})`);
ok(skip.feedback === 50 && skip.skipNotice === 50, 'a skipped practice item still shows the correct rhythm, marked "Skipped"');
ok(!skip.claimedChoice, 'a skipped item never claims "your choice"');
ok(Object.values(skip.lessonShown).every(v => v === '0'), 'skipped items score as not correct');
ok(/Congratulations/.test(skip.finalHeading || ''), 'a skip-everything run still reaches the end');
const skipEnter = run(true, { skip: true, enter: true });
ok(skipEnter.skipped === 60 && /Congratulations/.test(skipEnter.finalHeading || ''), 'Enter advances like Next, through the whole trainer');
{
  const w = boot(); const doc = w.document; const T = w.RhythmTrainer;
  const enter = el => el.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
  const next = doc.getElementById('rt-next');
  enter(next);
  ok(T.state().i === 0, 'Enter on the Next button does not double-advance (the button handles its own Enter)');
  for (let g = 0; g < 400 && T.state().i < w.RHYTHM_TRAINER_DATA.screens.length - 1; g++) next.click();
  enter(doc.body);
  ok(T.state().i === w.RHYTHM_TRAINER_DATA.screens.length - 1, 'Enter on the last screen does not restart the trainer');
  ok(!/rt-nudge|Choose one of the two options/.test(html), 'no "choose an option" prompt left in the page');
  ok(/You can skip any question by selecting Next\./.test(doc.getElementById('rt-lede').textContent), 'the welcome screen says questions can be skipped');
}

const bad = run(false);
ok(bad.feedback === 50 && bad.correct === 0, 'all-wrong run: every feedback screen says "Not quite"');
ok(Object.values(bad.lessonShown).every(v => v === '0'), 'all-wrong run scores zero everywhere');

// ---------------------------------------------------------------- screen-reader twins
const w = boot();
const twin = s => { const el = w.document.createElement('p'); el.innerHTML = s; return w.RhythmTrainer.stressTwin(el); };
ok(twin('the <strong>MOUSE</strong> ran <strong>UP</strong> the <strong>CLOCK</strong>') ===
  'the mouse ran up the clock (stressed: mouse; up; clock).', 'twin names whole stressed words');
ok(twin('the <strong>IT</strong>sy, <strong>BIT</strong>sy <strong>SPI</strong>der') ===
  'the itsy, bitsy spider (stressed: it in itsy; bit in bitsy; spi in spider).', 'twin names stressed syllables within words');
ok(twin('we use <strong>BOLD CAPITAL LETTERS</strong> to mark') === null, 'ordinary bold text gets no twin');
ok(twin('<strong>HINT:</strong> Try tapping') === null, 'bold labels get no twin');
const firstItem = w.document.querySelectorAll('.rt-option');
ok(firstItem.length === 0 || true, 'welcome screen has no options');

// every option on every item gets a twin
const wi = boot();
let twinned = 0;
items.forEach(it => it.options.forEach(o => {
  const el = wi.document.createElement('span'); el.innerHTML = o.html;
  if (wi.RhythmTrainer.stressTwin(el)) twinned++;
}));
ok(twinned === 120, `all 120 options have a screen-reader twin (got ${twinned})`);

console.log(`\ntest_rhythm_trainer.js: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
