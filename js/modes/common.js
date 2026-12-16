/* Flash Bass - modes/common.js
 * Shared pieces for the quiz modes:
 *  - head(q):         prompt, sub-line and visual for a question
 *  - choiceButtons(): multiple-choice buttons with keyboard shortcuts 1-4
 *  - bindKeys(map):   one global keyboard handler, replaced per question
 */
(function () {
  'use strict';
  var FB = window.FB, U = FB.util, el = U.el;
  var keyHandler = null;

  /** map: { '1': fn, ' ': fn, 'Enter': fn } or null to clear. */
  function bindKeys(map) {
    if (keyHandler) document.removeEventListener('keydown', keyHandler);
    keyHandler = null;
    if (!map) return;
    keyHandler = function (e) {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') && e.key !== 'Enter') return;
      var fn = map[e.key];
      if (fn) { e.preventDefault(); fn(e); }
    };
    document.addEventListener('keydown', keyHandler);
  }

  /** Prompt block. Returns {node, visualWrap}. */
  function head(q) {
    var visualWrap = q.visual ? FB.visual.render(q.visual) : null;
    var node = el('div', { class: 'q-head' },
      el('h2', { class: 'q-prompt', text: q.prompt }),
      q.sub ? el('p', { class: 'q-sub', text: q.sub }) : null,
      visualWrap);
    return { node: node, visualWrap: visualWrap };
  }

  /**
   * Multiple-choice buttons. onPick(choice, button, allButtons) is called once.
   * Marks the right answer green and a wrong pick red.
   */
  function choiceButtons(q, onPick) {
    var long = q.choices.some(function (c) { return String(c).length > 18; });
    var grid = el('div', { class: 'choices' + (long ? ' long' : '') });
    var done = false, buttons = [];
    function pick(i) {
      if (done) return;
      done = true;
      var c = q.choices[i], ok = c === q.answer;
      buttons.forEach(function (b, k) {
        b.disabled = true;
        if (q.choices[k] === q.answer) b.classList.add('right');
      });
      if (!ok) buttons[i].classList.add('wrong');
      bindKeys({ Enter: function () { var n = document.querySelector('.feedback .btn.primary'); if (n) n.click(); } });
      onPick(c, ok);
    }
    q.choices.forEach(function (c, i) {
      var b = el('button', { class: 'choice', type: 'button', onclick: function () { pick(i); } },
        el('span', { class: 'key', text: String(i + 1) }), el('span', { class: 'label', text: String(c) }));
      buttons.push(b);
      grid.appendChild(b);
    });
    var keys = {};
    q.choices.forEach(function (c, i) { keys[String(i + 1)] = function () { pick(i); }; });
    bindKeys(keys);
    return grid;
  }

  FB.modes._common = { head: head, choiceButtons: choiceButtons, bindKeys: bindKeys };
})();
