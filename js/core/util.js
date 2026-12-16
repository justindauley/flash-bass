/* Flash Bass - util.js
 * Creates the global FB namespace and small shared helpers.
 * Load order matters: this file MUST load first (see index.html and docs/ARCHITECTURE.md).
 * No build step, no modules: every file attaches to window.FB so the app also works
 * when index.html is opened straight from disk (file://).
 */
(function () {
  'use strict';

  var FB = (window.FB = window.FB || {});

  // Registries filled by later files.
  FB.content = FB.content || { levels: [], cards: [] };
  FB.modes = FB.modes || {};     // quiz renderers, keyed by question type (mc, fill, tap, ear, flash, match)
  FB.screens = FB.screens || {}; // full-page screens, keyed by route name

  /** Add authored cards to the shared card list. Used by every js/content/*.js file. */
  FB.content.addCards = function (cards) {
    for (var i = 0; i < cards.length; i++) FB.content.cards.push(cards[i]);
  };

  /** Short message at the bottom of the screen. kind: 'info' (default) | 'warn'. */
  FB.toast = function (msg, kind) {
    var old = document.querySelector('.toast');
    if (old) old.remove();
    var t = document.createElement('div');
    t.className = 'toast ' + (kind || 'info');
    t.setAttribute('role', 'status');
    t.textContent = msg;
    t.addEventListener('click', function () { t.remove(); });
    document.body.appendChild(t);
    setTimeout(function () { if (t.parentNode) t.remove(); }, 6000);
  };

  FB.util = {
    /** Return a NEW shuffled copy (Fisher-Yates). */
    shuffle: function (arr) {
      var a = arr.slice();
      for (var i = a.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var t = a[i]; a[i] = a[j]; a[j] = t;
      }
      return a;
    },

    pick: function (arr) {
      return arr[Math.floor(Math.random() * arr.length)];
    },

    /** n distinct items from arr (fewer if arr is short). */
    pickN: function (arr, n) {
      return FB.util.shuffle(arr).slice(0, n);
    },

    randInt: function (min, max) { // inclusive
      return min + Math.floor(Math.random() * (max - min + 1));
    },

    clamp: function (v, lo, hi) {
      return Math.max(lo, Math.min(hi, v));
    },

    /** Remove duplicates using a key function (defaults to identity). */
    uniq: function (arr, keyFn) {
      var seen = {}, out = [];
      keyFn = keyFn || function (x) { return x; };
      for (var i = 0; i < arr.length; i++) {
        var k = keyFn(arr[i]);
        if (!seen[k]) { seen[k] = true; out.push(arr[i]); }
      }
      return out;
    },

    /**
     * Tiny DOM builder.
     * el('button', {class: 'btn', onclick: fn, text: 'Go'}, childNode, 'text child')
     * Special attrs: class, text, html, style (object or string), on* (event handlers), dataset (object).
     */
    el: function (tag, attrs) {
      var node = document.createElement(tag);
      attrs = attrs || {};
      for (var k in attrs) {
        if (!Object.prototype.hasOwnProperty.call(attrs, k)) continue;
        var v = attrs[k];
        if (v === undefined || v === null || v === false) continue;
        if (k === 'class') node.className = v;
        else if (k === 'text') node.textContent = v;
        else if (k === 'html') node.innerHTML = v;
        else if (k === 'style' && typeof v === 'object') {
          for (var s in v) {
            if (s.indexOf('--') === 0) node.style.setProperty(s, v[s]); // CSS custom property
            else node.style[s] = v[s];
          }
        } else if (k === 'dataset') {
          for (var d in v) node.dataset[d] = v[d];
        } else if (k.indexOf('on') === 0 && typeof v === 'function') {
          node.addEventListener(k.slice(2), v);
        } else node.setAttribute(k, v === true ? '' : v);
      }
      for (var i = 2; i < arguments.length; i++) FB.util.append(node, arguments[i]);
      return node;
    },

    /** Append strings, nodes, or arrays of either. Skips null/undefined. */
    append: function (parent, child) {
      if (child === null || child === undefined || child === false) return;
      if (Array.isArray(child)) {
        for (var i = 0; i < child.length; i++) FB.util.append(parent, child[i]);
      } else if (typeof child === 'string' || typeof child === 'number') {
        parent.appendChild(document.createTextNode(String(child)));
      } else parent.appendChild(child);
    },

    clear: function (node) {
      while (node.firstChild) node.removeChild(node.firstChild);
      return node;
    },

    /** Lowercase, trim, drop punctuation and extra spaces. Used for typed answers. */
    norm: function (str) {
      return String(str || '')
        .toLowerCase()
        .replace(/[‘’]/g, "'")
        .replace(/[−–]/g, '-')
        .replace(/(\d)\.(?=\d)/g, '$1\u0001')   // keep decimal points in numbers ("1.2" stays 1.2, not 12)
        .replace(/(^|[\s(])-(?=\d)/g, '$1\u0002') // keep minus signs ("-12" stays negative)
        .replace(/[.,!?;:"()]/g, '')
        .replace(/-/g, ' ')
        .replace(/\u0001/g, '.')
        .replace(/\u0002/g, '-')
        .replace(/\s+/g, ' ')
        .trim();
    },

    /** Local date as YYYY-MM-DD (used for the daily streak). */
    today: function (d) {
      d = d || new Date();
      var m = d.getMonth() + 1, day = d.getDate();
      return d.getFullYear() + '-' + (m < 10 ? '0' : '') + m + '-' + (day < 10 ? '0' : '') + day;
    },

    /** Days between two YYYY-MM-DD strings (b - a). */
    daysBetween: function (a, b) {
      var pa = a.split('-'), pb = b.split('-');
      var da = Date.UTC(+pa[0], +pa[1] - 1, +pa[2]);
      var db = Date.UTC(+pb[0], +pb[1] - 1, +pb[2]);
      return Math.round((db - da) / 86400000);
    },

    ordinal: function (n) {
      var s = ['th', 'st', 'nd', 'rd'], v = n % 100;
      return n + (s[(v - 20) % 10] || s[v] || s[0]);
    }
  };
})();
