/* Flash Bass - theory.js
 * Music theory computed in code, so answer keys for notes, intervals, scales and
 * chords are never hand-typed (and so can't be typo'd). Covered by tests/index.html.
 *
 * Conventions:
 *  - String index s: 0 = E (lowest, thickest), 1 = A, 2 = D, 3 = G (standard 4-string tuning).
 *  - Fret f: 0 = open string.
 *  - MIDI numbers: E1 = 28 (about 41.2 Hz). Pitch class (pc) = midi % 12, C = 0.
 *  - Internal note names use '#' and 'b' ("F#", "Bb"). Use pretty() for display (F♯, B♭).
 */
(function () {
  'use strict';
  var FB = window.FB;

  var LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
  var NATURAL = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  var SHARPS = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  var FLATS = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];

  var STRINGS = [
    { name: 'E', midi: 28, gauge: 'thickest' },
    { name: 'A', midi: 33, gauge: 'second thickest' },
    { name: 'D', midi: 38, gauge: 'second thinnest' },
    { name: 'G', midi: 43, gauge: 'thinnest' }
  ];

  var INTERVALS = [
    { semis: 0, name: 'Unison', short: 'P1' },
    { semis: 1, name: 'Minor 2nd (half step)', short: 'm2' },
    { semis: 2, name: 'Major 2nd (whole step)', short: 'M2' },
    { semis: 3, name: 'Minor 3rd', short: 'm3' },
    { semis: 4, name: 'Major 3rd', short: 'M3' },
    { semis: 5, name: 'Perfect 4th', short: 'P4' },
    { semis: 6, name: 'Tritone', short: 'TT' },
    { semis: 7, name: 'Perfect 5th', short: 'P5' },
    { semis: 8, name: 'Minor 6th', short: 'm6' },
    { semis: 9, name: 'Major 6th', short: 'M6' },
    { semis: 10, name: 'Minor 7th', short: 'm7' },
    { semis: 11, name: 'Major 7th', short: 'M7' },
    { semis: 12, name: 'Octave', short: 'P8' }
  ];

  // semis = distance from root; letters = how many letter names up from the root (for correct spelling).
  var SCALES = {
    major: { name: 'major', semis: [0, 2, 4, 5, 7, 9, 11], letters: [0, 1, 2, 3, 4, 5, 6] },
    minor: { name: 'natural minor', semis: [0, 2, 3, 5, 7, 8, 10], letters: [0, 1, 2, 3, 4, 5, 6] },
    minorPent: { name: 'minor pentatonic', semis: [0, 3, 5, 7, 10], letters: [0, 2, 3, 4, 6] },
    majorPent: { name: 'major pentatonic', semis: [0, 2, 4, 7, 9], letters: [0, 1, 2, 4, 5] }
  };

  var CHORDS = {
    maj: { name: 'major', symbol: '', semis: [0, 4, 7], letters: [0, 2, 4] },
    min: { name: 'minor', symbol: 'm', semis: [0, 3, 7], letters: [0, 2, 4] },
    dom7: { name: 'dominant 7th', symbol: '7', semis: [0, 4, 7, 10], letters: [0, 2, 4, 6] },
    maj7: { name: 'major 7th', symbol: 'maj7', semis: [0, 4, 7, 11], letters: [0, 2, 4, 6] },
    min7: { name: 'minor 7th', symbol: 'm7', semis: [0, 3, 7, 10], letters: [0, 2, 4, 6] }
  };

  // Keys used by generated questions. Kept to common, beginner-friendly keys.
  var MAJOR_KEYS = ['C', 'G', 'D', 'A', 'E', 'F', 'Bb', 'Eb'];
  var MINOR_KEYS = ['A', 'E', 'D', 'G', 'B', 'C'];

  function mod12(n) { return ((n % 12) + 12) % 12; }

  /** Pitch class from a name like "C", "F#", "Bb", "C##". Returns null if invalid. */
  function pc(name) {
    if (!name) return null;
    var letter = name.charAt(0).toUpperCase();
    if (!(letter in NATURAL)) return null;
    var v = NATURAL[letter];
    for (var i = 1; i < name.length; i++) {
      var ch = name.charAt(i);
      if (ch === '#' || ch === '♯') v++;
      else if (ch === 'b' || ch === '♭') v--;
      else return null;
    }
    return mod12(v);
  }

  function midiAt(s, f) { return STRINGS[s].midi + f; }

  /** Name for a pitch class or midi number. prefer: 'sharp' (default) or 'flat'. */
  function nameOf(n, prefer) {
    var p = mod12(n);
    return prefer === 'flat' ? FLATS[p] : SHARPS[p];
  }

  function isNatural(n) { return SHARPS[mod12(n)].length === 1; }

  /** Display label for a pitch class: "C" or "C♯/D♭". */
  function labelOf(n) {
    var p = mod12(n);
    if (isNatural(p)) return SHARPS[p];
    return pretty(SHARPS[p]) + '/' + pretty(FLATS[p]);
  }

  /** "F#" -> "F♯", "Bb" -> "B♭". Leaves other text alone. */
  function pretty(name) {
    if (!name) return name;
    return name.charAt(0) + name.slice(1).replace(/#/g, '♯').replace(/b/g, '♭');
  }

  function freq(midi) { return 440 * Math.pow(2, (midi - 69) / 12); }

  function sameNote(a, b) {
    var pa = typeof a === 'number' ? mod12(a) : pc(a);
    var pb = typeof b === 'number' ? mod12(b) : pc(b);
    return pa !== null && pa === pb;
  }

  /**
   * Turn typed input into a note name, or null.
   * Accepts: "g", "G#", "g sharp", "Bb", "b flat", "B♭", "a#/bb" (first part used).
   */
  /** One note name ("C#", "c sharp", "B♭") in our spelling ("C#", "Bb"), or null. */
  function parseOne(str) {
    var s = String(str).trim();
    s = s.replace(/\s*sharp$/i, '#').replace(/\s*flat$/i, 'b').replace(/♯/g, '#').replace(/♭/g, 'b');
    s = s.replace(/\s+/g, '');
    if (!/^[a-gA-G](#{1,2}|b{1,2})?$/.test(s)) return null;
    var out = s.charAt(0).toUpperCase() + s.slice(1);
    return pc(out) === null ? null : out;
  }

  /**
   * Every name typed, split on "/" ("A#/Bb" gives ["A#", "Bb"]). Null if any part isn't a
   * note or the parts are different pitches ("A#/C" is not one note).
   */
  function parseNotes(str) {
    if (!str) return null;
    var parts = String(str).split('/'), out = [];
    for (var i = 0; i < parts.length; i++) {
      var n = parseOne(parts[i]);
      if (!n || (out.length && pc(n) !== pc(out[0]))) return null;
      out.push(n);
    }
    return out.length ? out : null;
  }

  /** First name typed, or null (see parseNotes). */
  function parseNote(str) {
    var all = parseNotes(str);
    return all ? all[0] : null;
  }

  /** Correctly spelled note: root + semitones, moving letterSteps letter names up. */
  function spell(root, semis, letterSteps) {
    var rootLetterIdx = LETTERS.indexOf(root.charAt(0).toUpperCase());
    var letter = LETTERS[(rootLetterIdx + letterSteps) % 7];
    var target = mod12(pc(root) + semis);
    var diff = mod12(target - NATURAL[letter]);
    if (diff > 6) diff -= 12; // -2..+2 in practice
    var acc = diff > 0 ? new Array(diff + 1).join('#') : new Array(-diff + 1).join('b');
    return letter + acc;
  }

  function scaleNotes(root, key) {
    var sc = SCALES[key];
    return sc.semis.map(function (s, i) { return spell(root, s, sc.letters[i]); });
  }

  function chordNotes(root, key) {
    var ch = CHORDS[key];
    return ch.semis.map(function (s, i) { return spell(root, s, ch.letters[i]); });
  }

  function chordName(root, key) { return pretty(root) + CHORDS[key].symbol; }

  function intervalName(semis) {
    for (var i = 0; i < INTERVALS.length; i++) if (INTERVALS[i].semis === semis) return INTERVALS[i].name;
    return semis + ' half steps';
  }

  /** Duration of a rhythm diagram in 4/4, where a quarter note gets one beat. */
  var BEATS_44 = {
    whole: 4, half: 2, 'dotted-half': 3, quarter: 1, eighth: 0.5, sixteenth: 0.25,
    'eighth-pair': 1, 'whole-rest': 4, 'half-rest': 2, 'quarter-rest': 1
  };
  function rhythmBeats(value) { return BEATS_44[value]; }

  /** All fretboard spots holding pitch class p between fret lo and hi. */
  function positions(p, lo, hi) {
    var out = [];
    for (var s = 0; s < 4; s++) {
      for (var f = lo; f <= hi; f++) if (mod12(midiAt(s, f)) === mod12(p)) out.push({ s: s, f: f });
    }
    return out;
  }

  /** Spots with exactly this midi number between fret lo and hi. */
  function positionsOfMidi(m, lo, hi) {
    var out = [];
    for (var s = 0; s < 4; s++) {
      var f = m - STRINGS[s].midi;
      if (f >= lo && f <= hi) out.push({ s: s, f: f });
    }
    return out;
  }

  /** Diatonic chord root for roman numeral degree (1-7) in a major key. */
  function degreeRoot(key, degree) {
    return scaleNotes(key, 'major')[degree - 1];
  }

  FB.theory = {
    LETTERS: LETTERS, NATURAL: NATURAL, SHARPS: SHARPS, FLATS: FLATS,
    STRINGS: STRINGS, INTERVALS: INTERVALS, SCALES: SCALES, CHORDS: CHORDS,
    MAJOR_KEYS: MAJOR_KEYS, MINOR_KEYS: MINOR_KEYS,
    mod12: mod12, pc: pc, midiAt: midiAt, nameOf: nameOf, isNatural: isNatural,
    labelOf: labelOf, pretty: pretty, freq: freq, sameNote: sameNote, parseNote: parseNote, parseNotes: parseNotes,
    spell: spell, scaleNotes: scaleNotes, chordNotes: chordNotes, chordName: chordName,
    intervalName: intervalName, positions: positions, positionsOfMidi: positionsOfMidi,
    degreeRoot: degreeRoot, rhythmBeats: rhythmBeats
  };
})();
