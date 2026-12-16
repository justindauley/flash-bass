# Fixes for the Codex review of 2026-12-15 | Claude | v1.1.0

Builder's answer to `2026-12-15-codex.md`. Every "Fix now" item is listed with what changed. "Later" items are left for the next builder (see `docs/HANDOFF.md`).

Tests: `tests/index.html` **PASS: all 103889 checks passed** (local, after the fixes). New test sections: slash note names, spelling questions, storage across tabs and id migration, no double scoring.

## Owner report: "I couldn't hear the notes when I pressed play"

Not in the review. Likely causes, all fixed (the device wasn't stated, so which one hit is [Likely], not [Certain]):

1. **Phones: the first tap didn't start audio.** `app.js` listened for the first `pointerdown` only, once. On phones a finger-down is not a "real" gesture for audio, so the attempt failed and was never retried. Now it listens to `touchend`, `click`, `pointerup` and `keydown` and keeps trying until audio is running. `unlock()` also plays a silent sample, which older iPhones need.
2. **iPhone silent switch mutes web audio.** `navigator.audioSession.type = 'playback'` now lets notes play with the switch on silent (Safari 17+).
3. **No feedback when blocked.** A toast now says "Sound is blocked. Tap the screen once, and check your phone isn't on silent or volume zero." Settings' Test sound row says the same.

Checked: audio state goes from "none" to "running" after one tap in the preview browser. Not checked: a real iPhone or Android phone.

## Fix now items

| # | Review item | Status | Change |
|---|---|---|---|
| 1 | Old tab erases newer save | Fixed | `storage.js`: every change re-reads the newest save first (`mutate()`), other tabs refresh on the `storage` event. Test added. |
| 2 | Last flash card scored twice | Fixed | `engine.js`: `finish()` runs once and clears key shortcuts; repeat `rate()` / `answer()` ignored. Test added. |
| 3 | Sound off leaves ear questions silent but graded | Fixed | Ear Training shows "Turn sound on" before the answer buttons. Tests and Daily Mix swap ear questions for other ones when sound is off or volume is 0 (same length). |
| 4 | Fill practice doesn't count toward card mastery | Fixed | Fill and "what part is highlighted?" questions use the card id. Old `:fill` / `:spot` records merge into the card on load (`migrate()`). Test added. |
| 5 | Wrong spellings marked right (F♭ for E) | Fixed | Scale and chord blanks set `spelling: true`: the letter must match; a same-pitch name gets "Same sound, different name". Fret naming still accepts A♯ or B♭. |
| 6 | `A#/C` accepted | Fixed | `theory.parseNotes()`: every name after a slash must be the same pitch. |
| 7 | `1.2` and `-12` accepted as 12 | Fixed | `util.norm()` keeps decimal points and minus signs inside numbers; numbers get no typo allowance. |
| 8 | Blanks rejecting fair answers | Fixed | `part-fretboard` reworded; `part-jack` accepts socket; `gear-dropd` accepts full; `th-sharp`/`th-flat` accept ♯ # ♭ b; `th-halfstep` accepts 1/2 and ½; exact matches checked before typos (`pickup`). |
| 9 | `part-inlays`, `part-knobs` depend on the bass | Fixed | "first double-dot marker"; "on a bass with just volume and tone knobs". |
| 10 | Behind-the-fret picture showed the wrong answer | Fixed | Finger dots in hand diagrams now sit just behind the fret wire (centre 252, wire 268). |
| 11 | 5th / octave shapes "from any root"; minor 3rd to fret −1 | Fixed | Cards say which strings the shapes start from; minor-3rd tip at fret 1 says "3 frets up the same string". Test added. |
| 12 | `hist-jaco` frets story | Fixed | Removed who took the frets out. |
| 13 | `gear-5string`, `th-halfstep` overclaims | Fixed | "usually adds a low B"; "smallest step on a standard fretted bass". |
| 14 | Rest values without meter | Fixed | "in 4/4" added to both rests. |
| 15 | Failed save looks successful | Fixed | Warning toast, retry on next change; a damaged save is copied to `flashbass.v1.broken-<time>` before anything overwrites it. |
| 16 | Service worker could delete other apps' caches | Fixed | Deletes only caches named `flashbass-*`. Cache bumped to `flashbass-v1.1.0`. |

## Later (not done, handed to the next builder)

All "Later" rows of the Codex review: answer giveaways in pictures, open-string tap target and label, overlapping ear replays, ♭3/R/seventh chords taught before tested, matching score mismatch, triad vs chord overlap, technique wording, the history wording suggestions and easy distractors.
