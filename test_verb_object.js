'use strict';
/* Verb plus object (3.6.12), and the Study 2 rhythm items that motivated it.
 *
 * The Study 2 sentences below are DEVELOPMENT items: their reader data shaped
 * this change, so passing them is regression safety, not validation. Each
 * check looks only at the two words the study contrasted; the other words of
 * each sentence were never judged.
 *
 * Run: node test_verb_object.js  (exits 1 on any failure) */

const path = require('path');
global.window = global.window || {};
require(path.join(__dirname, 'cmudict.js'));
const E = require(path.join(__dirname, 'rhythm-reader/engine.js'));
E.loadDictionary(global.window.CMUDICT_FULL, 'full');
E.loadKnownReadings([]);

let pass = 0, fail = 0;
function beat(doc, word, occurrence) {
  let n = 0;
  for (const wd of doc.words) {
    if (wd.normalized !== word || ++n !== (occurrence || 1)) continue;
    let i = wd.syllables.findIndex(s => s.lexicalStress === '1');
    if (i < 0) i = 0;
    return wd.syllables[i].rhythmicStress;
  }
  return null;
}
function render(doc) {
  return doc.words.map(w => w.syllables.map(s =>
    s.rhythmicStress === 'S' ? s.text.toUpperCase() : s.text.toLowerCase()).join('')).join(' ');
}
// Expect the beat on `on` and none on `off`, under each text type listed.
function check(label, text, on, off, types) {
  for (const tt of types) {
    const doc = E.analyze(text, { textType: tt });
    const ok = beat(doc, on[0], on[1]) === 'S' && beat(doc, off[0], off[1]) === 'W';
    if (ok) pass++; else fail++;
    console.log(`${ok ? '  PASS' : '  FAIL'}  ${label} [${tt}]  ${render(doc)}`);
  }
}
const PROSE = ['prose', 'auto'];

console.log('The rule: an object noun right after its verb takes the beat');
check('Q12 can feed DUCKS', 'By the river the children can feed ducks at noon.',
  ['ducks'], ['feed'], PROSE);
check('Q33 to chase BIRDS', 'The puppy was eager to chase birds all day.',
  ['birds'], ['chase'], PROSE);

console.log('Already right before 3.6.12, kept');
check('Q11 BLEW through (a preposition with its object stays weak)',
  'The gentle breeze blew through the open gate.', ['blew'], ['through'],
  ['prose', 'auto', 'verse']);
check('ate HAM', 'In the kitchen the baker ate ham with his eggs.', ['ham'], ['ate'], PROSE);
check('played DRUMS', 'At the edge of the village, the children played drums.',
  ['drums'], ['played'], PROSE);

console.log('Polysyllabic verbs are left alone');
check('will perMIT john', 'Alicia will permit John to borrow her car.',
  ['permit'], ['john'], PROSE);

console.log('Study 2 consensus items (content word over function word)');
check('Q17 BACK of', 'Carefully carry the box to the back of the gallery.', ['back'], ['of'], PROSE);
check('Q35 MOON from', 'The velvet curtains hid the moon from sight.', ['moon'], ['from'], PROSE);
check('Q37 TAP the', 'Silver raindrops tap the kitchen window.', ['tap'], ['the'], PROSE);
check('Q14 TAKE the', 'After breakfast, take the basket homeward.', ['take'], ['the'], PROSE);
check('Q27 RAIN on', 'Under the balcony, rain on the pavement was waking the baby.',
  ['rain'], ['on'], PROSE);

console.log('Guards: the majority chose the other beat, stronger readers moved toward this one');
check('Q7 BOAT sailed', 'A tiny boat sailed past the silent mill.', ['boat'], ['sailed'], PROSE);
check('Q15 burned LOW', 'By the window a lantern burned low in the dark.', ['low'], ['burned'], PROSE);
check('Q44 third HALF', 'Half a league, half a league, half a league onward.',
  ['half', 3], ['league', 3], ['verse']);

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
