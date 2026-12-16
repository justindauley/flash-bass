# Architecture

How Flash Bass is put together, for any AI or developer picking it up cold.

## Principles

- **No build, no installs, no frameworks.** Classic `<script>` files, each wrapped in an IIFE, attach to one global: `window.FB`. Works from `file://`, a local server, or any static host.
- **Computed answers.** Anything with a right answer in music theory (note names, intervals, scale and chord spellings) is computed by `js/core/theory.js`. Content files hold words and explanations, not answer keys for theory.
- **Content is data.** The curriculum lives in `js/content/*.js` as plain objects. Most content work never touches engine code.
- **Mobile first.** Use tap targets of at least 44 CSS pixels. Test at 375px wide. The service worker caches the app after first load.

## Load order (index.html)

Order matters because later files use earlier ones.

1. `js/core/util.js` creates `FB`, `FB.content`, `FB.modes`, `FB.screens`, `FB.util`
2. `js/core/theory.js` `FB.theory`
3. `js/core/storage.js` `FB.store`
4. `js/core/audio.js` `FB.audio` (reads settings from `FB.store` at play time)
5. `js/core/svg.js` `FB.svg` (fretboard, tab, rhythm symbols)
6. `js/core/diagrams.js` defines `FB.diagrams` and `FB.visual.render(spec)`. Then `js/core/art.js` defines `FB.art.icon` and `FB.art.poster`.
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

### Practice and scoring

- Home recommends the earned level. Unlock all levels opens the path and expands Daily Mix without changing the earned level. Each level has an introduction before the mode links. The Level 4 and 5 lesson links open `#/explore?lesson=shapes`. The router selects Explorer and `js/screens/explore.js` reads the query. The four steps derive their positions, spellings and sounds from `FB.theory`. Exit stops playback and returns to free exploration. The lesson has no score or saved state.
- Flash Cards use pointer events for horizontal swipes. A front swipe reveals the answer. On the back, left rates Again and right rates Got it. All three ratings remain available as buttons. Ratings change mastery and XP, and stay separate from quiz accuracy.
- Matching counts each pair once. The first selected tile identifies the pair being tried. Its first miss costs that pair even if retried. `opts.items` updates each record and the session score together. `opts.missedPairs` supplies the actual corrections for results.
- Keep authored diagrams for feedback unless the task is to identify a highlighted part. The full bass and close-up share one part definition. Questions asking for an open string can hide the printed names on tab and fretboards.

## Question object (what modes receive)

| Field | Used by | Meaning |
|---|---|---|
| `id` | all | Mastery tracking key. Authored: the card id, in every mode (fill and "what part is highlighted?" questions too, since v1.1.0). Generated: `gen-...` pattern. |
| `type` | all | `mc`, `ear`, `fill`, `tap`, `flash`, `match` |
| `level` | all | 1-5 |
| `prompt`, `sub` | all | Question text and an optional highlighted second line |
| `visual` | mc, fill | Diagram spec shown with the question (see CONTENT-GUIDE "Visual specs") |
| `choices`, `answer` | mc, ear | Strings; `answer` must be one of `choices` (tests enforce this) |
| `accept`, `answerType`, `spelling` | fill | Accepted answers; `note` (any name of the pitch, A♯ = B♭; slash input like `A#/Bb` must all be one pitch), `letter`, or `text` (exact matches first; one typo allowed on 5+ letter words, never on numbers). `spelling: true` (scale and chord spelling) needs the exact letter: F♭ for E counts wrong with a "same sound, different name" note. |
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
- The open target covers the letter and the short line. Touch release on the same spot plays once, even if a browser sends a later click. A cancelled gesture or sideways scroll does not select a spot. Interactive boards keep their hit areas when they scroll.
- Level 3 Tap uses `tapView(L)` for both the visible range and valid spots, frets 1 to 12. Its other modes can still include open strings.

## Saved progress (localStorage key `flashbass.v1`)

```
{ version, xp, unlockedLevel, stars: {"1": 0-3}, bestCombo,
  streak: {count, lastDay: "YYYY-MM-DD"},
  items: { [id]: {box 0-5, seen, right, last (ms), lvl} },
  stats: {answered, right, sessions},
  settings: {sound, volume, octaveUp, showNoteNames, unlockAll} }
```

