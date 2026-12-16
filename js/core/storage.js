/* Flash Bass - storage.js
 * Saves progress in the browser's localStorage (on this device only, no accounts, no server).
 * Key: "flashbass.v1". Schema documented in docs/ARCHITECTURE.md ("Saved progress").
 *
 * Mastery uses a simple Leitner box per item id: box 0 (new/missed) to 5 (solid).
 * Right answer: box + 1. Wrong answer: back to box 0. Flash card ratings move it too.
 * "Mastered" = box 3 or higher.
 */
(function () {
  'use strict';
  var FB = window.FB;
  var KEY = 'flashbass.v1';
  var U = FB.util;

  var RANKS = [
    { min: 0, title: 'Open Stringer' },
    { min: 300, title: 'Fret Finder' },
    { min: 900, title: 'Groove Rookie' },
    { min: 2000, title: 'Pocket Player' },
    { min: 4000, title: 'Riff Machine' },
    { min: 7000, title: 'Low-End Legend' }
  ];

  function defaults() {
    return {
      version: 1,
      xp: 0,
      unlockedLevel: 1,
      stars: {},          // { "1": 0..3 } best Level Test result per level
      bestCombo: 0,
      streak: { count: 0, lastDay: null },
      items: {},          // { [itemId]: { box, seen, right, last, lvl } }
      stats: { answered: 0, right: 0, sessions: 0 },
      settings: {
        sound: true,
        volume: 0.8,
        octaveUp: false,      // play notes an octave higher for phone speakers
        showNoteNames: false, // fretboard explorer default
        unlockAll: false
      }
    };
  }

  var state = load();

  function load() {
    var base = defaults();
    try {
      var raw = window.localStorage.getItem(KEY);
      if (!raw) return base;
      var saved = JSON.parse(raw);
      // Shallow-merge so new settings/fields added in later versions get defaults.
      for (var k in base) if (!(k in saved)) saved[k] = base[k];
      for (var s in base.settings) if (!(s in saved.settings)) saved.settings[s] = base.settings[s];
      return saved;
    } catch (e) {
      console.warn('Flash Bass: could not read saved progress, starting fresh.', e);
      return base;
    }
  }

  function save() {
    try { window.localStorage.setItem(KEY, JSON.stringify(state)); }
    catch (e) { console.warn('Flash Bass: could not save progress.', e); }
  }

  function item(id, lvl) {
    if (!state.items[id]) state.items[id] = { box: 0, seen: 0, right: 0, last: 0, lvl: lvl || 0 };
    return state.items[id];
  }

  function rankFor(xp) {
    var cur = RANKS[0], next = null;
    for (var i = 0; i < RANKS.length; i++) {
      if (xp >= RANKS[i].min) { cur = RANKS[i]; next = RANKS[i + 1] || null; }
    }
    return { title: cur.title, min: cur.min, next: next };
  }

  FB.store = {
    RANKS: RANKS,
    get: function () { return state; },
    save: save,
    settings: function () { return state.settings; },

    setSetting: function (k, v) { state.settings[k] = v; save(); },

    /** Record a quiz answer for an item id. Returns the item record. */
    recordAnswer: function (id, correct, lvl) {
      var it = item(id, lvl);
      it.seen++;
      it.last = Date.now();
      if (correct) { it.right++; it.box = Math.min(5, it.box + 1); }
      else it.box = 0;
      state.stats.answered++;
      if (correct) state.stats.right++;
      save();
      return it;
    },

    /** Flash card self-rating: 'again' | 'good' | 'easy'. */
    rate: function (id, rating, lvl) {
      var it = item(id, lvl);
      it.seen++;
      it.last = Date.now();
      if (rating === 'again') it.box = 0;
      else if (rating === 'good') it.box = Math.min(5, it.box + 1);
      else it.box = Math.min(5, it.box + 2);
      save();
      return it;
    },

    box: function (id) { return state.items[id] ? state.items[id].box : 0; },
    seen: function (id) { return state.items[id] ? state.items[id].seen : 0; },

    /** Adds XP. Returns {before, after, rankUp: title|null}. */
    addXP: function (n) {
      var before = rankFor(state.xp).title;
      state.xp += Math.max(0, Math.round(n));
      var after = rankFor(state.xp).title;
      save();
      return { rankUp: after !== before ? after : null };
    },

    rank: function () { return rankFor(state.xp); },

    /** Call once when a session ends. Keeps the "days in a row" streak. */
    touchStreak: function () {
      var t = U.today();
      var st = state.streak;
      if (st.lastDay === t) return st.count;
      if (st.lastDay && U.daysBetween(st.lastDay, t) === 1) st.count++;
      else st.count = 1;
      st.lastDay = t;
      state.stats.sessions++;
      save();
      return st.count;
    },

    /** Streak shown on Home: 0 if the last practice day was before yesterday. */
    liveStreak: function () {
      var st = state.streak;
      if (!st.lastDay) return 0;
      var gap = U.daysBetween(st.lastDay, U.today());
      return gap <= 1 ? st.count : 0;
    },

    isUnlocked: function (lvl) { return state.settings.unlockAll || lvl <= state.unlockedLevel; },

    unlock: function (lvl) {
      if (lvl > state.unlockedLevel) { state.unlockedLevel = lvl; save(); return true; }
      return false;
    },

    setStars: function (lvl, n) {
      var k = String(lvl);
      if (!state.stars[k] || n > state.stars[k]) { state.stars[k] = n; save(); }
    },

    stars: function (lvl) { return state.stars[String(lvl)] || 0; },

    setBestCombo: function (n) { if (n > state.bestCombo) { state.bestCombo = n; save(); } },

    /** Share of the given ids that are mastered (box >= 3). 0..1 */
    mastery: function (ids) {
      if (!ids.length) return 0;
      var m = 0;
      for (var i = 0; i < ids.length; i++) if (FB.store.box(ids[i]) >= 3) m++;
      return m / ids.length;
    },

    reset: function () { state = defaults(); save(); }
  };
})();
