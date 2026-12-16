/* Flash Bass - modes/flashcards.js
 * Question type 'flash': tap, swipe or press Space to flip, then rate yourself:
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
        el('div', { class: 'flip-hint', text: 'Tap or swipe to flip' }));
      var back = el('div', { class: 'face back' },
        el('div', { class: 'deck-tag', text: DECK_LABEL[c.deck] || c.deck }),
        el('div', { class: 'card-answer', text: isPart ? c.front : c.short }),
        c.visual ? FB.visual.render(isPart ? { type: 'bass', part: c.visual.part, showLabel: true } : c.visual) : null,
        el('p', { class: 'card-back', text: c.back }),
        c.tip ? el('p', { class: 'fb-tip' }, el('strong', { text: 'Tip: ' }), c.tip) : null,
        c.sound ? el('button', { class: 'btn ghost small', type: 'button', onclick: function (e) { e.stopPropagation(); api.play(c.sound); }, text: '🔊 Hear it' }) : null);
      back.inert = true;
      var card = el('div', { class: 'flashcard', role: 'group', 'aria-label': 'Flash card' },
        el('div', { class: 'flash-inner' }, front, back));
      var flipped = false;
      var hint = el('p', { class: 'q-hint' });
      var reminder = 'Choose Again to see this card sooner.';
      hint.textContent = reminder;
      var rate = el('div', { class: 'rate-row', hidden: true },
        el('button', { class: 'btn rate again', type: 'button', onclick: function () { api.rate('again'); }, text: 'Again' }),
        el('button', { class: 'btn rate good', type: 'button', onclick: function () { api.rate('good'); }, text: 'Got it' }),
        el('button', { class: 'btn rate easy', type: 'button', onclick: function () { api.rate('easy'); }, text: 'Easy' }));
      var flipBtn = el('button', { class: 'btn primary', type: 'button', onclick: flip, text: 'Flip card' });

      function flip() {
        FB.audio.stop();
        flipped = !flipped;
        card.classList.toggle('flipped', flipped);
        front.inert = flipped;
        back.inert = !flipped;
        rate.hidden = !flipped;
        flipBtn.hidden = flipped;
        hint.textContent = flipped ? 'Swipe left for Again or right for Got it.' : reminder;
        FB.audio.sfx.flip();
        if (flipped && c.sound) FB.audio.playLater(c.sound, 300);
      }

      // The browser owns vertical scrolling. Rate only a clear horizontal swipe on the answer.
      var start = null, ignoreClick = false;
      card.addEventListener('pointerdown', function (e) {
        start = null;
        ignoreClick = false;
        if (!e.isPrimary || e.button !== 0 || e.target.closest('button, a, .wide')) return;
        start = { id: e.pointerId, x: e.clientX, y: e.clientY };
      });
      card.addEventListener('pointercancel', function () { start = null; });
      card.addEventListener('pointerup', function (e) {
        if (!start || start.id !== e.pointerId) return;
        var dx = e.clientX - start.x, dy = e.clientY - start.y;
        start = null;
        ignoreClick = Math.max(Math.abs(dx), Math.abs(dy)) > 12;
        if (Math.abs(dx) < 52 || Math.abs(dx) < 1.5 * Math.abs(dy)) return;
        if (!flipped) flip();
        else api.rate(dx < 0 ? 'again' : 'good');
      });
      card.addEventListener('click', function () {
        if (!ignoreClick) flip();
        ignoreClick = false;
      });

      function flipKey(e) {
        if (e.repeat) return;
        if (e.target.tagName === 'BUTTON' || e.target.tagName === 'A') e.target.click();
        else flip();
      }
      mount.appendChild(card);
      mount.appendChild(el('div', { class: 'flash-actions' }, flipBtn, rate));
      mount.appendChild(hint);
      C.bindKeys({
        ' ': flipKey, Enter: flipKey,
        '1': function () { if (flipped) api.rate('again'); },
        '2': function () { if (flipped) api.rate('good'); },
        '3': function () { if (flipped) api.rate('easy'); }
      });
    }
  };
})();