- Leitner boxes: right answer +1, wrong resets to 0. Flash card ratings: again 0, good +1, easy +2. Mastered = box 3+.
- New fields: add them to `defaults()` in `storage.js`; `readSaved()` merges missing keys, so old saves keep working.
- **Several tabs:** every change goes through `mutate()`, which re-reads the newest save first, then applies the change and saves. The `storage` event refreshes other open tabs. Never write `state` and call `save()` directly in new code.
- **Failed writes** queue operations in memory, with a warning to keep the tab open. On retry, refresh the latest saved state and replay those changes before the next mutation. A failed read prevents a write. If a damaged save cannot be copied to `flashbass.v1.broken-<time>`, preserve the original until backup succeeds.
- **Migration (v1.1.0):** old `card:fill` and `card:spot` records are folded into the card id by `migrate()` on every load.
- **Ear history in v1.2** keeps each earlier aggregate in `items` and leaves totals intact. New tasks use the drill name and ordered MIDI notes, such as `gen-eariv-28-35`. Open strings keep their existing individual IDs. Never infer a score for an unheard pair from an old aggregate.
- Changing the meaning of an existing field: bump to `flashbass.v2` and migrate. Don't wipe the owner's progress.

## Audio

- Karplus-Strong plucked string, one buffer cached per MIDI note, through a low-pass filter and compressor.
- Tuning measured at 0-3 cents across the bass range (tests/ "audio" section).
- "Phone speaker boost" setting plays everything an octave up, because phone speakers can't reproduce 41 Hz.
- Browsers block sound until a real tap. `app.js` calls `FB.audio.unlock()` on `touchend`, `click`, `pointerup` and `keydown` until audio is running (on phones a finger-down does not count). `unlock()` also plays one silent sample for older iPhones.
- iPhone silent switch: `navigator.audioSession.type = 'playback'` (Safari 17+) lets notes play with the switch on silent.
- If a note is requested while audio is still blocked, a toast tells the player to tap and check silent mode / volume.
- Sound off or volume 0: Ear Training shows a "Turn sound on" button instead of the answer buttons, and Level Tests and Daily Mix replace listening questions with others (`FB.audio.isOn()`).
- `FB.audio.playLater` shares a single pending timer with automatic playback and feedback. Listen, reference, replay and route changes cancel the previous example through `FB.audio.stop()`. The results screen can replay a missed sound.

## Offline and updates

- `sw.js` caches every file listed in `FILES`. Network first (with `cache: 'no-cache'`), cache as fallback. On update it deletes only its own old caches (names starting `flashbass-`).
- **When you add, rename or remove a file:** update `FILES` and bump `CACHE` in `sw.js`, and include new scripts in `index.html` and `tests/index.html`. Use a single Apple link to `assets/icons/apple-touch-icon-180.png`. The manifest uses 192 and 512 px PNGs plus the maskable 512 px PNG and SVG fallback. The local drawing tool in `assets/icons/make-icons.html` is only for regenerating icons.
- The service worker only runs over http(s), not from `file://`.

## Testing

- `tests/index.html` + `tests/tests.js`: about 116,000 checks. Use HTTP for all checks. The final result waits for asynchronous image dimensions, pixel checks and app shell verification. The count varies with randomized questions. The test page injects an in-memory `FB.testStorage` before loading storage.js so tests never need the learner’s save. Theory math, every card's fields, 300 random runs of every generator at every level, every session builder, the fill-in checker, touch and swipe handling, level introductions, failed saves, a render of every question type and audio tuning.
- Agents with a browser tool can read `document.title` (`PASS (...)` / `FAIL (...)`) or `window.TEST_RESULTS`.

## Adding things

| Task | Where |
|---|---|
| New flash card / term / fact | `js/content/cards-*.js` (see CONTENT-GUIDE) |
| New computed question type | Function in `G` in `js/quiz/generators.js`, then list its name in a level's `gen` in `levels.js` |
| New question UI type | New `js/modes/x.js` registering `FB.modes.x = {render}`; add to `index.html`, `tests/index.html`, `sw.js` |
| New screen | `js/screens/x.js` registering `FB.screens.x`; add a route in `app.js` |
| New diagram | Function in `diagrams.js` + a `case` in `FB.visual.render` |
