# Handoff log

Newest first. Format from AGENTS.md section 8. Keep each entry under 15 lines.

---

## 2026-12-16 · v1.3.0 reviewed and published (Claude)

- **Done** · [Certain] Independent review of `codex/v1.3` (`d42dd8d`) found nothing to fix now. The owner approved publishing. `main` was fast-forwarded from `19b5446` to `d42dd8d` and pushed. Notes: `docs/reviews/2026-12-16-claude-v1.3.md`.
- **Checked** · [Certain] Local `PASS: all 115916 checks passed`. Live after the Pages build: `PASS: all 115852 checks passed`, version 1.3.0, cache `flashbass-v1.3.0`. Counts vary between runs because some tests use random questions.
- **Checked** · [Certain] A real v1.2 save opened in v1.3 with scores, levels and settings intact. Transfer, the five-module test unlock, an exact 80% pass, study piles, ear comparisons and Library search behaved as intended.
- **Money impact** · None. Personal learning tool.
- **Needs your decision** · None.
- **Later** · `js/screens/library.js:43` says the StingRay 5 came out in 1987; Wikipedia says 1988, and the Music Man links at lines 33-34 are dead. `js/screens/transfer.js:79` blames the file when this device's own save is damaged. Not yet tried on real Apple devices: Files picker, Share sheet, iCloud Drive transfer, offline launch, speaker sound and finger swipes.
- **Next** · Owner: try one transfer between iPhone and iPad on the live site.

---

## 2026-12-16 · v1.3.0 for independent review

- **Done** · [Certain] Local branch `codex/v1.3` includes the playing lessons and study piles (`42ef70b`), Explore and the Bass Library (`f040b0a`) and manual progress transfer (`73fc0a5`). Main remains on v1.2.0.
- **Done** · Each of five question modules earns a check for one full round at any score. All five open the test, which needs 80%. Ear Training mixes higher and lower with no string letters on its diagrams. The 162 study cards are separate from quizzes.
- **Checked** · [Certain] Local Chrome over HTTP reported `PASS: all 115863 checks passed` for the code commit. At 375 × 667, all ten Level 1 and 4 rounds, both study piles and the Level 4 and 5 shape lessons worked. All 39 files cached. The app reopened with the server off.
- **Checked** · [Certain] Transferred a downloaded file with 1,924 XP into a second disposable Chrome context. Bad input, cancel, repeated import, local settings, reload and undo behaved as expected.
- **Money impact** · None. Personal learning tool.
- **Needs your decision** · I recommend independent review before publishing v1.3.
- **Later** · Verify the share sheet, iCloud Drive, sound and offline launch on real Apple devices. Earlier saves retain scores and earned levels. The new checklists and card piles start fresh because earlier versions did not save those choices.
- **Next** · Give the next reviewer the checklist below. Start with progress transfer.

### Reviewer checklist for v1.3

1. Use a disposable profile. Run `tests/index.html` over HTTP. Start with `js/core/storage.js` and `js/screens/transfer.js`. Try an older save, stale preview, broken file, blocked write and undo after reload. Confirm that the source, device settings and prior scores are safe. Check the Files picker on iPhone or iPad if available.
2. At 375px, try quitting early and finishing poorly. Try the test link directly and with Unlock all levels. Only five finished modules on that level should count. Verify 80% passes and a failed test keeps the checks.
3. Compare each level’s study topics with the answers it tests. Flip, swipe, change piles and reload. Check that neither XP nor quiz mastery changes.
4. Hear both comparison directions, check the answer and look for letters on the Ear Training diagram. Check that Tap and Explore still label strings. Try each Explore radio choice and the shapes lesson.
5. Check player and recording credits, historical dates and gear claims against sources in `js/screens/library.js`. Search across sections. Verify that optional material stays out of quizzes and scores. Check offline navigation after the first visit.

---

## 2026-12-16 · v1.2.0 combined build for review

- **Done** · Local `integration/v1.2` includes the app (`c3bb55e`), guided lesson (`95223b9`) and phone icons (`0a9fb60`). The two local merge commits are `0977fc3` and `07b8481`. No changes to `main` or the live site.
- **Done** · Levels 4 and 5 open Learn the shapes in `js/screens/explore.js`. The app and test pages load the required scripts. `index.html`, `manifest.webmanifest` and `sw.js` use the final icons in `assets/icons/`.
- **Checked** · [Certain] Chrome over local HTTP showed `PASS: all 115748 checks passed`. Image and file checks ran. All 12 scripted sessions at 375 × 667 completed. The disposable profile kept 1,920 XP and 96 of 100 answers correct after reload.
- **Checked** · [Certain] The C♯ and B♭ lesson paths preserved scores. After the server stopped, Chrome reopened the lesson, quiz and icons. All 36 entries were cached.
- **Money impact** · None. Personal learning tool.
- **Needs your decision** · I recommend independent review before merging into `main`.
- **Later** · Verify speaker sound, home screen installation and live offline behavior on a real phone.
- **Next** · Give the checklist below to a reviewer who did not build these changes.

