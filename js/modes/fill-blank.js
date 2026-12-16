/* Flash Bass - modes/fill-blank.js
 * Question type 'fill': type the missing word.
 *  answerType 'note'   any spelling of the same pitch counts (A# = Bb), unless q.spelling is true
 *                      (scale/chord spelling: the exact letter is required). Shows a note keypad.
 *  answerType 'letter' one exact letter (musical alphabet). Shows the keypad without sharps/flats.
 *  answerType 'text'   word match, ignoring case and punctuation; one small typo allowed for long words.
 */
(function () {
  'use strict';
  var FB = window.FB, U = FB.util, el = U.el, T = FB.theory, C = FB.modes._common;

  /** Edit distance, used to forgive one typo in words of 5+ letters. */
  function lev(a, b) {
    var m = a.length, n = b.length, d = [], i, j;
    for (i = 0; i <= m; i++) d[i] = [i];
    for (j = 0; j <= n; j++) d[0][j] = j;
    for (i = 1; i <= m; i++) for (j = 1; j <= n; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    return d[m][n];
  }

  /**
   * Returns 'exact' | 'typo' | 'enharmonic' | false. Only 'exact' and 'typo' count as right.
   *  q.spelling = true (scale and chord spelling): the letter matters, so F♭ for E is
   *  'enharmonic' (same sound, wrong name) and counts as wrong. Otherwise any name of the pitch counts.
   */
  function check(q, input) {
    if (q.answerType === 'note') {
      var typed = T.parseNotes(input);
      if (!typed) return false;
      var samePitch = q.accept.some(function (a) { return T.sameNote(a, typed[0]); });
      if (!samePitch) return false;
      if (!q.spelling) return 'exact';
      return typed.length === 1 && q.accept.indexOf(typed[0]) >= 0 ? 'exact' : 'enharmonic';
    }
    if (q.answerType === 'letter') {
      return U.norm(input).toUpperCase() === String(q.accept[0]).toUpperCase() ? 'exact' : false;
    }
    // Compare numbers and fractions before word cleanup can strip signs or punctuation.
    if (/[0-9½]/.test(input)) {
      return q.accept.some(function (a) { return String(a) === String(input).trim(); }) ? 'exact' : false;
    }
    var v = U.norm(input), i;
    // All exact matches first, so a listed answer ("pickup") is never called a typo of another ("pickups").
    for (i = 0; i < q.accept.length; i++) if (v === U.norm(q.accept[i])) return 'exact';
    for (i = 0; i < q.accept.length; i++) {
      var a = U.norm(q.accept[i]);
      if (a.length >= 5 && /^[a-z ']+$/.test(a) && lev(v, a) <= 1) return 'typo';
    }
    return false;
  }

  FB.modes.fill = {
    check: check,
    render: function (q, mount, api) {
      mount.appendChild(C.head({ prompt: 'Fill in the blank', sub: null, visual: q.visual }).node);
      var parts = q.prompt.split('___');
      mount.appendChild(el('p', { class: 'fill-sentence' }, parts[0], el('span', { class: 'blank', text: '?' }), parts.slice(1).join('___')));

      var input = el('input', { class: 'fill-input', type: 'text', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false',
        'aria-label': 'Your answer', placeholder: q.answerType === 'text' ? 'Type the missing word' : 'Type or tap a note' });
      var submit = el('button', { class: 'btn primary', type: 'submit', text: 'Check' });
      var form = el('form', { class: 'fill-form', onsubmit: function (e) { e.preventDefault(); go(); } }, input, submit);
      mount.appendChild(form);

      if (q.answerType === 'note' || q.answerType === 'letter') {
        var pad = el('div', { class: 'note-pad' });
        var keys = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
        if (q.answerType === 'note') keys = keys.concat(['♯', '♭', '⌫']);
        keys.forEach(function (k) {
          pad.appendChild(el('button', { class: 'pad-key', type: 'button', text: k, onclick: function () {
            if (k === '⌫') input.value = input.value.slice(0, -1);
            else if (k === '♯') input.value += '#';
            else if (k === '♭') input.value += 'b';
            else input.value = k;
            FB.audio.sfx.tap();
          } }));
        });
        mount.appendChild(pad);
      }

      var hintBox = el('p', { class: 'hint', hidden: true });
      mount.appendChild(el('div', { class: 'fill-extra' },
        el('button', { class: 'btn ghost small', type: 'button', onclick: function () {
          var a = String(q.accept[0]);
          hintBox.textContent = q.answerType === 'text'
            ? 'Starts with "' + a.charAt(0).toUpperCase() + '", ' + a.length + ' letters'
            : 'Starts with ' + a.charAt(0).toUpperCase();
          hintBox.hidden = false;
        }, text: '💡 Hint' }),
        el('button', { class: 'btn ghost small', type: 'button', onclick: function () { input.value = ''; go(true); }, text: 'Show answer' })));
      mount.appendChild(hintBox);

      var done = false;
      function go(giveUp) {
        if (done) return;
        var v = input.value.trim();
        if (!v && !giveUp) { input.focus(); return; }
        done = true;
        var res = giveUp ? false : check(q, v);
        var ok = res === 'exact' || res === 'typo';
        input.disabled = true; submit.disabled = true;
        Array.prototype.forEach.call(mount.querySelectorAll('.pad-key, .fill-extra button'), function (b) { b.disabled = true; });
        form.classList.add(ok ? 'right' : 'wrong');
        var shown = q;
        if (res === 'typo') shown = Object.assign({}, q, { explain: 'Watch the spelling: ' + q.accept[0] + '. ' + (q.explain || '') });
        if (res === 'enharmonic') shown = Object.assign({}, q, { explain: 'Same sound, different name. Here it must be spelled ' +
          T.pretty(q.accept[0]) + '. ' + (/^Spell /.test(q.prompt) ? 'Build this chord by skipping a letter between notes. ' : 'Use each letter once in a seven-note scale. ') + (q.explain || '') });
        C.bindKeys({ Enter: function () { var n = document.querySelector('.feedback .btn.primary'); if (n) n.click(); } });
        api.answer(ok, { chosen: v, q: shown });
      }
      C.bindKeys(null);
      setTimeout(function () { if (window.innerWidth > 700) input.focus(); }, 50);
    }
  };
})();
