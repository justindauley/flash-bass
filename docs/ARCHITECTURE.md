# Architecture

How Flash Bass is put together, for any AI or developer picking it up cold.

## Principles

- **No build, no installs, no frameworks.** Classic `<script>` files, each wrapped in an IIFE, attach to one global: `window.FB`. Works from `file://`, a local server, or any static host.
- **Computed answers.** Anything with a right answer in music theory (note names, intervals, scale and chord spellings) is computed by `js/core/theory.js`. Content files hold words and explanations, not answer keys for theory.
- **Content is data.** Playing lessons and study examples live in `js/content/`. The optional Bass Library has separate entries in `js/screens/library.js`.
- **Mobile first.** Use tap targets of at least 44 CSS pixels. Test at 375px wide. The service worker caches the app after first load.

## Load order (index.html)

Order matters because later files use earlier ones.

1. Load `js/core/` starting with `util.js` to create `FB`. Then load `theory.js`, `storage.js`, `audio.js`, `svg.js`, `diagrams.js` and `art.js`.
2. In `js/content/`, load `levels.js`, then `cards-*.js`, then `study.js`. Call `FB.study.cards(level)` only after the quiz builder loads.
3. In `js/quiz/`, load `generators.js`, `builder.js` and `engine.js` in order.
4. Load `js/modes/common.js`, the individual modes, then `js/screens/*.js`.
5. Load `js/app.js` last to start the router.

## Data flow for one practice session

```
URL #/play/MODE/LEVEL
  -> app.js route()
  -> FB.engine.start(mode, level, #app)
       -> FB.gen.build(mode, level)          builder.js picks authored cards (weakest first)
                                             + calls generators named in levels.js
       -> for each question q:
            FB.modes[q.type].render(q, mount, api)
            mode calls api.answer(true|false|0..1)
            engine: XP, combo, sound effect, FB.store.recordAnswer(q.id, ...)
            engine shows feedback (q.explain, q.revealVisual, q.revealSound) + Next
       -> results screen: accuracy ring, XP, streak, stars, unlocks, confetti
```

### Practice and scoring

- Home recommends the earned level. **Unlock all levels** opens practice and expands Daily Mix. Both the router and `FB.engine.start` check test access. The level must be open and `FB.store.progress(level).ready` must be true.
- The last answer calls `FB.store.complete(level, mode)`. Only `mc`, `match`, `fill`, `tap` and `ear` count. All five checks at that level open its test. Any practice score counts. Passing the test still takes 80%.
- `FB.gen.cardsAt` excludes the `history` and `gear` decks from study, practice, Daily Mix and tests. Glossary still reads all authored cards.
- Matching counts each pair once. The first selected tile identifies the pair being tried. Its first miss costs that pair even if retried. `opts.items` updates each record and the session score together. `opts.missedPairs` supplies the actual corrections for results.
- Keep authored diagrams for feedback unless the task is to identify a highlighted part. The full bass and close-up share one part definition. Questions asking for an open string can hide the printed names on tab and fretboards.

### Study and reference

- `#/study/N` opens Learning and `#/study/N/confident` opens Confident. Older `#/play/flash/N` links redirect to study. `FB.study.cards` combines the level’s authored material with examples computed from `FB.theory`. `FB.study.piles` sorts by last move, unseen cards first.
- `FB.study.open` in `js/modes/flashcards.js` visits each card in the selected pile once. Tap or swipe to flip. On the back, use the buttons or swipe left for Learning and right for Confident. `FB.store.sortCard` saves immediately. Study runs outside the quiz engine and awards no XP, mastery, streak or module checks.
- `#/explore` offers one choice of dots at a time. No dots hides dependent controls, One note shows a note selector, and Scale or Chord shows a root and the relevant pattern. **Show all note names** saves a separate preference.
- Levels 4 and 5 link to `#/explore?lesson=shapes`. Explorer reads the query from the hash. The four steps derive positions, spellings and sounds from `FB.theory`. Exit stops playback and returns to free exploration. The lesson has no score or saved state.
- `#/library` opens the optional Bass Library. Each topic has expandable entries. Search covers all five topics. The examples use synthesized audio. Browsing leaves progress alone.

