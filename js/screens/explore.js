/* Flash Bass - screens/explore.js
 * Fretboard Explorer: tap any spot to hear it, show note names, and light up
 * a note, scale or chord across frets 0-12. A free-play reference, no scoring.
 *
 * Optional guided lesson "Learn the shapes" (R, 3 vs ♭3, 7 vs ♭7, maj7 / 7 / m7).
 * Open it with #/explore?lesson=shapes. The router drops the ?query when it picks the
 * screen, so Explorer reads location.hash itself. The lesson has no score and saves nothing.
 * Every spelling, interval, fret position and sound comes from FB.theory.
 */
(function () {
  'use strict';
  var FB = window.FB, U = FB.util, el = U.el, T = FB.theory;

  // One name per pitch (no A♯ and B♭ twice). Sharp keys (C♯, F♯) and flat keys (E♭, A♭, B♭).
  var ROOTS = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];

  // ---- "Learn the shapes" lesson: data (pure, tested in tests/tests.js) ----
  var LESSON_HASH = '#/explore?lesson=shapes';
  function wantsLesson() { return /\?(?:.*&)?lesson=shapes(?:&|$)/.test(location.hash || ''); }

  // Distance from the root in half steps, taken from the chord table (not typed by hand).
  var SEMIS = {
    R: 0,
    '3': T.CHORDS.maj.semis[1],
    b3: T.CHORDS.min.semis[1],
    '5': T.CHORDS.maj.semis[2],
    '7': T.CHORDS.maj7.semis[3],
    b7: T.CHORDS.dom7.semis[3]
  };
  var LESSON_CHORDS = ['maj7', 'dom7', 'min7'];
  var CHORD_FEEL = { maj7: 'soft and dreamy', dom7: 'bluesy, wants to move on', min7: 'mellow and smooth' };

  function degLabel(key) { return key.replace('b', '♭'); }
  function degreeOf(semis) {
    var keys = Object.keys(SEMIS);
    for (var i = 0; i < keys.length; i++) if (SEMIS[keys[i]] === T.mod12(semis)) return keys[i];
    return null;
  }

  /** "E♯ (same fret as F)" for spellings a beginner won't recognise; the plain name otherwise. */
  function friendly(name) {
    var odd = /^(E#|B#|Cb|Fb)$/.test(name) || /(##|bb)$/.test(name.slice(1));
    return T.pretty(name) + (odd ? ' (same fret as ' + T.pretty(T.nameOf(T.pc(name))) + ')' : '');
  }

  /** Root spot: E or A string, frets 2-10, lowest fret first, so every shape fits on frets 0-12. */
  function rootSpot(rootName) {
    var spots = T.positions(T.pc(rootName), 2, 10).filter(function (p) { return p.s <= 1; });
    spots.sort(function (a, b) { return a.f - b.f || a.s - b.s; });
    return spots[0];
  }

  /** Closest playable spot for an exact pitch: few frets away, and a nearby string beats a long stretch. */
  function nearest(midi, from) {
    var best = null, bestCost = Infinity;
    T.positionsOfMidi(midi, 0, 12).forEach(function (p) {
      var cost = Math.abs(p.f - from.f) + (p.s === from.s ? 1.5 : 0);
      if (cost < bestCost) { best = p; bestCost = cost; }
    });
    return best;
  }

  function countWord(n, word) {
    return (['zero', 'one', 'two', 'three', 'four', 'five'][n] || String(n)) + ' ' + word + (n === 1 ? '' : 's');
  }

  /** How to move from one spot to another, e.g. "up one string, back one fret". Up = toward the G string. */
  function moveText(from, to) {
    var ds = to.s - from.s, df = to.f - from.f, parts = [];
    if (ds) parts.push((ds > 0 ? 'up ' : 'down ') + countWord(Math.abs(ds), 'string'));
    if (df) parts.push((df > 0 ? 'up ' : 'back ') + countWord(Math.abs(df), 'fret'));
    else if (ds) parts.push('same fret');
    return parts.join(', ');
  }

  /**
   * Everything the lesson shows for one root: each tone's spelling, spot and pitch, the fret
   * window to draw, and the three seventh chords.
   */
  function plan(rootName) {
    var spot = rootSpot(rootName), rootMidi = T.midiAt(spot.s, spot.f);
    var maj7 = T.chordNotes(rootName, 'maj7'), min7 = T.chordNotes(rootName, 'min7');
    var names = { R: maj7[0], '3': maj7[1], '5': maj7[2], '7': maj7[3], b3: min7[1], b7: min7[3] };
    var tones = {};
    Object.keys(SEMIS).forEach(function (k) {
      var p = k === 'R' ? spot : nearest(rootMidi + SEMIS[k], spot);
      tones[k] = { key: k, label: degLabel(k), name: names[k], semis: SEMIS[k], s: p.s, f: p.f, midi: T.midiAt(p.s, p.f) };
    });
    var frets = Object.keys(tones).map(function (k) { return tones[k].f; });
    var chords = LESSON_CHORDS.map(function (key) {
      var degrees = T.CHORDS[key].semis.map(degreeOf);
      return { key: key, name: T.chordName(rootName, key), type: T.CHORDS[key].name, notes: T.chordNotes(rootName, key),
        degrees: degrees, midis: degrees.map(function (d) { return tones[d].midi; }), feel: CHORD_FEEL[key] };
    });
    return { root: rootName, spot: spot, tones: tones, chords: chords,
      lo: Math.min.apply(null, frets), hi: Math.max.apply(null, frets) };
  }

  /** Board dots for some tones. Root is orange; the "lowered" tones (♭3, ♭7) are teal. */
  function lessonDots(P, keys) {
    return keys.map(function (k) {
      var t = P.tones[k];
      return { s: t.s, f: t.f, label: t.label, cls: k === 'R' ? 'root' : (k.charAt(0) === 'b' ? 'hint' : '') };
    });
  }

  /** The lesson's steps for one root. demo = what "Play again" plays. */
  function lessonSteps(P) {
    var t = P.tones, R = t.R, low = function (s) { return s.toLowerCase(); };
    function arp(keys) { return { kind: 'arp', midis: keys.map(function (k) { return t[k].midi; }), gap: 0.5 }; }
    function seq(keys) { return { kind: 'seq', midis: keys.map(function (k) { return t[k].midi; }), gap: 0.55 }; }
    return [
      { title: 'R is the root', keys: ['R'], demo: { kind: 'note', midi: R.midi },
        text: 'R stands for root: the note a chord is named after. Your root is ' + friendly(R.name) + ' on the ' +
          T.STRINGS[R.s].name + ' string, fret ' + R.f + ' (the orange dot). Every shape in this lesson starts from it.',
        plays: [{ label: '▶ Play R', spec: { kind: 'note', midi: R.midi } }] },
      { title: '3 and ♭3: one fret apart', keys: ['R', '3', 'b3'], demo: seq(['R', '3', 'R', 'b3']),
        text: 'The 3 (a ' + low(T.intervalName(t['3'].semis)) + ') is ' + friendly(t['3'].name) + ': from R go ' + moveText(R, t['3']) +
          '. Move it back one more fret and you get ♭3 (say "flat three", a ' + low(T.intervalName(t.b3.semis)) + '): ' + friendly(t.b3.name) +
          '. The ♭ means one fret lower. 3 sounds bright (major), ♭3 sounds dark (minor).',
        plays: [{ label: '▶ R then 3 (bright)', spec: arp(['R', '3']) }, { label: '▶ R then ♭3 (dark)', spec: arp(['R', 'b3']) }] },
      { title: '7 and ♭7: one fret apart', keys: ['R', '7', 'b7'], demo: seq(['R', '7', 'R', 'b7']),
        text: 'The 7 (a ' + low(T.intervalName(t['7'].semis)) + ') is ' + friendly(t['7'].name) + ': from R go ' + moveText(R, t['7']) +
          '. One fret lower is ♭7 (a ' + low(T.intervalName(t.b7.semis)) + '): ' + friendly(t.b7.name) + ', ' + moveText(R, t.b7) +
          '. 7 sounds tense and dreamy, ♭7 sounds bluesy.',
        plays: [{ label: '▶ R then 7 (dreamy)', spec: arp(['R', '7']) }, { label: '▶ R then ♭7 (bluesy)', spec: arp(['R', 'b7']) }] },
      { title: 'Three seventh chords', chords: true,
        text: 'A seventh chord is R, 3rd, 5th and 7th. Each chord here changes just one note from the one before it. Tap a chord to see and hear it.' }
    ];
  }

  /** "From Amaj7 to A7, the 7 drops one fret to ♭7." Computed by comparing the two chords. */
  function changeText(a, b) {
    for (var i = 0; i < a.degrees.length; i++) {
      if (a.degrees[i] !== b.degrees[i]) {
        return 'From ' + a.name + ' to ' + b.name + ', the ' + degLabel(a.degrees[i]) + ' drops one fret to ' + degLabel(b.degrees[i]) + '.';
      }
    }
    return '';
  }

  /** The lesson panel. onExit runs after the player taps Exit or Done. */
  function shapesLesson(startRoot, onExit) {
    var L = { root: ROOTS.indexOf(startRoot) >= 0 ? startRoot : 'A', step: 0, chord: LESSON_CHORDS[0] };
    var box = el('section', { class: 'card-box shapes-lesson', 'aria-label': 'Learn the shapes lesson' });
    var gridRow = 'display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-top:12px';
    var tight = 'padding:10px 6px;white-space:nowrap'; // three buttons side by side at 375px

    function play(spec) { if (spec) FB.audio.play(spec); }

    function go(step, withSound) {
      L.step = Math.max(0, Math.min(step, 3));
      draw();
      if (withSound) play(current().demo);
      var top = box.getBoundingClientRect().top;
      if (top < 0 && box.scrollIntoView) box.scrollIntoView({ block: 'start', behavior: 'smooth' });
    }

    function current() {
      var P = plan(L.root), st = lessonSteps(P)[L.step];
      if (st.chords) {
        var ch = P.chords[LESSON_CHORDS.indexOf(L.chord)];
        st.keys = ch.degrees;
        st.demo = { kind: 'arp', midis: ch.midis, gap: 0.4 };
      }
      return st;
    }

    function exit() { FB.audio.stop(); if (onExit) onExit(); }

    function draw() {
      var P = plan(L.root), st = current();
      var rootSel = el('select', { 'aria-label': 'Lesson root', onchange: function () { L.root = rootSel.value; draw(); play(current().demo); } });
      ROOTS.forEach(function (r) { rootSel.appendChild(el('option', { value: r, text: T.pretty(r), selected: r === L.root })); });

      var board = FB.svg.fretboard({ lo: P.lo, hi: P.hi, dots: lessonDots(P, st.keys) });
      board.setAttribute('aria-label', 'Fretboard showing ' + st.keys.map(degLabel).join(', '));

      var keyLine = st.keys.map(function (k) { return degLabel(k) + ' = ' + friendly(P.tones[k].name); }).join(' · ');

      var extra;
      if (st.chords) {
        extra = el('div', { class: 'choices long' });
        P.chords.forEach(function (ch, i) {
          extra.appendChild(el('button', { class: 'choice' + (ch.key === L.chord ? ' right' : ''), type: 'button', 'aria-pressed': String(ch.key === L.chord),
            onclick: function () { L.chord = ch.key; draw(); play(current().demo); } },
            el('span', {},
              el('strong', { text: ch.name + ' (' + ch.type + ')' }),
              el('span', { class: 'muted small', style: 'display:block;font-weight:400',
                text: ch.degrees.map(degLabel).join(' ') + ' = ' + ch.notes.map(T.pretty).join(' ') + '. Sounds ' + ch.feel + '.' + (i ? ' ' + changeText(P.chords[i - 1], ch) : '') }))));
        });
      } else {
        extra = el('div', { class: 'btn-col' });
        st.plays.forEach(function (p) { extra.appendChild(el('button', { class: 'btn ghost', type: 'button', text: p.label, onclick: function () { play(p.spec); } })); });
      }

      var last = L.step === 3;
      U.clear(box).appendChild(el('div', {},
        el('div', { class: 'row-wrap' },
          el('h2', { class: 'section-title', style: 'margin:0', text: 'Shapes · step ' + (L.step + 1) + ' of 4' }),
          el('button', { class: 'btn ghost', type: 'button', text: '✕ Exit', 'aria-label': 'Exit the lesson', onclick: exit })),
        el('label', { class: 'field' }, el('span', { text: 'Root · the starting note for each shape' }), rootSel),
        el('div', { 'aria-live': 'polite' },
          el('h3', { class: 'q-prompt', text: st.title }),
          el('p', { text: st.text })),
        el('div', { class: 'visual visual-fretboard lesson-board' }, board),
        el('p', { class: 'muted small', text: keyLine }),
        FB.audio.isOn() ? null : el('p', { class: 'muted small', text: '🔇 Sound is off in Settings. The dots still show every shape.' }),
        extra,
        el('div', { style: gridRow },
          el('button', { class: 'btn ghost', type: 'button', style: tight, text: '← Back', disabled: L.step === 0, onclick: function () { go(L.step - 1, true); } }),
          el('button', { class: 'btn ghost', type: 'button', style: tight, text: '▶ Again', 'aria-label': 'Play again', onclick: function () { play(current().demo); } }),
          last ? el('button', { class: 'btn primary', type: 'button', style: tight, text: 'Done ✓', onclick: exit })
            : el('button', { class: 'btn primary', type: 'button', style: tight, text: 'Next →', onclick: function () { go(L.step + 1, true); } })),
        last ? el('button', { class: 'btn ghost', type: 'button', style: 'width:100%;margin-top:8px', text: '↺ Try another root', onclick: function () { go(0, false); } }) : null));
    }

    draw();
    return box;
  }

  FB.screens.explore = function (root) {
    var state = { names: FB.store.settings().showNoteNames, show: 'none', rootNote: 'A', scale: 'minorPent', chord: 'maj' };
    var info = el('p', { class: 'explore-info', 'aria-live': 'polite', text: 'Tap any spot on the neck to hear it.' });
    var boardWrap = el('div', { class: 'visual visual-fretboard wide explore-board' });
    var board;

    function draw() {
      board = FB.svg.fretboard({ lo: 0, hi: 12, showNames: state.names, dots: dots(), onTap: function (s, f) {
        var m = T.midiAt(s, f);
        FB.audio.playNote(m);
        info.textContent = T.STRINGS[s].name + ' string, ' + (f === 0 ? 'open' : 'fret ' + f) + ': ' + T.labelOf(m);
        flash(s, f);
      } });
      U.clear(boardWrap).appendChild(board);
    }

    function flash(s, f) {
      var d = dots().concat([{ s: s, f: f, label: T.pretty(T.nameOf(T.midiAt(s, f))), cls: 'hint' }]);
      board.setDots(d);
      clearTimeout(flash.t);
      flash.t = setTimeout(function () { board.setDots(dots()); }, 900);
    }

    /** Dots for the chosen overlay. Root notes get the 'root' colour. */
    function dots() {
      if (state.show === 'none') return [];
      var rootPc = T.pc(state.rootNote), spelled, semis;
      if (state.show === 'note') { spelled = [state.rootNote]; semis = [0]; }
      else if (state.show === 'scale') { spelled = T.scaleNotes(state.rootNote, state.scale); semis = T.SCALES[state.scale].semis; }
      else { spelled = T.chordNotes(state.rootNote, state.chord); semis = T.CHORDS[state.chord].semis; }
      var out = [];
      semis.forEach(function (iv, k) {
        T.positions(rootPc + iv, 0, 12).forEach(function (p) {
          out.push({ s: p.s, f: p.f, label: T.pretty(spelled[k]), cls: iv === 0 ? 'root' : '' });
        });
      });
      return out;
    }

    // Keep a single choice for the dots. Changing it only redraws the relevant
    // fields and dots, so the player's position on the neck stays put.
    var fields = el('div', { class: 'explore-fields' });
    var legend = el('p', { class: 'muted small legend', 'aria-live': 'polite' });

    function select(key, label, help, options) {
      var hint = 'explore-' + key + '-hint';
      var sel = el('select', { 'aria-label': label, 'aria-describedby': hint, onchange: function () {
        state[key] = sel.value;
        refresh();
      } });
      options.forEach(function (o) {
        sel.appendChild(el('option', { value: o[0], text: o[1], selected: o[0] === state[key] }));
      });
      fields.appendChild(el('label', { class: 'field' },
        el('strong', { text: label }), sel, el('span', { id: hint, text: help })));
    }

    function showFields() {
      U.clear(fields);
      if (state.show === 'none') return;
      var single = state.show === 'note';
      select('rootNote', single ? 'Note' : 'Root', single ? 'Find this note on every string.' : 'The starting note, marked in orange.',
        ROOTS.map(function (r) { return [r, T.pretty(r)]; }));
      if (state.show === 'scale') {
        select('scale', 'Scale', 'Pick a pattern to play up from the root.',
          Object.keys(T.SCALES).map(function (k) { return [k, T.SCALES[k].name]; }));
      } else if (state.show === 'chord') {
        select('chord', 'Chord', 'Pick the notes that sound together.',
          Object.keys(T.CHORDS).map(function (k) { return [k, T.CHORDS[k].name]; }));
      }
    }

    function refresh() {
      FB.audio.stop();
      clearTimeout(flash.t);
      board.setDots(dots());
      playBtn.hidden = state.show === 'none';
      if (state.show === 'none') { legend.textContent = ''; return; }
      if (state.show === 'note') {
        legend.textContent = 'Play it to hear ' + T.pretty(state.rootNote) + ' in two octaves.';
        return;
      }
      var scale = state.show === 'scale';
      var notes = scale ? T.scaleNotes(state.rootNote, state.scale) : T.chordNotes(state.rootNote, state.chord);
      var name = scale ? T.pretty(state.rootNote) + ' ' + T.SCALES[state.scale].name : T.chordName(state.rootNote, state.chord);
      legend.textContent = name + ' · ' + notes.map(T.pretty).join(' ') + '. Play it to hear the notes one at a time.';
    }

    var options = el('div', { class: 'explore-options' });
    [['none', 'No dots'], ['note', 'One note'], ['scale', 'Scale'], ['chord', 'Chord']].forEach(function (option) {
      var input = el('input', { type: 'radio', name: 'explore-show', value: option[0], checked: state.show === option[0],
        onchange: function () {
          state.show = input.value;
          showFields();
          refresh();
        } });
      options.appendChild(el('label', {}, input, el('span', { text: option[1] })));
    });
    var controls = el('div', { class: 'explore-controls' },
      el('fieldset', {}, el('legend', { text: 'What should the dots show?' }), options), fields);

    var namesToggle = el('label', { class: 'toggle' },
      el('input', { type: 'checkbox', checked: state.names, onchange: function (e) { state.names = e.target.checked; FB.store.setSetting('showNoteNames', state.names); board.showNames(state.names); } }),
      el('span', { text: 'Show all note names' }));

    var playBtn = el('button', { class: 'btn ghost small', type: 'button', text: '▶ Play it', onclick: function () {
      if (state.show === 'none') return;
      var openE = T.midiAt(0, 0);
      var base = openE + T.mod12(T.pc(state.rootNote) - openE); // lowest root on the E string
      var semis = state.show === 'note' ? [0, 12] : state.show === 'scale' ? T.SCALES[state.scale].semis.concat([12]) : T.CHORDS[state.chord].semis.concat([12]);
      FB.audio.playSeq(semis.map(function (x) { return base + x; }), 0.38);
    } });

    // Lesson slot: a small "Learn the shapes" button, or the lesson itself when the URL asks for it.
    var lessonSlot = el('div', { class: 'lesson-slot' });
    var opener = el('a', { class: 'btn ghost', href: LESSON_HASH, style: 'width:100%', text: '🎓 Learn the shapes: R, ♭3, ♭7 and 7th chords' });
    function closeLesson() {
      U.clear(lessonSlot).appendChild(opener);
      if (wantsLesson()) location.hash = '#/explore'; // the router then redraws plain Explorer
    }
    if (wantsLesson()) lessonSlot.appendChild(shapesLesson(state.rootNote, closeLesson));
    else lessonSlot.appendChild(opener);

    U.clear(root).appendChild(el('div', { class: 'screen explore' },
      el('header', { class: 'page-head' }, el('h1', { text: '🔍 Fretboard Explorer' }), el('p', { class: 'muted', text: 'Frets 0 to 12. Scroll sideways on a phone.' })),
      lessonSlot,
      boardWrap, info, el('div', { class: 'row-wrap' }, namesToggle, playBtn), controls, legend));
    draw();
    showFields();
    refresh();
  };

  // For tests and for other screens that link here (e.g. a level page): FB.screens.explore.shapes.HASH.
  FB.screens.explore.shapes = { HASH: LESSON_HASH, ROOTS: ROOTS, STEPS: 4, plan: plan, steps: lessonSteps, wantsLesson: wantsLesson };
})();
