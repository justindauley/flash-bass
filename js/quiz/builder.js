/* Flash Bass - builder.js
 * Builds a list of questions for a session.
 *   FB.gen.build(mode, levelId) -> [question, ...]
 * Modes: flash | mc | match | fill | tap | ear | test | mix
 * Authored cards (js/content) become questions here; generated ones come from generators.js.
 * Weak items (low Leitner box in FB.store) are picked first, so practice targets mistakes.
 */
(function () {
  'use strict';
  var FB = window.FB, U = FB.util, G = FB.gen.GENERATORS;

  var COUNTS = { flash: 12, mc: 10, fill: 8, tap: 10, ear: 10, match: 3, mix: 12 };

  /** Authored cards at exactly this level, or up to it. */
  function cardsAt(levelId, upTo) {
    return FB.content.cards.filter(function (c) { return upTo ? c.level <= levelId : c.level === levelId; });
  }

  /** Sort weakest first (lowest box, then least seen), with a little randomness. */
  function weakFirst(cards) {
    return cards
      .map(function (c) { return { c: c, k: FB.store.box(c.id) * 10 + Math.min(FB.store.seen(c.id), 5) + Math.random() * 4 }; })
      .sort(function (a, b) { return a.k - b.k; })
      .map(function (x) { return x.c; });
  }

  // ---- Authored card -> question -------------------------------------------
  function mcFromCard(card) {
    // Authored questions stand on their own. Labelled examples belong in feedback.
    var reveal = card.deck === 'parts' && card.visual
      ? Object.assign({}, card.visual, { showLabel: true }) : card.visual;
    if (card.kind === 'qa') {
      var wrong = card.wrong && card.wrong.length >= 3 ? card.wrong
        : FB.content.cards.filter(function (c) { return c.deck === card.deck && c.kind === 'qa' && c.id !== card.id; }).map(function (c) { return c.short; });
      return {
        id: card.id, type: 'mc', level: card.level, prompt: card.front,
        revealVisual: reveal, choices: U.shuffle(U.pickN(wrong, 3).concat([card.short])), answer: card.short,
        explain: card.back, tip: card.tip, revealSound: card.sound
      };
    }
    // Term card: ask either "which term means X?" or "what does TERM mean?"
    function fairPeer(c) {
      if (c.kind !== 'term' || c.id === card.id || c.short === card.short) return false;
      // The broader definition can describe the narrower term too.
      return !((card.id === 'th-chord' && c.id === 'th-triad') ||
        (card.id === 'th-triad' && c.id === 'th-chord'));
    }
    var peers = FB.content.cards.filter(function (c) { return fairPeer(c) && c.deck === card.deck && c.level <= card.level; });
    if (peers.length < 3) peers = FB.content.cards.filter(function (c) { return fairPeer(c) && c.level <= card.level; });
    var others = U.pickN(peers, 3);
    if (Math.random() < 0.5) {
      return {
        id: card.id, type: 'mc', level: card.level, prompt: 'Which term fits best?', sub: '“' + card.short + '”',
        choices: U.shuffle(others.map(function (c) { return c.front; }).concat([card.front])),
        answer: card.front, explain: card.back, tip: card.tip, revealVisual: reveal, revealSound: card.sound
      };
    }
    return {
      id: card.id, type: 'mc', level: card.level, prompt: 'What best describes “' + card.front + '”?',
      choices: U.shuffle(others.map(function (c) { return c.short; }).concat([card.short])),
      answer: card.short, explain: card.back, tip: card.tip, revealVisual: reveal, revealSound: card.sound
    };
  }

  function fillFromCard(card) {
    return {
      id: card.id, type: 'fill', level: card.level, prompt: card.fill.text, // same id as the card, so it counts toward mastery
      accept: card.fill.answers, answerType: 'text', answer: card.fill.answers[0],
      explain: card.back, tip: card.tip, revealVisual: card.visual, revealSound: card.sound
    };
  }

  function flashFromCard(card) {
    return { id: card.id, type: 'flash', level: card.level, card: card };
  }

  /** One matching board: 5 term cards with distinct fronts and meanings. */
  function matchBoard(pool, levelId) {
    var terms = U.uniq(U.uniq(weakFirst(pool.filter(function (c) { return c.kind === 'term'; })), function (c) { return c.front; }), function (c) { return c.short; });
    // Keep the broader chord definition off a board that already has a triad.
    if (terms.slice(0, 8).some(function (c) { return c.id === 'th-triad'; })) {
      terms = terms.filter(function (c) { return c.id !== 'th-chord'; });
    }
    var picked = terms.slice(0, 8);
    picked = U.pickN(picked, Math.min(5, picked.length));
    if (picked.length < 3) return null;
    return {
      id: 'match-' + picked.map(function (c) { return c.id; }).join('+'), type: 'match', level: levelId,
      prompt: 'Match each term to its meaning',
      pairs: picked.map(function (c) { return { id: c.id, left: c.front, right: c.short }; })
    };
  }

  /** A matching board of generated note pairs ("A string, fret 3" -> "C"). */
  function noteMatchBoard(L) {
    var used = {}, pairs = [];
    for (var tries = 0; tries < 60 && pairs.length < 5; tries++) {
      var s = U.randInt(0, 3), f = U.randInt(L.frets[0], L.frets[1]);
      var pc = FB.theory.mod12(FB.theory.midiAt(s, f));
      if (used[pc]) continue;
      used[pc] = true;
      pairs.push({ id: 'gen-note-' + s + '-' + f, left: FB.theory.STRINGS[s].name + ' string, ' + (f === 0 ? 'open' : 'fret ' + f), right: FB.theory.labelOf(pc) });
    }
    return { id: 'match-notes', type: 'match', level: L.id, prompt: 'Match each spot to its note', pairs: pairs };
  }

  // ---- Generated ---------------------------------------------------------------
  function genFrom(L, names, n) {
    var out = [], seen = {};
    if (!names || !names.length) return out;
    for (var tries = 0; tries < n * 8 && out.length < n; tries++) {
      var fn = G[U.pick(names)];
      var qq = fn && fn(L);
      if (!qq) continue;
      // Allow repeats of "pattern" ids (ear drills) but avoid exact duplicate prompts.
      var key = qq.id + '|' + qq.prompt + '|' + (qq.sub || '') + '|' + JSON.stringify(qq.sound || '');
      if (seen[key]) continue;
      seen[key] = true;
      out.push(qq);
    }
    return out;
  }

  // ---- Sessions ------------------------------------------------------------------
  function build(mode, levelId) {
    var L = FB.content.level(levelId) || FB.content.levels[0];
    var here = cardsAt(L.id), below = cardsAt(L.id - 1, true);
    var n = COUNTS[mode] || 10, list = [];

    if (mode === 'flash') {
      var fc = weakFirst(here).slice(0, n - 2).concat(U.pickN(below, 2));
      list = U.shuffle(fc).map(flashFromCard);
    } else if (mode === 'mc') {
      var authored = weakFirst(here.filter(function (c) { return c.kind === 'term' || c.kind === 'qa'; })).slice(0, Math.ceil(n / 2)).map(mcFromCard);
      list = U.shuffle(authored.concat(genFrom(L, L.gen.mc, n - authored.length)));
    } else if (mode === 'fill') {
      var fills = weakFirst(here.filter(function (c) { return c.fill; })).slice(0, Math.ceil(n / 2)).map(fillFromCard);
      list = U.shuffle(fills.concat(genFrom(L, L.gen.fill, n - fills.length)));
    } else if (mode === 'tap') {
      list = genFrom(L, L.gen.tap, n);
    } else if (mode === 'ear') {
      list = genFrom(L, L.gen.ear, n);
    } else if (mode === 'match') {
      var pool = here.length >= 8 ? here : here.concat(below);
      for (var b = 0; b < n; b++) {
        var board = (L.id >= 2 && b === n - 1) ? noteMatchBoard(L) : matchBoard(pool, L.id);
        if (board) list.push(board);
      }
    } else if (mode === 'test') {
      n = L.test.count;
      var mcCards = weakFirst(here.filter(function (c) { return c.kind === 'term' || c.kind === 'qa'; })).slice(0, Math.round(n * 0.4)).map(mcFromCard);
      var fillCards = U.pickN(here.filter(function (c) { return c.fill; }), 2).map(fillFromCard);
      var rest = n - mcCards.length - fillCards.length;
      // With sound off, listening questions can't be answered fairly: use more multiple choice instead.
      var earOk = FB.audio.isOn();
      var gen = genFrom(L, L.gen.mc, Math.ceil(rest / 2) + (earOk ? 0 : 2))
        .concat(genFrom(L, L.gen.tap, 2))
        .concat(earOk ? genFrom(L, L.gen.ear, 2) : [])
        .concat(genFrom(L, L.gen.fill, 1));
      list = U.shuffle(mcCards.concat(fillCards).concat(U.pickN(gen, rest))).slice(0, n);
    } else if (mode === 'mix') {
      list = buildMix(n);
    }
    return list;
  }

  /** Daily Mix: questions from every unlocked level, weakest items first. */
  function buildMix(n) {
    var levels = FB.content.levels.filter(function (l) { return FB.store.isUnlocked(l.id); });
    var maxLvl = levels[levels.length - 1].id;
    var cards = weakFirst(FB.content.cards.filter(function (c) { return c.level <= maxLvl; })).slice(0, Math.ceil(n / 2));
    var list = cards.map(function (c) { return c.fill && Math.random() < 0.3 ? fillFromCard(c) : mcFromCard(c); });
    for (var tries = 0; list.length < n && tries < n * 6; tries++) {
      var L = Math.random() < 0.5 ? levels[levels.length - 1] : U.pick(levels);
      var mode = U.pick(FB.audio.isOn() ? ['mc', 'tap', 'ear', 'fill'] : ['mc', 'tap', 'fill']);
      var got = genFrom(L, L.gen[mode], 1);
      if (got.length) list.push(got[0]);
    }
    return U.shuffle(list);
  }

  FB.gen.build = build;
  FB.gen.mcFromCard = mcFromCard;
  FB.gen.fillFromCard = fillFromCard;
  FB.gen.cardsAt = cardsAt;
  FB.gen.COUNTS = COUNTS;
})();