### Reviewer checklist for the combined build

1. Use a disposable browser profile and serve the checkout locally. Open `tests/index.html` over HTTP and wait for the final result, including the icon checks. Check `js/core/storage.js` first. If a save fails at 100 XP with 10 more pending, another tab saves 50 and the first retries, expect 160 XP. Blocking backup must preserve the damaged original.
2. At 375 px try all six modes at Levels 1 and 4. Check swipes, hidden answer labels, enlarged diagrams, clickable string letters and rapid replay. One first-try miss in 15 matching pairs should give 14 correct in Results and Settings. Slide the Level 3 neck without submitting an answer. Check that all its Tap targets are fretted.
3. From Levels 4 and 5 open Learn the shapes. Try C♯ and B♭ through all four steps. Compare the three seventh chords and the printed spellings with the sound and dots. Try Back, Again, Exit, Done and free exploration. Check mute and confirm progress stays unchanged.
4. Test pitch equivalents versus exact chord spellings. Check that `.12` and `1,2` cannot score as 12. Older listening scores should remain in history when a new note pair gets its own score.
5. Check for one Apple touch link, all manifest PNGs and one cache version. Stop the local server and reopen practice and the lesson. Check that private rules are untracked and all commit addresses use GitHub no-reply.

---

## 2026-12-16 · v1.2.0 local build (Codex)

- **Done** · The v1.1 [quick check](reviews/2026-12-15-codex-recheck.md) led to save recovery, isolated test storage and exact number grading. See `js/core` and `tests`.
- **Done** · `js/content`, `js/quiz` and `js/modes` now cover 140 cards, 38 generators, fairer pictures, first-try matching, swipe ratings and separate listening examples.
- **Done** · `js/screens`, `css/styles.css`, `js/core/art.js`, `js/core/diagrams.js`, `index.html` and `sw.js` add phone layouts, level introductions, larger instrument views and a 180 px Apple icon.
- **Checked** · [Certain] Local Chrome before the docs commit on code from `ff8a02c` showed `PASS: all 115058 checks passed`. All 12 scripted sessions at 375 × 667 finished. All 14 intended taps landed. After reload the test profile still showed 1,920 XP and 96 correct answers out of 100.
- **Checked** · [Certain] All 33 local cache entries loaded. Chrome reopened practice with the local server stopped. The Apple PNG decoded at 180 × 180.
- **Money impact** · None. Personal learning tool.
- **Needs your decision** · I recommend keeping `codex/v1.2` local until another AI reviews it. Nothing was pushed or merged.
- **Later** · Check real phone sound, installation and live offline use. Earlier group scores stay as history. The optional icon set and guided Explorer lesson are separate assignments.
- **Next** · Give the reviewer the checklist below. Start with save recovery.

### Reviewer checklist for v1.2

1. In a fresh browser profile open `tests/index.html`. Check `js/core/storage.js` first. Simulate a failed save at 100 XP, add 10 in the blocked tab and 50 in another tab, then retry. Expect 160 XP. A blocked backup must leave the original intact. The tests should only touch their in-memory store.
2. Use Unlock all levels. At 375 px try all six modes at Levels 1 and 4. Check for picture giveaways, the enlarged part, opening and rating cards by swipe, and one bad match in 15 pairs. Both the session and Settings should count 14 right. Repeated errors on that same pair should cost only one miss.
3. Try the letter and line for an open string. Slide the Level 3 board, then tap a fretted note. Check rapid Listen, reference and missed-sound replay, and that leaving the screen stops sound. Earlier ear records should survive alongside separate records for new sequences.
4. Read the introductions before attempting tab, rhythm, R, ♭3, ♭7 and seventh chords. Check the three different C seventh chords against the notes and sound. Test a pitch equivalent versus an explicitly spelled answer. Verify that `.12` and `1,2` cannot score as 12.
5. Inspect `sw.js`, the Apple icon, Git no-reply identity and exclusion of private instructions. If later integrating the optional assignments, keep one Apple touch link, one cache version, both sets of tests and the Level 4/5 link `#/explore?lesson=shapes`. It opens regular Explorer until the guided lesson is integrated. Run tests again on any combined build.

---

## 2026-12-15: v1.1.0, review fixes and silent-notes fix (Claude)

