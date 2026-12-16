/* Flash Bass - modes/matching.js
 * Question type 'match': tap a term, then its meaning (either order). 3-5 pairs per board.
 * Each wrong pairing costs 20% of the board's credit; each pair's own result is saved.
 */
(function () {
  'use strict';
  var FB = window.FB, U = FB.util, el = U.el, C = FB.modes._common;

  FB.modes.match = {
    render: function (q, mount, api) {
      mount.appendChild(C.head({ prompt: q.prompt, sub: 'Tap one tile on each side.' }).node);
      var left = el('div', { class: 'match-col left' }), right = el('div', { class: 'match-col right' });
      mount.appendChild(el('div', { class: 'match-grid' }, left, right));
      var missed = {}, mistakes = 0, matched = 0, sel = null;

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
          mistakes++;
          missed[a.pair.id] = missed[pair.id] = true;
          [a.t, t].forEach(function (x) { x.classList.add('shake'); setTimeout(function () { x.classList.remove('shake'); }, 450); });
          FB.audio.sfx.wrong();
        }
      }

      function finish() {
        var credit = Math.max(0, 1 - mistakes * 0.2);
        api.answer(credit, {
          items: q.pairs.map(function (p) { return { id: p.id, correct: !missed[p.id] }; }),
          q: Object.assign({}, q, { explain: mistakes ? mistakes + ' wrong pairing' + (mistakes === 1 ? '' : 's') + '. Missed items will come back sooner.' : 'Perfect board!' })
        });
      }

      U.shuffle(q.pairs).forEach(function (p) { left.appendChild(tile(p, 'left')); });
      U.shuffle(q.pairs).forEach(function (p) { right.appendChild(tile(p, 'right')); });
      C.bindKeys(null);
    }
  };
})();
