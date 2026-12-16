/* Flash Bass - generators.js
 * Generated questions: every answer is COMPUTED from js/core/theory.js, never typed by hand.
 * Each generator: function (L) -> question object (or null if it can't make one).
 * L = a level object from js/content/levels.js. Question shape: docs/ARCHITECTURE.md.
 *
 * To add a generator: add a function to G below, then list its name in a level's
 * gen.{mc|fill|tap|ear} array. tests/index.html checks every generator automatically.
 */
(function () {
  'use strict';
  var FB = window.FB, T = FB.theory, U = FB.util;
  var STR = T.STRINGS;

  function strName(s) { return STR[s].name + ' string'; }
  function fretText(f) { return f === 0 ? 'open' : 'fret ' + f; }

  /** Random fretboard spot in L.frets. Level 3+ leans toward frets 5-12 (new material). */
  function randPos(L) {
    var lo = L.frets[0], hi = L.frets[1];
    if (L.id >= 3 && Math.random() < 0.65) lo = Math.max(lo, 5);
    return { s: U.randInt(0, 3), f: U.randInt(lo, hi) };
  }

  /** 4 note-label choices (e.g. "C", "C♯/D♭") including the correct pitch class. */
  function noteChoices(correctPc, n) {
    n = n || 4;
    var others = [];
    for (var p = 0; p < 12; p++) if (p !== correctPc) others.push(p);
    // Prefer near neighbours: they're the realistic mistakes.
    others.sort(function (a, b) {
      var da = Math.min(T.mod12(a - correctPc), T.mod12(correctPc - a));
      var db = Math.min(T.mod12(b - correctPc), T.mod12(correctPc - b));
      return da - db + (Math.random() * 6 - 3);
    });
    var picks = others.slice(0, n - 1).concat([correctPc]);
    return U.shuffle(picks).map(T.labelOf);
  }

  /** Choices for spelled names (scales/chords). Drops distractors that sound the same as the answer. */
  function spelledChoices(answer, pool, n) {
    n = n || 4;
    // Skip odd spellings (E#, Cb, double sharps) that would only confuse a beginner,
    // and keep one name per pitch so two choices never sound the same.
    var odd = /^(E#|B#|Cb|Fb)$|##|bb/;
    var cands = U.uniq(pool.filter(function (x) { return !T.sameNote(x, answer) && !odd.test(x); }), T.pc);
    var extra = T.LETTERS.slice();
    while (cands.length < n - 1 && extra.length) {
      var x = extra.splice(U.randInt(0, extra.length - 1), 1)[0];
      var clash = cands.some(function (c) { return T.sameNote(c, x); });
      if (!T.sameNote(x, answer) && !clash) cands.push(x);
    }
    return U.shuffle(U.pickN(cands, n - 1).concat([answer])).map(T.pretty);
  }

  function board(L, dots, extra) {
    var spec = { type: 'fretboard', lo: L.view[0], hi: L.view[1], dots: dots };
    for (var k in extra || {}) spec[k] = extra[k];
    return spec;
  }

  function q(base) { base.level = base.level || 0; return base; }

  var G = {
    // ---------------- Level 1 ----------------
    partSpot: function (L) {
      var parts = FB.content.cards.filter(function (c) { return c.deck === 'parts' && c.visual && c.visual.part; });
      var card = U.pick(parts);
      var others = U.pickN(parts.filter(function (c) { return c.id !== card.id; }), 3).map(function (c) { return c.front; });
      return q({ id: card.id, type: 'mc', level: L.id, prompt: 'What part is highlighted?',
        visual: { type: 'bass', part: card.visual.part }, choices: U.shuffle(others.concat([card.front])),
        answer: card.front, explain: card.back,
        revealVisual: { type: 'bass', part: card.visual.part, showLabel: true } });
    },

    openStringName: function (L) {
      var s = U.randInt(0, 3);
      return q({ id: 'gen-open-' + s, type: 'mc', level: L.id, prompt: 'Which open string is marked?',
        visual: board(L, [{ s: s, f: 0, label: '?', cls: 'root' }]), choices: ['E', 'A', 'D', 'G'],
        answer: STR[s].name, revealSound: { kind: 'pos', s: s, f: 0 },
        explain: 'From the bottom (thickest) line up: E, A, D, G. This is the ' + strName(s) + ', the ' + STR[s].gauge + ' string.' });
    },

    stringOrder: function (L) {
      var s = U.randInt(0, 3), thinner = Math.random() < 0.5;
      if (s === 3) thinner = false;
      if (s === 0) thinner = true;
      var t = thinner ? s + 1 : s - 1;
      return q({ id: 'gen-order-' + s + (thinner ? 'up' : 'down'), type: 'mc', level: L.id,
        prompt: 'Which string is right next to the ' + strName(s) + ', on the ' + (thinner ? 'thinner' : 'thicker') + ' side?',
        choices: ['E', 'A', 'D', 'G'], answer: STR[t].name,
        explain: 'Thickest to thinnest: E, A, D, G. Next to ' + STR[s].name + ' on the ' + (thinner ? 'thinner' : 'thicker') + ' side is ' + STR[t].name + '.' });
    },

    openStringFill: function (L) {
      var i = U.randInt(0, 3), names = ['E', 'A', 'D', 'G'];
      var shown = names.map(function (n, k) { return k === i ? '___' : n; }).join(', ');
      return q({ id: 'gen-tuningfill-' + i, type: 'fill', level: L.id,
        prompt: 'Standard tuning, thickest to thinnest: ' + shown, accept: [names[i]], answerType: 'note',
        answer: names[i], explain: 'Standard tuning is E A D G. Memory trick: Every Amp Deserves Groove.' });
    },

    tapOpenString: function (L) {
      var s = U.randInt(0, 3);
      return q({ id: 'gen-tapopen-' + s, type: 'tap', level: L.id, prompt: 'Tap the open ' + strName(s),
        view: L.view, targets: [{ s: s, f: 0 }], answer: STR[s].name,
        explain: 'Open strings sit left of the nut. ' + STR[s].name + ' is the ' + STR[s].gauge + ' string.' });
    },

    earOpenString: function (L) {
      var s = U.randInt(0, 3);
      return q({ id: 'gen-earopen-' + s, type: 'ear', level: L.id, prompt: 'Which open string is this?',
        sub: 'Tip: tap "Reference" to hear E A D G first.', sound: { kind: 'pos', s: s, f: 0 },
        reference: { kind: 'seq', midis: [28, 33, 38, 43], gap: 0.6, label: 'E A D G' },
        choices: ['E', 'A', 'D', 'G'], answer: STR[s].name,
        explain: 'That was the open ' + strName(s) + '.' });
    },

    earHighLowString: function (L) {
      var pair = U.pickN([0, 1, 2, 3], 2);
      var hiFirst = pair[0] > pair[1];
      return q({ id: 'gen-earhl-strings', type: 'ear', level: L.id, prompt: 'Two open strings. Which one was higher?',
        sound: { kind: 'seq', midis: [STR[pair[0]].midi, STR[pair[1]].midi], gap: 0.8 },
        choices: ['First', 'Second'], answer: hiFirst ? 'First' : 'Second',
        explain: 'You heard ' + STR[pair[0]].name + ' then ' + STR[pair[1]].name + '. Thinner strings sound higher.' });
    },

    // ---------------- Level 2 ----------------
    noteAtFret: function (L) {
      var p = randPos(L), m = T.midiAt(p.s, p.f), pc = T.mod12(m);
      return q({ id: 'gen-note-' + p.s + '-' + p.f, type: 'mc', level: L.id, prompt: 'What note is this?',
        sub: strName(p.s) + ', ' + fretText(p.f), visual: board(L, [{ s: p.s, f: p.f, label: '?', cls: 'root' }]),
        choices: noteChoices(pc), answer: T.labelOf(pc), revealSound: { kind: 'pos', s: p.s, f: p.f },
        explain: 'Count up from the open ' + STR[p.s].name + ', one half step per fret: ' + strName(p.s) + ' ' + fretText(p.f) + ' is ' + T.labelOf(pc) + '.' });
    },

    tabRead: function (L) {
      var p = randPos(L), pc = T.mod12(T.midiAt(p.s, p.f));
      return q({ id: 'gen-tab-' + p.s + '-' + p.f, type: 'mc', level: L.id, prompt: 'What note does this tab show?',
        visual: { type: 'tab', notes: [{ s: p.s, f: p.f }] }, choices: noteChoices(pc), answer: T.labelOf(pc),
        revealSound: { kind: 'pos', s: p.s, f: p.f },
        explain: 'The number ' + p.f + ' is on the ' + STR[p.s].name + ' line, so play ' + strName(p.s) + ' ' + fretText(p.f) + ': ' + T.labelOf(pc) + '.' });
    },

    stepSize: function (L) {
      var s = U.randInt(0, 3), whole = Math.random() < 0.5, f = U.randInt(0, 3);
      var f2 = f + (whole ? 2 : 1);
      return q({ id: 'gen-step-' + (whole ? 'w' : 'h'), type: 'mc', level: L.id, prompt: 'Half step or whole step?',
        visual: board(L, [{ s: s, f: f, label: T.pretty(T.nameOf(T.midiAt(s, f))), cls: 'root' }, { s: s, f: f2, label: T.pretty(T.nameOf(T.midiAt(s, f2))) }]),
        choices: ['Half step', 'Whole step'], answer: whole ? 'Whole step' : 'Half step',
        revealSound: { kind: 'seq', midis: [T.midiAt(s, f), T.midiAt(s, f2)], gap: 0.6 },
        explain: (whole ? 'Two frets apart = a whole step.' : 'One fret apart = a half step.') });
    },

    nextNote: function (L) {
      var start = U.pick(['C', 'D', 'E', 'F', 'G', 'A', 'B']), whole = Math.random() < 0.5;
      var pc = T.mod12(T.pc(start) + (whole ? 2 : 1));
      return q({ id: 'gen-next-' + start + (whole ? 'w' : 'h'), type: 'mc', level: L.id,
        prompt: 'What note is one ' + (whole ? 'whole' : 'half') + ' step above ' + start + '?',
        choices: noteChoices(pc), answer: T.labelOf(pc),
        explain: (whole ? 'A whole step is 2 frets. ' : 'A half step is 1 fret. ') + start + ' up ' + (whole ? '2 frets' : '1 fret') + ' is ' + T.labelOf(pc) + '. Remember: B-C and E-F are only a half step apart.' });
    },

    noteFill: function (L) {
      var p = randPos(L), pc = T.mod12(T.midiAt(p.s, p.f));
      return q({ id: 'gen-note-' + p.s + '-' + p.f, type: 'fill', level: L.id,
        prompt: strName(p.s) + ', ' + fretText(p.f) + ' is the note ___.',
        visual: board(L, [{ s: p.s, f: p.f, label: '?', cls: 'root' }]),
        accept: [T.nameOf(pc), T.nameOf(pc, 'flat')], answerType: 'note', answer: T.labelOf(pc),
        revealSound: { kind: 'pos', s: p.s, f: p.f },
        explain: strName(p.s) + ' ' + fretText(p.f) + ' = ' + T.labelOf(pc) + '. Type sharps with # (F#) and flats with b (Bb).' });
    },

    alphabetFill: function (L) {
      var i = U.randInt(0, 6), L7 = ['A', 'B', 'C', 'D', 'E', 'F', 'G'];
      var seq = [];
      for (var k = -2; k <= 2; k++) seq.push(L7[(i + k + 7) % 7]);
      var shown = seq.map(function (x, k) { return k === 2 ? '___' : x; }).join(' ');
      return q({ id: 'gen-alpha-' + L7[i], type: 'fill', level: L.id, prompt: 'Musical alphabet: ' + shown,
        accept: [L7[i]], answerType: 'letter', answer: L7[i],
        explain: 'The musical alphabet is A B C D E F G, then back to A.' });
    },

    tapNoteOnString: function (L) {
      for (var tries = 0; tries < 20; tries++) {
        var p = randPos(L), pc = T.mod12(T.midiAt(p.s, p.f));
        var targets = T.positions(pc, L.view[0], L.view[1]).filter(function (x) { return x.s === p.s; });
        if (targets.length) {
          return q({ id: 'gen-tapnote-' + p.s + '-' + pc, type: 'tap', level: L.id,
            prompt: 'Tap ' + T.labelOf(pc) + ' on the ' + strName(p.s), view: L.view, highlightString: p.s,
            targets: targets, answer: T.labelOf(pc),
            explain: T.labelOf(pc) + ' on the ' + strName(p.s) + ' is at ' + targets.map(function (t) { return fretText(t.f); }).join(' and ') + '.' });
        }
      }
      return null;
    },

    tapAnyNote: function (L) {
      var pc = U.randInt(0, 11);
      var targets = T.positions(pc, L.view[0], L.view[1]);
      if (!targets.length) return null;
      return q({ id: 'gen-tapany-' + pc, type: 'tap', level: L.id,
        prompt: 'Find a ' + T.labelOf(pc) + ' anywhere', sub: 'Frets ' + L.view[0] + ' to ' + L.view[1],
        view: L.view, targets: targets, answer: T.labelOf(pc), revealAll: true,
        explain: 'There are ' + targets.length + ' places to play ' + T.labelOf(pc) + ' here. All of them are now shown.' });
    },

    earHigherLower: function (L) {
      var a = U.randInt(28, 50), d = U.randInt(2, 7) * (Math.random() < 0.5 ? 1 : -1);
      var b = a + d;
      return q({ id: 'gen-earhl', type: 'ear', level: L.id, prompt: 'Was the second note higher or lower?',
        sound: { kind: 'seq', midis: [a, b], gap: 0.8 }, choices: ['Higher', 'Lower'], answer: d > 0 ? 'Higher' : 'Lower',
        explain: 'The second note was ' + Math.abs(d) + ' half steps ' + (d > 0 ? 'higher' : 'lower') + '.' });
    },

    earSameDifferent: function (L) {
      var a = U.randInt(30, 50), same = Math.random() < 0.45;
      var b = same ? a : a + U.randInt(1, 3) * (Math.random() < 0.5 ? 1 : -1);
      return q({ id: 'gen-earsame', type: 'ear', level: L.id, prompt: 'Same note, or different?',
        sound: { kind: 'seq', midis: [a, b], gap: 0.9 }, choices: ['Same', 'Different'], answer: same ? 'Same' : 'Different',
        explain: same ? 'Both notes were ' + T.labelOf(a) + '.' : 'They were ' + T.labelOf(a) + ' and ' + T.labelOf(b) + '.' });
    },

    // ---------------- Level 3 ----------------
    octaveShape: function (L) {
      var s = U.randInt(0, 1), f = U.randInt(1, 7), m = T.midiAt(s, f);
      var right = strName(s + 2) + ', fret ' + (f + 2);
      var wrongs = [strName(s + 2) + ', fret ' + (f + 1), strName(s + 1) + ', fret ' + (f + 2), strName(s + 2) + ', fret ' + (f + 3), strName(s + 1) + ', fret ' + f];
      return q({ id: 'gen-octshape-' + s + '-' + f, type: 'mc', level: L.id,
        prompt: 'This is ' + T.labelOf(m) + '. Where is its octave?',
        visual: board(L, [{ s: s, f: f, label: T.pretty(T.nameOf(m)), cls: 'root' }]),
        choices: U.shuffle(U.pickN(wrongs, 3).concat([right])), answer: right,
        revealDots: [{ s: s, f: f, label: 'R', cls: 'root' }, { s: s + 2, f: f + 2, label: '8', cls: 'good' }],
        revealSound: { kind: 'seq', midis: [m, m + 12], gap: 0.6 },
        explain: 'Octave shape: up two strings, up two frets.' });
    },

    tapOctave: function (L) {
      var s = U.randInt(0, 1), f = U.randInt(0, Math.min(7, L.view[1] - 2)), m = T.midiAt(s, f);
      var targets = T.positionsOfMidi(m + 12, L.view[0], L.view[1]);
      return q({ id: 'gen-tapoct-' + s + '-' + f, type: 'tap', level: L.id,
        prompt: 'Tap the octave above this ' + T.labelOf(m), view: L.view,
        dots: [{ s: s, f: f, label: T.pretty(T.nameOf(m)), cls: 'root' }], targets: targets, answer: T.labelOf(m),
        revealSound: { kind: 'seq', midis: [m, m + 12], gap: 0.6 },
        explain: 'Up two strings and up two frets (or 12 frets up the same string).' });
    },

    earOctave: function (L) {
      var a = U.randInt(28, 40), isOct = Math.random() < 0.5;
      var b = a + (isOct ? 12 : U.pick([5, 7, 10, 11]));
      return q({ id: 'gen-earoct', type: 'ear', level: L.id, prompt: 'Octave, or not an octave?',
        sound: { kind: 'seq', midis: [a, b], gap: 0.8 }, choices: ['Octave', 'Not an octave'], answer: isOct ? 'Octave' : 'Not an octave',
        explain: 'You heard ' + T.labelOf(a) + ' then ' + T.labelOf(b) + ' (' + T.intervalName(b - a).toLowerCase() + '). An octave sounds like the same note, higher.' });
    },

    // ---------------- Level 4 ----------------
    intervalShape: function (L) {
      var shapes = [
        { ds: 0, df: 2, semis: 2 }, { ds: 1, df: -2, semis: 3 }, { ds: 1, df: -1, semis: 4 },
        { ds: 1, df: 0, semis: 5 }, { ds: 1, df: 2, semis: 7 }, { ds: 2, df: 2, semis: 12 }
      ];
      var sh = U.pick(shapes), s = U.randInt(0, 3 - sh.ds), f = U.randInt(Math.max(1, -sh.df + 1), 8);
      var m1 = T.midiAt(s, f), m2 = T.midiAt(s + sh.ds, f + sh.df);
      var answer = T.intervalName(m2 - m1);
      var pool = shapes.map(function (x) { return T.intervalName(x.semis); }).filter(function (n) { return n !== answer; });
      return q({ id: 'gen-ivshape-' + sh.semis, type: 'mc', level: L.id, prompt: 'What interval is R to ?',
        visual: board(L, [{ s: s, f: f, label: 'R', cls: 'root' }, { s: s + sh.ds, f: f + sh.df, label: '?' }]),
        choices: U.shuffle(U.pickN(pool, 3).concat([answer])), answer: answer,
        revealSound: { kind: 'seq', midis: [m1, m2], gap: 0.6 },
        explain: answer + ' = ' + (m2 - m1) + ' half steps.' });
    },

    scaleDegree: function (L) {
      var key = U.pick(T.MAJOR_KEYS), d = U.randInt(2, 7), notes = T.scaleNotes(key, 'major');
      var ans = notes[d - 1];
      return q({ id: 'gen-scdeg-' + key + '-' + d, type: 'mc', level: L.id,
        prompt: 'What is the ' + U.ordinal(d) + ' note of the ' + T.pretty(key) + ' major scale?',
        choices: spelledChoices(ans, notes.filter(function (n) { return n !== ans; })), answer: T.pretty(ans),
        explain: T.pretty(key) + ' major: ' + notes.map(T.pretty).join(' ') + '.' });
    },

    scaleMissing: function (L) {
      var useMinorPent = Math.random() < 0.3;
      var key = useMinorPent ? U.pick(T.MINOR_KEYS) : U.pick(T.MAJOR_KEYS);
      var scale = useMinorPent ? 'minorPent' : 'major';
      var notes = T.scaleNotes(key, scale), i = U.randInt(1, notes.length - 1), ans = notes[i];
      var shown = notes.map(function (n, k) { return k === i ? '___' : T.pretty(n); }).join(' ');
      var pool = [T.spell(ans, 1, 0), T.spell(ans, -1, 0), T.spell(ans, 1, 1), T.spell(ans, -1, -1 + 7)];
      return q({ id: 'gen-scmiss-' + scale + '-' + key + '-' + i, type: 'mc', level: L.id,
        prompt: 'Fill the gap in ' + T.pretty(key) + ' ' + T.SCALES[scale].name + ':', sub: shown,
        choices: spelledChoices(ans, pool), answer: T.pretty(ans),
        explain: T.pretty(key) + ' ' + T.SCALES[scale].name + ': ' + notes.map(T.pretty).join(' ') + '.' });
    },

    scaleFill: function (L) {
      var key = U.pick(['C', 'G', 'D', 'F']), notes = T.scaleNotes(key, 'major'), i = U.randInt(1, 6), ans = notes[i];
      var shown = notes.map(function (n, k) { return k === i ? '___' : T.pretty(n); }).join(' ');
      return q({ id: 'gen-scfill-' + key + '-' + i, type: 'fill', level: L.id,
        prompt: T.pretty(key) + ' major scale: ' + shown, accept: [ans], answerType: 'note', spelling: true, answer: T.pretty(ans),
        explain: 'Major scale steps: W W H W W W H. ' + T.pretty(key) + ' major: ' + notes.map(T.pretty).join(' ') + '.' });
    },

    tapFifth: function (L) { return tapInterval(L, 7, '5th', 'Up one string and up two frets.'); },
    tapFourth: function (L) { return tapInterval(L, 5, '4th', 'Same fret, next string up.'); },

    earInterval: function (L) {
      var set = [3, 4, 5, 7, 12], semis = U.pick(set), a = U.randInt(28, 40), b = a + semis;
      var ans = T.intervalName(semis);
      var pool = set.filter(function (x) { return x !== semis; }).map(T.intervalName);
      return q({ id: 'gen-eariv-' + semis, type: 'ear', level: L.id, prompt: 'Which interval did you hear?',
        sound: { kind: 'seq', midis: [a, b], gap: 0.8 }, choices: U.shuffle(U.pickN(pool, 3).concat([ans])), answer: ans,
        explain: ans + ' (' + semis + ' half steps): ' + T.labelOf(a) + ' to ' + T.labelOf(b) + '.' });
    },

    // ---------------- Level 5 ----------------
    chordTone: function (L) {
      var type = U.pick(['maj', 'min', 'dom7', 'min7']);
      var root = U.pick(type === 'min' || type === 'min7' ? T.MINOR_KEYS : T.MAJOR_KEYS);
      var notes = T.chordNotes(root, type), idx = U.randInt(1, notes.length - 1);
      var degree = ['root', '3rd', '5th', '7th'][idx], ans = notes[idx];
      return q({ id: 'gen-chtone-' + root + type + idx, type: 'mc', level: L.id,
        prompt: 'What is the ' + degree + ' of ' + T.chordName(root, type) + ' (' + T.CHORDS[type].name + ')?',
        choices: spelledChoices(ans, notes.filter(function (n) { return n !== ans; }).concat([T.spell(ans, 1, 0), T.spell(ans, -1, 0)])),
        answer: T.pretty(ans), revealSound: { kind: 'arp', midis: chordMidis(root, type) },
        explain: T.chordName(root, type) + ' = ' + notes.map(T.pretty).join(' ') + '.' });
    },

    chordFromNotes: function (L) {
      var type = U.pick(['maj', 'min']), root = U.pick(type === 'maj' ? T.MAJOR_KEYS : T.MINOR_KEYS);
      var notes = T.chordNotes(root, type), ans = T.chordName(root, type);
      var other = type === 'maj' ? 'min' : 'maj';
      var pool = [T.chordName(root, other), T.chordName(notes[1], type), T.chordName(notes[2], 'maj'), T.chordName(root, 'dom7')];
      return q({ id: 'gen-chfrom-' + root + type, type: 'mc', level: L.id,
        prompt: 'Which chord is spelled ' + notes.map(T.pretty).join(' – ') + '?',
        choices: U.shuffle(U.pickN(U.uniq(pool).filter(function (x) { return x !== ans; }), 3).concat([ans])), answer: ans,
        revealSound: { kind: 'arp', midis: chordMidis(root, type) },
        explain: ans + ' is ' + notes.map(T.pretty).join(' ') + ': root, ' + (type === 'maj' ? 'major' : 'minor') + ' 3rd, perfect 5th.' });
    },

    progressionChord: function (L) {
      var key = U.pick(T.MAJOR_KEYS), deg = U.pick([1, 4, 5]);
      var roman = { 1: 'I', 4: 'IV', 5: 'V' }[deg];
      var notes = T.scaleNotes(key, 'major'), ans = T.pretty(notes[deg - 1]);
      var pool = [1, 2, 3, 4, 5, 6].filter(function (d) { return d !== deg; }).map(function (d) { return T.pretty(notes[d - 1]); });
      return q({ id: 'gen-prog-' + key + deg, type: 'mc', level: L.id,
        prompt: 'In the key of ' + T.pretty(key) + ' major, what is the ' + roman + ' chord?',
        choices: U.shuffle(U.pickN(pool, 3).concat([ans])), answer: ans,
        explain: 'Count up the ' + T.pretty(key) + ' major scale (' + notes.map(T.pretty).join(' ') + '). I-IV-V = ' + [1, 4, 5].map(function (d) { return T.pretty(notes[d - 1]); }).join(', ') + '.' });
    },

    chordFill: function (L) {
      var type = U.pick(['maj', 'min']), root = U.pick(type === 'maj' ? ['C', 'G', 'D', 'F', 'A'] : ['A', 'E', 'D']);
      var notes = T.chordNotes(root, type), i = U.randInt(1, 2);
      var shown = notes.map(function (n, k) { return k === i ? '___' : T.pretty(n); }).join(', ');
      return q({ id: 'gen-chfill-' + root + type + i, type: 'fill', level: L.id,
        prompt: 'Spell ' + T.chordName(root, type) + ' (' + T.CHORDS[type].name + '): ' + shown,
        accept: [notes[i]], answerType: 'note', spelling: true, answer: T.pretty(notes[i]),
        revealSound: { kind: 'arp', midis: chordMidis(root, type) },
        explain: T.chordName(root, type) + ' = ' + notes.map(T.pretty).join(' ') + '.' });
    },

    tapChordTone: function (L) {
      var pick = U.pick([{ semis: 4, name: 'major 3rd' }, { semis: 3, name: 'minor 3rd' }, { semis: 7, name: '5th' }]);
      // tapInterval() passes the root fret, so a shape that would need a fret below 0 isn't taught.
      return tapInterval(L, pick.semis, pick.name, function (f) {
        if (pick.semis === 7) return 'Up one string, up two frets.';
        if (pick.semis === 4) return 'Up one string, back one fret.';
        return f >= 2 ? 'Up one string, back two frets (or 3 frets up the same string).' : '3 frets up the same string.';
      });
    },

    earMajorMinor: function (L) {
      var type = Math.random() < 0.5 ? 'maj' : 'min', root = U.pick(['C', 'D', 'E', 'F', 'G', 'A']);
      var ans = type === 'maj' ? 'Major (bright)' : 'Minor (dark)';
      return q({ id: 'gen-earmm', type: 'ear', level: L.id, prompt: 'Major or minor arpeggio?',
        sound: { kind: 'arp', midis: chordMidis(root, type) }, choices: ['Major (bright)', 'Minor (dark)'], answer: ans,
        explain: 'That was ' + T.chordName(root, type) + ': ' + T.chordNotes(root, type).map(T.pretty).join(' ') + '.' });
    }
  };

  function chordMidis(root, type) {
    var base = 36 + T.pc(root); // around C2
    if (base > 43) base -= 12;
    return T.CHORDS[type].semis.map(function (x) { return base + x; });
  }

  function tapInterval(L, semis, name, how) {
    for (var tries = 0; tries < 30; tries++) {
      var s = U.randInt(0, 2), f = U.randInt(Math.max(1, L.view[0]), Math.min(9, L.view[1] - 2)), m = T.midiAt(s, f);
      var targets = T.positionsOfMidi(m + semis, L.view[0], L.view[1]);
      if (targets.length) {
        return q({ id: 'gen-tapiv-' + semis + '-' + s + '-' + f, type: 'tap', level: L.id,
          prompt: 'Tap the ' + name + ' above this ' + T.labelOf(m), view: L.view,
          dots: [{ s: s, f: f, label: T.pretty(T.nameOf(m)), cls: 'root' }], targets: targets,
          answer: T.labelOf(m + semis), revealSound: { kind: 'seq', midis: [m, m + semis], gap: 0.6 },
          explain: 'The ' + name + ' above ' + T.labelOf(m) + ' is ' + T.labelOf(m + semis) + '. Shape: ' + (typeof how === 'function' ? how(f) : how) });
      }
    }
    return null;
  }

  FB.gen = FB.gen || {};
  FB.gen.GENERATORS = G;
  FB.gen.noteChoices = noteChoices;
})();
