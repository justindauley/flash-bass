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

  // ---------------- Install icons (v1.2) ----------------
  // PNG icons for "Add to Home Screen" (iPhone apple-touch-icon, Android manifest icons).
  // Paths are relative to the app root so they work on localhost and in the GitHub Pages
  // subfolder (/flash-bass/). Image and file checks are async; the summary waits for them.
  // Reading pixels and files needs http (the local server); file:// reports them as skipped.
  var pending = [];
  var ICON_BG = [0x22, 0x1a, 0x52]; // dark indigo field, see assets/icons/make-icons.html
  var ICON_FILES = [
    { src: 'assets/icons/apple-touch-icon-180.png', size: 180, use: 'apple' },
    { src: 'assets/icons/icon-192.png', size: 192, use: 'any' },
    { src: 'assets/icons/icon-512.png', size: 512, use: 'any' },
    { src: 'assets/icons/icon-maskable-512.png', size: 512, use: 'maskable' }
  ];
  var PAGES_ROOT = 'https://justindauley.github.io/flash-bass/';
  var APP_ROOT = new URL('../', location.href).href;
  var HTTP = /^https?:$/.test(location.protocol);

  function asyncSection(name, run) {
    var n = 0, bad = 0, timer;
    function check(cond, msg) { n++; if (!cond) bad++; ok(cond, name + ': ' + msg); }
    var li = document.createElement('li');
    li.textContent = 'wait ' + name;
    out.appendChild(li);
    var timeout = new Promise(function (res, rej) { timer = setTimeout(function () { rej(new Error('timed out after 8 s')); }, 8000); });
    pending.push(Promise.race([Promise.resolve().then(function () { return run(check); }), timeout])
      .catch(function (e) { check(false, 'threw: ' + e.message); })
      .then(function (note) {
        clearTimeout(timer);
        li.className = bad ? 'fail' : 'pass';
        li.textContent = (bad ? 'FAIL ' : 'ok   ') + name + ' (' + n + ' checks' + (typeof note === 'string' ? '; ' + note : '') + ')';
      }));
  }

  section('icons: paths are local and work in the Pages subfolder', function () {
    ICON_FILES.forEach(function (ic) {
      ok(/^assets\/icons\/[a-z0-9-]+\.png$/.test(ic.src), ic.src + ' is a plain relative path');
      ok(new URL(ic.src, PAGES_ROOT).href === PAGES_ROOT + ic.src, ic.src + ' stays inside /flash-bass/ on Pages');
      ok(new URL(ic.src, APP_ROOT).href === APP_ROOT + ic.src, ic.src + ' resolves inside this checkout');
    });
  });

  asyncSection('icons: real PNG sizes and solid backgrounds', function (check) {
    function isBg(px, i) {
      return px[i + 3] === 255 && Math.abs(px[i] - ICON_BG[0]) <= 3 && Math.abs(px[i + 1] - ICON_BG[1]) <= 3 && Math.abs(px[i + 2] - ICON_BG[2]) <= 3;
    }
    return Promise.all(ICON_FILES.map(function (ic) {
      return new Promise(function (res, rej) {
        var img = new Image();
        img.onload = function () { res(img); };
        img.onerror = function () { rej(new Error(ic.src + ' did not load')); };
        img.src = APP_ROOT + ic.src;
      }).then(function (img) {
        var S = ic.size;
        check(img.naturalWidth === S && img.naturalHeight === S, ic.src + ' is ' + S + 'x' + S + ' (got ' + img.naturalWidth + 'x' + img.naturalHeight + ')');
        var c = document.createElement('canvas');
        c.width = S; c.height = S;
        var g = c.getContext('2d');
        g.drawImage(img, 0, 0);
        var px;
        try { px = g.getImageData(0, 0, S, S).data; } catch (e) { return 'pixel checks skipped: file:// blocks reading pixels, use the local server'; }
        var opaque = true, border = true, inSafe = true, orange = 0, R = S * 0.4; // maskable safe zone: centred circle, 80% wide
        for (var y = 0; y < S; y++) {
          for (var x = 0; x < S; x++) {
            var i = (y * S + x) * 4;
            if (px[i + 3] !== 255) opaque = false;
            if ((x < 4 || y < 4 || x >= S - 4 || y >= S - 4) && !isBg(px, i)) border = false;
            if (ic.use === 'maskable') {
              var dx = x + 0.5 - S / 2, dy = y + 0.5 - S / 2;
              if (dx * dx + dy * dy > R * R && !isBg(px, i)) inSafe = false;
            }
            if (px[i] > 200 && px[i + 1] > 80 && px[i + 1] < 170 && px[i + 2] < 120) orange++;
          }
        }
        check(opaque, ic.src + ' has no transparent pixels');
        check(border, ic.src + ' has a solid indigo edge and square corners (no baked-in rounding)');
        check(orange / (S * S) > 0.08, ic.src + ' orange mark is big enough (' + Math.round(100 * orange / (S * S)) + '% of the icon)');
        if (ic.use === 'maskable') check(inSafe, ic.src + ' keeps the mark inside the maskable safe circle');
      });
    })).then(function (notes) { return notes.filter(Boolean)[0]; });
  });

  asyncSection('icons: wired in index.html, manifest and sw.js', function (check) {
    if (!HTTP) return 'file checks skipped: file:// cannot read files, use the local server';
    function get(p) {
      return fetch(APP_ROOT + p, { cache: 'no-store' }).then(function (r) { if (!r.ok) throw new Error(p + ' returned ' + r.status); return r.text(); });
    }
    return Promise.all([get('index.html'), get('manifest.webmanifest'), get('sw.js')]).then(function (t) {
      var doc = new DOMParser().parseFromString(t[0], 'text/html'), man = JSON.parse(t[1]), sw = t[2];
      var touch = doc.querySelectorAll('link[rel="apple-touch-icon"]');
      check(touch.length === 1, 'exactly one apple-touch-icon link (got ' + touch.length + ')');
      var th = touch.length ? touch[0].getAttribute('href') : '';
      check(th === ICON_FILES[0].src, 'apple-touch-icon points at ' + ICON_FILES[0].src + ' (got ' + th + ')');
      check(touch.length > 0 && touch[0].getAttribute('sizes') === '180x180', 'apple-touch-icon says sizes 180x180');
      check(!!doc.querySelector('link[rel="icon"][href="assets/icon.svg"]'), 'SVG favicon fallback kept in index.html');
      var icons = man.icons || [];
      check(icons.some(function (i) { return i.src === 'assets/icon.svg' && i.type === 'image/svg+xml'; }), 'manifest keeps the SVG fallback');
      ICON_FILES.slice(1).forEach(function (ic) {
        var m = icons.filter(function (i) { return i.src === ic.src; })[0];
        check(!!m && m.sizes === ic.size + 'x' + ic.size && m.type === 'image/png' && m.purpose === ic.use, 'manifest lists ' + ic.src + ' as ' + ic.size + 'x' + ic.size + ' ' + ic.use);
      });
      icons.map(function (i) { return i.src; }).concat([th]).forEach(function (p) {
        check(!/^(\/|[a-z]+:|\.\.)/i.test(p), p + ' is relative (works in the /flash-bass/ Pages subfolder)');
        check(new URL(p, PAGES_ROOT).href.indexOf(PAGES_ROOT) === 0, p + ' resolves inside /flash-bass/ on Pages');
      });
      var files = (sw.match(/var FILES = \[([\s\S]*?)\];/) || [])[1] || '';
      // A merged build needs the interface art, all screens and the install icons offline.
      var shell = Array.prototype.map.call(doc.querySelectorAll('script[src],link[rel="stylesheet"],link[rel="manifest"]'), function (tag) {
        return tag.getAttribute('src') || tag.getAttribute('href');
      });
      check(new Set(shell).size === shell.length, 'each app script and stylesheet loads once');
      shell.forEach(function (p) { check(files.indexOf("'./" + p + "'") !== -1, 'app shell cached: ' + p); });
      ['core/art', 'screens/home', 'screens/level', 'screens/explore', 'screens/library'].forEach(function (module) {
        var p = 'js/' + module + '.js';
        check(shell.indexOf(p) !== -1, 'app includes ' + p);
        check(document.querySelectorAll('script[src="../' + p + '"]').length === 1, 'tests include ' + p + ' once');
      });
      ICON_FILES.forEach(function (ic) { check(files.indexOf("'./" + ic.src + "'") !== -1, 'sw.js FILES caches ' + ic.src); });
      check(files.indexOf("'./assets/icon.svg'") !== -1, 'sw.js FILES still caches the SVG fallback');
      check(/var CACHE = 'flashbass-[^']+';/.test(sw), 'sw.js CACHE keeps the flashbass- prefix');
    });
  });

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
    var modes = ['mc', 'match', 'fill', 'tap', 'ear', 'test', 'mix'];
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
    // Review fixes (2026-12-15, Codex review)
    eq(c(noteQ, 'A#/Bb'), 'exact', 'two names of the same pitch');
    eq(c(noteQ, 'A#/C'), false, 'second name is a different pitch');
    var spellQ = { answerType: 'note', spelling: true, accept: ['E'] };
    eq(c(spellQ, 'E'), 'exact', 'spelling: right letter');
    eq(c(spellQ, 'Fb'), 'enharmonic', 'spelling: F flat for E is same sound, wrong name');
    eq(c({ answerType: 'note', spelling: true, accept: ['Bb'] }, 'A#'), 'enharmonic', 'spelling: A# for Bb');
    eq(c({ answerType: 'note', spelling: true, accept: ['F#'] }, 'Gb'), 'enharmonic', 'spelling: Gb for F#');
    eq(c(spellQ, 'F'), false, 'spelling: wrong pitch');
    var twelve = { answerType: 'text', accept: ['12', 'twelve'] };
    eq(c(twelve, '12'), 'exact', '12');
    eq(c(twelve, '1.2'), false, '1.2 is not 12');
    eq(c(twelve, '-12'), false, '-12 is not 12');
    eq(c(twelve, '13'), false, 'numbers get no typo allowance');
    eq(c({ answerType: 'text', accept: ['pickups', 'pickup'] }, 'pickup'), 'exact', 'listed answer is exact, not a typo');
    function card(id) { return FB.content.cards.filter(function (k) { return k.id === id; })[0]; }
    function cardQ(id) { return { answerType: 'text', accept: card(id).fill.answers }; }
    eq(c(cardQ('th-sharp'), '♯'), 'exact', 'sharp sign');
    eq(c(cardQ('th-sharp'), '#'), 'exact', 'hash sign');
    eq(c(cardQ('th-flat'), '♭'), 'exact', 'flat sign');
    eq(c(cardQ('th-halfstep'), '1/2'), 'exact', '1/2 step');
    eq(c(cardQ('part-jack'), 'socket'), 'exact', 'output socket');
    eq(c(cardQ('gear-dropd'), 'full'), 'exact', 'full step');
  });

  section('theory: slash names must be one pitch', function () {
    eq(T.parseNotes('A#/Bb'), ['A#', 'Bb'], 'A#/Bb');
    eq(T.parseNotes('A#/C'), null, 'A#/C rejected');
    eq(T.parseNote('A#/C'), null, 'parseNote rejects mixed pitches');
    eq(T.parseNote('C#/Db'), 'C#', 'first of a valid pair');
    eq(FB.util.norm('-12'), '-12', 'norm keeps minus sign');
    eq(FB.util.norm('1.2'), '1.2', 'norm keeps decimal point');
    eq(FB.util.norm('Head-stock.'), 'head stock', 'norm still drops hyphens and dots in words');
  });

  section('generators: spelling questions are marked', function () {
    var L4 = FB.content.level(4), L5 = FB.content.level(5), G = FB.gen.GENERATORS;
    for (var i = 0; i < 50; i++) {
      ok(G.scaleFill(L4).spelling === true, 'scaleFill requires spelling');
      ok(G.chordFill(L5).spelling === true, 'chordFill requires spelling');
    }
    // A minor-3rd shape must never send the player below fret 0.
    for (i = 0; i < 300; i++) {
      var tq = G.tapChordTone(L5);
      if (tq && /minor 3rd/.test(tq.prompt) && /back two frets/.test(tq.explain)) {
        ok(tq.dots[0].f >= 2, 'minor 3rd "back two frets" only from fret 2 up (' + tq.id + ')');
      }
    }
  });

  section('storage: tabs and ids never lose progress', function () {
    var KEY = 'flashbass.v1', backup = FB.testStorage.getItem(KEY);
    try {
      // An "old tab" must not overwrite progress another tab saved.
      FB.store.reset();
      var other = JSON.parse(FB.testStorage.getItem(KEY));
      other.xp = 1779; other.stats.answered = 100;
      FB.testStorage.setItem(KEY, JSON.stringify(other)); // simulates another tab saving
      FB.store.setSetting('sound', false);               // this tab changes something
      var after = JSON.parse(FB.testStorage.getItem(KEY));
      eq(after.xp, 1779, 'XP from the other tab kept');
      eq(after.stats.answered, 100, 'answers from the other tab kept');
      eq(after.settings.sound, false, 'this tab\'s change saved too');
      // Old ":fill" and ":spot" records fold into the card id.
      var old = { items: { 'part-neck': { box: 1, seen: 2, right: 1, last: 5, lvl: 1 },
        'part-neck:fill': { box: 3, seen: 3, right: 3, last: 9, lvl: 1 }, 'part-body:spot': { box: 2, seen: 2, right: 2, last: 4, lvl: 1 } } };
      FB.store._migrate(old);
      eq(Object.keys(old.items).sort(), ['part-body', 'part-neck'], 'suffix ids removed');
      eq(old.items['part-neck'].box, 3, 'best box kept');
      eq(old.items['part-neck'].seen, 5, 'seen counts added');
      FB.store.recordAnswer('part-neck', true, 1);
      eq(FB.store.box('part-neck'), 1, 'fill answers count toward the card id');
    } finally {
      if (backup === null) FB.testStorage.removeItem(KEY); else FB.testStorage.setItem(KEY, backup);
      FB.store._refresh();
    }
  });

  section('v1.3: five rounds unlock the test and a finished round cannot be scored twice', function () {
    var db = FB.testStorage, key = 'flashbass.v1', backup = db.getItem(key), build = FB.gen.build;
    try {
      var root = document.createElement('div');
      // An older save has no module history. It still grants earned levels and stars.
      FB.store.reset();
      var old = FB.store.get();
      delete old.completed;
      delete old.study;
      old.unlockedLevel = 2;
      old.stars = { '1': 2 };
      old.xp = 327;
      db.setItem(key, JSON.stringify(old));
      eq(FB.store.get().xp, 327, 'XP preserved');
      ok(FB.store.isUnlocked(2) && FB.store.stars(1) === 2, 'old unlock preserved');
      FB.store.setSetting('unlockAll', true);
      FB.store.complete(2, 'mix');
      FB.store.complete(2, 'flash');
      FB.store.complete(2, 'test');
      eq(FB.store.progress(2).done, [], 'non-question activities do not qualify');
      FB.engine.start('test', 2, root);
      ok(root.querySelector('.test-tile.locked') && !root.querySelector('a.test-tile'), 'direct test is locked even with Unlock all');
      var q = FB.gen.mcFromCard(FB.gen.cardsAt(2)[0]);
      FB.gen.build = function () { return [q, q]; };
      FB.engine.start('mc', 2, root);
      [true, false].forEach(function (correct, i) {
        var choice = Array.from(root.querySelectorAll('.choice')).find(function (b) {
          return (b.querySelector('.label').textContent === q.answer) === correct;
        });
        choice.click();
        choice.click();
        eq(FB.store.progress(2).done.length, i, 'no early credit and one completed module after a full round');
        var next = root.querySelector('.feedback .primary');
        next.click();
      });
      var xp = FB.store.get().xp;
      ok(xp > 327 && root.querySelector('.module-done'), 'half right still counts');
      document.dispatchEvent(new KeyboardEvent('keydown', { key: '2' }));
      eq(FB.store.get().xp, xp, 'no double XP at results');
      ['match','tap','fill','tap'].forEach(function (m) { FB.store.complete(2, m); });
      ok(!FB.store.progress(2).ready, 'same module twice does not unlock');
      FB.store.complete(2, 'ear');
      FB.store._refresh();
      FB.screens.level(root, 2);
      ok(FB.store.progress(2).ready && root.querySelector('a.test-tile'), 'all five unlock and persist');
      eq(root.querySelectorAll('.mode-tile.completed').length, 5, 'five checkmarks');
      ok(!FB.store.progress(3).ready, 'separate level');
      FB.engine.start('test', 2, root);
      ok(root.querySelector('.mode-test'), 'test route opens');
      FB.store.setSetting('unlockAll', false);
      FB.gen.build = function () { return [q, q, q, q, q]; };
      function takeTest(hits) {
        FB.engine.start('test', 2, root);
        for (var j = 0; j < 5; j++) {
          Array.from(root.querySelectorAll('.choice')).find(function (b) {
            return (b.querySelector('.label').textContent === q.answer) === (j < hits);
          }).click();
          root.querySelector('.feedback .primary').click();
        }
      }
      takeTest(3);
      ok(!FB.store.isUnlocked(3) && !FB.store.stars(2) && FB.store.progress(2).ready, 'failed test keeps checks for retry');
      takeTest(4);
      ok(FB.store.isUnlocked(3) && FB.store.stars(2) === 1, 'exactly 80% passes and opens the next level');
    } finally {
      FB.gen.build = build;
      FB.audio.stop();
      FB.modes._common.bindKeys(null);
      if (backup === null) db.removeItem(key); else db.setItem(key, backup);
      FB.store._refresh();
    }
  });

  section('v1.3: full unscored Learning and Confident piles', function () {
    var db = FB.testStorage, key = 'flashbass.v1', backup = db.getItem(key);
    try {
      FB.store.reset();
      var root = document.createElement('div');
      FB.content.levels.forEach(function (L) {
        var cards = FB.study.cards(L.id), ids = cards.map(function (c) { return c.id; });
        eq(new Set(ids).size, ids.length, 'unique study topics');
        FB.gen.cardsAt(L.id).forEach(function (c) { ok(ids.indexOf(c.id) >= 0, 'included ' + c.id); });
        cards.forEach(function (c) {
          ok(c.level === L.id && c.front.indexOf('?') < 0 && c.short && c.back, c.id + ' is a topic in this level');
          ok(c.deck !== 'gear' && c.deck !== 'history', 'library is separate');
          FB.modes.flash.render({card:c}, FB.util.clear(root), {play:function(){},rate:function(){}});
          ok(root.querySelector('.card-answer'), 'card renders');
        });
        ['mc','match','test','mix','fill'].forEach(function (m) {
          FB.gen.build(m,L.id).forEach(function (q) {
            ok(q.type !== 'flash' && !/^(gear|hist|study)-/.test(q.id), 'no study or library question');
            if (q.pairs) ok(q.pairs.every(function(p){ return !/^(gear|hist|study)-/.test(p.id); }), 'no library pairs');
          });
        });
      });
      var count = FB.study.piles(1).learning.length;
      FB.study.open(root, 1, false);
      root.querySelector('.rate.good').click();
      eq(FB.study.piles(1).confident.length, 0, 'flip first');
      root.querySelector('.flash-actions .primary').click();
      var move = root.querySelector('.rate.good');
      move.click(); move.click();
      FB.store._refresh();
      eq(FB.study.piles(1).confident.length, 1, 'one saved move');
      eq(FB.study.piles(1).learning.length, count - 1, 'removed from active stack');
      FB.study.open(root, 1, true);
      root.querySelector('.flash-actions .primary').click();
      root.querySelector('.rate.again').click();
      eq(FB.study.piles(1).learning.length, count, 'return a confident card');
      ok(root.querySelector('.study-end'), 'empty pile handled');
      var st = FB.store.get();
      eq([st.xp, st.stats.answered, st.stats.sessions, st.completed, st.items], [0,0,0,{},{}], 'no score or mastery change');
    } finally {
      FB.audio.stop();
      FB.modes._common.bindKeys(null);
      if (backup === null) db.removeItem(key); else db.setItem(key, backup);
      FB.store._refresh();
    }
  });

  section('v1.2: numeric answers preserve punctuation', function () {
    var q = { answerType: 'text', accept: ['12', 'twelve'] };
    ['.12', '1,2', '1.2', '-12', '−12', '12.5'].forEach(function (v) {
      eq(FB.modes.fill.check(q, v), false, 'reject ' + v);
    });
    FB.content.cards.filter(function (c) { return c.fill; }).forEach(function (c) {
      c.fill.answers.forEach(function (answer) {
        eq(FB.modes.fill.check(FB.gen.fillFromCard(c), answer), 'exact', 'accept listed answer ' + c.id);
      });
    });
  });

  section('v1.2: retry a failed write over newer progress and protect damaged saves', function () {
    var db = FB.testStorage, key = 'flashbass.v1', original = db.getItem(key);
    var put = db.setItem, toast = FB.toast, notices = [], backedUp = false;
    try {
      FB.toast = function (msg) { notices.push(msg); };
      FB.store.reset();
      FB.store.addXP(100);
      db.setItem = function () { throw new Error('blocked'); };
      FB.store.addXP(10);
      ok(FB.store._saveFailing(), 'failure visible');
      var newer = JSON.parse(db.getItem(key));
      newer.xp = 150;
      newer.stars['2'] = 3;
      put(key, JSON.stringify(newer));
      eq(FB.store.get().xp, 160, 'pending XP layered on other tab');
      db.setItem = put;
      FB.store.setSetting('volume', 0.6);
      eq(JSON.parse(db.getItem(key)).xp, 160, 'both tabs saved once');
      eq(FB.store.stars(2), 3, 'other tab stars kept');
      eq(notices.length, 2, 'failure and recovery notices');
      put(key, 'broken');
      db.setItem = function (k, v) {
        if (k !== key) throw new Error('backup blocked');
        put(k, v);
      };
      FB.store.addXP(5);
      eq(db.getItem(key), 'broken', 'original held until a backup succeeds');
      db.setItem = function (k, v) {
        if (k.indexOf(key + '.broken-') === 0) backedUp = v === 'broken';
        put(k, v);
      };
      FB.store.addXP(2);
      ok(backedUp, 'backup completed before overwrite');
      eq(JSON.parse(db.getItem(key)).xp, 7, 'queued and new changes kept');
    } finally {
      db.setItem = put;
      FB.toast = toast;
      if (original === null) db.removeItem(key); else put(key, original);
      FB.store._refresh();
    }
  });

  section('sound: replace autoplay and stop old notes', function () {
    var a = FB.audio, G = FB.gen.GENERATORS, L = FB.content.level(1);
    var mount = document.createElement('div');
    document.body.appendChild(mount);
    try {
      a.playLater(G.earOpenString(L).sound, 400);
      ok(a._playback().pending, 'automatic example queued');
      a.stop();
      ok(!a._playback().pending, 'leaving cancels autoplay');
      if (!a.isOn() || !(window.AudioContext || window.webkitAudioContext)) return;
      var q = G.earOpenString(L);
      FB.modes.ear.render(q, mount, { play: a.play, answer: function () {} });
      ok(a._playback().pending, 'ear question queues one example');
      mount.querySelector('.ear-row .ghost').click();
      eq(a._playback(), { pending: false, notes: q.reference.midis.length }, 'reference replaces autoplay');
      mount.querySelector('.play-big').click();
      eq(a._playback().notes, 1, 'Listen interrupts the reference');
      var arp = G.earMajorMinor(FB.content.level(5)).sound;
      a.play(arp);
      eq(a._playback().notes, 2 * arp.midis.length, 'arpeggio and chord scheduled together');
      mount.querySelector('.choice').click();
      eq(a._playback(), { pending: false, notes: 0 }, 'answer stops all scheduled notes');
    } finally {
      a.stop();
      mount.remove();
      FB.modes._common.bindKeys(null);
    }
  });

  section('tap: one example in feedback', function () {
    var G = FB.gen.GENERATORS, mount = document.createElement('div');
    var q = G.tapFifth(FB.content.level(4));
    FB.modes.tap.render(q, mount, { answer: function (right, opts) {
      eq(right, false, 'tapping the root misses the fifth');
      eq(opts.q.revealSound, q.revealSound, 'keep only the interval example');
    } });
    mount.querySelector('.fb-tap[data-s="' + q.dots[0].s + '"][data-f="' + q.dots[0].f + '"]').dispatchEvent(new MouseEvent('click', { bubbles: true }));
    q = G.tapOpenString(FB.content.level(1));
    FB.modes.tap.render(q, FB.util.clear(mount), { answer: function (right, opts) {
      eq(opts.q.revealSound, { kind: 'pos', s: q.targets[0].s, f: 0 }, 'one open string example');
    } });
    mount.querySelector('.fb-tap[data-f="1"]').dispatchEvent(new MouseEvent('click', { bubbles: true }));
  });

  section('flash: flip first, then swipe to rate', function () {
    if (!window.PointerEvent) return;
    var c = FB.content.cards.filter(function (x) { return x.id === 'basic-tuning'; })[0];
    function swipe(card, dx, dy) {
      function pointer(type, x, y) {
        card.dispatchEvent(new PointerEvent(type, { pointerId: 1, pointerType: 'touch',
          isPrimary: true, button: 0, clientX: x, clientY: y }));
      }
      pointer('pointerdown', 130, 180);
      pointer('pointerup', 130 + dx, 180 + dy);
      card.click(); // Some browsers send a click after the swipe.
    }
    try {
      [-100, 100].forEach(function (dx) {
        var mount = document.createElement('div'), ratings = [];
        FB.modes.flash.render({ card: c }, mount, { rate: function (r) { ratings.push(r); } });
        var card = mount.querySelector('.flashcard');
        swipe(card, 55, 100);
        ok(!card.classList.contains('flipped'), 'vertical scroll does not flip');
        swipe(card, dx, 5);
        ok(card.classList.contains('flipped') && !ratings.length, 'front swipe just flips');
        ok(FB.audio._playback().pending, 'answer sound queued');
        card.click();
        ok(!FB.audio._playback().pending && mount.querySelector('.rate-row').hidden, 'turning back cancels audio');
        mount.querySelector('.flash-actions .primary').click();
        swipe(card, dx, 5);
        eq(ratings, [dx < 0 ? 'again' : 'good'], 'answer swipe rates once');
      });
    } finally {
      FB.audio.stop();
      FB.modes._common.bindKeys(null);
    }
  });

  section('v1.2: no picture giveaways or overlapping terms', function () {
    FB.content.cards.forEach(function (c) {
      var q = FB.gen.mcFromCard(c);
      if (c.visual) ok(!q.visual && q.revealVisual, c.id + ' keeps diagrams for feedback');
      eq(new Set(q.choices).size, 4, c.id + ' four distinct options');
    });
    var chord = FB.content.cards.filter(function (c) { return c.id === 'th-chord'; })[0];
    var triad = FB.content.cards.filter(function (c) { return c.id === 'th-triad'; })[0];
    for (var i = 0; i < 50; i++) {
      var options = FB.gen.mcFromCard(triad).choices;
      ok(!options.includes(chord.front) && !options.includes(chord.short), 'triad has no broad chord alternative');
    }
    var part = FB.gen.GENERATORS.partSpot(FB.content.level(1));
    var pic = FB.visual.render(part.visual);
    ok(pic.querySelector('.bass-detail') && !pic.querySelector('.bp-label'), 'unlabelled close-up');
    var rect = FB.svg.fretboard({ lo: 0, hi: 4, onTap: function () {} }).querySelector('.fb-tap');
    eq(rect.getAttribute('x'), '0', 'open target includes letter');
    ok(!FB.svg.tab([{ s: 0, f: 2 }], { stringLabels: false }).querySelector('.tab-slabel'), 'tab hides string names');
  });

  section('v1.2: matching scores the first try for each pair', function () {
    var mount = document.createElement('div'), outcome;
    var q = FB.gen.build('match', 1)[0];
    FB.modes.match.render(q, mount, { answer: function (score, opts) { outcome = { score: score, opts: opts }; } });
    function tapPair(left, right) {
      Array.from(mount.querySelectorAll('.left button')).find(function (b) { return b.textContent === left.left; }).click();
      Array.from(mount.querySelectorAll('.right button')).find(function (b) { return b.textContent === right.right; }).click();
    }
    tapPair(q.pairs[0], q.pairs[1]);
    tapPair(q.pairs[0], q.pairs[2]);
    q.pairs.forEach(function (p) { tapPair(p, p); });
    eq(outcome.opts.missedPairs, [q.pairs[0]], 'two retries on one item count once');
    eq(outcome.score, outcome.opts.items.filter(function (it) { return it.correct; }).length / q.pairs.length,
      'session and saved results agree');
  });

  section('v1.2: tab, rhythm, intervals and sevenths', function () {
    var G = FB.gen.GENERATORS, level = FB.content.level;
    var beats = { whole: 4, half: 2, 'dotted-half': 3, quarter: 1, eighth: 0.5, sixteenth: 0.25 };
    Object.keys(beats).forEach(function (v) { eq(T.rhythmBeats(v), beats[v], v + ' duration in 4/4'); });
    for (var i = 0; i < 40; i++) {
      var tab = G.tabPosition(level(2)), index = Number(tab.id.split('-')[2]);
      var n = tab.visual.notes[index];
      eq(tab.visual.stringLabels, false, 'unlabelled tab question');
      eq(tab.answer, T.STRINGS[n.s].name + ' string, ' + (n.f ? 'fret ' + n.f : 'open'), 'requested tab position');
      eq(tab.revealSound.midis, tab.visual.notes.map(function (p) { return T.midiAt(p.s, p.f); }), 'tab sound in order');

      var count = G.rhythmCount(level(3)), fill = G.rhythmFill(level(3));
      eq(Number(count.answer) * beats[count.visual.value], 4, 'rhythm choices fill a bar');
      var parts = fill.id.split('-'), unit = parts.pop(), first = parts.slice(3).join('-');
      eq(beats[first] + Number(fill.answer) * beats[unit], 4, 'rhythm fill completes four beats');
      eq(FB.modes.fill.check(fill, fill.accept[1]), 'exact', 'rhythm accepts a number word');

      var iv = G.intervalFill(level(4)), midis = iv.revealSound.midis;
      eq(midis[1] - midis[0], Number(iv.id.split('-')[3]), 'interval matches sound');
      ok(T.sameNote(iv.accept[0], midis[1]), 'interval target matches second pitch');
      var seventh = G.seventhFill(level(5)), key = seventh.id.split('-');
      eq(seventh.spelling, true, 'seventh needs exact spelling');
      eq(seventh.accept, [T.chordNotes(key[2], key[3])[3]], 'missing seventh');
      var arp = seventh.revealSound.midis;
      eq(arp[3] - arp[0], key[3] === 'maj7' ? 11 : 10, 'major or minor seventh in sound');
    }
  });

  section('v1.2: open labels, fretted taps and ear mastery', function () {
    var G = FB.gen.GENERATORS, level = FB.content.level, seen = {};
    eq(G.openStringName(level(1)).visual.stringLabels, false, 'open string label hidden');
    eq(G.tapOpenString(level(1)).targets[0].f, 0, 'L1 open tap retained');
    eq(G.tapNoteOnString(level(2)).view[0], 0, 'L2 still includes open strings');
    for (var i = 0; i < 60; i++) {
      var note = G.tapNoteOnString(level(3)), octave = G.tapOctave(level(3)), root = octave.dots[0];
      ok(note.view[0] === 1 && note.targets.every(function (p) { return p.f > 0; }), 'L3 name taps are fretted');
      ok(root.f > 0 && octave.view[0] === 1, 'L3 octave starts fretted');
      eq(octave.targets, T.positionsOfMidi(T.midiAt(root.s, root.f) + 12, 1, octave.view[1]), 'all fretted octaves accepted');
      FB.content.levels.forEach(function (L) {
        L.gen.ear.forEach(function (name) {
          var q = G[name](L), sound = q.sound;
          var key = name + ':' + JSON.stringify(sound);
          if (sound.midis) {
            ok(q.id.endsWith('-' + sound.midis.join('-')), 'ear id includes actual notes in order');
            ok(sound.midis.every(function (m) { return m >= T.STRINGS[0].midi; }), 'ear notes within bass range');
          } else eq(q.id, 'gen-earopen-' + sound.s, 'retain individual open-string mastery');
          ok(!seen[q.id] || seen[q.id] === key, 'ear mastery distinguishes drills and sounds');
          seen[q.id] = key;
        });
      });
    }
  });

  section('Lesson examples and their generated practice', function () {
    var cards = {};
    FB.content.cards.forEach(function (c) { cards[c.id] = c; });
    ok(cards['basic-map'].short.indexOf('letter') !== -1, 'teach the open label target');
    ok(cards['th-root'].back.indexOf('R marks') !== -1, 'teach R before shapes');
    ['maj7', 'dom7', 'min7'].forEach(function (type) {
      var c = cards['th-symbol-' + type];
      eq(c.sound.midis, T.CHORDS[type].semis.map(function (n) { return T.midiAt(1, 3) + n; }), type + ' heard as written');
      ok(c.back.indexOf(T.chordNotes('C', type).map(T.pretty).join(' ')) !== -1, 'example spelled in feedback');
    });
    [[2,'mc','tabPosition'],[3,'mc','rhythmCount'],[3,'fill','rhythmFill'],[4,'fill','intervalFill'],[5,'fill','seventhFill']].forEach(function (p) {
      ok(FB.content.level(p[0]).gen[p[1]].indexOf(p[2]) >= 0, p[2] + ' playable');
    });
    FB.gen.build('match', 5).forEach(function (q) {
      var ids = q.pairs.map(function (p) { return p.id; });
      ok(ids.indexOf('th-chord') < 0 || ids.indexOf('th-triad') < 0, 'no ambiguous chord board');
    });
  });

  section('Touch on the board and beginner introductions', function () {
    var hits = [], board = FB.svg.fretboard({ lo: 0, hi: 4, onTap: function (s, f) { hits.push([s, f]); } });
    var rect = board.querySelector('.fb-tap');
    if (window.PointerEvent) {
      function touch(type, x) {
        rect.dispatchEvent(new PointerEvent(type, { pointerType: 'touch', pointerId: 9, isPrimary: true,
          clientX: x, clientY: 20, bubbles: true }));
      }
      touch('pointerdown', 5);
      touch('pointerup', 6);
      eq(hits, [[0,0]], 'touch without a synthesized click');
      rect.dispatchEvent(new MouseEvent('click', { detail: 1, bubbles: true }));
      eq(hits.length, 1, 'touch with a synthesized click counts once');
      touch('pointerdown', 5);
      touch('pointerup', 50);
      touch('pointerdown', 5);
      touch('pointercancel', 5);
      touch('pointerup', 5);
      eq(hits.length, 1, 'scroll and cancelled gestures do not play');
    }
    var root = document.createElement('div'), unlock = FB.store.get().settings.unlockAll;
    try {
      FB.store.setSetting('unlockAll', true);
      FB.screens.home(root);
      eq(root.querySelectorAll('a.level-node').length, 5, 'all five levels accessible');
      eq(root.querySelector('.daily').getAttribute('href'), '#/play/mix/5', 'mix covers unlocked levels');
      ok(root.querySelector('.hero .poster'), 'four-string artwork on home');
      FB.content.levels.forEach(function (L) {
        FB.screens.level(root, L.id);
        var tip = root.querySelector('.lesson').textContent;
        eq(root.querySelectorAll('.mode-tile').length, 5, 'five practice choices after the lesson');
        ok(root.querySelector('.test-tile'), 'level test still available');
        var link = root.querySelector('.lesson-link');
        if (L.id >= 4) {
          eq(link.getAttribute('href'), FB.screens.explore.shapes.HASH, 'level links to the guided lesson');
          eq(link.textContent, 'Learn the shapes', 'same name as the Explorer lesson');
        } else ok(!link, 'no advanced lesson link before Level 4');
        if (L.id === 3) ok(/R marks the root/.test(tip), 'R introduced');
        if (L.id === 4) ok(/♭3/.test(tip) && /♭7/.test(tip), 'lowered degrees introduced');
        if (L.id === 5) ok(['maj7','min7','dom7'].every(function (type) {
          return tip.indexOf(T.chordNotes('C', type).map(T.pretty).join(' ')) >= 0;
        }), 'teach the three seventh chords before practice');
      });
    } finally { FB.store.setSetting('unlockAll', unlock); }
  });

  section('Fretting, muting and harmonics use different contact points', function () {
    function example(id) {
      var card = FB.content.cards.filter(function (c) { return c.id === id; })[0];
      return FB.visual.render(card.visual).querySelector('svg');
    }
    var muted = example('tech-ghost'), harmonic = example('tech-harmonic'), normal = example('tech-behind-fret');
    eq(muted.querySelectorAll('.fb-dot.light').length, 3, 'three fingers mute one string');
    eq(+harmonic.querySelector('.fb-dot.light circle').getAttribute('cx'), harmonic.layout.x(12) + harmonic.layout.fw / 2, 'touch directly over wire 12');
    eq(+normal.querySelector('.fb-dot.finger circle').getAttribute('cx'), normal.layout.x(3) + normal.layout.fw / 2 - 16, 'fretted fingertip behind the wire');
  });

  section('Keep ear practice from older versions as history', function () {
    var key = 'flashbass.v1', db = FB.testStorage, original = db.getItem(key);
    try {
      FB.store.recordAnswer('gen-eariv-7', true, 4);
      var old = JSON.parse(db.getItem(key)), item = FB.gen.GENERATORS.earInterval(FB.content.level(4));
      FB.store._refresh();
      eq(FB.store.seen(item.id), 0, 'a new note pair has no invented scores');
      FB.store.recordAnswer(item.id, false, 4);
      var saved = JSON.parse(db.getItem(key));
      eq(saved.items['gen-eariv-7'], old.items['gen-eariv-7'], 'previous interval scores remain intact');
      eq(saved.items[item.id].seen, 1, 'first attempt stored separately');
      eq(saved.stats.answered, old.stats.answered + 1, 'no duplicate history in totals');
    } finally {
      if (original === null) db.removeItem(key); else db.setItem(key, original);
      FB.store._refresh();
    }
  });

  section('v1.3: ear rounds ask for higher and lower notes', function () {
    var G = FB.gen.GENERATORS;
    function verify(q, higher) {
      var notes = q.sound.midis;
      var target = higher ? Math.max.apply(null, notes) : Math.min.apply(null, notes);
      ok(notes[0] !== notes[1], 'comparison pitches differ');
      eq(q.answer, q.choices[notes.indexOf(target)], 'compare scheduled pitches in playing order');
      ok(q.id.endsWith('-' + notes.join('-')), 'old ordered-pitch mastery ID');
    }
    [1, 2, 3].forEach(function (id) {
      var L = FB.content.level(id);
      var fn = id === 1 ? G.earHighLowString : G.earHigherLower;
      [true, false].forEach(function (higher) {
        var q = fn(L, higher);
        ok(q.prompt.includes(higher ? 'higher' : 'lower'), 'requested comparison direction');
        verify(q, higher);
      });
      var round = FB.gen.build('ear', id);
      var high = round.filter(function (q) { return q.prompt.includes('higher'); });
      var low = round.filter(function (q) { return q.prompt.includes('lower'); });
      eq(round.length, FB.gen.COUNTS.ear, 'full ear round at level ' + id);
      eq(new Set(round.map(function (q) { return q.id; })).size, round.length, 'no repeated drill and pitches');
      ok(high.length && low.length && Math.abs(high.length - low.length) <= 1, 'balanced higher and lower questions at level ' + id);
      high.forEach(function (q) { verify(q, true); });
      low.forEach(function (q) { verify(q, false); });
      ok(round.length > high.length + low.length, 'other ear practice retained');
    });
    [4, 5].forEach(function (id) { eq(FB.gen.earRound(FB.content.level(id), 10), null, 'use normal ear practice on level ' + id); });
  });

  section('v1.3: unlettered ear diagrams and reference', function () {
    var L = FB.content.level(1), G = FB.gen.GENERATORS;
    var names = T.STRINGS.map(function (s) { return s.name; });
    var solo = G.earOpenString(L);
    eq(solo.choices, names, 'string names are still available as answer choices');
    eq(solo.answer, T.STRINGS[solo.sound.s].name, 'solo answer matches played open string');
    ok(!/\b[EADG]\b/.test(solo.sub + ' ' + solo.reference.label), 'reference and hint do not print the tuning');
    eq(solo.reference.midis, T.STRINGS.map(function (s) { return s.midi; }), 'reference is thickest to thinnest');
    [solo, G.earHighLowString(L, true), G.earHighLowString(L, false)].forEach(function (q) {
      ok(!q.visual, 'no positions before answering');
      var reveal = FB.visual.render(q.revealVisual);
      ok(!reveal.querySelector('.fb-slabel, .fb-name') && !/[EADG]/.test(reveal.textContent), 'no letter labels in ear feedback');
      var notes = q.sound.midis || [T.midiAt(q.sound.s, 0)];
      eq(q.revealVisual.dots.map(function (dot) { return T.midiAt(dot.s, dot.f); }), notes, 'feedback shows the played positions');
      if (q.sound.midis) eq(Array.from(reveal.querySelectorAll('.fb-dot text')).map(function (n) { return n.textContent; }), ['1', '2'], 'numbers show playback order');
    });
  });

  section('Explorer: one overlay and only the relevant choices', function () {
    var mount = document.createElement('div');
    var names = FB.store.settings().showNoteNames;
    function q(sel) { return mount.querySelector(sel); }
    function show(value, labels) {
      q('.explore-options input[value="' + value + '"]').click();
      eq(mount.querySelectorAll('.explore-options :checked').length, 1, 'only one radio checked');
      eq(q('.explore-options :checked').value, value, 'radio selection ' + value);
      var selects = mount.querySelectorAll('.explore-controls select');
      eq(Array.prototype.map.call(selects, function (sel) { return sel.getAttribute('aria-label'); }), labels, 'fields for ' + value);
      Array.prototype.forEach.call(selects, function (sel) {
        var desc = q('#' + sel.getAttribute('aria-describedby'));
        ok(desc && desc.textContent.length > 0, 'dropdown has a visible explanation');
      });
      eq(q('.row-wrap .btn.small').hidden, value === 'none', 'Play only with a pattern');
    }
    function choose(label, value) {
      var sel = q('.explore-controls select[aria-label="' + label + '"]');
      sel.value = value;
      sel.dispatchEvent(new Event('change'));
    }
    document.body.appendChild(mount);
    try {
      FB.screens.explore(mount);
      eq(mount.querySelectorAll('.explore-options input[type="radio"]').length, 4, 'four radio choices');
      show('none', []);
      show('note', ['Note']);
      choose('Note', 'Bb');
      eq(mount.querySelectorAll('.explore-board .fb-dot').length, T.positions(T.pc('Bb'), 0, 12).length, 'every B♭ is marked');
      show('scale', ['Root', 'Scale']);
      choose('Scale', 'major');
      ok(q('.legend').textContent.indexOf(T.scaleNotes('Bb','major').map(T.pretty).join(' ')) >= 0, 'scale follows note selection');
      show('chord', ['Root', 'Chord']);
      choose('Root', 'F#');
      choose('Chord', 'maj7');
      ok(q('.legend').textContent.indexOf(T.chordNotes('F#','maj7').map(T.pretty).join(' ')) >= 0, 'seventh spelling follows chosen root');
      q('.row-wrap .btn.small').click();
      ok(!FB.audio.isOn() || FB.audio._playback().notes > 0, 'chosen overlay plays');
      show('scale', ['Root', 'Scale']);
      eq(q('.explore-controls [aria-label="Scale"]').value, 'major', 'scale choice kept');
      eq(q('.explore-controls [aria-label="Root"]').value, 'F#', 'root carried across');
      show('none', []);
      eq(FB.audio._playback().notes, 0, 'changing overlay stops previous playback');
      eq(mount.querySelectorAll('.explore-board .fb-dot').length, 0, 'clear highlights');
      var toggle = q('.toggle input');
      toggle.click();
      eq(!!q('.explore-board .fb-names text'), !names, 'note names independent of dots');
      eq(FB.store.settings().showNoteNames, !names, 'preference saved');
    } finally {
      FB.store.setSetting('showNoteNames', names);
      FB.audio.stop();
      mount.remove();
    }
  });

  section('Bass Library: five optional topics, search and no scoring', function () {
    var saved = FB.testStorage.getItem('flashbass.v1'), mount = document.createElement('div');
    FB.screens.library(mount);
    var topics = mount.querySelectorAll('.library-filters button');
    var search = mount.querySelector('input[type="search"]');
    function find(value) { search.value = value; search.dispatchEvent(new Event('input')); }
    function rows() { return mount.querySelectorAll('.library-item'); }
    eq(topics.length, 5, 'five library topics');
    ['1951', 'Talking Heads', 'StingRay', 'DI box', 'In the pocket'].forEach(function (example, i) {
      topics[i].click();
      ok(rows().length >= 5 && mount.textContent.indexOf(example) >= 0, 'topic includes ' + example);
      eq(topics[i].getAttribute('aria-pressed'), 'true', 'active topic announced');
    });
    find('METALLICA');
    ok(mount.textContent.indexOf('Cliff Burton') >= 0, 'band leads to player from any topic');
    find('Bela Fleck');
    ok(mount.textContent.indexOf('Victor Wooten') >= 0, 'accent-insensitive band search');
    find('zzznoresult');
    eq(rows().length, 0, 'empty search');
    topics[4].click();
    eq(search.value, '', 'choosing a topic clears search');
    ok(mount.querySelector('.library-body button'), 'jargon includes audio examples');
    eq(FB.testStorage.getItem('flashbass.v1'), saved, 'library leaves progress unchanged');
  });

  section('v1.3: transfer progress without settings or double counting', function () {
    var store = FB.store, db = FB.testStorage, key = 'flashbass.v1';
    var original = db.getItem(key), put = db.setItem, other;
    try {
      store.reset();
      store.addXP(130);
      store.complete(1, 'tap');
      store.sortCard('part-neck', true);
      store.recordAnswer('ear:open:E', true, 1);
      store.recordAnswer('interval:F#:Bb', false, 4);
      store.touchStreak();
      store.setStars(1, 2);
      store.unlock(2);
      store.setBestCombo(7);
      store.setSetting('unlockAll', true);
      var file = store.exportProgress(), data = JSON.parse(file);
      ok(data && data.format === 'flashbass-progress' && data.version === 1, 'versioned progress file');
      ok(!('settings' in data.progress) && !('previousTransfer' in data.progress), 'device choices and undo stay local');
      store.reset();
      store.setSetting('sound', false);
      store.addXP(190);
      var local = db.getItem(key), preview = store.previewTransfer(file);
      eq(db.getItem(key), local, 'preview makes no changes');
      ok(preview && preview.before.xp === 190 && preview.incoming.xp === 130, 'comparison includes both scores');
      ok(store.confirmTransfer(preview), 'confirm the replacement');
      var result = store.get();
      ok(!result.settings.sound && !result.settings.unlockAll, 'keep this device’s choices');
      eq(JSON.parse(store.exportProgress()).progress, data.progress, 'round trip includes piles, checks, stars, mastery and streak');
      ok(store.progress(1).done.indexOf('tap') >= 0 && result.study['part-neck'].confident, 'both module and pile ready');
      var saved = db.getItem(key);
      ok(store.previewTransfer(file).same && !store.confirmTransfer(store.previewTransfer(file)), 'same file is a no-op');
      eq(saved, db.getItem(key), 'same file does not replace undo');
      ok(store.confirmTransfer(store.previewTransfer()), 'restore this device after reload');
      eq(store.get().xp, 190, 'undo restored original score');
      eq(store.get().previousTransfer, data.progress, 'restoring can also be undone');
      eq(store.get().previousTransfer.previousTransfer, undefined, 'one backup only');
      other = store.previewTransfer(file);
      store.addXP(1);
      ok(!store.confirmTransfer(other) && store.get().xp === 191, 'refuse stale confirmation');
      other = store.previewTransfer(file);
      saved = db.getItem(key);
      db.setItem = function () { throw Error('no space'); };
      ok(!store.confirmTransfer(other) && !store._saveFailing(), 'failed import never queued');
      eq(db.getItem(key), saved, 'failed import preserves current save and undo');
      store.addXP(2);
      ok(!store.previewTransfer(file) && !store.confirmTransfer(other), 'block transfer until queued answers save');
      db.setItem = put;
      store.addXP(3);
      eq(store.get().xp, 196, 'normal writes retry without replaying the failed import');
      var root = document.createElement('div');
      FB.screens.settings(root);
      ok(root.querySelector('.transfer-download') && root.querySelector('.transfer-open'), 'both file actions');
      root.querySelector('.transfer-undo').click();
      ok(root.querySelector('.transfer-warning') && root.querySelector('.transfer-confirm'), 'show regression and wait');
      root.querySelector('.transfer-preview .ghost').click();
      eq(store.get().xp, 196, 'cancel keeps scores');
      eq(root.querySelector('.transfer-confirm'), null, 'dismissed preview');
    } finally {
      db.setItem = put;
      if (original === null) db.removeItem(key); else put(key, original);
      store._refresh();
    }
  });

  section('v1.3: reject invalid files before touching the current save', function () {
    var store = FB.store, db = FB.testStorage, key = 'flashbass.v1', original = db.getItem(key);
    try {
      store.reset();
      var file = store.exportProgress(), before = db.getItem(key);
      ['{', '{}', 'null', '[]', '{"xp":12}', 'x'.repeat(store.transferLimit + 1)].forEach(function (raw) {
        eq(store.previewTransfer(raw), null, 'reject unreadable or unrelated file');
      });
      [
        function (f) { f.version = 2; },
        function (f) { f.exportedAt = 'today'; },
        function (f) { delete f.progress.study; },
        function (f) { f.progress.unlockedLevel = 99; },
        function (f) { f.progress.xp = -5; },
        function (f) { f.progress.settings = { sound: true }; },
        function (f) { f.progress.stars[1] = 4; },
        function (f) { f.progress.stats.right = 2; },
        function (f) { f.progress.completed['1-test'] = true; },
        function (f) { f.progress.completed['1-mc'] = 1; },
        function (f) { f.progress.study.x = { confident: 1, at: 2 }; },
        function (f) { f.progress.streak = { count: 2, lastDay: '2025-02-30' }; },
        function (f) { f.progress.items = []; },
        function (f) { f.progress.items.x = { seen: 1, right: 1, box: 6, last: 5, lvl: 1 }; },
        function (f) { f.progress.study = JSON.parse('{"__proto__":{"confident":true,"at":1}}'); }
      ].forEach(function (change, i) {
        var bad = JSON.parse(file);
        change(bad);
        eq(store.previewTransfer(JSON.stringify(bad)), null, 'reject damaged file ' + i);
      });
      eq(db.getItem(key), before, 'bad input cannot replace a save');
      db.setItem(key, 'unreadable');
      ok(!store.exportProgress() && !store.previewTransfer(file), 'never export defaults or overwrite unreadable local save');
      eq(db.getItem(key), 'unreadable', 'original still in place');
    } finally {
      if (original === null) db.removeItem(key); else db.setItem(key, original);
      store._refresh();
    }
  });

  // ---------------- Render smoke test ----------------
  section('modes: every question type renders without errors', function () {
    var api = { answer: function () {}, rate: function () {}, play: function () {} };
    FB.content.levels.forEach(function (L) {
      ['mc', 'match', 'fill', 'tap', 'ear'].forEach(function (m) {
        FB.gen.build(m, L.id).forEach(function (q) {
          var mount = document.createElement('div');
          FB.modes[q.type].render(q, mount, api);
          ok(mount.childNodes.length > 0, 'L' + L.id + ' ' + q.type + ' ' + q.id + ' rendered');
        });
      });
    });
    FB.modes._common.bindKeys(null);
  });

  // ---------------- Explorer: "Learn the shapes" lesson ----------------
  section('explorer lesson: spellings, spots and sounds come from theory', function () {
    var SH = FB.screens.explore.shapes;
    eq(SH.ROOTS.length, 12, '12 lesson roots');
    eq(FB.util.uniq(SH.ROOTS, T.pc).length, 12, 'each pitch offered once (no A# and Bb twice)');
    SH.ROOTS.forEach(function (r) {
      var P = SH.plan(r), t = P.tones, keys = Object.keys(t);
      ok(P.spot && P.spot.s <= 1, r + ': root on the E or A string');
      ok(P.lo >= 0 && P.hi <= 12 && P.hi - P.lo <= 5, r + ': small window inside frets 0-12 (' + P.lo + '-' + P.hi + ')');
      eq([t.R.name, t['3'].name, t['5'].name, t['7'].name], T.chordNotes(r, 'maj7'), r + ': R 3 5 7 spelled like maj7');
      eq([t.R.name, t.b3.name, t['5'].name, t.b7.name], T.chordNotes(r, 'min7'), r + ': R b3 5 b7 spelled like m7');
      keys.forEach(function (k) {
        eq(t[k].midi - t.R.midi, t[k].semis, r + ' ' + k + ': right distance above R');
        eq(T.midiAt(t[k].s, t[k].f), t[k].midi, r + ' ' + k + ': spot plays the pitch');
        ok(T.sameNote(t[k].name, t[k].midi), r + ' ' + k + ': name matches the pitch');
        ok(t[k].f >= P.lo && t[k].f <= P.hi, r + ' ' + k + ': inside the drawn window');
      });
      eq(FB.util.uniq(keys.map(function (k) { return t[k].s + ':' + t[k].f; })).length, keys.length, r + ': no two tones on one spot');
      eq([t['3'].s, t['3'].f - t.b3.f], [t.b3.s, 1], r + ': 3 and b3 one fret apart on one string');
      eq([t['7'].s, t['7'].f - t.b7.f], [t.b7.s, 1], r + ': 7 and b7 one fret apart on one string');
      SH.steps(P).forEach(function (st, i) { ok(st.title && st.text && st.text.indexOf('undefined') < 0, r + ': step ' + (i + 1) + ' has text'); });
      P.chords.forEach(function (ch) {
        eq(ch.notes, T.chordNotes(r, ch.key), r + ' ' + ch.key + ': chord tones');
        eq(ch.degrees.map(function (d) { return t[d].name; }), ch.notes, r + ' ' + ch.key + ': degrees match chord tones');
        eq(ch.midis.map(function (m) { return m - t.R.midi; }), T.CHORDS[ch.key].semis, r + ' ' + ch.key + ': sounds the chord');
      });
    });
    // Independent spot checks: flat keys, sharp keys and the default A.
    function four(r) { var t = SH.plan(r).tones; return [t['3'].name, t.b3.name, t['7'].name, t.b7.name]; }
    eq(four('Bb'), ['D', 'Db', 'A', 'Ab'], 'Bb: 3 b3 7 b7');
    eq(four('Eb'), ['G', 'Gb', 'D', 'Db'], 'Eb: 3 b3 7 b7');
    eq(four('F#'), ['A#', 'A', 'E#', 'E'], 'F#: 3 b3 7 b7');
    eq(four('C#'), ['E#', 'E', 'B#', 'B'], 'C#: 3 b3 7 b7');
    var a = SH.plan('A').tones;
    eq([[a.R.s, a.R.f], [a['3'].s, a['3'].f], [a.b3.s, a.b3.f], [a['7'].s, a['7'].f], [a.b7.s, a.b7.f]],
      [[0, 5], [1, 4], [1, 3], [2, 6], [2, 5]], 'A: R E5, 3 A4, b3 A3, 7 D6, b7 D5');
  });

  section('explorer lesson: deep link, root change, steps, mute and leaving', function () {
    var SH = FB.screens.explore.shapes, url = location.href, mount = document.createElement('div');
    var soundWas = FB.store.settings().sound;
    function q(sel) { return mount.querySelector(sel); }
    function button(text) {
      return Array.prototype.filter.call(mount.querySelectorAll('button'), function (b) { return b.textContent === text; })[0];
    }
    function dotLabels() {
      return Array.prototype.map.call(mount.querySelectorAll('.lesson-board .fb-dot text'), function (n) { return n.textContent; }).sort();
    }
    function keyLine() { return q('.lesson-board').nextElementSibling.textContent; }
    document.body.appendChild(mount);
    try {
      history.replaceState(null, '', '#/explore');
      FB.screens.explore(mount);
      ok(!q('.shapes-lesson'), 'plain Explorer: lesson closed');
      ok(!!q('a[href="' + SH.HASH + '"]'), 'plain Explorer: offers the lesson link');
      ok(!!q('.explore-board svg') && !!q('.explore-controls'), 'plain Explorer: board and controls');

      history.replaceState(null, '', SH.HASH);
      ok(SH.wantsLesson(), 'reads ?lesson=shapes from the hash');
      FB.screens.explore(mount);
      ok(!!q('.shapes-lesson'), 'deep link opens the lesson');
      ok(!!q('.explore-board svg') && !!q('.explore-controls'), 'free Explorer still below the lesson');
      eq(dotLabels(), ['R'], 'step 1 shows R');
      ok(!!button('← Back') && button('← Back').disabled, 'Back disabled on step 1');

      var sel = q('.shapes-lesson select');
      sel.value = 'Bb'; sel.dispatchEvent(new Event('change'));
      eq(keyLine(), 'R = B♭', 'root change to B♭');
      button('Next →').click();
      eq(dotLabels(), ['3', 'R', '♭3'], 'step 2 shows R, 3, ♭3');
      eq(keyLine(), 'R = B♭ · 3 = D · ♭3 = D♭', 'step 2 spelling in a flat key');
      ok(FB.audio._playback().notes > 0 || !FB.audio.isOn(), 'Next plays the comparison');

      sel = q('.shapes-lesson select');
      sel.value = 'F#'; sel.dispatchEvent(new Event('change'));
      button('Next →').click();
      eq(dotLabels(), ['7', 'R', '♭7'], 'step 3 shows R, 7, ♭7');
      eq(keyLine(), 'R = F♯ · 7 = E♯ (same fret as F) · ♭7 = E', 'step 3 spelling in a sharp key');
      button('← Back').click();
      eq(dotLabels(), ['3', 'R', '♭3'], 'Back returns to step 2');
      button('Next →').click(); button('Next →').click();
      eq(dotLabels(), ['3', '5', '7', 'R'], 'step 4 starts with maj7');
      var choices = mount.querySelectorAll('.shapes-lesson .choice');
      eq(choices.length, 3, 'three chords to compare');
      choices[1].click();
      eq(dotLabels(), ['3', '5', 'R', '♭7'], 'dominant 7 = R 3 5 ♭7');
      ok(q('.shapes-lesson').textContent.indexOf('From F♯maj7 to F♯7, the 7 drops one fret to ♭7.') >= 0, 'maj7 to 7 change explained');
      mount.querySelectorAll('.shapes-lesson .choice')[2].click();
      eq(dotLabels(), ['5', 'R', '♭3', '♭7'], 'minor 7 = R ♭3 5 ♭7');
      ok(q('.shapes-lesson').textContent.indexOf('From F♯7 to F♯m7, the 3 drops one fret to ♭3.') >= 0, '7 to m7 change explained');
      ok(!!button('Done ✓') && !button('Next →'), 'last step offers Done');

      // Mute is respected: no notes scheduled, and the lesson says sound is off.
      FB.store.setSetting('sound', false);
      FB.audio.stop();
      button('▶ Again').click();
      eq(FB.audio._playback().notes, 0, 'muted: Play again schedules nothing');
      button('↺ Try another root').click();
      ok(q('.shapes-lesson').textContent.indexOf('Sound is off') >= 0, 'muted: lesson says sound is off');
      eq(dotLabels(), ['R'], 'Try another root goes back to step 1');
      FB.store.setSetting('sound', soundWas);

      button('Next →').click();
      button('✕ Exit').click();
      ok(!q('.shapes-lesson'), 'Exit closes the lesson');
      ok(!!q('a[href="' + SH.HASH + '"]'), 'Exit shows the lesson link again');
      eq(location.hash, '#/explore', 'Exit returns the URL to plain Explorer');
      eq(FB.audio._playback(), { pending: false, notes: 0 }, 'Exit stops lesson sound');
      ok(!!q('.explore-board svg') && !!q('.explore-controls'), 'free Explorer still works after Exit');
    } finally {
      FB.store.setSetting('sound', soundWas);
      FB.audio.stop();
      history.replaceState(null, '', url);
      mount.remove();
    }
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
  // Waits for the async icon checks above (they time out after 8 s, so this always finishes).
  function finish() {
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
  }
  Promise.all(pending).then(finish);
})();