## Question object (what modes receive)

| Field | Used by | Meaning |
|---|---|---|
| `id` | all | Mastery tracking key. Authored: the card id, in every mode (fill and "what part is highlighted?" questions too, since v1.1.0). Generated: `gen-...` pattern. |
| `type` | all | `mc`, `ear`, `fill`, `tap`, `match` |
| `level` | all | 1-5 |
| `prompt`, `sub` | all | Question text and an optional highlighted second line |
| `visual` | mc, fill | Diagram spec shown with the question (see CONTENT-GUIDE "Visual specs") |
| `choices`, `answer` | mc, ear | Strings; `answer` must be one of `choices` (tests enforce this) |
| `accept`, `answerType`, `spelling` | fill | Accepted answers; `note` (any name of the pitch, A♯ = B♭; slash input like `A#/Bb` must all be one pitch), `letter`, or `text` (exact matches first; one typo allowed on 5+ letter words, never on numbers). `spelling: true` (scale and chord spelling) needs the exact letter: F♭ for E counts wrong with a "same sound, different name" note. |
| `targets`, `view`, `dots`, `highlightString`, `revealAll` | tap | Correct spots `[{s,f}]`, fret range shown, reference dots |
| `sound`, `reference` | ear | Sound spec to play; optional reference sound button |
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
  completed: { "1-mc": true }, study: { [id]: {confident, at (ms)} },
  items: { [id]: {box 0-5, seen, right, last (ms), lvl} },
  stats: {answered, right, sessions}, previousTransfer: null or one progress snapshot,
  settings: {sound, volume, octaveUp, showNoteNames, unlockAll} }
