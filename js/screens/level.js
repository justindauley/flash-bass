/* Flash Bass - each level opens with a short lesson before the practice choices. */
(function () {
  'use strict';
  var FB = window.FB, U = FB.util, el = U.el, icon = FB.art.icon, T = FB.theory;
  var MODES = [
    { key: 'flash', name: 'Flash Cards', desc: 'Flip and rate', color: '#ffad72' },
    { key: 'mc', name: 'Multiple Choice', desc: 'Pick an answer', color: '#b8a2ff' },
    { key: 'match', name: 'Matching', desc: 'Pair the tiles', color: '#60decf' },
    { key: 'fill', name: 'Fill in the Blank', desc: 'Complete a line', color: '#ffcf5d' },
    { key: 'tap', name: 'Fretboard Tap', desc: 'Find the note', color: '#8abaff' },
    { key: 'ear', name: 'Ear Training', desc: 'Name the sound', color: '#ff99be' }
  ];

  function lesson(id) {
    var strings = T.STRINGS.map(function (s) { return s.name; });
    var major = T.scaleNotes('C', 'major'), minor = T.scaleNotes('C', 'minor');
    var tips = [
      ['Start with open strings', 'Pluck without pressing a fret. Thickest to thinnest, the strings are ' +
        strings.join(', ') + '. On the diagram the thickest string is at the bottom. In Tap, choose its letter to play it open.'],
      ['Read tab from left to right', 'Each line is a string, with ' + strings[3] + ' on top. The number is the fret. Zero means open. Each fret toward the body raises the pitch one half step.'],
      ['Find the root', 'R marks the root, the note that names the chord. Try it on beat one. Count four beats per bar in 4/4. For Tap, use frets 1 through 12.'],
      ['Read the shapes', 'R is the root. Count it as 1 in the major scale. A ♭ lowers a note by one fret. In C, ♭3 changes ' +
        major[2] + ' to ' + T.pretty(minor[2]) + ' and ♭7 changes ' + major[6] + ' to ' + T.pretty(minor[6]) + '.'],
      ['Build a seventh chord', 'Start at the root (R). Skip letters to get 1, 3, 5, 7. A ♭ lowers that note by one fret. A plain 7 means dominant, with a lowered seventh.']
    ];
    var tip = tips[id - 1];
    var box = el('section', { class: 'lesson' }, el('h2', {}, icon('bolt'), tip[0]), el('p', { text: tip[1] }));
    if (id === 5) {
      ['maj7', 'dom7', 'min7'].forEach(function (type) {
        box.appendChild(el('div', { class: 'chord-example' }, el('strong', { text: T.chordName('C', type) }),
          el('span', { text: T.CHORDS[type].name }), el('b', { text: T.chordNotes('C', type).map(T.pretty).join(' ') })));
      });
    }
    if (id >= 4) box.appendChild(el('a', { class: 'lesson-link', href: '#/explore?lesson=shapes' }, 'Explore the fretboard', icon('right')));
    return box;
  }

  FB.screens.level = function (root, id) {
    var L = FB.content.level(id);
    if (!L) { location.hash = '#/'; return; }
    if (!FB.store.isUnlocked(L.id)) {
      U.clear(root).appendChild(el('div', { class: 'screen center' }, icon('lock'),
        el('h2', { text: 'Level ' + L.id + ' is locked' }),
        el('p', { text: 'Pass the Level ' + (L.id - 1) + ' test to unlock it, or turn on “Unlock all levels” in Settings.' }),
        el('a', { class: 'btn', href: '#/level/' + (L.id - 1), text: 'Go to Level ' + (L.id - 1) })));
      return;
    }
    var ids = FB.gen.cardsAt(L.id).map(function (c) { return c.id; });
    var mastery = Math.round(FB.store.mastery(ids) * 100), stars = FB.store.stars(L.id);
    var head = el('header', { class: 'level-head' },
      el('a', { class: 'icon-btn', href: '#/', 'aria-label': 'Back to home' }, icon('back')),
      el('div', {}, el('div', { class: 'lvl-num', text: 'Level ' + L.id }), el('h1', { text: L.name })));
    var progress = el('div', { class: 'mastery' },
      el('div', { class: 'xpbar' }, el('div', { style: { width: mastery + '%' } })),
      el('span', { class: 'muted small', text: mastery + '% of ' + ids.length + ' cards mastered' }));
    var grid = el('section', { class: 'mode-grid' });
    MODES.forEach(function (m) {
      grid.appendChild(el('a', { class: 'mode-tile', href: '#/play/' + m.key + '/' + L.id, style: { '--mode': m.color } },
        icon(m.key), el('strong', { text: m.name }), el('span', { class: 'muted small', text: m.desc })));
    });
    var next = FB.content.level(L.id + 1);
    var test = el('a', { class: 'test-tile', href: '#/play/test/' + L.id }, icon('trophy'),
      el('div', {}, el('strong', { text: 'Level Test' }),
        el('div', { class: 'muted small', text: L.test.count + ' questions. Score ' + Math.round(L.test.pass * 100) + '% to ' + (next ? 'unlock ' + next.name : 'pass') + '.' })),
      el('span', { class: 'stars', 'aria-label': stars + ' stars' }, [1, 2, 3].map(function (n) { return el('span', { class: n <= stars ? 'on' : '', text: '★' }); })));
    var learn = el('details', { class: 'outline' },
      el('summary', { text: 'What you’ll learn' }),
      el('ul', {}, L.learn.map(function (x) { return el('li', { text: x }); })));
    U.clear(root).appendChild(el('main', { class: 'screen level', style: { '--lvl': L.color } }, head, progress, lesson(id),
      el('h2', { class: 'section-title', text: 'Practice' }), grid, test, learn));
  };

  FB.screens.MODES = MODES;
})();
