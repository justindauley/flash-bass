/* Flash Bass - modes/matching.js
 * Question type 'match': tap a term, then its meaning (either order). 3-5 pairs per board.
 * Each first selection names the pair being attempted. A miss counts once for that pair.
 */
(function () {
  'use strict';
  var FB = window.FB, U = FB.util, el = U.el, C = FB.modes._common;

  FB.modes.match = {
    render: function (q, mount, api) {
      mount.appendChild(C.head({ prompt: q.prompt, sub: 'Pick a tile, then its match. First tries count.' }).node);
      var left = el('div', { class: 'match-col left' }), right = el('div', { class: 'match-col right' });
      mount.appendChild(el('div', { class: 'match-grid' }, left, right));
      var missed = {}, matched = 0, sel = null;

      function tile(pair, side) {
        var t = el('button', { class: 'tile', type: 'button', text: side === 'left' ? pair.left : pair.right,
          onclick: function () { choose(t, pair, side); } });
        return t;
      }

      function choose(t, pair, side) {
        if (t.classList.contains('matched')) return;
        if (!sel || sel.side === side) {
          if (sel) sel.t.classList.remove('selected');
          sel = { t: t, pair: pair, side: side };
          t.classList.add('selected');
          FB.audio.sfx.tap();
          return;
        }
        var a = sel;
        sel = null;
        a.t.classList.remove('selected');
        if (a.pair.id === pair.id) {
          a.t.classList.add('matched');
          t.classList.add('matched');
          a.t.disabled = t.disabled = true;
          matched++;
          if (matched < q.pairs.length) FB.audio.sfx.correct();
          else finish();
        } else {
          missed[a.pair.id] = true;
          [a.t, t].forEach(function (x) { x.classList.add('shake'); setTimeout(function () { x.classList.remove('shake'); }, 450); });
          FB.audio.sfx.wrong();
        }
      }

      function finish() {
        var items = q.pairs.map(function (p) { return { id: p.id, correct: !missed[p.id] }; });
        var misses = q.pairs.filter(function (p) { return missed[p.id]; });
        var count = items.length - misses.length;
        api.answer(count / items.length, {
          items: items, missedPairs: misses,
          q: Object.assign({}, q, { explain: count + ' of ' + items.length + ' pairs on your first try.' })
        });
      }

      U.shuffle(q.pairs).forEach(function (p) { left.appendChild(tile(p, 'left')); });
      U.shuffle(q.pairs).forEach(function (p) { right.appendChild(tile(p, 'right')); });
      C.bindKeys(null);
    }
  };
})();
