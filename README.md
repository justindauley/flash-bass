# Flash Bass

A phone-friendly web app that teaches a beginner the 4-string electric bass: parts of the bass, string names, notes on the fretboard, tab, rhythm, intervals, scales, chords, technique and bass history.

**Status:** v1.0.0 built 2026-12-15. Personal learning tool (owner's decision, see `docs/DECISIONS.md`). Not an income project.

## Run it

**Live site (phone or any browser):** https://justindauley.github.io/flash-bass/
On your phone, open it and choose "Add to Home Screen" (Safari: Share button; Chrome: menu) to get an app icon.

**Publish an update:** commit, then `git push`. GitHub Pages rebuilds in about a minute. If you added, renamed or removed a file, update `FILES` and bump `CACHE` in `sw.js` first, or phones may keep the old version.

**On this PC:**

1. Double-click `start-flash-bass.bat`. It opens http://localhost:8765/ in your browser. Close the black window to stop.
2. Or open `index.html` directly in Chrome or Edge. Everything except offline mode should work this way (not yet checked, see `docs/HANDOFF.md`).
3. Run the tests: with the app running, open http://localhost:8765/tests/index.html. The page title says PASS or FAIL.

Nothing to install. No accounts. No internet needed. Progress saves in the browser on that device.

## What's in it

- **5 levels:** First Contact, Finding Notes, Groove Basics, Shapes & Scales, Chords & Legends (`docs/CURRICULUM.md`).
- **6 practice modes per level:** Flash Cards (3D flip), Multiple Choice, Matching, Fill in the Blank, Fretboard Tap, Ear Training.
- **Level Test** per level: score 80%+ to unlock the next level and earn up to 3 stars.
- **Daily Mix:** mixed questions from every unlocked level, weakest items first.
- **Fretboard Explorer:** tap to hear any note; light up any note, scale or chord on frets 0-12.
- **Glossary:** every card, searchable, with diagrams and sounds.
- **Game layer:** XP, 6 ranks, combo streaks, daily streak, stars, confetti.
- **Sights and sounds made in code:** bass notes are synthesized in the browser; the bass, fretboard, tab, rhythm symbols and hand-position diagrams are drawn in SVG. No image or audio files.

## Folder map

```
index.html            app shell; script load order lives here
start-flash-bass.bat  one-click local server (Python 3)
sw.js                 offline cache (bump CACHE when files change)
manifest.webmanifest  "Add to Home Screen" info
css/styles.css        all styling
js/core/              util, theory (music math), storage, audio, svg, diagrams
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
