/* Flash Bass - screens/level.js
 * One level: what you'll learn, mastery, the 6 practice modes, and the Level Test.
 */
(function () {
  'use strict';
  var FB = window.FB, U = FB.util, el = U.el;

  var MODES = [
    { key: 'flash', icon: '🃏', name: 'Flash Cards', desc: 'Flip, learn, rate yourself' },
    { key: 'mc', icon: '✅', name: 'Multiple Choice', desc: 'Pick the right answer' },
    { key: 'match', icon: '🧩', name: 'Matching', desc: 'Pair terms with meanings' },
    { key: 'fill', icon: '✏️', name: 'Fill in the Blank', desc: 'Type the missing word' },
    { key: 'tap', icon: '👆', name: 'Fretboard Tap', desc: 'Find notes on the neck' },
    { key: 'ear', icon: '🎧', name: 'Ear Training', desc: 'Listen and identify' }
  ];

  FB.screens.level = function (root, id) {
    var L = FB.content.level(id);
    if (!L) { location.hash = '#/'; return; }
    if (!FB.store.isUnlocked(L.id)) {
      U.clear(root).appendChild(el('div', { class: 'screen center' },
        el('h2', { text: '🔒 Level ' + L.id + ' is locked' }),
        el('p', { text: 'Pass the Level ' + (L.id - 1) + ' test to unlock it, or turn on "Unlock all levels" in Settings.' }),
        el('a', { class: 'btn', href: '#/level/' + (L.id - 1), text: 'Go to Level ' + (L.id - 1) })));
      return;
    }
    var ids = FB.gen.cardsAt(L.id).map(function (c) { return c.id; });
    var mastery = Math.round(FB.store.mastery(ids) * 100), stars = FB.store.stars(L.id);

    var head = el('header', { class: 'level-head', style: { '--lvl': L.color } },
      el('a', { class: 'icon-btn', href: '#/', 'aria-label': 'Back to home', text: '←' }),
      el('div', { class: 'lvl-badge big' }, el('span', { text: L.icon })),
      el('div', {}, el('div', { class: 'lvl-num', text: 'Level ' + L.id }), el('h1', { text: L.name }), el('p', { class: 'muted', text: L.tagline })));

    var learn = el('section', { class: 'card-box' },
      el('h2', { class: 'section-title', text: 'What you\'ll learn' }),
      el('ul', { class: 'learn-list' }, L.learn.map(function (x) { return el('li', { text: x }); })),
      el('div', { class: 'mastery' }, el('div', { class: 'xpbar' }, el('div', { style: { width: mastery + '%' } })),
        el('span', { class: 'muted small', text: mastery + '% of ' + ids.length + ' cards mastered' })));

    var grid = el('section', { class: 'mode-grid' });
    MODES.forEach(function (m) {
      grid.appendChild(el('a', { class: 'mode-tile', href: '#/play/' + m.key + '/' + L.id },
        el('span', { class: 'mode-icon', text: m.icon }), el('strong', { text: m.name }), el('span', { class: 'muted small', text: m.desc })));
    });

    var nextL = FB.content.level(L.id + 1);
    var test = el('a', { class: 'test-tile', href: '#/play/test/' + L.id, style: { '--lvl': L.color } },
      el('div', {}, el('strong', { text: '🏆 Level Test' }),
        el('div', { class: 'muted small', text: L.test.count + ' mixed questions. Score ' + Math.round(L.test.pass * 100) + '%+ to pass' + (nextL ? ' and unlock ' + nextL.name + '.' : '.') })),
      el('span', { class: 'stars big' }, [1, 2, 3].map(function (n) { return el('span', { class: n <= stars ? 'on' : '', text: '★' }); })));

    U.clear(root).appendChild(el('div', { class: 'screen level' }, head, learn,
      el('h2', { class: 'section-title', text: 'Practice' }), grid, test));
  };

  FB.screens.MODES = MODES;
})();
