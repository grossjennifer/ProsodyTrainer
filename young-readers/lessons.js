/* Young Readers Rhythm Trainer: lesson content.
 *
 * DRAFT (Dec 13 2026). Every marking below is a draft for Prof. Gross to
 * approve. While `draft` is true the page is public and searchable but says
 * "Draft" in its title, its description and a notice on the page, and the
 * homepage card is tagged "Draft, in progress". test_young_readers.js asserts this.
 *
 * Notation
 *   {syl}   the beat syllable (shown slightly larger and bolder, not in capitals)
 *   ·       a syllable boundary inside a word (not shown on the page)
 *   ,       a comma ends a phrase (a short pause in the beat)
 *   Words are separated by spaces. Capital letters are ordinary spelling only.
 *
 * Screen kinds
 *   talk  Prosody Pup speaks. Optional demo (a marked word or line with a
 *         "Hear the beat" button) and optional recording (one of the four
 *         Rhythm Trainer recordings).
 *   pick  Two markings of the same words; the child picks the one that sounds
 *         right. Each option can be heard as DUM and da.
 *   sort  An unmarked word; the child says it aloud and chooses
 *         big-beat-first (DUM-da) or big-beat-last (da-DUM).
 *   end   Session wrap-up with the first-try tally.
 *
 * Game titles use the same notation, so the cue is visible from the first
 * screen: "{Big} beat first", "Big beat {last}", "{Mix} it {up}".
 *
 * Every screen has an id. Prosody Pup's voice for a screen is
 * audio/pup/<id>.mp3; the "Hear Pup" button appears only once that file
 * exists. The words Pup says are in `say` (see NARRATION-SCRIPT.md).
 */
