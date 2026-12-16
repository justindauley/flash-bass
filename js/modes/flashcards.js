/* Flash Bass - modes/flashcards.js
 * Question type 'flash': a card that flips in 3D. Tap (or Space) to flip, then rate yourself:
 *   Again (1) = didn't know it, Got it (2), Easy (3). Ratings move the card's Leitner box.
 * Parts-of-the-bass cards show the highlighted picture on the front and the name on the back.
 */
(function () {
  'use strict';
  var FB = window.FB, el = FB.util.el, C = FB.modes._common;

  var DECK_LABEL = { parts: 'Parts of the bass', basics: 'Basics', technique: 'Technique', theory: 'Theory',
    rhythm: 'Rhythm', gear: 'Gear', history: 'History' };

  FB.modes.flash = {
    render: function (q, mount, api) {
      var c = q.card, isPart = c.deck === 'parts' && c.visual;
      var front = el('div', { class: 'face front' },
        el('div', { class: 'deck-tag', text: DECK_LABEL[c.deck] || c.deck }),
        isPart ? FB.visual.render(c.visual) : null,
        el('div', { class: 'card-main' + (c.kind === 'qa' ? ' question' : ''), text: isPart ? 'What part is this?' : c.front }),
        el('div', { class: 'flip-hint', text: 'Tap to flip' }));
      var back = el('div', { class: 'face back' },
        el('div', { class: 'deck-tag', text: DECK_LABEL[c.deck] || c.deck }),
        el('div', { class: 'card-answer', text: isPart ? c.front : c.short }),
        c.visual ? FB.visual.render(isPart ? { type: 'bass', part: c.visual.part, showLabel: true } : c.visual) : null,
        el('p', { class: 'card-back', text: c.back }),
        c.tip ? el('p', { class: 'fb-tip' }, el('strong', { text: 'Tip: ' }), c.tip) : null,
        c.sound ? el('button', { class: 'btn ghost small', type: 'button', onclick: function (e) { e.stopPropagation(); api.play(c.sound); }, text: '🔊 Hear it' }) : null);
      var card = el('div', { class: 'flashcard', role: 'button', tabindex: '0', 'aria-label': 'Flash card. Tap to flip.' },
        el('div', { class: 'flash-inner' }, front, back));
      var flipped = false;
      var rate = el('div', { class: 'rate-row', hidden: true },
        el('button', { class: 'btn rate again', type: 'button', onclick: function () { api.rate('again'); }, text: 'Again' }),
        el('button', { class: 'btn rate good', type: 'button', onclick: function () { api.rate('good'); }, text: 'Got it' }),
        el('button', { class: 'btn rate easy', type: 'button', onclick: function () { api.rate('easy'); }, text: 'Easy' }));
      var flipBtn = el('button', { class: 'btn primary', type: 'button', onclick: flip, text: 'Flip card' });

      function flip() {
        flipped = !flipped;
        card.classList.toggle('flipped', flipped);
        FB.audio.sfx.flip();
        if (flipped) {
          rate.hidden = false;
          flipBtn.hidden = true;
          if (c.sound) setTimeout(function () { api.play(c.sound); }, 300);
        }
      }
      card.addEventListener('click', flip);
      mount.appendChild(card);
      mount.appendChild(el('div', { class: 'flash-actions' }, flipBtn, rate));
      mount.appendChild(el('p', { class: 'q-hint', text: 'Be honest: "Again" brings the card back sooner.' }));
      C.bindKeys({
        ' ': flip, Enter: flip,
        '1': function () { if (flipped) api.rate('again'); },
        '2': function () { if (flipped) api.rate('good'); },
        '3': function () { if (flipped) api.rate('easy'); }
      });
    }
  };
})();
