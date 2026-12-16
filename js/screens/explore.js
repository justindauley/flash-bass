/* Flash Bass - screens/explore.js
 * Fretboard Explorer: tap any spot to hear it, show note names, and light up
 * a note, scale or chord across frets 0-12. A free-play reference, no scoring.
 */
(function () {
  'use strict';
  var FB = window.FB, U = FB.util, el = U.el, T = FB.theory;

  var ROOTS = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];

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

    function select(label, options, value, onChange) {
      var sel = el('select', { 'aria-label': label, onchange: function () { onChange(sel.value); draw(); updateLegend(); } });
      options.forEach(function (o) { sel.appendChild(el('option', { value: o[0], text: o[1], selected: o[0] === value })); });
      return el('label', { class: 'field' }, el('span', { text: label }), sel);
    }

    var legend = el('p', { class: 'muted small legend' });
    function updateLegend() {
      if (state.show === 'none') { legend.textContent = ''; return; }
      var notes = state.show === 'note' ? [state.rootNote] : state.show === 'scale' ? T.scaleNotes(state.rootNote, state.scale) : T.chordNotes(state.rootNote, state.chord);
      var name = state.show === 'note' ? 'every ' + T.pretty(state.rootNote)
        : state.show === 'scale' ? T.pretty(state.rootNote) + ' ' + T.SCALES[state.scale].name
        : T.chordName(state.rootNote, state.chord) + ' (' + T.CHORDS[state.chord].name + ')';
      legend.textContent = 'Showing ' + name + ': ' + notes.map(T.pretty).join(' ') + '. Orange = root. Tap the play button to hear it.';
    }

    var controls = el('div', { class: 'explore-controls' },
      select('Show', [['none', 'Nothing'], ['note', 'One note'], ['scale', 'A scale'], ['chord', 'A chord']], state.show, function (v) { state.show = v; }),
      select('Root', ROOTS.map(function (r) { return [r, T.pretty(r)]; }), state.rootNote, function (v) { state.rootNote = v; }),
      select('Scale', Object.keys(T.SCALES).map(function (k) { return [k, T.SCALES[k].name]; }), state.scale, function (v) { state.scale = v; state.show = 'scale'; syncShow(); }),
      select('Chord', Object.keys(T.CHORDS).map(function (k) { return [k, T.CHORDS[k].name]; }), state.chord, function (v) { state.chord = v; state.show = 'chord'; syncShow(); }));

    function syncShow() { controls.querySelector('select').value = state.show; }

    var namesToggle = el('label', { class: 'toggle' },
      el('input', { type: 'checkbox', checked: state.names, onchange: function (e) { state.names = e.target.checked; FB.store.setSetting('showNoteNames', state.names); board.showNames(state.names); } }),
      el('span', { text: 'Show all note names' }));

    var playBtn = el('button', { class: 'btn ghost small', type: 'button', text: '▶ Play it', onclick: function () {
      if (state.show === 'none') return;
      var base = 28 + T.mod12(T.pc(state.rootNote) - 4); // lowest root on the E string
      var semis = state.show === 'note' ? [0, 12] : state.show === 'scale' ? T.SCALES[state.scale].semis.concat([12]) : T.CHORDS[state.chord].semis.concat([12]);
      FB.audio.playSeq(semis.map(function (x) { return base + x; }), 0.38);
    } });

    U.clear(root).appendChild(el('div', { class: 'screen explore' },
      el('header', { class: 'page-head' }, el('h1', { text: '🔍 Fretboard Explorer' }), el('p', { class: 'muted', text: 'Frets 0 to 12. Scroll sideways on a phone.' })),
      boardWrap, info, el('div', { class: 'row-wrap' }, namesToggle, playBtn), controls, legend));
    draw();
    updateLegend();
  };
})();
