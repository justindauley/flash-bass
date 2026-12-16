/* Flash Bass - modes/ear-training.js
 * Question type 'ear': listen (big play button), then pick an answer.
 * q.sound plays automatically once; q.reference (optional) adds a "Reference" button,
 * for example E A D G before guessing an open string.
 */
(function () {
  'use strict';
  var FB = window.FB, el = FB.util.el, C = FB.modes._common;

  FB.modes.ear = {
    render: function (q, mount, api) {
      mount.appendChild(C.head(q).node);
      var play = el('button', { class: 'play-big', type: 'button', 'aria-label': 'Play the sound again',
        onclick: function () { pulse(play); api.play(q.sound); } },
        el('span', { class: 'play-icon', text: '▶' }), el('span', { text: 'Listen' }));
      var row = el('div', { class: 'ear-row' }, play);
      if (q.reference) {
        row.appendChild(el('button', { class: 'btn ghost', type: 'button', onclick: function () { api.play(q.reference); },
          text: '🎯 Reference: ' + (q.reference.label || '') }));
      }
      mount.appendChild(row);
      mount.appendChild(C.choiceButtons(q, function (choice, ok) { api.answer(ok, { chosen: choice }); }));
      setTimeout(function () { pulse(play); api.play(q.sound); }, 400);
    }
  };

  function pulse(node) {
    node.classList.remove('pulsing');
    void node.offsetWidth;
    node.classList.add('pulsing');
  }
})();
