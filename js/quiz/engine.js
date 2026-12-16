/* Flash Bass - engine.js
 * Runs one practice session: progress bar, combo, XP, feedback panel, results screen.
 * Each question is drawn by FB.modes[question.type].render(q, mount, api).
 *
 * The api object a mode receives:
 *   api.answer(result, opts)  result: true/false, or 0..1 for partial credit (matching)
 *                             opts.items: [{id, correct}] to record several items at once
 *                             opts.chosen: what the player picked (shown in feedback)
 *   api.play(spec)            play a sound spec (see audio.js)
 */
(function () {
  'use strict';
  var FB = window.FB, U = FB.util, el = U.el;

  var MODE_NAMES = {
    mc: 'Multiple Choice', match: 'Matching', fill: 'Fill in the Blank',
    tap: 'Fretboard Tap', ear: 'Ear Training', test: 'Level Test', mix: 'Daily Mix'
  };

  function start(mode, levelId, root) {
    if (mode === 'test' && (!FB.store.isUnlocked(levelId) || !FB.store.progress(levelId).ready)) {
      FB.screens.level(root, levelId);
      return;
    }
    var questions = FB.gen.build(mode, levelId);
    if (!questions.length) {
      U.clear(root).appendChild(el('div', { class: 'screen center' },
        el('p', { text: 'No questions available for this mode yet.' }),
        el('a', { class: 'btn', href: '#/level/' + levelId, text: 'Back' })));
      return;
    }
    var S = { mode: mode, levelId: levelId, qs: questions, i: 0, score: 0, pairs: 0, xp: 0, combo: 0, bestCombo: 0, wrong: [], done: false };

    U.clear(root);
    var bar = el('div', { class: 'bar' });
    var counter = el('span', { class: 'quiz-count' });
    var comboEl = el('div', { class: 'combo', 'aria-live': 'polite' });
    var top = el('header', { class: 'quiz-top' },
      el('a', { class: 'icon-btn', href: mode === 'mix' ? '#/' : '#/level/' + levelId, 'aria-label': 'Quit session', text: '✕' }),
      el('div', { class: 'progress' }, bar), counter, comboEl);
    var body = el('main', { class: 'quiz-body' });
    var feedback = el('section', { class: 'feedback', hidden: true, 'aria-live': 'polite' });
    var wrap = el('div', { class: 'quiz mode-' + mode }, top, body, feedback);
    root.appendChild(wrap);

    function updateTop(answered) {
      counter.textContent = (S.i + 1) + ' / ' + S.qs.length;
      bar.style.width = Math.round(((S.i + (answered ? 1 : 0)) / S.qs.length) * 100) + '%';
      comboEl.textContent = S.combo >= 2 ? '🔥 x' + S.combo : '';
      comboEl.classList.toggle('hot', S.combo >= 5);
    }

    function show() {
      FB.audio.stop();
      window.scrollTo(0, 0);
      updateTop();
      feedback.hidden = true;
      U.clear(feedback);
      U.clear(body);
      var q = S.qs[S.i];
      var answered = false;
      var api = {
        play: FB.audio.play,
        answer: function (result, opts) {
          if (answered || S.done) return;
          answered = true;
          opts = opts || {};
          var credit = result === true ? 1 : result === false ? 0 : Math.max(0, Math.min(1, result));
          var correct = credit >= 0.999;
          if (opts.items) {
            S.pairs += opts.items.length;
            opts.items.forEach(function (it) {
              if (it.correct) S.score++;
              FB.store.recordAnswer(it.id, it.correct, q.level);
            });
          } else {
            S.score += credit;
            FB.store.recordAnswer(q.id, correct, q.level);
          }
          if (correct) {
            S.combo++;
            S.bestCombo = Math.max(S.bestCombo, S.combo);
            S.xp += 10 + q.level * 2 + Math.min(S.combo, 5) * 2;
            if (S.combo === 3 || S.combo === 5 || S.combo % 10 === 0) { FB.audio.sfx.combo(); burst(comboEl); }
            else FB.audio.sfx.correct();
          } else {
            S.xp += Math.round(credit * 10);
            S.combo = 0;
            if (opts.missedPairs) {
              opts.missedPairs.forEach(function (p) { S.wrong.push({ id: p.id, prompt: p.left, answer: p.right }); });
            } else S.wrong.push(q);
            FB.audio.sfx.wrong();
          }
          if (S.i + 1 === S.qs.length) FB.store.complete(levelId, mode);
          updateTop(true);
          showFeedback(opts.q || q, correct, credit, opts); // a mode may pass an adjusted copy (extra explanation)
        }
      };
      var renderer = FB.modes[q.type];
      if (!renderer) { body.appendChild(el('p', { text: 'Unknown question type: ' + q.type })); return; }
      renderer.render(q, body, api);
    }

    function showFeedback(q, correct, credit, opts) {
      U.clear(feedback);
      feedback.className = 'feedback ' + (correct ? 'good' : 'bad');
      var title = correct ? U.pick(['Nailed it!', 'Correct!', 'In the pocket!', 'Groovy!', 'Yes!']) :
        (credit > 0 ? 'Close: ' + Math.round(credit * 100) + '%' : 'Not quite');
      feedback.appendChild(el('div', { class: 'fb-title' }, el('span', { class: 'fb-icon', text: correct ? '✔' : '✖' }), title));
      if (!correct && q.answer && q.type !== 'match') {
        feedback.appendChild(el('div', { class: 'fb-answer' }, 'Answer: ', el('strong', { text: q.answer })));
      }
      if (q.revealVisual) feedback.appendChild(FB.visual.render(q.revealVisual));
      if (q.explain) feedback.appendChild(el('p', { class: 'fb-explain', text: q.explain }));
      if (q.tip) feedback.appendChild(el('p', { class: 'fb-tip' }, el('strong', { text: 'Tip: ' }), q.tip));
      var row = el('div', { class: 'fb-row' });
      if (q.revealSound) {
        row.appendChild(el('button', { class: 'btn ghost', type: 'button', onclick: function () { FB.audio.play(q.revealSound); }, text: '🔊 Hear it' }));
        FB.audio.playLater(q.revealSound, 350);
      }
      var nextBtn = el('button', { class: 'btn primary', type: 'button', onclick: next, text: S.i + 1 < S.qs.length ? 'Next →' : 'See results' });
      row.appendChild(nextBtn);
      feedback.appendChild(row);
      feedback.hidden = false;
      setTimeout(function () { if (!nextBtn.isConnected) return; nextBtn.focus({ preventScroll: true }); feedback.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }, 60);
    }

    function next() {
      if (S.done) return;
      S.i++;
      if (S.i >= S.qs.length) finish();
      else show();
    }

    function finish() {
      if (S.done) return; // finish only once, so results can't be scored twice
      S.done = true;
      FB.audio.stop();
      window.scrollTo(0, 0);
      FB.modes._common.bindKeys(null); // the last question's keyboard shortcuts must not fire on the results screen
      var total = S.pairs || S.qs.length;
      var acc = total ? S.score / total : 0;
      var L = FB.content.level(levelId);
      var streak = FB.store.touchStreak();
      FB.store.setBestCombo(S.bestCombo);
      var bonus = acc === 1 ? 25 : 0;
      var xpRes = FB.store.addXP(S.xp + bonus);
      var result = { mode: mode, levelId: levelId, total: total, score: S.score, acc: acc, xp: S.xp + bonus, bonus: bonus,
        bestCombo: S.bestCombo, streak: streak, rankUp: xpRes.rankUp, wrong: S.wrong, stars: 0, passed: null, unlocked: null };
      if (mode === 'test') {
        result.passed = acc >= L.test.pass;
        result.stars = acc >= 0.95 ? 3 : acc >= 0.88 ? 2 : acc >= L.test.pass ? 1 : 0;
        if (result.stars) FB.store.setStars(levelId, result.stars);
        if (result.passed && FB.content.level(levelId + 1) && FB.store.unlock(levelId + 1)) result.unlocked = levelId + 1;
      }
      results(root, result);
    }

    show();
  }

  function burst(node) {
    node.classList.remove('burst');
    void node.offsetWidth; // restart the CSS animation
    node.classList.add('burst');
  }

  // ---- Results screen ----------------------------------------------------------
  function results(root, r) {
    U.clear(root);
    var pct = Math.round(r.acc * 100);
    var L = FB.content.level(r.levelId);
    var big = r.mode === 'test'
      ? (r.passed ? 'Level ' + r.levelId + ' passed!' : 'Not yet. You need ' + Math.round(L.test.pass * 100) + '%.')
      : (pct >= 90 ? 'Rock solid!' : pct >= 70 ? 'Good groove!' : 'Keep at it!');
    var stars = r.mode === 'test' ? el('div', { class: 'stars big', 'aria-label': r.stars + ' stars' },
      [1, 2, 3].map(function (n) { return el('span', { class: n <= r.stars ? 'on' : '', text: '★' }); })) : null;

    var progress = FB.store.progress(r.levelId);
    var practice = progress.done.indexOf(r.mode) >= 0;
    var screen = el('div', { class: 'screen results' },
      el('div', { class: 'results-score' }, el('div', { class: 'ring', style: { '--pct': pct } }, el('span', { text: pct + '%' }))),
      el('h1', { text: big }), stars,
      el('p', { class: 'muted result-count', text: r.score + ' of ' + r.total +
        (r.mode === 'match' ? ' pairs right on the first try' : ' correct') }),
      el('div', { class: 'stat-row' },
        stat('+' + r.xp, 'XP'), stat(String(r.bestCombo), 'Best combo'), stat(r.streak + (r.streak === 1 ? ' day' : ' days'), 'Streak')),
      r.unlocked ? el('div', { class: 'banner unlock', text: '🔓 Level ' + r.unlocked + ' unlocked: ' + FB.content.level(r.unlocked).name }) : null,
      r.rankUp ? el('div', { class: 'banner rank', text: '🏅 New rank: ' + r.rankUp }) : null,
      r.bonus ? el('div', { class: 'banner', text: 'Perfect score bonus: +' + r.bonus + ' XP' }) : null,
      practice ? el('div', { class: 'module-done' }, '✓ ' + MODE_NAMES[r.mode] + ' completed',
        el('div', { class: 'small', text: progress.ready ? 'Level Test unlocked' : progress.done.length + ' of ' + progress.total + ' modules complete' })) : null,
      reviewList(r.wrong),
      el('div', { class: 'btn-col' },
        practice ? el('a', { class: 'btn primary', href: progress.ready ? '#/play/test/' + r.levelId : '#/level/' + r.levelId,
          text: progress.ready ? 'Take the Level Test' : 'Continue practicing' }) : null,
        el('a', { class: practice ? 'btn' : 'btn primary', href: '#/play/' + r.mode + '/' + r.levelId + '?again=' + Date.now(), text: 'Play again' }),
        r.unlocked ? el('a', { class: 'btn', href: '#/level/' + r.unlocked, text: 'Go to Level ' + r.unlocked }) : null,
        practice && !progress.ready ? null : el('a', { class: 'btn ghost', href: r.mode === 'mix' ? '#/' : '#/level/' + r.levelId, text: r.mode === 'mix' ? 'Home' : 'Back to level' })));
    root.appendChild(screen);
    if (r.unlocked || r.rankUp || r.acc === 1 || (r.mode === 'test' && r.passed)) { FB.audio.sfx.levelUp(); confetti(); }
  }

  function stat(v, label) { return el('div', { class: 'stat' }, el('strong', { text: v }), el('span', { text: label })); }

  function reviewList(wrong) {
    if (!wrong.length) return null;
    var items = wrong.map(function (q) {
      var label = (q.prompt + (q.sub ? ' ' + q.sub : ''));
      var ans = q.answer;
      return el('li', {}, el('span', { text: label }), el('strong', { text: ans }),
        q.type === 'ear' ? el('button', { class: 'btn small replay-miss', type: 'button', text: '▶ Replay',
          onclick: function () { FB.audio.play(q.sound); } }) : null);
    });
    return el('details', { class: 'review' }, el('summary', { text: 'Review ' + items.length + ' missed item' + (items.length === 1 ? '' : 's') }), el('ul', {}, items));
  }

  // ---- Confetti ------------------------------------------------------------------
  function confetti() {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var c = el('canvas', { class: 'confetti' });
    document.body.appendChild(c);
    var ctx = c.getContext('2d'), W = c.width = window.innerWidth, H = c.height = window.innerHeight;
    var colors = ['#ff7a45', '#ffc53d', '#73d13d', '#36cfc9', '#b37feb', '#ff4d8d'];
    var parts = [];
    for (var i = 0; i < 140; i++) {
      parts.push({ x: W / 2 + (Math.random() - 0.5) * 80, y: H * 0.35, vx: (Math.random() - 0.5) * 14, vy: -Math.random() * 14 - 4,
        r: Math.random() * 6 + 4, c: U.pick(colors), a: Math.random() * 6, va: (Math.random() - 0.5) * 0.4 });
    }
    var t0 = performance.now();
    (function frame(t) {
      ctx.clearRect(0, 0, W, H);
      parts.forEach(function (p) {
        p.vy += 0.35; p.x += p.vx; p.y += p.vy; p.a += p.va; p.vx *= 0.99;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.fillStyle = p.c;
        ctx.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); ctx.restore();
      });
      if (t - t0 < 2600) requestAnimationFrame(frame);
      else c.remove();
    })(t0);
  }

  FB.engine = { start: start, MODE_NAMES: MODE_NAMES, confetti: confetti };
})();
