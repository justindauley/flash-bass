# Flash Bass

A phone-friendly way to learn right-handed four-string electric bass from scratch. This is a personal learning tool. See `docs/DECISIONS.md`.

**Version 1.2.0** is on the local `integration/v1.2` branch for review. [The live app](https://justindauley.github.io/flash-bass/) runs from `main`. Only the owner decides when to merge and publish.

## Run it

1. On Windows, double-click `start-flash-bass.bat` to open http://localhost:8765/. Close the server window to stop it. You can also open `index.html` directly in Chrome, which skips the offline cache.
2. Choose **Start playing** and read the short lesson. Try Flash Cards first. Tap or swipe to reveal an answer. On the back, swipe left for Again or right for Got it. Buttons also work.
3. To try every level, turn on **Unlock all levels** in Settings. Switching it off returns to your earned level.
4. On your phone, open the live site and use **Add to Home Screen**. A browser saves progress on that device for that site. Local files, localhost and the live site can each have separate saves.
5. To run checks, open http://localhost:8765/tests/index.html while the server is running. Wait for the final result. Opening the file directly skips some icon checks. Tests use temporary memory for saves.

## What's in it

- **Five levels** include 140 cards and 38 question generators. See [Curriculum](docs/CURRICULUM.md).
- **Six modes** include Flash Cards, Multiple Choice, Matching, Fill in the Blank, Fretboard Tap and Ear Training. Each level also has a test. Score at least 80% to pass.
- **Daily Mix** draws on unlocked levels. Earn XP, ranks, streaks and test stars.
- **Explore** lets you hear notes and highlight a scale or chord on the neck. Choose **Learn the shapes** here or in Level 4 or 5 to try four short exercises. The glossary has every card.
- **Original sound and artwork** use synthesized notes and drawings made in code. The local installation icons include an Apple touch icon and regular and maskable PNGs.

## Folder map

```
index.html            app shell; script load order lives here
start-flash-bass.bat  one-click local server (Python 3)
sw.js                 offline cache (bump CACHE when files change)
manifest.webmanifest  "Add to Home Screen" info
css/styles.css        all styling
js/core/              util, theory (music math), storage, audio, svg, diagrams, interface art
js/content/           levels + authored cards (the curriculum text)
js/quiz/              generators (computed questions), builder (sessions), engine (scoring, results)
js/modes/             one file per question type
js/screens/           home, level, explore, glossary, settings
js/app.js             router + boot (loads last)
tests/                browser test page (no installs)
docs/                 everything another AI needs
```

## For AI agents (read this first)

1. Read `AGENTS.md` (owner's rules; it lives only in the owner's local folder and is not in the GitHub repo), then `docs/HANDOFF.md` (current state), then `docs/ARCHITECTURE.md`.
2. Adding or fixing questions? Read `docs/CONTENT-GUIDE.md`. Most content work is editing `js/content/*.js` only.
3. Rules for this project:
   - **No build step, no frameworks, no installs.** Plain JavaScript files attached to `window.FB`. Keep it that way unless the owner agrees.
   - **Answers for notes, intervals, scales and chords must be computed** with `js/core/theory.js`, never typed by hand.
   - **Run `tests/index.html` after every change** and report the PASS line. Add a test when you add a generator.
   - **New file?** Add it to `index.html` (and `tests/index.html` if tests need it) and to `FILES` in `sw.js`, and bump `CACHE` in `sw.js`.
   - **No copied content:** no song lyrics, no trademarked logos, no other apps' lessons. Original diagrams only.
   - **Section 10 of AGENTS.md does not apply to this project.**
   - **The GitHub repo is public.** Never commit `AGENTS.md`, personal details, keys or tokens. Commits use a GitHub no-reply email (set in this repo's local git config).
4. One AI builds, a different AI reviews (AGENTS.md section 6). Log handoffs in `docs/HANDOFF.md`.
