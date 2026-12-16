/* Flash Bass - storage.js
 * Saves progress in the browser's localStorage (on this device only, no accounts, no server).
 * Key: "flashbass.v1". Schema documented in docs/ARCHITECTURE.md ("Saved progress").
 *
 * Mastery uses a simple Leitner box per item id: box 0 (new/missed) to 5 (solid).
 * Right answer: box + 1. Wrong answer: back to box 0. Study piles are independent.
 * "Mastered" = box 3 or higher.
 */
(function () {
  'use strict';
  var FB = window.FB;
  var KEY = 'flashbass.v1';
  var U = FB.util;

  var PRACTICE = ['mc', 'match', 'fill', 'tap', 'ear'];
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
      previousTransfer: null, // last local progress replaced in Settings
      completed: {},     // e.g. 2-tap for a finished Level 2 Tap round
      study: {},         // card id -> { confident, at }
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

  // The browser tests inject an in-memory store before this script loads.
  function storage() { return FB.testStorage || window.localStorage; }
  var pending = []; // unsaved operations, never a stale snapshot from another tab
  var state = defaults();

  // A missing save is safe to initialize. An unreadable or unprotected one is not.
  function readSaved(forWrite) {
    var raw;
    try { raw = storage().getItem(KEY); } catch (e) { return null; }
    if (raw === null) return defaults();
    try {
      var saved = JSON.parse(raw);
      var base = defaults();
      for (var k in base) if (!(k in saved)) saved[k] = base[k];
      for (var s in base.settings) if (!(s in saved.settings)) saved.settings[s] = base.settings[s];
      migrate(saved);
      return saved;
    } catch (e) {
      if (!forWrite) return null;
      try {
        storage().setItem(KEY + '.broken-' + Date.now(), raw);
      } catch (backupError) { return null; }
      if (FB.toast) FB.toast('The unreadable save was backed up on this device.', 'warn');
      return defaults();
    }
  }

  /**
   * v1.0.0 saved fill-in and picture questions under their own ids ("part-neck:fill",
   * "part-neck:spot"), so learning them didn't count toward the card. Fold them into the card id.
   */
  function migrate(saved) {
    Object.keys(saved.items).forEach(function (k) {
      var m = /^(.*):(fill|spot)$/.exec(k);
      if (!m) return;
      var from = saved.items[k], to = saved.items[m[1]];
      if (!to) saved.items[m[1]] = from;
      else {
        to.seen += from.seen;
        to.right += from.right;
        to.box = Math.max(to.box, from.box);
        to.last = Math.max(to.last, from.last);
      }
      delete saved.items[k];
    });
  }

  // Reapply only this tab's unsaved changes on top of the newest readable save.
  // Operations must be repeatable, with dates captured at the time of the action.
  function refresh(forWrite) {
    var latest = readSaved(forWrite);
    if (!latest) return false;
    state = latest;
    pending.forEach(function (apply) { apply(); });
    return true;
  }
  refresh();

  function mutate(fn, immediate) {
    var canWrite = refresh(!immediate);
    // Transfers replace state instead of editing it. Never queue a delayed replacement.
    if (immediate && (!canWrite || pending.length)) return false;
    var original = state;
    var result = fn(), recovering = pending.length > 0;
    if (immediate && !result) return false;
    if (canWrite) {
      try { storage().setItem(KEY, JSON.stringify(state)); }
      catch (e) { canWrite = false; }
    }
    if (canWrite) {
      pending.length = 0;
      if (recovering && FB.toast) FB.toast('Progress is saving again.');
    } else if (immediate) {
      state = original;
      return false;
    } else {
      pending.push(fn);
      if (!recovering && FB.toast) FB.toast('Progress could not be saved. Keep this tab open. We’ll retry on your next action.', 'warn');
    }
    return result;
  }

  // Another tab saved: load its data so this tab shows and builds on the latest progress.
  window.addEventListener('storage', function (e) {
    if (e.key === KEY || e.key === null) refresh();
  });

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

  // A handoff is one snapshot. Sound, practice overrides and any undo copy stay on this device.
  var PROGRESS = ['xp', 'unlockedLevel', 'stars', 'bestCombo', 'streak', 'completed', 'study', 'items', 'stats'];
  var FILE_TYPE = 'flashbass-progress';
  var MAX_BYTES = 5 * 1024 * 1024;

  function progressOf(saved) {
    var data = {};
    PROGRESS.forEach(function (key) { data[key] = saved[key]; });
    return data;
  }

  function validProgress(p) {
    function map(o) { return o && typeof o === 'object' && !Array.isArray(o); }
    function fields(o, keys) {
      return map(o) && Object.keys(o).length === keys.length &&
        keys.every(function (k) { return Object.prototype.hasOwnProperty.call(o, k); });
    }
    function count(n) { return Number.isSafeInteger(n) && n >= 0; }
    function level(n) { return count(n) && n >= 1 && n <= FB.content.levels.length; }
    function entries(o, check) {
      return map(o) && Object.keys(o).every(function (k) {
        return k.length > 0 && k.length <= 256 && !(k in Object.prototype) &&
          !/[\x00-\x1f]/.test(k) && check(k, o[k]);
      });
    }
    function day(d) {
      return typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d) &&
        Number.isFinite(Date.parse(d)) && new Date(d).toISOString().slice(0, 10) === d;
    }
    return fields(p, PROGRESS) && count(p.xp) && level(p.unlockedLevel) && count(p.bestCombo) &&
      fields(p.stats, ['answered', 'right', 'sessions']) && count(p.stats.answered) &&
      count(p.stats.right) && p.stats.right <= p.stats.answered && count(p.stats.sessions) &&
      fields(p.streak, ['count', 'lastDay']) && count(p.streak.count) &&
      (p.streak.count === 0 ? p.streak.lastDay === null : day(p.streak.lastDay)) &&
      entries(p.stars, function (k, n) { return String(+k) === k && level(+k) && count(n) && n <= 3; }) &&
      entries(p.completed, function (k, v) {
        var m = /^([1-9]\d*)-([a-z]+)$/.exec(k);
        return m && level(+m[1]) && PRACTICE.indexOf(m[2]) >= 0 && v === true;
      }) &&
      entries(p.study, function (k, v) {
        return fields(v, ['confident', 'at']) && typeof v.confident === 'boolean' && count(v.at);
      }) &&
      entries(p.items, function (k, v) {
        return !/:(fill|spot)$/.test(k) && fields(v, ['box', 'seen', 'right', 'last', 'lvl']) &&
          count(v.box) && v.box <= 5 && count(v.seen) && count(v.right) && v.right <= v.seen &&
          count(v.last) && (v.lvl === 0 || level(v.lvl));
      });
  }

  function exportProgress() {
    if (!refresh()) return null;
    var data = progressOf(state);
    if (!validProgress(data)) return null;
    return JSON.stringify({ format: FILE_TYPE, version: 1, exportedAt: Date.now(), progress: data });
  }

  // Parse first, compare in Settings, then require a separate explicit confirmation.
  function previewTransfer(text) {
    var undo = text === undefined, file;
    if (!undo) {
      if (typeof text !== 'string' || text.length > MAX_BYTES) return null;
      try { file = JSON.parse(text); } catch (e) { return null; }
      if (!file || file.format !== FILE_TYPE || file.version !== 1 ||
        !Number.isSafeInteger(file.exportedAt) || file.exportedAt <= 0 || file.exportedAt > 8640000000000000) return null;
    }
    if (!refresh() || pending.length) return null;
    var before = progressOf(state), incoming = undo ? state.previousTransfer : file.progress;
    if (!validProgress(before) || !validProgress(incoming)) return null;
    return { before: before, incoming: incoming, at: undo ? null : file.exportedAt, undo: undo,
      same: JSON.stringify(before) === JSON.stringify(incoming) };
  }

  function confirmTransfer(plan) {
    if (!plan || plan.same || !validProgress(plan.incoming)) return false;
    return mutate(function () {
      var before = progressOf(state);
      if (!validProgress(before) || JSON.stringify(before) !== JSON.stringify(plan.before) ||
        (plan.undo && JSON.stringify(state.previousTransfer) !== JSON.stringify(plan.incoming))) return false;
      // Swap in one write, so restoring a backup can also be reversed.
      state = Object.assign({}, state, progressOf(plan.incoming), { previousTransfer: before });
      return true;
    }, true);
  }

  FB.store = {
    exportProgress: exportProgress,
    previewTransfer: previewTransfer,
    confirmTransfer: confirmTransfer,
    transferLimit: MAX_BYTES,
    RANKS: RANKS,
    get: function () { refresh(); return state; },
    settings: function () { return state.settings; },

    setSetting: function (k, v) { mutate(function () { state.settings[k] = v; }); },

    /** Record a quiz answer for an item id. Returns the item record. */
    recordAnswer: function (id, correct, lvl) {
      var now = Date.now();
      return mutate(function () {
        var it = item(id, lvl);
        it.seen++;
        it.last = Math.max(it.last, now);
        if (correct) { it.right++; it.box = Math.min(5, it.box + 1); }
        else it.box = 0;
        state.stats.answered++;
        if (correct) state.stats.right++;
        return it;
      });
    },

    // A module means one complete round, independent of score. Retrying never revokes a check.
    complete: function (lvl, mode) {
      if (PRACTICE.indexOf(mode) < 0 || !FB.content.level(lvl)) return;
      var key = lvl + '-' + mode;
      mutate(function () { state.completed[key] = true; });
    },

    progress: function (lvl) {
      var finished = FB.store.get().completed;
      var done = PRACTICE.filter(function (mode) { return finished[lvl + '-' + mode] === true; });
      return { done: done, total: PRACTICE.length, ready: done.length === PRACTICE.length };
    },

    // This pile is independent of all quiz attempts and legacy mastery boxes.
    sortCard: function (id, confident) {
      var now = Date.now();
      mutate(function () { state.study[id] = { confident: !!confident, at: now }; });
    },

    box: function (id) { return state.items[id] ? state.items[id].box : 0; },
    seen: function (id) { return state.items[id] ? state.items[id].seen : 0; },

    /** Adds XP. Returns {before, after, rankUp: title|null}. */
    addXP: function (n) {
      return mutate(function () {
        var before = rankFor(state.xp).title;
        state.xp += Math.max(0, Math.round(n));
        var after = rankFor(state.xp).title;
        return { rankUp: after !== before ? after : null };
      });
    },

    rank: function () { return rankFor(state.xp); },

    /** Call once when a session ends. Keeps the "days in a row" streak. */
    touchStreak: function () {
      var t = U.today();
      return mutate(function () {
        var st = state.streak;
        if (st.lastDay === t) return st.count;
        if (st.lastDay && U.daysBetween(st.lastDay, t) === 1) st.count++;
        else st.count = 1;
        st.lastDay = t;
        state.stats.sessions++;
        return st.count;
      });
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
      return mutate(function () {
        if (lvl > state.unlockedLevel) { state.unlockedLevel = lvl; return true; }
        return false;
      });
    },

    setStars: function (lvl, n) {
      mutate(function () {
        var k = String(lvl);
        if (!state.stars[k] || n > state.stars[k]) state.stars[k] = n;
      });
    },

    stars: function (lvl) { return state.stars[String(lvl)] || 0; },

    setBestCombo: function (n) { mutate(function () { if (n > state.bestCombo) state.bestCombo = n; }); },

    /** Share of the given ids that are mastered (box >= 3). 0..1 */
    mastery: function (ids) {
      if (!ids.length) return 0;
      var m = 0;
      for (var i = 0; i < ids.length; i++) if (FB.store.box(ids[i]) >= 3) m++;
      return m / ids.length;
    },

    /** Explicit reset (Settings button only). */
    reset: function () { mutate(function () { state = defaults(); }); },

    /** For tests: true while saves are failing. */
    _saveFailing: function () { return pending.length > 0; },
    /** For tests: re-read storage now. */
    _refresh: refresh,
    _migrate: migrate
  };
})();
