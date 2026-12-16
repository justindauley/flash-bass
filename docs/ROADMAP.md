# Roadmap

Ordered by value to the owner (a beginner learning bass). Owner decides what's next.

## Phase 2: Mic listening (owner approved for after v1)

Goal: the app listens to the owner's real bass through the phone or laptop mic and checks the note.

1. **Tuner screen**: shows the note and how sharp or flat it is. Simplest mic feature and immediately useful. About 2-3 hours.
2. **"Play it" mode**: "Play G on the E string", app listens, marks right or wrong. Reuses the tap-mode generators.
3. **Rhythm check** (later): play along with a click, app scores timing.

How: `navigator.mediaDevices.getUserMedia({audio: true})` into an `AnalyserNode`, pitch by autocorrelation (YIN or McLeod method). Notes:
- Low E is 41 Hz. Phone mics roll off low frequencies, but the period is still detectable from harmonics. Expect weaker results on the lowest 5 frets of the E string. [Likely]
- Needs https or localhost (browsers block the mic on plain http).
- Must be tested by the owner with a real bass. An AI cannot verify it alone.
- New file `js/core/pitch.js`, new mode `js/modes/play.js`, new generator family `play*`.

## Phase 3 ideas (not approved)

- **Groove trainer**: synthesized drum loop + metronome; tap or play on the beat.
- **Bass clef reading** level (notes on the staff).
- **Left-handed mode**: mirror fretboard and hand diagrams (setting already easy to add in `svg.js` `xOf`).
- **Placement test** to skip levels (owner is a beginner, so low priority).
- **Spaced repetition due dates** (today: weakest-first ordering, no calendar).
- **More levels**: slap patterns, walking bass, modes, song structure.
- **Real recorded samples** as an optional sound pack (needs licensing check and owner OK to download).

## Hosting options (owner decision pending)

| Option | Effort | Notes |
|---|---|---|
| GitHub Pages (recommended) | About 15 minutes | Free, https (needed for Phase 2 mic), works anywhere. Needs a GitHub account. Publishing needs the owner's OK. |
| Local Wi-Fi | About 5 minutes | Run the server on the PC with `--bind 0.0.0.0`, open `http://<PC IP>:8765` on the phone. PC must be on. Windows firewall will ask. Mic won't work (not https). |
