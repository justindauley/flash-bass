/* Flash Bass - tests.js
 * Plain-browser test runner (no installs). Open tests/index.html.
 * Checks: theory math, every authored card, every generator (many random runs),
 * every session builder, and the fill-in answer checker.
 * Result: document.title = "PASS (n checks)" or "FAIL (k of n)"; details in the list.
 */
(function () {
  'use strict';
  var FB = window.FB, T = FB.theory;
  var total = 0, failed = 0, fails = [];
  var out = document.getElementById('out');

  function ok(cond, msg) {
    total++;
    if (!cond) { failed++; fails.push(msg); }
  }
  function eq(a, b, msg) { ok(JSON.stringify(a) === JSON.stringify(b), msg + ' | got ' + JSON.stringify(a) + ' expected ' + JSON.stringify(b)); }
  function section(name, fn) {
    var before = failed, t0 = total;
    try { fn(); } catch (e) { failed++; total++; fails.push(name + ' threw: ' + e.message); console.error(e); }
    var li = document.createElement('li');
    li.className = failed > before ? 'fail' : 'pass';
    li.textContent = (failed > before ? 'FAIL ' : 'ok   ') + name + ' (' + (total - t0) + ' checks)';
    out.appendChild(li);
  }

  // ---------------- Theory ----------------
  section('theory: open strings and frets', function () {
    eq([0, 1, 2, 3].map(function (s) { return T.nameOf(T.midiAt(s, 0)); }), ['E', 'A', 'D', 'G'], 'open strings');
    eq(T.nameOf(T.midiAt(0, 3)), 'G', 'E string fret 3');
    eq(T.nameOf(T.midiAt(1, 3)), 'C', 'A string fret 3');
    eq(T.nameOf(T.midiAt(2, 2)), 'E', 'D string fret 2');
    eq(T.nameOf(T.midiAt(3, 5)), 'C', 'G string fret 5');
    eq(T.nameOf(T.midiAt(0, 12)), 'E', 'E string fret 12');
    eq(T.nameOf(T.midiAt(1, 1)), 'A#', 'A string fret 1');
    ok(Math.abs(T.freq(28) - 41.2) < 0.05, 'low E is about 41.2 Hz');
    eq(T.midiAt(0, 5), T.midiAt(1, 0), 'E fret 5 = open A (tuning check)');
    eq(T.midiAt(1, 5), T.midiAt(2, 0), 'A fret 5 = open D');
    eq(T.midiAt(2, 5), T.midiAt(3, 0), 'D fret 5 = open G');
  });

  section('theory: spelling of scales and chords', function () {
    eq(T.scaleNotes('C', 'major'), ['C', 'D', 'E', 'F', 'G', 'A', 'B'], 'C major');
    eq(T.scaleNotes('F', 'major'), ['F', 'G', 'A', 'Bb', 'C', 'D', 'E'], 'F major');
    eq(T.scaleNotes('D', 'major'), ['D', 'E', 'F#', 'G', 'A', 'B', 'C#'], 'D major');
    eq(T.scaleNotes('E', 'major'), ['E', 'F#', 'G#', 'A', 'B', 'C#', 'D#'], 'E major');
    eq(T.scaleNotes('Eb', 'major'), ['Eb', 'F', 'G', 'Ab', 'Bb', 'C', 'D'], 'Eb major');
    eq(T.scaleNotes('Bb', 'major'), ['Bb', 'C', 'D', 'Eb', 'F', 'G', 'A'], 'Bb major');
    eq(T.scaleNotes('A', 'minor'), ['A', 'B', 'C', 'D', 'E', 'F', 'G'], 'A natural minor');
    eq(T.scaleNotes('A', 'minorPent'), ['A', 'C', 'D', 'E', 'G'], 'A minor pentatonic');
    eq(T.scaleNotes('E', 'minorPent'), ['E', 'G', 'A', 'B', 'D'], 'E minor pentatonic');
    eq(T.scaleNotes('C', 'majorPent'), ['C', 'D', 'E', 'G', 'A'], 'C major pentatonic');
    eq(T.chordNotes('C', 'maj'), ['C', 'E', 'G'], 'C major chord');
    eq(T.chordNotes('A', 'min'), ['A', 'C', 'E'], 'A minor chord');
    eq(T.chordNotes('G', 'dom7'), ['G', 'B', 'D', 'F'], 'G7');
    eq(T.chordNotes('Bb', 'maj'), ['Bb', 'D', 'F'], 'Bb major');
    eq(T.chordNotes('B', 'min7'), ['B', 'D', 'F#', 'A'], 'Bm7');
    eq(T.chordNotes('F', 'maj7'), ['F', 'A', 'C', 'E'], 'Fmaj7');
    eq(T.chordNotes('Eb', 'dom7'), ['Eb', 'G', 'Bb', 'Db'], 'Eb7');
    eq([1, 4, 5].map(function (d) { return T.degreeRoot('G', d); }), ['G', 'C', 'D'], 'I IV V in G');
    // Every generated scale/chord must be a real scale: semitone pattern matches the formula.
    T.MAJOR_KEYS.concat(T.MINOR_KEYS).forEach(function (k) {
      Object.keys(T.SCALES).forEach(function (sc) {
        var notes = T.scaleNotes(k, sc);
        notes.forEach(function (n, i) { eq(T.mod12(T.pc(n) - T.pc(k)), T.SCALES[sc].semis[i], k + ' ' + sc + ' degree ' + (i + 1)); });
      });
      Object.keys(T.CHORDS).forEach(function (ch) {
        T.chordNotes(k, ch).forEach(function (n, i) { eq(T.mod12(T.pc(n) - T.pc(k)), T.CHORDS[ch].semis[i], k + ch + ' tone ' + i); });
      });
    });
  });

  section('theory: input parsing and labels', function () {
    eq(T.parseNote('g'), 'G', 'lowercase');
    eq(T.parseNote('F#'), 'F#', 'sharp');
    eq(T.parseNote('bb'), 'Bb', 'b flat as bb');
    eq(T.parseNote('B flat'), 'Bb', 'words flat');
    eq(T.parseNote('c sharp'), 'C#', 'words sharp');
    eq(T.parseNote('A♯'), 'A#', 'unicode sharp');
    eq(T.parseNote('H'), null, 'invalid letter');
    eq(T.parseNote(''), null, 'empty');
    ok(T.sameNote('A#', 'Bb'), 'enharmonic A#=Bb');
    eq(T.labelOf(10), 'A♯/B♭', 'label for 10');
    eq(T.intervalName(7), 'Perfect 5th', 'interval 7');
    eq(T.positions(T.pc('C'), 0, 5).length, 2, 'C appears twice in frets 0-5');
  });

  // ---------------- Content ----------------
  var DECKS = ['parts', 'basics', 'technique', 'theory', 'rhythm', 'gear', 'history'];
  section('content: every card is well formed', function () {
    var ids = {};
    FB.content.cards.forEach(function (c) {
      var tag = 'card ' + c.id + ': ';
      ok(!ids[c.id], tag + 'duplicate id');
      ids[c.id] = true;
      ok(/^[a-z]+-[A-Za-z0-9-]+$/.test(c.id), tag + 'id format');
      ok(c.level >= 1 && c.level <= 5, tag + 'level 1-5');
      ok(DECKS.indexOf(c.deck) >= 0, tag + 'deck');
      ok(c.kind === 'term' || c.kind === 'qa', tag + 'kind');
      ok(c.front && c.short && c.back, tag + 'front/short/back');
      ok(String(c.short).length <= 50, tag + 'short is too long (' + c.short.length + ')');
      if (c.kind === 'qa' && c.wrong) {
        ok(c.wrong.length >= 3, tag + 'needs 3+ wrong answers');
        ok(c.wrong.indexOf(c.short) < 0, tag + 'wrong includes the answer');
      }
      if (c.fill) {
        ok(c.fill.text.indexOf('___') >= 0, tag + 'fill text needs ___');
        ok(c.fill.answers && c.fill.answers.length, tag + 'fill answers');
      }
      if (c.visual) ok(!!FB.visual.render(c.visual), tag + 'visual renders');
    });
    ok(FB.content.cards.length >= 100, 'at least 100 cards (' + FB.content.cards.length + ')');
  });

  section('content: every level has enough material', function () {
    FB.content.levels.forEach(function (L) {
      var here = FB.gen.cardsAt(L.id);
      ok(here.length >= 8, 'level ' + L.id + ' has 8+ cards (' + here.length + ')');
      ['mc', 'fill', 'tap', 'ear'].forEach(function (m) {
        (L.gen[m] || []).forEach(function (g) { ok(typeof FB.gen.GENERATORS[g] === 'function', 'level ' + L.id + ' generator exists: ' + g); });
      });
    });
  });

  // ---------------- Generators ----------------
  section('generators: 300 random runs each, answers always valid', function () {
    var fillCheck = FB.modes.fill.check;
    FB.content.levels.forEach(function (L) {
      ['mc', 'fill', 'tap', 'ear'].forEach(function (m) {
        (L.gen[m] || []).forEach(function (g) {
          var nulls = 0;
          for (var i = 0; i < 300; i++) {
            var q = FB.gen.GENERATORS[g](L);
            if (!q) { nulls++; continue; }
            var tag = 'L' + L.id + ' ' + g + ' [' + q.prompt + (q.sub ? ' / ' + q.sub : '') + ']: ';
            ok(q.id && q.type && q.prompt, tag + 'id/type/prompt');
            ok(!/undefined|NaN|null/.test(q.prompt + ' ' + (q.sub || '') + ' ' + (q.explain || '')), tag + 'no undefined text');
            if (q.type === 'mc' || q.type === 'ear') {
              ok(q.choices.indexOf(q.answer) >= 0, tag + 'answer in choices ' + JSON.stringify(q.choices) + ' ans ' + q.answer);
              ok(q.choices.length >= 2 && q.choices.length <= 4, tag + 'choice count');
              ok(new Set(q.choices).size === q.choices.length, tag + 'unique choices ' + JSON.stringify(q.choices));
              q.choices.forEach(function (c) { ok(c !== undefined && c !== null && String(c).length, tag + 'empty choice'); });
            }
            if (q.type === 'fill') ok(fillCheck(q, q.accept[0]) === 'exact', tag + 'own answer accepted');
            if (q.type === 'tap') {
              ok(q.targets.length > 0, tag + 'has targets');
              q.targets.forEach(function (t) {
                ok(t.f >= q.view[0] && t.f <= q.view[1], tag + 'target on screen');
                ok(T.labelOf(T.midiAt(t.s, t.f)) === q.answer, tag + 'target note matches answer');
              });
            }
            if (q.visual) ok(!!FB.visual.render(q.visual), tag + 'visual renders');
          }
          ok(nulls < 30, 'L' + L.id + ' ' + g + ' rarely fails to make a question (' + nulls + '/300)');
        });
      });
    });
  });

  section('generators: note choices never repeat a pitch', function () {
    for (var p = 0; p < 12; p++) {
      for (var i = 0; i < 50; i++) {
        var ch = FB.gen.noteChoices(p);
        eq(ch.length, 4, 'four choices');
        ok(ch.indexOf(T.labelOf(p)) >= 0, 'contains answer');
        ok(new Set(ch).size === 4, 'unique');
      }
    }
  });

  section('builder: every mode builds for every level', function () {
    var modes = ['flash', 'mc', 'match', 'fill', 'tap', 'ear', 'test', 'mix'];
    FB.content.levels.forEach(function (L) {
      modes.forEach(function (m) {
        for (var run = 0; run < 15; run++) {
          var qs = FB.gen.build(m, L.id);
          ok(qs.length > 0, 'L' + L.id + ' ' + m + ' not empty');
          qs.forEach(function (q) {
            var tag = 'L' + L.id + ' ' + m + ' ' + q.id + ': ';
            ok(!!FB.modes[q.type], tag + 'has a renderer for ' + q.type);
            if (q.type === 'mc' || q.type === 'ear') ok(q.choices.indexOf(q.answer) >= 0, tag + 'answer in choices');
            if (q.type === 'match') {
              ok(q.pairs.length >= 3, tag + 'board has 3+ pairs');
              ok(new Set(q.pairs.map(function (p) { return p.right; })).size === q.pairs.length, tag + 'unique right side');
              ok(new Set(q.pairs.map(function (p) { return p.left; })).size === q.pairs.length, tag + 'unique left side');
            }
          });
          if (m === 'test') ok(qs.length === L.test.count, 'L' + L.id + ' test has ' + L.test.count + ' questions (got ' + qs.length + ')');
        }
      });
    });
  });

  section('fill checker: forgiving but correct', function () {
    var c = FB.modes.fill.check;
    var noteQ = { answerType: 'note', accept: ['A#', 'Bb'] };
    eq(c(noteQ, 'bb'), 'exact', 'bb for A#');
    eq(c(noteQ, 'A sharp'), 'exact', 'A sharp');
    eq(c(noteQ, 'B'), false, 'B is wrong');
    var textQ = { answerType: 'text', accept: ['headstock', 'head'] };
    eq(c(textQ, 'Headstock.'), 'exact', 'case and punctuation');
    eq(c(textQ, 'headstok'), 'typo', 'one typo allowed');
    eq(c(textQ, 'neck'), false, 'wrong word');
    eq(c({ answerType: 'text', accept: ['nut'] }, 'nit'), false, 'no typo allowance for short words');
    eq(c({ answerType: 'letter', accept: ['D'] }, 'd'), 'exact', 'letter');
  });

  // ---------------- Render smoke test ----------------
  section('modes: every question type renders without errors', function () {
    var api = { answer: function () {}, rate: function () {}, play: function () {} };
    FB.content.levels.forEach(function (L) {
      ['flash', 'mc', 'match', 'fill', 'tap', 'ear'].forEach(function (m) {
        FB.gen.build(m, L.id).forEach(function (q) {
          var mount = document.createElement('div');
          FB.modes[q.type].render(q, mount, api);
          ok(mount.childNodes.length > 0, 'L' + L.id + ' ' + q.type + ' ' + q.id + ' rendered');
        });
      });
    });
    FB.modes._common.bindKeys(null);
  });

  // ---------------- Audio tuning ----------------
  section('audio: synthesized notes are in tune (within 5 cents)', function () {
    if (!(window.AudioContext || window.webkitAudioContext)) { ok(true, 'no Web Audio in this browser, skipped'); return; }
    function pitch(buf) { // autocorrelation over 0.3-0.8 s, refined with a parabola
      var d = buf.getChannelData(0), sr = buf.sampleRate, start = Math.floor(sr * 0.3), N = Math.floor(sr * 0.5);
      function ac(l) { var s = 0; for (var i = 0; i < N; i += 2) s += d[start + i] * d[start + i + l]; return s; }
      var best = -Infinity, lag = 0;
      for (var l = Math.floor(sr / 500); l <= Math.floor(sr / 30); l++) { var v = ac(l); if (v > best) { best = v; lag = l; } }
      var a = ac(lag - 1), b = ac(lag), c = ac(lag + 1);
      return sr / (lag + 0.5 * (a - c) / (a - 2 * b + c));
    }
    [28, 33, 38, 43, 48, 55, 67].forEach(function (m) {
      var f = pitch(FB.audio._bufferFor(m)), cents = 1200 * Math.log2(f / T.freq(m));
      ok(Math.abs(cents) <= 5, 'MIDI ' + m + ' (' + T.nameOf(m) + ') is ' + cents.toFixed(1) + ' cents off');
    });
  });

  // ---------------- Summary ----------------
  var sum = document.getElementById('summary');
  if (failed) {
    sum.className = 'fail';
    sum.textContent = 'FAIL: ' + failed + ' of ' + total + ' checks failed';
    var uniq = Array.from(new Set(fails)).slice(0, 60);
    uniq.forEach(function (f) { var li = document.createElement('li'); li.className = 'fail'; li.textContent = f; out.appendChild(li); });
  } else {
    sum.className = 'pass';
    sum.textContent = 'PASS: all ' + total + ' checks passed';
  }
  document.title = (failed ? 'FAIL (' + failed + ' of ' + total + ')' : 'PASS (' + total + ' checks)');
  window.TEST_RESULTS = { total: total, failed: failed, fails: Array.from(new Set(fails)) };
})();
