/* Flash Bass - modes/fretboard-tap.js
 * Question type 'tap': find a note by tapping the fretboard.
 *  q.targets      [{s, f}] every correct spot (any one counts)
 *  q.dots         reference dots to show first (e.g. the root)
 *  q.highlightString  tint one string ("on the A string")
 *  q.revealAll    after answering, show every correct spot
 */
(function () {
  'use strict';
  var FB = window.FB, el = FB.util.el, T = FB.theory, C = FB.modes._common;

  FB.modes.tap = {
    render: function (q, mount, api) {
      mount.appendChild(C.head({ prompt: q.prompt, sub: q.sub }).node);
      var done = false;
      var board = FB.svg.fretboard({
        lo: q.view[0], hi: q.view[1], dots: q.dots || [], highlightString: q.highlightString,
        onTap: function (s, f) {
          if (done) return;
          done = true;
          var ok = q.targets.some(function (t) { return t.s === s && t.f === f; });
          var dots = (q.dots || []).slice();
          var tappedName = T.pretty(T.nameOf(T.midiAt(s, f)));
          if (ok) {
            var show = q.revealAll ? q.targets : [{ s: s, f: f }];
            show.forEach(function (t) { dots.push({ s: t.s, f: t.f, label: T.pretty(T.nameOf(T.midiAt(t.s, t.f))), cls: 'good' }); });
          } else {
            dots.push({ s: s, f: f, label: tappedName, cls: 'bad' });
            q.targets.forEach(function (t) { dots.push({ s: t.s, f: t.f, label: T.pretty(T.nameOf(T.midiAt(t.s, t.f))), cls: 'good' }); });
          }
          board.setDots(dots);
          board.classList.remove('tappable');
          // Let feedback play exactly one example: the interval, or a single correct spot.
          var target = ok ? { s: s, f: f } : q.targets[0];
          var q2 = Object.assign({}, q, {
            revealSound: q.revealSound || { kind: 'pos', s: target.s, f: target.f },
            explain: ok ? q.explain : 'You tapped ' + tappedName + '. ' + (q.explain || '')
          });
          api.answer(ok, { chosen: tappedName, q: q2 });
        }
      });
      var wrap = el('div', { class: 'visual visual-fretboard tap-board' + (q.view[1] - q.view[0] > 7 ? ' wide' : '') }, board);
      mount.appendChild(wrap);
      var hint = q.view[0] > 0 ? 'Use frets ' + q.view[0] + ' to ' + q.view[1] + '.' : 'For open strings, tap a letter or the line left of the nut.';
      if (q.view[1] - q.view[0] > 7) hint += ' Slide the neck sideways to see more frets.';
      mount.appendChild(el('p', { class: 'q-hint', text: hint }));
      C.bindKeys(null);
      if (q.view[1] - q.view[0] > 7) setTimeout(function () { scrollToDots(wrap, q); }, 30);
    }
  };

  /** On narrow phones the 12-fret board scrolls sideways; start near the reference dot. */
  function scrollToDots(wrap, q) {
    if (!q.dots || !q.dots.length) return;
    var svg = wrap.querySelector('svg');
    var x = svg.layout.x(q.dots[0].f) / svg.layout.w * svg.getBoundingClientRect().width;
    wrap.scrollLeft = Math.max(0, x - wrap.clientWidth / 3);
  }
})();
