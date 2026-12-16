# Architecture

How Flash Bass is put together, for any AI or developer picking it up cold.

## Principles

- **No build, no installs, no frameworks.** Classic `<script>` files, each wrapped in an IIFE, attach to one global: `window.FB`. Works from `file://`, a local server, or any static host.
- **Computed answers.** Anything with a right answer in music theory (note names, intervals, scale and chord spellings) is computed by `js/core/theory.js`. Content files hold words and explanations, not answer keys for theory.
- **Content is data.** The curriculum lives in `js/content/*.js` as plain objects. Most content work never touches engine code.
- **Mobile first.** Big tap targets (48px+), works at 375px wide, offline after first load (service worker).

## Load order (index.html)

Order matters because later files use earlier ones.

1. `js/core/util.js` creates `FB`, `FB.content`, `FB.modes`, `FB.screens`, `FB.util`
2. `js/core/theory.js` `FB.theory`
3. `js/core/storage.js` `FB.store`
4. `js/core/audio.js` `FB.audio` (reads settings from `FB.store` at play time)
5. `js/core/svg.js` `FB.svg` (fretboard, tab, rhythm symbols)
6. `js/core/diagrams.js` `FB.diagrams`, `FB.visual.render(spec)`
7. `js/content/levels.js` then `cards-*.js` fill `FB.content.levels` and `FB.content.cards`
8. `js/quiz/generators.js` `FB.gen.GENERATORS`
9. `js/quiz/builder.js` `FB.gen.build(mode, level)`
10. `js/quiz/engine.js` `FB.engine.start(mode, level, root)`
11. `js/modes/common.js` then one file per question type: `FB.modes.mc | ear | fill | tap | flash | match`
12. `js/screens/*.js` `FB.screens.home | level | explore | glossary | settings`
13. `js/app.js` router and boot (last)

## Data flow for one practice session

```
URL #/play/MODE/LEVEL
  -> app.js route()
  -> FB.engine.start(mode, level, #app)
       -> FB.gen.build(mode, level)          builder.js picks authored cards (weakest first)
                                             + calls generators named in levels.js
       -> for each question q:
            FB.modes[q.type].render(q, mount, api)
            mode calls api.answer(true|false|0..1) or api.rate('again'|'good'|'easy')
            engine: XP, combo, sound effect, FB.store.recordAnswer(q.id, ...)
            engine shows feedback (q.explain, q.revealVisual, q.revealSound) + Next
       -> results screen: accuracy ring, XP, streak, stars, unlocks, confetti
```

## Question object (what modes receive)

| Field | Used by | Meaning |
|---|---|---|
| `id` | all | Mastery tracking key. Authored: the card id. Generated: `gen-...` pattern. |
| `type` | all | `mc`, `ear`, `fill`, `tap`, `flash`, `match` |
| `level` | all | 1-5 |
| `prompt`, `sub` | all | Question text and an optional highlighted second line |
| `visual` | mc, fill | Diagram spec shown with the question (see CONTENT-GUIDE "Visual specs") |
| `choices`, `answer` | mc, ear | Strings; `answer` must be one of `choices` (tests enforce this) |
| `accept`, `answerType` | fill | Accepted answers; `note` (any enharmonic spelling), `letter`, or `text` (one typo allowed on 5+ letter words) |
| `targets`, `view`, `dots`, `highlightString`, `revealAll` | tap | Correct spots `[{s,f}]`, fret range shown, reference dots |
| `sound`, `reference` | ear | Sound spec to play; optional reference sound button |
| `card` | flash | The authored card |
| `pairs` | match | `[{id, left, right}]` |
| `explain`, `tip`, `revealVisual`, `revealSound`, `revealDots` | feedback | Shown or played after answering |

Sound specs (`js/core/audio.js` `play`): `{kind:'note', midi}`, `{kind:'pos', s, f}`, `{kind:'seq', midis, gap}`, `{kind:'together', midis}`, `{kind:'arp', midis}`.

## Fretboard conventions

- String index `s`: 0 = E (lowest), 1 = A, 2 = D, 3 = G. Fret `f`: 0 = open.
- MIDI: E1 = 28 (about 41.2 Hz). `FB.theory.midiAt(s, f)`.
- Drawn in tab orientation: G on top, E on the bottom, nut on the left (right-handed player looking down).

## Saved progress (localStorage key `flashbass.v1`)

```
{ version, xp, unlockedLevel, stars: {"1": 0-3}, bestCombo,
  streak: {count, lastDay: "YYYY-MM-DD"},
  items: { [id]: {box 0-5, seen, right, last (ms), lvl} },
  stats: {answered, right, sessions},
  settings: {sound, volume, octaveUp, showNoteNames, unlockAll} }
```

- Leitner boxes: right answer +1, wrong resets to 0. Flash card ratings: again 0, good +1, easy +2. Mastered = box 3+.
- New fields: add them to `defaults()` in `storage.js`; `load()` merges missing keys, so old saves keep working.
- Changing the meaning of an existing field: bump to `flashbass.v2` and migrate. Don't wipe the owner's progress.

## Audio

- Karplus-Strong plucked string, one buffer cached per MIDI note, through a low-pass filter and compressor.
- Tuning measured at 0-3 cents across the bass range (tests/ "audio" section).
- "Phone speaker boost" setting plays everything an octave up, because phone speakers can't reproduce 41 Hz.
- Browsers block sound until the first tap; `app.js` calls `FB.audio.unlock()` on the first pointer or key press.

## Offline and updates

- `sw.js` caches every file listed in `FILES`. Network first (with `cache: 'no-cache'`), cache as fallback.
- **When you add, rename or remove a file:** update `FILES` and bump `CACHE` in `sw.js`, and add the `<script>` to `index.html`.
- The service worker only runs over http(s), not from `file://`.

## Testing

- `tests/index.html` + `tests/tests.js`: about 100,000 checks in a few seconds. Theory math, every card's fields, 300 random runs of every generator at every level, every session builder, the fill-in checker, a render of every question type, and audio tuning.
- Agents with a browser tool can read `document.title` (`PASS (...)` / `FAIL (...)`) or `window.TEST_RESULTS`.

## Adding things

| Task | Where |
|---|---|
| New flash card / term / fact | `js/content/cards-*.js` (see CONTENT-GUIDE) |
| New computed question type | Function in `G` in `js/quiz/generators.js`, then list its name in a level's `gen` in `levels.js` |
| New question UI type | New `js/modes/x.js` registering `FB.modes.x = {render}`; add to `index.html`, `tests/index.html`, `sw.js` |
| New screen | `js/screens/x.js` registering `FB.screens.x`; add a route in `app.js` |
| New diagram | Function in `diagrams.js` + a `case` in `FB.visual.render` |
