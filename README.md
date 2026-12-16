# Flash Bass

A phone-friendly way to learn right-handed four-string electric bass from scratch. This is a personal learning tool. See `docs/DECISIONS.md`.

**Version 1.3.0** is live. [The live app](https://justindauley.github.io/flash-bass/) runs from `main`, published on 2026-12-16 after an independent review. The owner decides when to publish each update.

## Run it

1. On Windows, double-click `start-flash-bass.bat` to open http://localhost:8765/. Close the server window to stop it. Opening `index.html` directly skips offline caching.
2. Choose **Start playing**. Read the lesson, then open **Flash Cards**. Tap or swipe to flip. On the back, swipe left to keep learning or right for confident. Buttons work too. Review either pile any time.
3. Finish one round each of **Multiple Choice**, **Matching**, **Fill in the Blank**, **Fretboard Tap** and **Ear Training**. All scores count for the five checks. Pass the Level Test with at least 80% to open the next level.
4. **Settings → Unlock all levels** opens all levels for practice. Tests still need five checks. Your earned levels, stars, scores and past practice carry over. Older versions didn’t record completed rounds or card piles, so the checklists and piles start fresh.
5. To run checks, open http://localhost:8765/tests/index.html while the server is running. Wait for the final result. Opening the file directly skips some icon checks. Tests use temporary memory for saves.

## Switch between phone and iPad

Use the same app version on both devices. Progress stays in each browser until you move it. Local files, localhost and the live site each keep separate saves.

1. Before switching, open **Settings → Transfer progress** on the device you just used. Choose **Save via Share… → Save to Files → iCloud Drive** if available. Or choose **Download file** and move the JSON file to iCloud Drive.
2. On the next device, choose **Settings → Open progress file** and pick the latest Flash-Bass file. Check the date and both scores.
3. Choose **Replace progress** to use the selected save. This keeps your device settings. If you chose the wrong file, **Undo last transfer** restores the previous save, even after reloading.
4. Repeat when switching back. There is no automatic sync. If you've practiced separately on both devices, export each first. Import uses one save and cannot combine two histories.

## What's in it

- **Five levels** have 162 study cards, including 49 worked examples. See [Curriculum](docs/CURRICULUM.md).
- **Daily Mix** draws on unlocked lessons. Questions earn XP, streaks and ranks. Flash Cards and the Library are unscored.
- **Explore** highlights a note, scale or chord. Each choice explains the controls it needs. Try **Learn the shapes** here or in Level 4 or 5.
- **Bass Library** covers history, 13 players with listening suggestions, bass types, gear and jargon. The Glossary still lists all 140 original cards.
- **Original sounds and artwork** use synthesized notes and drawings made in code. Use **Add to Home Screen** on a phone for quick access.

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
js/modes/             question renderers and separate flash card study
js/screens/           home, level, explore, library, glossary, transfer, settings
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