window.YOUNG_READERS = {
  draft: true,
  images: '../rhythm-trainer/images/',
  sessions: [
    {
      id: 's1',
      title: '{Big} beat first',
      pattern: 'DUM-da',
      screens: [
        { id: 's1-hi', kind: 'talk', pup: 'pup-hi.webp', pupAlt: 'Prosody Pup says: Hi, my name is Prosody Pup.',
          text: 'Hi! I am Prosody Pup. Words have a beat, just like music. Some parts of a word are big. Some parts are little.',
          say: 'Hi! I am Prosody Pup. Words have a beat, just like music. Some parts of a word are big. Some parts are little.' },
        { id: 's1-dumda', kind: 'talk', pup: 'pup-hear-that-beat.webp', pupAlt: 'Prosody Pup says: Do you hear that beat?',
          text: 'Listen. DUM-da. The big beat comes first. Clap on the big beat!',
          say: 'Listen. DUM da. The big beat comes first. Clap on the big beat!',
          clip: { src: '../audio/dum-da.mp3', label: 'Listen: DUM da' } },
        { id: 's1-monkey', kind: 'talk', emoji: '🐒',
          text: 'Here is a word with the big beat first. The big part is bigger and darker.',
          say: 'Here is a word with the big beat first. Monkey. MON key. The big part is bigger and darker.',
          demo: '{mon}·key' },
        { id: 's1-jack', kind: 'talk', pup: 'pup-ready.webp', pupAlt: 'Prosody Pup says: Ready?!',
          text: 'A whole line can go DUM-da, DUM-da too. Listen and clap!',
          say: 'A whole line can go DUM da, DUM da too. Listen and clap!',
          demo: '{Jack} fell {down} and {broke} his {crown}',
          clip: { src: '../rhythm-trainer/audio/strong-weak.mp3', label: 'Listen: Jack fell down and broke his crown' } },
        { id: 's1-q1', kind: 'pick', emoji: '🍎', word: 'apple',
          options: [{ n: '{ap}·ple', correct: true }, { n: 'ap·{ple}' }] },
        { id: 's1-q2', kind: 'pick', emoji: '🐅', word: 'tiger',
          options: [{ n: '{ti}·ger', correct: true }, { n: 'ti·{ger}' }] },
        { id: 's1-q3', kind: 'pick', emoji: '🎃', word: 'pumpkin',
          options: [{ n: '{pump}·kin', correct: true }, { n: 'pump·{kin}' }] },
        { id: 's1-q4', kind: 'pick', emoji: '🐇', word: 'rabbit',
          options: [{ n: '{rab}·bit', correct: true }, { n: 'rab·{bit}' }] },
        { id: 's1-q5', kind: 'pick', emoji: '🐈', word: 'kitten',
          options: [{ n: '{kit}·ten', correct: true }, { n: 'kit·{ten}' }] },
        { id: 's1-q6', kind: 'pick', emoji: '⭐', word: 'Twinkle, twinkle, little star',
          options: [{ n: '{Twin}·kle, {twin}·kle, {lit}·tle {star}', correct: true },
                    { n: 'Twin·{kle}, twin·{kle}, lit·{tle} star' }] },
        { id: 's1-q7', kind: 'pick', emoji: '🎃', word: 'Peter, Peter, pumpkin eater',
          options: [{ n: '{Pe}·ter, {Pe}·ter, {pump}·kin {eat}·er', correct: true },
                    { n: 'Pe·{ter}, Pe·{ter}, pump·{kin} eat·{er}' }] },
        { id: 's1-end', kind: 'end', pup: 'pup-keep-wagging.webp', pupAlt: 'Prosody Pup says: Keep wagging on!',
          text: 'You heard the big beat first: DUM-da!',
          say: 'Great job! You heard the big beat first. DUM da!' }
      ]
    },
    {
      id: 's2',
      title: 'Big beat {last}',
      pattern: 'da-DUM',
      screens: [
        { id: 's2-hi', kind: 'talk', pup: 'pup-one-step.webp', pupAlt: 'Prosody Pup says: One step at a time.',
          text: 'Some words start little and end big.',
          say: 'Some words start little and end big.' },
        { id: 's2-dadum', kind: 'talk', pup: 'pup-hear-that-beat.webp', pupAlt: 'Prosody Pup says: Do you hear that beat?',
          text: 'Listen. da-DUM. The big beat comes last. Clap on the big beat!',
          say: 'Listen. da DUM. The big beat comes last. Clap on the big beat!',
          clip: { src: '../audio/da-dum.mp3', label: 'Listen: da DUM' } },
        { id: 's2-balloon', kind: 'talk', emoji: '🎈',
          text: 'Here is a word with the big beat last.',
          say: 'Here is a word with the big beat last. Balloon. bal LOON.',
          demo: 'bal·{loon}' },
        { id: 's2-mouse', kind: 'talk', pup: 'pup-ready.webp', pupAlt: 'Prosody Pup says: Ready?!',
          text: 'A whole line can go da-DUM, da-DUM too. Listen and clap!',
          say: 'A whole line can go da DUM, da DUM too. Listen and clap!',
          demo: 'The {mouse} ran {up} the {clock}',
          clip: { src: '../rhythm-trainer/audio/weak-strong.mp3', label: 'Listen: the mouse ran up the clock' } },
        { id: 's2-q1', kind: 'pick', emoji: '🦒', word: 'giraffe',
          options: [{ n: 'gi·{raffe}', correct: true }, { n: '{gi}·raffe' }] },
        { id: 's2-q2', kind: 'pick', emoji: '🎸', word: 'guitar',
          options: [{ n: 'gui·{tar}', correct: true }, { n: '{gui}·tar' }] },
        { id: 's2-q3', kind: 'pick', emoji: '🛶', word: 'canoe',
          options: [{ n: 'ca·{noe}', correct: true }, { n: '{ca}·noe' }] },
        { id: 's2-q4', kind: 'pick', emoji: '📺', word: 'cartoon',
          options: [{ n: 'car·{toon}', correct: true }, { n: '{car}·toon' }] },
        { id: 's2-q5', kind: 'pick', emoji: '🏨', word: 'hotel',
          options: [{ n: 'ho·{tel}', correct: true }, { n: '{ho}·tel' }] },
        { id: 's2-q6', kind: 'pick', emoji: '🐸', word: 'A frog sat on a log',
          options: [{ n: 'A {frog} sat {on} a {log}', correct: true },
                    { n: '{A} frog {sat} on {a} log' }] },
        { id: 's2-end', kind: 'end', pup: 'pup-not-so-hard.webp', pupAlt: 'Prosody Pup says: That wasn’t so hard!',
          text: 'You heard the big beat last: da-DUM!',
          say: 'That was not so hard! You heard the big beat last. da DUM!' }
      ]
    },
    {
      id: 's3',
      title: '{Mix} it {up}',
      pattern: 'DUM-da or da-DUM',
      screens: [
        { id: 's3-hi', kind: 'talk', pup: 'pup-checking-in.webp', pupAlt: 'Prosody Pup says: Just checking in!',
          text: 'Now the words are mixed up. Say each word out loud. Is the big beat first or last?',
          say: 'Now the words are mixed up. Say each word out loud. Is the big beat first, or last?' },
        { id: 's3-q1', kind: 'sort', emoji: '🐼', n: '{pan}·da' },
        { id: 's3-q2', kind: 'sort', emoji: '🦒', n: 'gi·{raffe}' },
        { id: 's3-q3', kind: 'sort', emoji: '🦓', n: '{ze}·bra' },
        { id: 's3-q4', kind: 'sort', emoji: '🎈', n: 'bal·{loon}' },
        { id: 's3-q5', kind: 'sort', emoji: '🐢', n: '{tur}·tle' },
        { id: 's3-q6', kind: 'sort', emoji: '🎸', n: 'gui·{tar}' },
        { id: 's3-q7', kind: 'sort', emoji: '🍋', n: '{lem}·on' },
        { id: 's3-q8', kind: 'sort', emoji: '🏨', n: 'ho·{tel}' },
        { id: 's3-lines', kind: 'talk', pup: 'pup-cruisin.webp', pupAlt: 'Prosody Pup says: Now you’re cruisin’!',
          text: 'Now try whole lines. Which one sounds right?',
          say: 'Now you are cruising! Try whole lines. Which one sounds right?' },
        { id: 's3-q9', kind: 'pick', emoji: '⛰️', word: 'Jack and Jill went up the hill',
          options: [{ n: '{Jack} and {Jill} went {up} the {hill}', correct: true },
                    { n: 'Jack {and} Jill {went} up {the} hill' }] },
        { id: 's3-q10', kind: 'pick', emoji: '🐭', word: 'The mouse ran up the clock',
          options: [{ n: 'The {mouse} ran {up} the {clock}', correct: true },
                    { n: '{The} mouse {ran} up {the} clock' }] },
        { id: 's3-q11', kind: 'pick', emoji: '🐑', word: 'Mary had a little lamb',
          options: [{ n: '{Ma}·ry {had} a {lit}·tle {lamb}', correct: true },
                    { n: 'Ma·{ry} had {a} lit·{tle} lamb' }] },
        { id: 's3-q12', kind: 'pick', emoji: '👛', word: 'Lucy Locket lost her pocket',
          options: [{ n: '{Lu}·cy {Lock}·et {lost} her {pock}·et', correct: true },
                    { n: 'Lu·{cy} Lock·{et} lost {her} pock·{et}' }] },
        { id: 's3-end', kind: 'end', pup: 'pup-brains-feet.webp',
          pupAlt: 'Prosody Pup says: You have brains in your head. You have feet in your shoes.',
          text: 'You can hear the beat in words and lines!',
          say: 'You did it! You can hear the beat in words, and in whole lines. Keep listening for the big beat when you read!' }
      ]
    }
  ]
};