- **Done:** All 16 "Fix now" items from `docs/reviews/2026-12-15-codex.md`, plus the owner's "no sound when I press play" report. Item-by-item list: `docs/reviews/2026-12-15-claude-fixes.md`. Main files: `storage.js` (no lost progress across tabs, failed-save warning, id migration), `audio.js` + `app.js` (audio starts on a real tap, iPhone silent switch, blocked-sound warning), `engine.js` (no double scoring), `fill-blank.js` + `theory.js` + `util.js` (stricter answer checks), card wording, `sw.js`.
- **Checked:** `tests/index.html` PASS, 103,889 checks (new sections for every fix). At 375px: Ear Training with sound off shows "Turn sound on", then plays; audio state "running" after one tap; F♭ for E gives "Same sound, different name"; behind-the-fret picture fixed. No console errors.
- **Not checked:** sound on a real phone (owner to test), offline mode on the live site.
- **Money impact:** none (personal tool).
- **Needs your decision:** push v1.1.0 live. Recommend yes, before Codex starts.
- **Later:** the review's "Later" list, handed to Codex below.
- **Next:** Codex becomes the builder for v1.2 (UI and content upgrade, owner's decision). Claude or another AI reviews Codex's work. Brief below.

### Brief for the next builder (Codex, v1.2)

1. Quick-check the v1.1.0 fixes first (AGENTS.md: one quick check after fixes). Report anything wrong before building.
2. Then the Codex review's "Later" list and the older Later items from the v1.0.0 entry.
3. Then UI and content upgrades, keeping the rules in README "For AI agents", CONTENT-GUIDE and ARCHITECTURE (no build step, computed answers, `mutate()` for saves, never wipe `flashbass.v1`).
4. Commit locally in small steps; the owner decides when to push (pushing to `main` updates the live site).

---

## 2026-12-15: published to GitHub Pages (Claude)

- **Done:** Installed GitHub CLI (owner OK), owner signed in. Removed AGENTS.md and the personal email from all commits before publishing (owner OK), added AGENTS.md to `.gitignore`, set a no-reply commit email in the local git config. Created public repo https://github.com/justindauley/flash-bass and turned on Pages from `main` /. Docs updated (README, DECISIONS, ROADMAP).
- **Checked:** Pages build "built" in about 35 s, https enforced. Live app and live `tests/index.html` load (tests PASS, 103,730 checks). `AGENTS.md` URL returns 404. No sensitive text in any commit (searched all commits).
- **Not checked:** offline mode on the live site. The preview browser refused to register the service worker ("unknown error when fetching the script") even though `sw.js` serves fine (200, JavaScript type) and registered fine on localhost. Likely a preview-browser limit. Owner should test on a real phone.
- **Money impact:** none.
- **Needs your decision:** none.
- **Later:** iPhone home-screen icon needs a PNG (only SVG now).
- **Next:** owner opens the live link on their phone, adds it to the home screen, plays Level 1.

---

## 2026-12-15: v1.0.0 built (Claude, builder)

- **Done:** Whole app from scratch. 5 levels, 6 modes + Level Test + Daily Mix, Explorer, Glossary, Settings, XP/ranks/streaks, synthesized audio, SVG diagrams, offline support. 123 authored cards. Files: see README folder map.
- **Checked:** `tests/index.html` PASS, 103,808 checks (theory, all cards, 300 runs per generator per level, all builders, renders, audio tuning 0-3 cents). Clicked through on a 375px phone viewport: home, level, multiple choice, flash card, matching, fill, fretboard tap, ear session to results, Level 1 test passed with 100% and Level 2 unlocked. No console errors. Fixed during checks: flip button not hiding, notes up to 10 cents sharp, service worker serving stale files.
- **Not checked:** opening `index.html` by double-click (file://), real phones (iOS Safari, Android Chrome), how it sounds on real speakers, history facts against sources.
- **Money impact:** none. Personal tool by owner's choice.
- **Needs your decision:** how to get it on your phone. Recommend GitHub Pages (free, about 15 minutes, gives the https needed for Phase 2 mic). See ROADMAP.md.
- **Later:** bass diagram small on phones; ear drills share one mastery id per drill type; no PNG icon for iPhone home screen; L3 tap can ask for an open-string spot (too easy); no swipe on flash cards; left-handed mirror.
- **Next:** owner plays Level 1 for a few days. A different AI reviews (checklist below).

### Review checklist for the reviewer AI (not Claude)

1. Run `tests/index.html`; report the PASS/FAIL line.
2. Fact-check every card in `js/content/cards-history.js` and the `back` text in the other card files. Flag anything wrong or doubtful with the card id.
3. Play one session of each mode at Level 1 and Level 4 on a phone-sized screen. Report anything confusing to a beginner.
4. Sort findings into "Fix now" vs "Later" (AGENTS.md section 2). One review round, then one quick check after fixes.
