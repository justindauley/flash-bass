/* Flash Bass - modes/multiple-choice.js
 * Question type 'mc': a prompt (maybe with a diagram) and 2-4 answer buttons.
 * After answering, fretboard diagrams can show q.revealDots (e.g. where the octave is).
 */
(function () {
  'use strict';
  var FB = window.FB, C = FB.modes._common;

  FB.modes.mc = {
    render: function (q, mount, api) {
      var h = C.head(q);
      mount.appendChild(h.node);
      if (q.sound) {
        mount.appendChild(FB.util.el('button', { class: 'btn ghost small', type: 'button', onclick: function () { api.play(q.sound); }, text: '🔊 Play' }));
      }
      mount.appendChild(C.choiceButtons(q, function (choice, ok) {
        var svg = h.visualWrap && h.visualWrap.querySelector('svg');
        if (svg && svg.setDots && q.revealDots) svg.setDots(q.revealDots);
        api.answer(ok, { chosen: choice });
      }));
    }
  };
})();
