/* Flash Bass - Home. Show the next earned level even when all courses are open. */
(function () {
  'use strict';
  var FB = window.FB, U = FB.util, el = U.el, icon = FB.art.icon;

  FB.screens.home = function (root) {
    var st = FB.store.get(), rank = FB.store.rank(), streak = FB.store.liveStreak();
    var levels = FB.content.levels, next = rank.next, passed = 0;
    var unlocked = levels.filter(function (L) { return FB.store.isUnlocked(L.id); });
    var current = FB.content.level(Math.min(st.unlockedLevel, levels.length)) || levels[0];
    var pct = next ? Math.floor((st.xp - rank.min) * 100 / (next.min - rank.min)) : 100;
    var top = el('header', { class: 'home-head' },
      el('h1', { class: 'brand', 'aria-label': 'Flash Bass' }, icon('bolt'), 'Flash', el('span', { text: 'Bass' })),
      el('div', { class: 'streak' }, icon('flame'), streak + ' day streak'));
    var player = el('section', { class: 'player', 'aria-label': 'Rank progress' },
      el('div', { class: 'rank' }, el('strong', { text: rank.title }),
        el('span', { class: 'xp', text: st.xp + ' XP' })),
      el('div', { class: 'xpbar' }, el('div', { style: { width: pct + '%' } })),
      el('div', { class: 'muted small', text: next ? (next.min - st.xp) + ' XP to ' + next.title : 'Top rank reached!' }));
    var hero = el('a', { class: 'hero', href: '#/level/' + current.id },
      FB.art.poster(),
      el('div', { class: 'hero-copy' },
        el('div', { class: 'lvl-num', text: 'Level ' + current.id + ' of ' + levels.length }),
        el('h2', { text: current.name }), el('p', { text: current.tagline }),
        el('span', { class: 'start' }, icon('play'), st.xp ? 'Continue' : 'Start playing')));
    var mix = el('a', { class: 'daily', href: '#/play/mix/' + unlocked[unlocked.length - 1].id },
      el('span', { class: 'mix-symbol' }, icon('mix')),
      el('div', {}, el('strong', { text: 'Daily Mix' }), el('div', { class: 'muted small', text: 'Practice across unlocked levels' })), icon('right'));

    var library = el('a', { class: 'daily library-link', href: '#/library' },
      el('span', { class: 'mix-symbol' }, icon('library')),
      el('div', {}, el('strong', { text: 'Bass Library' }),
        el('div', { class: 'muted small', text: 'History, players, gear and slang' })), icon('right'));
    var path = el('section', { class: 'level-path' });
    levels.forEach(function (L) {
      var open = FB.store.isUnlocked(L.id), stars = FB.store.stars(L.id);
      if (stars) passed++;
      var rounds = FB.store.progress(L.id);
      var state = open ? (stars ? 'Level passed' : rounds.ready ? 'Test ready' : rounds.done.length + ' of ' + rounds.total + ' modules complete') : 'Pass Level ' + (L.id - 1) + ' to unlock';
      path.appendChild(el(open ? 'a' : 'div', {
        class: 'level-node' + (open ? '' : ' locked'), href: open ? '#/level/' + L.id : null,
        style: { '--lvl': L.color }, 'aria-label': 'Level ' + L.id + ', ' + L.name + ', ' + state + ', ' + stars + ' stars'
      }, el('span', { class: 'lvl-badge', text: String(L.id) }),
      el('div', { class: 'lvl-info' }, el('strong', { text: L.name }), el('div', { class: 'muted small', text: state })),
      stars ? el('span', { class: 'earned', text: '★'.repeat(stars) }) : null,
      icon(open ? 'right' : 'lock')));
    });
    var title = el('div', { class: 'path-title' }, el('h2', { text: 'Your path' }),
      el('span', { class: 'muted small', text: passed + ' of ' + levels.length + ' passed' }));
    U.clear(root).appendChild(el('main', { class: 'screen home' }, top, player, hero, mix, library, title, path));
  };
})();
