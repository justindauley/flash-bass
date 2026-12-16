/* Flash Bass - screens/glossary.js
 * Searchable list of every authored card, grouped by deck. Tap a row to expand it
 * (full explanation, diagram, sound). Shows a dot for cards you've mastered.
 */
(function () {
  'use strict';
  var FB = window.FB, U = FB.util, el = U.el;

  var DECKS = [['all', 'All'], ['parts', 'Parts'], ['basics', 'Basics'], ['technique', 'Technique'], ['theory', 'Theory'],
    ['rhythm', 'Rhythm'], ['gear', 'Gear'], ['history', 'History']];

  FB.screens.glossary = function (root) {
    var state = { q: '', deck: 'all' };
    var list = el('div', { class: 'gloss-list' });

    function render() {
      U.clear(list);
      var q = U.norm(state.q);
      var cards = FB.content.cards.filter(function (c) {
        if (state.deck !== 'all' && c.deck !== state.deck) return false;
        if (!q) return true;
        return U.norm(c.front + ' ' + c.short + ' ' + c.back).indexOf(q) >= 0;
      }).sort(function (a, b) { return a.level - b.level || a.front.localeCompare(b.front); });
      if (!cards.length) list.appendChild(el('p', { class: 'muted', text: 'Nothing matches "' + state.q + '".' }));
      cards.forEach(function (c) {
        var body = el('div', { class: 'gloss-body' });
        var details = el('details', { class: 'gloss-item', ontoggle: function () {
          if (details.open && !body.firstChild) {
            body.appendChild(el('p', { text: c.back }));
            if (c.visual) body.appendChild(FB.visual.render(c.deck === 'parts' ? { type: 'bass', part: c.visual.part, showLabel: true } : c.visual));
            if (c.tip) body.appendChild(el('p', { class: 'fb-tip' }, el('strong', { text: 'Tip: ' }), c.tip));
            if (c.sound) body.appendChild(el('button', { class: 'btn ghost small', type: 'button', onclick: function () { FB.audio.play(c.sound); }, text: '🔊 Hear it' }));
          }
        } },
          el('summary', {},
            el('span', { class: 'gloss-front' }, FB.store.box(c.id) >= 3 ? el('span', { class: 'mastered-dot', title: 'Mastered' }) : null, c.front),
            el('span', { class: 'gloss-short muted', text: c.kind === 'qa' ? c.short : c.short }),
            el('span', { class: 'gloss-lvl', text: 'L' + c.level })),
          body);
        list.appendChild(details);
      });
    }

    var search = el('input', { type: 'search', class: 'search', placeholder: 'Search terms...', 'aria-label': 'Search the glossary',
      oninput: function (e) { state.q = e.target.value; render(); } });
    var chips = el('div', { class: 'chips' });
    DECKS.forEach(function (d) {
      var b = el('button', { class: 'chip' + (d[0] === state.deck ? ' on' : ''), type: 'button', text: d[1], onclick: function () {
        state.deck = d[0];
        Array.prototype.forEach.call(chips.children, function (x) { x.classList.remove('on'); });
        b.classList.add('on');
        render();
      } });
      chips.appendChild(b);
    });

    U.clear(root).appendChild(el('div', { class: 'screen glossary' },
      el('header', { class: 'page-head' }, el('h1', { text: '📖 Glossary' }), el('p', { class: 'muted', text: FB.content.cards.length + ' cards. Tap one to open it.' })),
      search, chips, list));
    render();
  };
})();
