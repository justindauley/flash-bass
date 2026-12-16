# Handoff log

Newest first. Format from AGENTS.md section 8. Keep each entry under 15 lines.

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
