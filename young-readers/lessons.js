/* Young Readers Rhythm Trainer: lesson content.
 *
 * DRAFT (Dec 13 2026). Every marking below is a draft for Prof. Gross to
 * approve. While `draft` is true the page is public and searchable but says
 * "Draft" in its title, its description and a notice on the page, and the
 * homepage card is tagged "Draft, in progress". test_young_readers.js asserts this.
 * REVIEW-ITEMS.md lists every item for checking; build_review.js regenerates it.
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
 * Pick and sort screens are slots: `from` names a pool below, and each time a
 * game starts the page draws a fresh item for every slot, with no item twice in
 * one play. So a child can replay a game and meet different words.
 *   Word pools hold two-syllable words; the foil for a pick question is made by
 *   moving the beat to the other syllable.
 *   Line pools hold a correct reading and a hand-written foil.
 *   `pending: true` marks the three seven-syllable lines whose foil has one beat
 *   fewer than the correct reading (Dec 13: Prof. Gross is deciding how to fix them).
 *   `flag` notes a draft item worth a second look.
 *   `varies: true` marks a word said both ways in different regions and
 *   communities (Dec 13: Prof. Gross asked for a note on the page, and for
 *   either answer to count as right). After the child first answers, a note for
 *   grown-ups shows both ways of saying it.
 *   A game's `shuffle` list names slots whose order is also shuffled each play,
 *   so the sort words in game 3 never fall into a predictable first/last pattern.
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
  pools: {
    'first-words': [
      { emoji: '🍎', n: '{ap}·ple' },
      { emoji: '🐅', n: '{ti}·ger' },
      { emoji: '🎃', n: '{pump}·kin' },
      { emoji: '🐇', n: '{rab}·bit' },
      { emoji: '🐈', n: '{kit}·ten' },
      { emoji: '🐼', n: '{pan}·da' },
      { emoji: '🦓', n: '{ze}·bra' },
      { emoji: '🐢', n: '{tur}·tle' },
      { emoji: '🍋', n: '{lem}·on' },
      { emoji: '🍕', n: '{piz}·za' },
      { emoji: '🍪', n: '{cook}·ie' },
      { emoji: '🥕', n: '{car}·rot' },
      { emoji: '🚀', n: '{rock}·et' },
      { emoji: '✏️', n: '{pen}·cil' },
      { emoji: '🕷️', n: '{spi}·der' },
      { emoji: '🐶', n: '{pup}·py' },
      { emoji: '🦁', n: '{li}·on' },
      { emoji: '🐔', n: '{chick}·en' },
      { emoji: '🐧', n: '{pen}·guin' },
      { emoji: '🦜', n: '{par}·rot' },
      { emoji: '🍯', n: '{hon}·ey' },
      { emoji: '🌮', n: '{ta}·co' },
      { emoji: '🧇', n: '{waf}·fle' },
      { emoji: '🍒', n: '{cher}·ry' },
      { emoji: '🌵', n: '{cac}·tus' },
      { emoji: '🌷', n: '{tu}·lip' },
      { emoji: '🪜', n: '{lad}·der' },
      { emoji: '🪣', n: '{buck}·et' }
    ],
    'last-words': [
      { emoji: '🦒', n: 'gi·{raffe}' },
      { emoji: '🎸', n: 'gui·{tar}' },
      { emoji: '🛶', n: 'ca·{noe}' },
      { emoji: '🦝', n: 'rac·{coon}', varies: true },
      { emoji: '📺', n: 'car·{toon}' },
      { emoji: '🏨', n: 'ho·{tel}' },
      { emoji: '🧴', n: 'sham·{poo}' },
      { emoji: '🎋', n: 'bam·{boo}' },
      { emoji: '🍰', n: 'des·{sert}' },
      { emoji: '⏰', n: 'a·{larm}' },
      { emoji: '🏆', n: 'a·{ward}' },
      { emoji: '😴', n: 'a·{sleep}' },
      { emoji: '😨', n: 'a·{fraid}' },
      { emoji: '🎁', n: 'sur·{prise}', varies: true },
      { emoji: '👋', n: 'good·{bye}', varies: true },
      { emoji: '🩰', n: 'bal·{let}', varies: true },
      { emoji: '🥖', n: 'ba·{guette}', flag: 'may be unfamiliar at ages 6 to 8' },
      { emoji: '😕', n: 'con·{fused}' }
    ],
    'first-lines': [
      { emoji: '⭐', n: '{Twin}·kle, {twin}·kle, {lit}·tle {star}',
        foil: 'Twin·{kle}, twin·{kle}, lit·{tle} star', pending: true },
      { emoji: '⛰️', n: '{Jack} and {Jill} went {up} the {hill}',
        foil: 'Jack {and} Jill {went} up {the} hill', pending: true },
      { emoji: '🐑', n: '{Ma}·ry {had} a {lit}·tle {lamb}',
        foil: 'Ma·{ry} had {a} lit·{tle} lamb', pending: true },
      { emoji: '🎃', n: '{Pe}·ter, {Pe}·ter, {pump}·kin {eat}·er',
        foil: 'Pe·{ter}, Pe·{ter}, pump·{kin} eat·{er}' },
      { emoji: '👛', n: '{Lu}·cy {Lock}·et {lost} her {pock}·et',
        foil: 'Lu·{cy} Lock·{et} lost {her} pock·{et}' },
      { emoji: '🎵', n: '{Lit}·tle {Tom}·my {Tuck}·er',
        foil: 'Lit·{tle} Tom·{my} Tuck·{er}' },
      { emoji: '🐶', n: '{Pup}·py, {pup}·py, {chase} the {kit}·ten',
        foil: 'Pup·{py}, pup·{py}, chase {the} kit·{ten}', flag: 'new line, not a traditional rhyme' },
      { emoji: '🐇', n: '{Rab}·bit, {rab}·bit, {hop} and {wig}·gle',
        foil: 'Rab·{bit}, rab·{bit}, hop {and} wig·{gle}', flag: 'new line, not a traditional rhyme' }
    ],
    'last-lines': [
      { emoji: '🐭', n: 'The {mouse} ran {up} the {clock}',
        foil: '{The} mouse {ran} up {the} clock' },
      { emoji: '🐸', n: 'A {frog} sat {on} a {log}',
        foil: '{A} frog {sat} on {a} log', flag: 'new line; "on" takes the beat' },
      { emoji: '🌙', n: 'I {see} the {moon}, the {moon} sees {me}',
        foil: '{I} see {the} moon, {the} moon {sees} me' },
      { emoji: '🐱', n: 'The {cat} sat {on} the {mat}',
        foil: '{The} cat {sat} on {the} mat', flag: 'new line; "on" takes the beat' },
      { emoji: '☀️', n: 'The {sun} came {up} to·{day}',
        foil: '{The} sun {came} up {to}·day', flag: 'new line' },
      { emoji: '🐕', n: 'My {dog} can {run} so {fast}',
        foil: '{My} dog {can} run {so} fast', flag: 'new line' },
      { emoji: '🦆', n: 'A {duck} is {in} the {pond}',
        foil: '{A} duck {is} in {the} pond', flag: 'new line; "in" takes the beat' }
    ]
  },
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
        { id: 's1-q1', kind: 'pick', from: 'first-words' },
        { id: 's1-q2', kind: 'pick', from: 'first-words' },
        { id: 's1-q3', kind: 'pick', from: 'first-words' },
        { id: 's1-q4', kind: 'pick', from: 'first-words' },
        { id: 's1-q5', kind: 'pick', from: 'first-words' },
        { id: 's1-q6', kind: 'pick', from: 'first-lines' },
        { id: 's1-q7', kind: 'pick', from: 'first-lines' },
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
        { id: 's2-q1', kind: 'pick', from: 'last-words' },
        { id: 's2-q2', kind: 'pick', from: 'last-words' },
        { id: 's2-q3', kind: 'pick', from: 'last-words' },
        { id: 's2-q4', kind: 'pick', from: 'last-words' },
        { id: 's2-q5', kind: 'pick', from: 'last-words' },
        { id: 's2-q6', kind: 'pick', from: 'last-lines' },
        { id: 's2-q7', kind: 'pick', from: 'last-lines' },
        { id: 's2-end', kind: 'end', pup: 'pup-not-so-hard.webp', pupAlt: 'Prosody Pup says: That wasn’t so hard!',
          text: 'You heard the big beat last: da-DUM!',
          say: 'That was not so hard! You heard the big beat last. da DUM!' }
      ]
    },
    {
      id: 's3',
      title: '{Mix} it {up}',
      pattern: 'DUM-da or da-DUM',
      shuffle: ['s3-q1', 's3-q2', 's3-q3', 's3-q4', 's3-q5', 's3-q6', 's3-q7', 's3-q8'],
      screens: [
        { id: 's3-hi', kind: 'talk', pup: 'pup-checking-in.webp', pupAlt: 'Prosody Pup says: Just checking in!',
          text: 'Now the words are mixed up. Say each word out loud. Is the big beat first or last?',
          say: 'Now the words are mixed up. Say each word out loud. Is the big beat first, or last?' },
        { id: 's3-q1', kind: 'sort', from: 'first-words' },
        { id: 's3-q2', kind: 'sort', from: 'last-words' },
        { id: 's3-q3', kind: 'sort', from: 'first-words' },
        { id: 's3-q4', kind: 'sort', from: 'last-words' },
        { id: 's3-q5', kind: 'sort', from: 'first-words' },
        { id: 's3-q6', kind: 'sort', from: 'last-words' },
        { id: 's3-q7', kind: 'sort', from: 'first-words' },
        { id: 's3-q8', kind: 'sort', from: 'last-words' },
        { id: 's3-lines', kind: 'talk', pup: 'pup-cruisin.webp', pupAlt: 'Prosody Pup says: Now you’re cruisin’!',
          text: 'Now try whole lines. Which one sounds right?',
          say: 'Now you are cruising! Try whole lines. Which one sounds right?' },
        { id: 's3-q9', kind: 'pick', from: 'first-lines' },
        { id: 's3-q10', kind: 'pick', from: 'last-lines' },
        { id: 's3-q11', kind: 'pick', from: 'first-lines' },
        { id: 's3-q12', kind: 'pick', from: 'last-lines' },
        { id: 's3-end', kind: 'end', pup: 'pup-brains-feet.webp',
          pupAlt: 'Prosody Pup says: You have brains in your head. You have feet in your shoes.',
          text: 'You can hear the beat in words and lines!',
          say: 'You did it! You can hear the beat in words, and in whole lines. Keep listening for the big beat when you read!' }
      ]
    }
  ]
};
