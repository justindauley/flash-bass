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
      function showChoices() {
        mount.appendChild(C.choiceButtons(q, function (choice, ok) {
          FB.audio.stop();
          api.answer(ok, { chosen: choice });
        }));
      }
      // Sound off or volume zero: don't let the player guess blind. Offer to turn sound on first;
      // the answer buttons (and their keyboard shortcuts) only appear after that.
      if (!FB.audio.isOn()) {
        C.bindKeys(null);
        row.hidden = true;
        var gate = el('div', { class: 'sound-off' },
          el('p', { text: '🔇 Sound is off, and this question needs your ears.' }),
          el('button', { class: 'btn primary', type: 'button', text: 'Turn sound on', onclick: function () {
            FB.store.setSetting('sound', true);
            if (!(FB.store.settings().volume > 0)) FB.store.setSetting('volume', 0.8);
            FB.audio.unlock();
            gate.remove();
            row.hidden = false;
            showChoices();
            pulse(play); api.play(q.sound);
          } }));
        mount.appendChild(gate);
        return;
      }
      showChoices();
      if (mount.isConnected) FB.audio.playLater(q.sound, 400, function () { pulse(play); });
    }
  };

  function pulse(node) {
    node.classList.remove('pulsing');
    void node.offsetWidth;
    node.classList.add('pulsing');
  }
})();
