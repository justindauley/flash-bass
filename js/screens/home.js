/* Flash Bass - screens/home.js
 * Home: rank + XP bar, daily streak, Daily Mix button, and the 5-level path.
 */
(function () {
  'use strict';
  var FB = window.FB, U = FB.util, el = U.el;

  FB.screens.home = function (root) {
    var st = FB.store.get(), rank = FB.store.rank(), streak = FB.store.liveStreak();
    var next = rank.next;
    var pct = next ? Math.round(((st.xp - rank.min) / (next.min - rank.min)) * 100) : 100;

    var hero = el('section', { class: 'hero' },
      el('div', { class: 'brand' }, logo(), el('div', {}, el('h1', { text: 'Flash Bass' }), el('p', { class: 'muted', text: 'Learn the 4-string, one groove at a time' }))),
      el('div', { class: 'player' },
        el('div', { class: 'rank' }, el('span', { class: 'rank-title', text: rank.title }), el('span', { class: 'xp', text: st.xp + ' XP' })),
        el('div', { class: 'xpbar' }, el('div', { style: { width: pct + '%' } })),
        el('div', { class: 'muted small', text: next ? (next.min - st.xp) + ' XP to ' + next.title : 'Top rank reached!' })),
      el('div', { class: 'streak' + (streak ? ' on' : '') }, el('span', { class: 'flame', text: '🔥' }),
        el('strong', { text: String(streak) }), el('span', { text: streak === 1 ? 'day streak' : 'day streak' })));

    var mix = el('a', { class: 'btn primary huge', href: '#/play/mix/' + highestUnlocked() },
      el('span', { text: '⚡ Daily Mix' }), el('small', { text: 'A quick mix of everything you have unlocked' }));

    var path = el('section', { class: 'level-path' }, el('h2', { class: 'section-title', text: 'Your path' }));
    FB.content.levels.forEach(function (L, i) {
      var unlocked = FB.store.isUnlocked(L.id), stars = FB.store.stars(L.id);
      var ids = FB.gen.cardsAt(L.id).map(function (c) { return c.id; });
      var mastery = Math.round(FB.store.mastery(ids) * 100);
      var node = el(unlocked ? 'a' : 'div', {
        class: 'level-node' + (unlocked ? '' : ' locked') + (i % 2 ? ' right' : ''), href: unlocked ? '#/level/' + L.id : null,
        style: { '--lvl': L.color }, 'aria-label': 'Level ' + L.id + ': ' + L.name + (unlocked ? '' : ' (locked)')
      },
        el('div', { class: 'lvl-badge' }, el('span', { text: unlocked ? L.icon : '🔒' })),
        el('div', { class: 'lvl-info' },
          el('div', { class: 'lvl-num', text: 'Level ' + L.id }),
          el('div', { class: 'lvl-name', text: L.name }),
          el('div', { class: 'lvl-tag muted small', text: unlocked ? L.tagline : 'Pass the Level ' + (L.id - 1) + ' test to unlock' }),
          unlocked ? el('div', { class: 'lvl-meta' },
            el('span', { class: 'stars' }, [1, 2, 3].map(function (n) { return el('span', { class: n <= stars ? 'on' : '', text: '★' }); })),
            el('span', { class: 'muted small', text: mastery + '% mastered' })) : null));
      path.appendChild(node);
    });

    U.clear(root).appendChild(el('div', { class: 'screen home' }, hero, mix, path));
  };

  function highestUnlocked() {
    var h = 1;
    FB.content.levels.forEach(function (L) { if (FB.store.isUnlocked(L.id)) h = L.id; });
    return h;
  }

  /** Small original logo: a bass headstock silhouette with a lightning bolt. */
  function logo() {
    var s = FB.svg.s;
    var svg = FB.svg.root(64, 64, 'logo', 'Flash Bass logo');
    svg.appendChild(s('rect', { x: 2, y: 2, width: 60, height: 60, rx: 16, class: 'logo-bg' }));
    svg.appendChild(s('path', { d: 'M36 8 L22 36 L32 36 L26 56 L44 26 L34 26 L40 8 Z', class: 'logo-bolt' }));
    return svg;
  }
  FB.screens.logo = logo;
})();
