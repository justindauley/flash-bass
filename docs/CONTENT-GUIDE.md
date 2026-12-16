# Adding and fixing questions

The Glossary lists every authored card from these files.

- `js/content/cards-basics.js` parts of the bass, basics, technique
- `js/content/cards-theory.js` theory, rhythm, gear
- `js/content/cards-history.js` history and famous bassists

Playing cards feed Flash Cards and Multiple Choice. The `history` and `gear` decks remain in Glossary and stay outside lessons, Daily Mix and tests. Only `term` cards become authored matching pairs. The generator also pairs a fret position with its note. Add `fill` for a fill-in-the-blank question. Keep an existing card's ID when correcting it so the learner keeps their progress.

## Study topics and Bass Library

1. Give each playing `qa` card a short topic in `topics` in `js/content/study.js`. For instance, `basic-lowest` becomes “Lowest open string” on the study side. Keep questions in the quiz. A `term` card uses its term by default.
2. When a generator introduces a new skill, cover it in the same level’s study stack. Use `examples(level)` for worked examples, with stable `study-` IDs, optional table rows and sounds from `FB.theory`. Quiz sessions never draw these examples.
3. Add optional history, players, basses, gear and jargon to `collection()` in `js/screens/library.js`. Use `entry(title, subtitle, body, demo)` or `player(name, band, recording, cue)`. A cue gives the learner one thing to listen for. A recording is a suggestion. Use original synthesized examples for playback.
4. Cite every new history, gear or player fact, including recording credits. Put reliable source URLs beside the relevant entries or map each entry to a source in a project document. Existing card references are in [the source notes](reviews/2026-12-15-codex.md).

## Card fields

```js
{ id: 'th-fifth',            // existing example, use a new ID for a new card
  level: 4,                  // 1-5, see CURRICULUM.md
  deck: 'theory',            // parts | basics | technique | theory | rhythm | gear | history
  kind: 'term',              // 'term' = word + meaning, 'qa' = question + answer
  front: 'Perfect 5th',      // term: the word. qa: the question.
  short: T.SCALES.major.semis[4] + ' half steps',    // 50 characters max
  back: 'Full explanation shown after answering and on the flash card back.',
  wrong: ['...', '...', '...'],                      // qa only, optional: 3+ wrong answers
  fill: { text: 'A ___ 5th spans ' + T.SCALES.major.semis[4] + ' half steps.', answers: ['perfect'] },
  visual: { type: 'fretboard', lo: 0, hi: 7, dots: [{ s: 0, f: 3, label: 'R', cls: 'root' }, { s: 1, f: 5, label: '5' }] },  // optional
  sound: { kind: 'seq', midis: [T.midiAt(0, 3), T.midiAt(1, 5)], gap: 0.7 },
  tip: 'Memory hook for the answer side.'           // optional
}
```

Here `T` is `FB.theory`. Start a new ID with its deck prefix (`part-`, `basic-`, `tech-`, `th-`, `rh-`, `gear-` or `hist-`). The `wrong`, `fill`, `visual`, `sound` and `tip` fields are optional. For a `qa` card with custom choices, supply at least three wrong answers.

## Writing for a first-time player

1. Explain each new symbol in plain words at or before the first level that uses it. For example, introduce R as the root before asking about an interval from R. Use right-handed views.
2. Explain jargon in the answer. Leave out uncertain claims, especially claims about who was first.
3. Write original examples and draw diagrams in code. Skip lyrics, copied lesson text and logos. Brand and model names are fine as facts.
4. Teach concepts on cards. Compute fret positions, pitches, spellings and beat counts with `js/core/theory.js`. Put variable questions in generators.
5. Keep `short` within 50 characters. Make each wrong choice plausible and clearly false. Check both directions of a term question. A broad definition can accidentally fit a narrower term, as with chord and triad.

## Fair answers and scoring

