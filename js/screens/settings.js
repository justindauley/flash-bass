/* Flash Bass - screens/settings.js
 * Sound, volume, phone-speaker octave boost, unlock all levels, stats, reset.
 */
(function () {
  'use strict';
  var FB = window.FB, U = FB.util, el = U.el;

  FB.screens.settings = function (root, message) {
    var st = FB.store.get(), set = st.settings;

    function toggle(key, label, help, after) {
      return el('label', { class: 'setting' },
        el('div', {}, el('strong', { text: label }), help ? el('div', { class: 'muted small', text: help }) : null),
        el('input', { type: 'checkbox', class: 'switch', checked: !!set[key], onchange: function (e) { FB.store.setSetting(key, e.target.checked); if (after) after(); } }));
    }

    var vol = el('input', { type: 'range', min: '0', max: '1', step: '0.05', value: String(set.volume), 'aria-label': 'Volume',
      onchange: function (e) { FB.store.setSetting('volume', parseFloat(e.target.value)); FB.audio.playNote(FB.theory.STRINGS[1].midi); } });

    var acc = st.stats.answered ? Math.round((st.stats.right / st.stats.answered) * 100) : 0;
    var mastered = Object.keys(st.items).filter(function (k) { return st.items[k].box >= 3; }).length;

    U.clear(root).appendChild(el('div', { class: 'screen settings' },
      el('header', { class: 'page-head' }, el('h1', { text: '⚙️ Settings' })),
      el('section', { class: 'card-box' },
        toggle('sound', 'Sound', 'Bass notes and game sounds', function () { FB.audio.stop(); }),
        el('label', { class: 'setting' }, el('div', {}, el('strong', { text: 'Volume' })), vol),
        toggle('octaveUp', 'Phone speaker boost', 'Plays notes one octave higher. Phone speakers can\'t play the lowest bass notes; use headphones for the real sound.'),
        el('div', { class: 'setting' }, el('div', {}, el('strong', { text: 'Test sound' }), el('div', { class: 'muted small', text: 'Plays E A D G. Silent? Turn your phone\'s silent mode off, turn the volume up, or try headphones.' })),
          el('button', { class: 'btn ghost small', type: 'button', text: '▶ Play', onclick: function () { FB.audio.playSeq(FB.theory.STRINGS.map(function (s) { return s.midi; }), 0.5); } })),
        toggle('unlockAll', 'Unlock all levels', 'Open every level for practice. Each test still requires five completed rounds.')),
      el('section', { class: 'card-box' },
        el('h2', { class: 'section-title', text: 'Your stats' }),
        el('div', { class: 'stat-row' },
          stat(String(st.xp), 'XP'), stat(String(st.stats.answered), 'Answers'), stat(acc + '%', 'Accuracy')),
        el('div', { class: 'stat-row' },
          stat(String(mastered), 'Items mastered'), stat(String(st.bestCombo), 'Best combo'), stat(String(st.stats.sessions), 'Practice days'))),
      FB.screens.transfer(root, message),
      el('section', { class: 'card-box' },
        el('h2', { class: 'section-title', text: 'Local save' }),
        el('p', { class: 'muted small', text: 'Progress is saved in this browser on this device only.' }),
        el('button', { class: 'btn danger', type: 'button', text: 'Reset all progress', onclick: function () {
          if (window.confirm('Erase all progress, card piles and the undo copy on this device? This cannot be undone.')) {
            FB.store.reset();
            location.hash = '#/';
          }
        } })),
      el('p', { class: 'muted small center', text: 'Flash Bass v' + FB.VERSION + '. All sounds and drawings are made in code.' })));
  };

  function stat(v, label) { return el('div', { class: 'stat' }, el('strong', { text: v }), el('span', { text: label })); }
})();
