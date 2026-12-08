/* test_audio_clips.js — the six recorded clips exist where the pages ask for
 * them, and the intonation page's Play buttons work as progressive
 * enhancement (hidden in the served markup, revealed by the page's script). */
'use strict';
const fs = require('fs');
const path = require('path');
const assert = require('assert');
let checks = 0;
const ok = (c, m) => { assert.ok(c, m); checks++; };
const at = p => path.join(__dirname, p);

const home = fs.readFileSync(at('index.html'), 'utf8');
for (const name of ['really-statement.mp3', 'really-question.mp3', 'really-exclamation.mp3']) {
  ok(home.includes('data-audio="' + name + '"'), 'homepage asks for ' + name);
  ok(fs.existsSync(at(name)) && fs.statSync(at(name)).size > 2000, name + ' exists');
}
// Sound plays only when the visitor selects a Really button: no "Play with
// sound" switch on the first panel, and the tour cues the buttons rather than
// playing them.
ok(!/sound-button|Play with sound/.test(home), 'no "Play with sound" button in the tour');
ok(!/sound-button|sound-line/.test(fs.readFileSync(at('style.css'), 'utf8')), 'its styles are gone too');
const script = fs.readFileSync(at('script.js'), 'utf8');
ok(!/soundButton|data-play-at/.test(script) && !/data-play-at/.test(home), 'the tour never starts sound on its own');
ok((home.match(/class="audio-button"[^>]*data-cue-at="\d+"/g) || []).length === 3, 'each Really button keeps its timed cue');
ok(/later\(function \(\) \{ cueClip\(button\); \}, at\)/.test(script) && !/later\(function \(\) \{ playClip/.test(script), 'timed cues highlight, they do not play');
ok(/button\.addEventListener\("click", function \(\) \{\s*setPaused\(true\);\s*playClip\(button\);/.test(script), 'selecting a Really button pauses the tour and plays it');
ok(/Select each one to listen\./.test(home), 'the audio panel invites a click');
const page = fs.readFileSync(at('learn/intonation/index.html'), 'utf8');
const buttons = page.match(/<button class="learn-audio"[^>]*>/g) || [];
ok(buttons.length === 3, 'three Play buttons');
for (const b of buttons) {
  const src = /data-audio="\.\.\/\.\.\/(audio\/oh-[a-z]+\.mp3)"/.exec(b);
  ok(src, 'button names its clip: ' + b);
  ok(fs.existsSync(at(src[1])) && fs.statSync(at(src[1])).size > 2000, src[1] + ' exists');
  ok(/\shidden>/.test(b), 'hidden in the served markup');
  ok(/aria-label="Play Oh [^"]+"/.test(b), 'says which contour it plays');
}
ok(/button\.hidden = false/.test(page), 'the page script reveals the buttons');
ok(!/\.hidden\s*=\s*true/.test(page), 'the script hides nothing');

let JSDOM;
try { ({ JSDOM } = require('jsdom')); } catch (e) { JSDOM = null; }
if (JSDOM) {
  const played = [];
  const dom = new JSDOM(page, { runScripts: 'dangerously',
    beforeParse(win) {
      win.Audio = function (src) { this.src = src; this.addEventListener = () => {};
        this.pause = () => {}; this.play = () => { played.push(src); return Promise.resolve(); }; };
    } });
  const d = dom.window.document;
  const live = Array.from(d.querySelectorAll('.learn-audio'));
  ok(live.every(b => !b.hidden), 'buttons are visible once the script has run');
  live[1].click();
  ok(played.length === 1 && /oh-question\.mp3$/.test(played[0]), 'a click plays that clip');
  ok(live[1].closest('li').classList.contains('is-sounding'), 'the contour is marked while it sounds');
  live[2].click();
  ok(!live[1].closest('li').classList.contains('is-sounding'), 'starting another clip settles the first');
} else {
  console.log('NOTE: jsdom not installed; the click behaviour was not exercised.');
}
// The rhythm page: the two recorded beats on the opening examples, and a
// recorded line on each of the four shapes used in the 2026 training.
const rhythm = fs.readFileSync(at('learn/rhythm/index.html'), 'utf8');
const beats = rhythm.match(/<button class="learn-audio"[^>]*>/g) || [];
ok(beats.length === 6, 'six audio buttons on the rhythm page (got ' + beats.length + ')');
const expected = [
  ['audio/da-dum.mp3', 'Hear da-DUM, a weak-strong beat', 'BAND</span>'],
  ['audio/dum-da.mp3', 'Hear DUM-da, a strong-weak beat', 'DRA</span>'],
  ['rhythm-trainer/audio/strong-weak.mp3', 'Hear the line: Jack fell down and broke his crown', 'JACK</span>'],
  ['rhythm-trainer/audio/weak-strong.mp3', 'Hear the line: the mouse ran up the clock', 'MOUSE</span>'],
  ['rhythm-trainer/audio/weak-weak-strong.mp3', 'Hear the line: you have brains in your head, you have feet in your shoes', 'BRAINS</span>'],
  ['rhythm-trainer/audio/strong-weak-weak.mp3', 'Hear the line: all the king&rsquo;s horses and all the king&rsquo;s men', 'HOR</span>'],
];
expected.forEach(([clip, label, anchor], i) => {
  ok(beats[i] && beats[i].includes('data-audio="../../' + clip + '"'), 'button ' + i + ' names ' + clip);
  ok(beats[i] && beats[i].includes('aria-label="' + label + '"'), 'button ' + i + ' says what it plays');
  ok(beats[i] && /\shidden>/.test(beats[i]), 'button ' + i + ' hidden in the served markup');
  ok(fs.existsSync(at(clip)) && fs.statSync(at(clip)).size > 2000, clip + ' exists');
  // each button sits inside the example it plays: after that example's line, before the next example
  const at_ = rhythm.indexOf('data-audio="../../' + clip + '"');
  const start = rhythm.lastIndexOf('<div class="learn-example">', at_);
  ok(start > -1 && rhythm.indexOf(anchor, start) > -1 && rhythm.indexOf(anchor, start) < at_ &&
     rhythm.indexOf('</div>', start) > at_, clip + ' sits with its example');
});
ok(!rhythm.slice(rhythm.indexOf('there <span class="learn-stress">ONCE'), rhythm.indexOf('Five is a modelling decision')).includes('learn-audio'),
  'no recording claimed for the amphibrach, which has none');
ok(/\.learn-example\.is-sounding \.learn-audio/.test(fs.readFileSync(at('site.css'), 'utf8')), 'sounding state is styled');
if (JSDOM) {
  const played = [];
  const dom = new JSDOM(rhythm, { runScripts: 'dangerously',
    beforeParse(win) {
      win.Audio = function (src) { this.src = src; this.addEventListener = () => {};
        this.pause = () => {}; this.play = () => { played.push(src); return Promise.resolve(); }; };
    } });
  const live = Array.from(dom.window.document.querySelectorAll('.learn-audio'));
  ok(live.length === 6 && live.every(b => !b.hidden), 'all six buttons are visible once the script has run');
  live[0].click();
  ok(played.length === 1 && /da-dum\.mp3$/.test(played[0]), 'a click plays that beat');
  ok(live[0].closest('.learn-example').classList.contains('is-sounding'), 'the example is marked while it sounds');
  live[5].click();
  ok(!live[0].closest('.learn-example').classList.contains('is-sounding'), 'starting another clip settles the first');
  ok(/rhythm-trainer\/audio\/strong-weak-weak\.mp3$/.test(played[1]), 'the line recordings play from the trainer folder');
}
console.log(`test_audio_clips.js: ${checks} checks passed.`);