- **Fill in the Blank** needs a precise prompt and every valid alternative, including symbols such as `♯`, `#` and `1/2`. Specify 4/4 for beat counts. List whole numbers and their words explicitly. Numeric punctuation matters. Say which instrument or controls the question assumes if the answer varies by bass.
- **Pitch or spelling** depends on the question. For `answerType: 'note'` a pitch can have two names, such as A♯ and B♭. Set `spelling: true` for a scale or chord that requires a specific letter. Never offer two names of one pitch as competing note choices.
- **Matching** scores each pair once. A miss belongs to the first tile selected, even if the learner started with a meaning. Repeated misses on that pair cost nothing extra. Keep the fronts and meanings distinct.
- **Pictures** on authored multiple-choice and fill cards appear in feedback. Flash cards show diagrams on the back, with the unlabelled part highlight also shown on the front of parts cards. Generated questions can use `visual` for clues and `revealVisual` for labelled answers.
- **Ear Training** hides string letters with `stringLabels: false` on feedback diagrams. Use `compareByEar` for higher and lower prompts. Grade First or Second by playback order. Keep both directions in `FB.gen.earRound` for Levels 1 to 3. The ID combines the drill and `sound.midis` in order, shared across directions. Single open strings keep their own IDs.

## Visual specs

| `type` | Fields | Shows |
|---|---|---|
| `bass` | `part`, `showLabel` | Whole bass and close-up with one part ringed. Parts: headstock, tuners, nut, neck, fretboard, frets, inlays, body, pickguard, pickups, bridge, strings, knobs, jack, strapButtons |
| `fretboard` | `lo`, `hi`, `dots: [{s, f, label, cls}]`, `highlightString`, `stringLabels` | Fretboard. Set `stringLabels: false` when naming an open string. Dot styles include root, good, bad, hint and finger. |
| `fret-hand` | `lo`, `hi`, `fingers: [{s, f, n}]`, `thumb`, optional `contact` | Fingers press just behind the wire by default. Use `mute` for several fingers resting on one string or `harmonic` for a light touch over wire 12. |
| `pluck` | `style`: alternate, rest, anchor, slap, pop, mute | Plucking-hand technique diagram |
| `hands` | none | Finger names: fretting 1-4 + T, plucking p i m a |
| `tab` | `notes: [{s, f}]`, `stringLabels` | Bass tab in playing order. Hide string names with `stringLabels: false` when testing which line to read. |
| `rhythm` | `value`: whole, half, dotted-half, quarter, eighth, sixteenth, eighth-pair, whole-rest, half-rest, quarter-rest | Note or rest symbol |
| `timesig` | `top`, `bottom` | Time signature |

String index `s` goes from 0 (E) through 1 (A) and 2 (D) to 3 (G). Use `T.midiAt(s, f)` for the pitch. Fret 0 means open.

## Generated questions

`js/quiz/generators.js` builds these questions from the level settings and theory helpers.

| Name | Example |
|---|---|
| partSpot | "What part is highlighted?" (uses `parts` cards) |
| openStringName, stringOrder, openStringFill, tapOpenString | Open strings E A D G |
| noteAtFret, noteFill, tabRead, tapNoteOnString, tapAnyNote | Notes on the fretboard, within the level's fret range |
| tabPosition | Locate one note in a three-note tab by string and fret |
| stepSize, nextNote, alphabetFill | Half/whole steps, musical alphabet |
| rhythmCount, rhythmFill | Count equal notes in a 4/4 bar or finish a partially filled bar |
| octaveShape, tapOctave | Octave from E or A, two strings toward G and two frets toward the body |
| intervalShape, tapFifth, tapFourth, tapChordTone | Interval shapes |
| intervalFill | Name the pitch a third, fourth or fifth above the starting note |
| scaleDegree, scaleMissing, scaleFill | Major scale, minor pentatonic |
| chordTone, chordFromNotes, chordFill, progressionChord | Triads, 7th chords, I-IV-V |
| seventhFill | Spell the last note of a major, dominant or minor seventh chord |
| earOpenString, earHighLowString, earHigherLower, earSameDifferent, earOctave, earInterval, earMajorMinor | Ear training |

## Adding a generator

1. Add a function to `G` that takes the level `L` and returns a question through `q(...)`. For Level 3 Tap, use `tapView(L)` for both the board and its valid targets. Only frets 1 to 12 are in play.
2. Register the function name under `gen.mc`, `gen.fill`, `gen.tap` or `gen.ear` in `js/content/levels.js`. Check that the concept is taught in `FB.study.cards(level)` before testing it.
3. Add a focused test for a likely mistake, such as choosing the right pitch with the wrong letter. Run `tests/index.html` in a browser before each commit. It checks card fields and diagrams and samples each registered generator 300 times per level. Check examples by hand too, since a listed answer can still be wrong.
