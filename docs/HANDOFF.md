# Handoff log

Newest first. Format from AGENTS.md section 8. Keep each entry under 15 lines.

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
