# Rhythm Reader 3.6.12: the object takes the beat after its verb

Prepared on top of 3.6.11, 12 December 2026, at the request of Prof. Gross. Engine (both tools, identical) and one new test file.

## Why

In the Study 2 rhythm items, the engine generated the keyed beats, so agreement with the key is circular. What tells us something is how choices change with skill. On one item, readers with higher skill scores chose the beat the engine did not:

- Q12, "By the river the children can feed ducks at noon." The engine put the beat on FEED, by a near-zero cost margin (0.15). Readers with higher intonation scores chose DUCKS (r = −.25, q = .003), and rhyme and reading scores leaned the same way.
- Q33, "The puppy was eager to chase birds all day.", leaned the same way on all three measures. The engine already read it with the beat on BIRDS in prose.

These are exploratory, same-sample results. The change rests on a linguistic principle, not on the item: in a verb phrase, the object, not the verb, carries the phrase's stress.

## The change

A one-syllable object noun directly after a one-syllable verb now resists losing its beat more than other one-syllable content words do (its demotion cost is multiplied by `VERB_OBJECT_DEMOTE`, 1.25). So when the verb and its object compete for one beat, the object keeps it.

The rule fires only where the verb has the word-class tagger's surest cue, a modal or infinitival "to" before it (`can feed`, `to chase`). The tagger is unreliable elsewhere. A polysyllabic verb is left alone, because its own word stress already anchors the rhythm (`will perMIT john`). The flag (`verbObject`) is not enumerable, so exports and the JSON document are unchanged.

## What changed, measured

Before and after, on 6,219 analyses of 2,073 texts (every sentence-like string in `eval/`, `known-rhythms.js` and the root test files, the 40 Study 2 sentences and 10 new sentences, each under auto, prose and verse, stored readings off): **2 analyses changed**. Both are Q12 under auto and prose, which now reads `by the RIVer the CHILdren can feed DUCKS at NOON`. Nothing else moved: no other beat and no label.

A first version without the one-syllable-verb restriction changed 10 analyses, including `aLICia will perMIT JOHN`, a pretest item. That version was rejected.

Prose readings had been frozen since 3.6.6 until the human markings of the 40 prose sentences arrive. This release changes one prose reading (Q12). None of the 40 prose sentences moved.

## What was asked for and not changed

- **A preposition with its own object stays weak after a verb** (Q11, `blew THROUGH` keyed). The engine already reads `the GENtle breeze BLEW through the Open GATE` in prose, auto and verse, so there was nothing to change. Q11's key came from an earlier build. A regression check now protects this reading.
- **Making prose and verse agree** on Q22 and Q33. They differ because under Verse the metre is doing its job: `WILlow BRANCHes BEND low Over WATer` is a clean trochaic line, and `the PUPpy was EAger to CHASE birds all DAY` a clean triple-time one. Study 2 presented these as ordinary sentences, and the engine reads them that way under auto and prose. Forcing verse to follow prose would undo the metre prior. Not changed.

## Known limits

`The farmers will plant corn in the spring.` still reads `will PLANT CORN` (a clash). Here the rule makes no difference: both alternatives, `will plant CORN` (a lapse) and `WILL plant CORN` (a promoted modal), cost about the same as the clash. Choosing between them is the prose lapse-versus-promotion question that waits on the human markings.

## Validation

- `npm test` passes (exit 0), with the new `test_verb_object.js` added to `test:engine`: 28 checks on Q12 and Q33, the Q11 reading, `ate HAM` and `played DRUMS`, `will perMIT john`, the five Study 2 consensus items (Q17, Q35, Q37, Q14, Q27), and guards on Q7, Q15 and Q44, where stronger readers moved toward the engine's beat. On 3.6.11 the new test fails only on Q12 (2 of 28 checks).
- The four per-folder suites pass in both tools.
- Build string updated in `test_pro_polish.js` and `test_diagnostic_battery.js`.
- Evaluation harness unchanged: 45 of 47 exact, 17 of 17 held-out, 99.1% of syllables, regime 12 of 12. Rhythm-measure candidates under Verse: 40 of 40.

The Study 2 sentences are development items. Their reader data shaped this change, so passing them is regression safety, not validation. The new sentences proposed for testing the rule await Prof. Gross's marking and carry no gold reading.