```

- Quiz mastery uses boxes. Each right answer moves an item up one box to a maximum of 5. A wrong answer resets it to 0. Box 3 or higher counts as mastered.
- **v1.3** defaults `completed` and `study` to empty maps. Earlier versions saved neither finished rounds nor pile choices. Keep prior stars, earned levels, scores and mastery, including old flash ratings. Start new checklists and place all cards in Learning. A retest also needs five checks.
- New fields: add them to `defaults()` in `storage.js`; `readSaved()` merges missing keys, so old saves keep working.
- **Several tabs:** every change goes through `mutate()`, which re-reads the newest save first, then applies the change and saves. The `storage` event refreshes other open tabs. Never write `state` and call `save()` directly in new code.
- **Failed practice and settings writes** queue operations in memory, with a warning to keep the tab open. On retry, refresh the latest saved state and replay those changes before the next mutation. A failed read prevents a write. If a damaged save cannot be copied to `flashbass.v1.broken-<time>`, preserve the original until backup succeeds.
- **Migration (v1.1.0):** old `card:fill` and `card:spot` records are folded into the card id by `migrate()` on every load.
- **Ear history in v1.2** keeps each earlier aggregate in `items` and leaves totals intact. New tasks use the drill name and ordered MIDI notes, such as `gen-eariv-28-35`. Open strings keep their existing individual IDs. Never infer a score for an unheard pair from an old aggregate.
- Keep the `flashbass.v1` key. Migrate incompatible fields in `storage.js` and preserve the player’s progress.

## Manual progress transfer

`js/screens/transfer.js` loads before Settings. It uses a local file picker, a download and the system share sheet where file sharing is available. Flash Bass never sends the file to a server. The player chooses where to keep it.

1. `FB.store.exportProgress()` serializes a version 1 `flashbass-progress` file with `exportedAt` (milliseconds) and `progress`. The file contains only XP, earned level, stars, best combo, streak, completed modules, study piles, item history and stats. Settings and the undo copy stay local.
2. `previewTransfer(text)` validates the format, version and progress fields before showing both scores. The file limit is 5 MiB. Calling without an argument previews the last local backup. Previewing never writes. Identical progress needs no import.
3. `confirmTransfer(plan)` rechecks the preview against the latest save through `mutate()`. A single write replaces progress and puts the prior local progress in `previousTransfer`. Undo uses the same swap. Keep only one prior snapshot. Never add the totals of two overlapping histories.
4. A replacement stops on a stale preview, unreadable save, pending changes or failed write. It never enters the retry queue. On a failed write the old state remains active.

## Audio

- Karplus-Strong plucked string, one buffer cached per MIDI note, through a low-pass filter and compressor.
- Tuning measured at 0-3 cents across the bass range (tests/ "audio" section).
- "Phone speaker boost" setting plays everything an octave up, because phone speakers can't reproduce 41 Hz.
- Browsers block sound until a real tap. `app.js` calls `FB.audio.unlock()` on `touchend`, `click`, `pointerup` and `keydown` until audio is running (on phones a finger-down does not count). `unlock()` also plays one silent sample for older iPhones.
- iPhone silent switch: `navigator.audioSession.type = 'playback'` (Safari 17+) lets notes play with the switch on silent.
- If a note is requested while audio is still blocked, a toast tells the player to tap and check silent mode / volume.
- Sound off or volume 0: Ear Training shows a "Turn sound on" button instead of the answer buttons, and Level Tests and Daily Mix replace listening questions with others (`FB.audio.isOn()`).
- `FB.gen.earRound` includes higher and lower comparisons in Levels 1 to 3. Tests and Daily Mix pick the direction randomly. `compareByEar` grades the two pitches in playback order. Ear diagrams hide string letters, including during feedback.
- `FB.audio.playLater` shares a single pending timer with automatic playback and feedback. Listen, reference, replay and route changes cancel the previous example through `FB.audio.stop()`. The results screen can replay a missed sound.

## Offline and updates

- `sw.js` caches every file listed in `FILES`. Network first (with `cache: 'no-cache'`), cache as fallback. On update it deletes only its own old caches (names starting `flashbass-`).
- **When you add, rename or remove a file:** update `FILES` and bump `CACHE` in `sw.js`, and include new scripts in `index.html` and `tests/index.html`. Use a single Apple link to `assets/icons/apple-touch-icon-180.png`. The manifest uses 192 and 512 px PNGs plus the maskable 512 px PNG and SVG fallback. The local drawing tool in `assets/icons/make-icons.html` is only for regenerating icons.
- The service worker only runs over http(s), not from `file://`.

## Testing

- `tests/index.html` + `tests/tests.js`: about 116,000 checks. Use HTTP for all checks. The final result waits for asynchronous image dimensions, pixel checks and app shell verification. The count varies with randomized questions. The test page injects an in-memory `FB.testStorage` before loading storage.js so tests never need the learner’s save. Theory math, every card's fields, 300 random runs of every generator at every level, every session builder, the fill-in checker, touch and swipe handling, level introductions, test access, study piles, Library search, Explorer controls, transfer validation and undo, failed saves, a render of every question type and audio tuning.
- Agents with a browser tool can read `document.title` (`PASS (...)` / `FAIL (...)`) or `window.TEST_RESULTS`.

## Adding things

| Task | Where |
|---|---|
| New study topic or reference | `js/content/cards-*.js` and `js/content/study.js` for lessons, `js/screens/library.js` for Library entries (see CONTENT-GUIDE) |
| New computed question type | Function in `G` in `js/quiz/generators.js`, then list its name in a level's `gen` in `levels.js` |
| New question UI type | New `js/modes/x.js` registering `FB.modes.x = {render}`; add to `index.html`, `tests/index.html`, `sw.js` |
| New screen | `js/screens/x.js` registering `FB.screens.x`; add a route in `app.js` |
| New diagram | Function in `diagrams.js` + a `case` in `FB.visual.render` |
