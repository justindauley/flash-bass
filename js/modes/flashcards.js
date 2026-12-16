/* Flash Bass - modes/flashcards.js
 * Study is unscored. Choose Learning or Confident after a flip.
 * Parts-of-the-bass cards show the highlighted picture on the front and the name on the back.
 */
(function () {
  'use strict';
  var FB = window.FB, el = FB.util.el, C = FB.modes._common;

  var DECK_LABEL = { guide: 'Practice guide', parts: 'Parts of the bass', basics: 'Basics', technique: 'Technique', theory: 'Theory',
    rhythm: 'Rhythm', gear: 'Gear', history: 'History' };

  FB.modes.flash = {
    render: function (q, mount, api) {
      var c = q.card, isPart = c.deck === 'parts' && c.visual;
      var front = el('div', { class: 'face front' },
        el('div', { class: 'deck-tag', text: DECK_LABEL[c.deck] || c.deck }),
        isPart ? FB.visual.render(c.visual) : null,
        el('div', { class: 'card-main' + (c.kind === 'qa' ? ' question' : ''), text: isPart ? 'Bass close-up' : c.front }),
        el('div', { class: 'flip-hint', text: 'Tap or swipe to flip' }));
      var back = el('div', { class: 'face back' },
        el('div', { class: 'deck-tag', text: DECK_LABEL[c.deck] || c.deck }),
        el('div', { class: 'card-answer', text: isPart ? c.front : c.short }),
        c.visual ? FB.visual.render(isPart ? { type: 'bass', part: c.visual.part, showLabel: true } : c.visual) : null,
        el('p', { class: 'card-back', text: c.back }),
        c.rows ? el('div', { class: 'study-table' }, c.rows.map(function (row) {
          return el('div', {}, el('span', { text: row[0] }), el('b', { text: row[1] }));
        })) : null,
        c.tip ? el('p', { class: 'fb-tip' }, el('strong', { text: 'Tip: ' }), c.tip) : null,
        c.sound ? el('button', { class: 'btn ghost small', type: 'button', onclick: function (e) { e.stopPropagation(); api.play(c.sound); }, text: '🔊 Hear it' }) : null);
      back.inert = true;
      var card = el('div', { class: 'flashcard', role: 'group', 'aria-label': 'Flash card' },
        el('div', { class: 'flash-inner' }, front, back));
      var flipped = false;
      var hint = el('p', { class: 'q-hint' });
      var reminder = 'Study at your own pace. Cards don’t count toward your score.';
      hint.textContent = reminder;
      var rate = el('div', { class: 'rate-row', hidden: true },
        el('button', { class: 'btn rate again', type: 'button', onclick: function () { if (flipped) api.rate('again'); }, text: q.confident ? 'Back to learning' : 'Keep learning' }),
        el('button', { class: 'btn rate good', type: 'button', onclick: function () { if (flipped) api.rate('good'); }, text: q.confident ? 'Still confident' : 'Confident' }));
      var flipBtn = el('button', { class: 'btn primary', type: 'button', onclick: flip, text: 'Flip card' });

      function flip() {
        FB.audio.stop();
        flipped = !flipped;
        card.classList.toggle('flipped', flipped);
        front.inert = flipped;
        back.inert = !flipped;
        rate.hidden = !flipped;
        flipBtn.hidden = flipped;
        hint.textContent = flipped ? 'Swipe left for Learning or right for Confident.' : reminder;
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
        '2': function () { if (flipped) api.rate('good'); }
      });
    }
  };

  // A pass visits each card in the selected pile once. Moving a card saves immediately.
  FB.study.open = function (root, level, confident) {
    var L = FB.content.level(level);
    if (!L || !FB.store.isUnlocked(level)) { location.hash = L ? '#/level/' + level : '#/'; return; }
    var name = confident ? 'confident' : 'learning';
    var queue = FB.study.piles(level)[name], i = 0;
    var head = el('header', { class: 'level-head' },
      el('a', { class: 'icon-btn', href: '#/level/' + level, 'aria-label': 'Back to level' }, FB.art.icon('back')),
      el('div', {}, el('div', { class: 'lvl-num', text: 'Level ' + level }), el('h1', { text: 'Flash Cards' })));
    var tabs = el('nav', { class: 'pile-tabs', 'aria-label': 'Card piles' });
    var mount = el('section', { class: 'study-card' });
    var count = el('div', { class: 'small muted center', 'aria-live': 'polite' });
    FB.util.clear(root).appendChild(el('main', { class: 'screen study', style: { '--lvl': L.color } }, head, tabs, count, mount));

    function draw() {
      FB.audio.stop();
      C.bindKeys(null);
      window.scrollTo(0, 0);
      var piles = FB.study.piles(level);
      FB.util.clear(tabs);
      ['learning', 'confident'].forEach(function (k) {
        tabs.appendChild(el('a', { href: '#/study/' + level + (k === 'confident' ? '/confident' : ''),
          'aria-current': k === name ? 'page' : null, class: 'btn' },
          k === 'learning' ? 'Learning' : 'Confident', el('b', { text: String(piles[k].length) })));
      });
      FB.util.clear(mount);
      if (i >= queue.length) {
        count.textContent = '';
        var message = !piles.learning.length ? 'Every card is in Confident.' :
          confident && !queue.length ? 'Move cards here when you feel ready.' : 'You’ve reached the end of this pile.';
        mount.appendChild(el('div', { class: 'card-box center study-end' },
          el('h2', { text: queue.length ? 'Stack finished' : 'This pile is empty' }), el('p', { text: message }),
          el('div', { class: 'btn-col' },
            piles[name].length ? el('button', { class: 'btn primary', type: 'button',
              text: confident ? 'Review this pile' : 'Keep studying',
              onclick: function () { queue = FB.study.piles(level)[name]; i = 0; draw(); } }) : null,
            el('a', { class: 'btn', href: '#/level/' + level, text: 'Back to level' }))));
        return;
      }
      var c = queue[i], sorted = false;
      count.textContent = 'Card ' + (i + 1) + ' of ' + queue.length + ' this round';
      FB.modes.flash.render({ card: c, confident: confident }, mount, {
        play: FB.audio.play,
        rate: function (action) {
          if (sorted || !root.contains(mount)) return;
          sorted = true;
          FB.store.sortCard(c.id, action === 'good');
          i++;
          draw();
        }
      });
    }
    draw();
  };
})();
