# Content guide: adding and fixing questions

Most content lives in three files:

- `js/content/cards-basics.js` parts of the bass, basics, technique
- `js/content/cards-theory.js` theory, rhythm, gear
- `js/content/cards-history.js` history and famous bassists

Every card automatically becomes a flash card, a multiple-choice question, a matching tile (term cards), a glossary entry and, if it has `fill`, a fill-in-the-blank question. You write it once.

## Card fields

```js
{ id: 'th-fifth',            // unique, kebab-case, deck prefix: part- basic- tech- th- rh- gear- hist-
  level: 4,                  // 1-5, see CURRICULUM.md
  deck: 'theory',            // parts | basics | technique | theory | rhythm | gear | history
  kind: 'term',              // 'term' = word + meaning, 'qa' = question + answer
  front: 'Perfect 5th',      // term: the word. qa: the question.
  short: '7 half steps: up 1 string, up 2 frets',  // the meaning/answer, 50 characters max
  back: 'Full explanation shown after answering and on the flash card back.',
  wrong: ['...', '...', '...'],                      // qa only, optional: 3+ wrong answers
  fill: { text: 'A perfect 5th is ___ half steps.', answers: ['7', 'seven'] },  // optional
  visual: { type: 'fretboard', lo: 0, hi: 7, dots: [{ s: 0, f: 3, label: 'R', cls: 'root' }, { s: 1, f: 5, label: '5' }] },  // optional
  sound: { kind: 'seq', midis: [31, 38], gap: 0.7 },  // optional, played on the answer side
  tip: 'Memory hook, shown in yellow.'                 // optional
}
```

## Writing rules

1. **Be correct.** If you are not sure a fact is right, leave it out. History facts must be widely documented; avoid "the first ever" claims and exact dates unless well established.
2. **`short` is 50 characters or less.** It's used as a button label and a matching tile. Tests fail if it's longer.
3. **Wrong answers (`wrong`) must be clearly wrong but believable**, in the same style and length as `short`. Never include an answer that is also true.
4. **Plain words.** The player is a beginner. Explain jargon inside `back`.
5. **No lyrics, no copied lesson text, no brand logos.** Brand and model names as facts are fine (Fender Precision Bass).
6. **Theory answers come from code.** Don't write cards like "What is the 3rd fret on the E string?". Those are generated (see below). Cards teach words and ideas.
7. **Right-handed orientation** for any fretboard or hand description.
8. **Fill blanks need one fair answer.** Word the sentence so only the listed answers fit, and list every honest alternative (symbols too: `♯`, `#`, `1/2`). Say "first double dot", "on a bass with just volume and tone knobs" and so on when basses differ. Add "in 4/4" to any beat count.
9. **Don't print the answer in the picture.** Labels and captions that give the answer away belong in feedback (`revealVisual`), not in the question's `visual`.
10. **Teach before testing.** If a question uses a symbol or term (♭3, R, seventh chords), a card at the same or an earlier level must explain it.
11. Run `tests/index.html` after editing. It checks ids, fields, lengths and that every visual renders.

## Visual specs

| `type` | Fields | Shows |
|---|---|---|
| `bass` | `part`, `showLabel` | Whole bass with one part ringed. Parts: headstock, tuners, nut, neck, fretboard, frets, inlays, body, pickguard, pickups, bridge, strings, knobs, jack, strapButtons |
| `fretboard` | `lo`, `hi`, `dots: [{s, f, label, cls}]`, `highlightString` | Fretboard. `cls`: root (orange), good (green), bad (red), hint (teal), finger (yellow) |
| `fret-hand` | `lo`, `hi`, `fingers: [{s, f, n}]`, `thumb` | Fretboard with a stylized fretting hand and finger numbers 1-4 |
| `pluck` | `style`: alternate, rest, anchor, slap, pop, mute | Plucking-hand technique diagram |
| `hands` | none | Finger names: fretting 1-4 + T, plucking p i m a |
| `tab` | `notes: [{s, f}]` | Bass tab snippet |
| `rhythm` | `value`: whole, half, dotted-half, quarter, eighth, sixteenth, eighth-pair, whole-rest, half-rest, quarter-rest | Note or rest symbol |
| `timesig` | `top`, `bottom` | Time signature |

String index `s`: 0 = E, 1 = A, 2 = D, 3 = G. MIDI: open E = 28, A = 33, D = 38, G = 43; add the fret number.

## Generated questions

`js/quiz/generators.js` makes questions from theory, so they're always right:

| Name | Example |
|---|---|
| partSpot | "What part is highlighted?" (uses `parts` cards) |
| openStringName, stringOrder, openStringFill, tapOpenString | Open strings E A D G |
| noteAtFret, noteFill, tabRead, tapNoteOnString, tapAnyNote | Notes on the fretboard, within the level's fret range |
| stepSize, nextNote, alphabetFill | Half/whole steps, musical alphabet |
| octaveShape, tapOctave | Octave shape (up 2 strings, up 2 frets) |
| intervalShape, tapFifth, tapFourth, tapChordTone | Interval shapes |
| scaleDegree, scaleMissing, scaleFill | Major scale, minor pentatonic |
| chordTone, chordFromNotes, chordFill, progressionChord | Triads, 7th chords, I-IV-V |
| earOpenString, earHighLowString, earHigherLower, earSameDifferent, earOctave, earInterval, earMajorMinor | Ear training |

To add one: write a function `name: function (L) { return {...question} }` in `G`, add `'name'` to a level's `gen.mc` / `gen.fill` / `gen.tap` / `gen.ear` in `levels.js`, run the tests. The tests run it 300 times and check the answer is always among the choices.
