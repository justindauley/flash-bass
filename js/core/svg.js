/* Flash Bass - svg.js
 * Drawing helpers that return <svg> DOM elements:
 *  - fretboard(opts): interactive fretboard (tap a spot, show dots)
 *  - tab(notes):      bass tablature snippet
 *  - rhythm(value):   a note or rest symbol (whole, half, quarter, eighth...)
 *  - timeSig(top, bottom)
 * Orientation: tab view. G string on top, E string on the bottom, nut on the left
 * (what a right-handed player sees when looking down at the neck).
 */
(function () {
  'use strict';
  var FB = window.FB;
  var NS = 'http://www.w3.org/2000/svg';

  /** Create an SVG element. s('circle', {cx: 1}, child...) */
  function s(tag, attrs) {
    var n = document.createElementNS(NS, tag);
    attrs = attrs || {};
    for (var k in attrs) {
      if (attrs[k] === undefined || attrs[k] === null) continue;
      if (k === 'text') n.textContent = attrs[k];
      else if (k.indexOf('on') === 0 && typeof attrs[k] === 'function') n.addEventListener(k.slice(2), attrs[k]);
      else n.setAttribute(k, attrs[k]);
    }
    for (var i = 2; i < arguments.length; i++) if (arguments[i]) n.appendChild(arguments[i]);
    return n;
  }

  function svgRoot(w, h, cls, label) {
    return s('svg', {
      viewBox: '0 0 ' + w + ' ' + h, class: 'fb-svg ' + (cls || ''),
      role: 'img', 'aria-label': label || '', preserveAspectRatio: 'xMidYMid meet'
    });
  }

  // ---- Fretboard -----------------------------------------------------------
  var FW = 64, LABEL_W = 30, OPEN_W = 46, PAD_TOP = 30, PAD_BOTTOM = 34;
  var STRING_WIDTHS = [4.2, 3.3, 2.5, 1.8]; // E A D G
  var INLAYS = [3, 5, 7, 9, 15, 17, 19, 21];

  /**
   * opts:
   *  lo, hi        fret range to draw (lo 0 shows open strings + nut). hi >= 1.
   *  dots          [{s, f, label, cls}] cls: 'root' | 'good' | 'bad' | 'hint' | 'finger' | ''
   *  showNames     label every spot with its note name (explorer)
   *  onTap         function(s, f) called when a spot is tapped
   *  stringLabels  default true
   *  highlightString  string index to tint (for "on the A string" questions)
   */
  function fretboard(opts) {
    opts = opts || {};
    var lo = opts.lo || 0, hi = Math.max(opts.hi || 5, 1);
    // Extra space between strings keeps the invisible touch cells finger-sized.
    var SG = opts.onTap ? 56 : 40;
    var first = Math.max(1, lo);
    var nFrets = hi - first + 1;
    var x0 = LABEL_W + (lo === 0 ? OPEN_W : 0);
    var w = x0 + nFrets * FW + 12;
    var h = PAD_TOP + 3 * SG + PAD_BOTTOM;

    function xOf(f) { return f === 0 ? LABEL_W + OPEN_W / 2 : x0 + (f - first) * FW + FW / 2; }
    function yOf(str) { return PAD_TOP + (3 - str) * SG; }

    var root = svgRoot(w, h, 'fretboard' + (opts.onTap ? ' tappable' : ''), 'Bass fretboard');
    if (opts.onTap) root.style.minWidth = Math.ceil(w * 44 / SG) + 'px';
    var top = PAD_TOP - SG / 2 + 4, bottom = PAD_TOP + 3 * SG + SG / 2 - 4;

    // Wood
    root.appendChild(s('rect', { x: x0, y: top, width: nFrets * FW, height: bottom - top, rx: 4, class: 'fb-wood' }));

    if (opts.highlightString !== undefined && opts.highlightString !== null) {
      var hy = yOf(opts.highlightString);
      root.appendChild(s('rect', { x: lo === 0 ? LABEL_W : x0, y: hy - SG / 2 + 3, width: w - (lo === 0 ? LABEL_W : x0) - 8, height: SG - 6, rx: 8, class: 'fb-string-hl' }));
    }

    // Inlays
    for (var f = first; f <= hi; f++) {
      if (f % 12 === 0) {
        root.appendChild(s('circle', { cx: xOf(f), cy: PAD_TOP + 0.5 * SG, r: 6, class: 'fb-inlay' }));
        root.appendChild(s('circle', { cx: xOf(f), cy: PAD_TOP + 2.5 * SG, r: 6, class: 'fb-inlay' }));
      } else if (INLAYS.indexOf(f) >= 0) {
        root.appendChild(s('circle', { cx: xOf(f), cy: PAD_TOP + 1.5 * SG, r: 6, class: 'fb-inlay' }));
      }
    }

    // Fret wires and nut
    for (var i = 0; i <= nFrets; i++) {
      var fx = x0 + i * FW;
      var isNut = i === 0 && lo === 0;
      root.appendChild(s('line', { x1: fx, y1: top, x2: fx, y2: bottom, class: isNut ? 'fb-nut' : 'fb-fret' }));
    }
    if (lo > 1) root.appendChild(s('text', { x: x0, y: top - 6, class: 'fb-pos', text: first + 'fr', 'text-anchor': 'middle' }));

    // Strings
    for (var st = 0; st < 4; st++) {
      var y = yOf(st);
      root.appendChild(s('line', { x1: lo === 0 ? LABEL_W + 8 : x0, y1: y, x2: x0 + nFrets * FW, y2: y, class: 'fb-string', 'stroke-width': STRING_WIDTHS[st] }));
      if (opts.stringLabels !== false) {
        root.appendChild(s('text', { x: LABEL_W / 2, y: y + 5, class: 'fb-slabel', 'text-anchor': 'middle', text: FB.theory.STRINGS[st].name }));
      }
    }

    // Fret numbers
    for (f = lo; f <= hi; f++) {
      root.appendChild(s('text', { x: xOf(f), y: h - 8, class: 'fb-fnum', 'text-anchor': 'middle', text: f === 0 ? 'open' : String(f) }));
    }

    // Name labels (explorer)
    var names = s('g', { class: 'fb-names' });
    root.appendChild(names);
    function drawNames(on) {
      while (names.firstChild) names.removeChild(names.firstChild);
      if (!on) return;
      for (var ss = 0; ss < 4; ss++) for (var ff = lo; ff <= hi; ff++) {
        var m = FB.theory.midiAt(ss, ff);
        var nat = FB.theory.isNatural(m);
        names.appendChild(s('text', {
          x: xOf(ff), y: yOf(ss) + 4, 'text-anchor': 'middle',
          class: 'fb-name' + (nat ? '' : ' acc'), text: FB.theory.pretty(FB.theory.nameOf(m))
        }));
      }
    }
    drawNames(!!opts.showNames);

    // Dots layer
    var dotsG = s('g', { class: 'fb-dots' });
    root.appendChild(dotsG);
    function setDots(dots) {
      while (dotsG.firstChild) dotsG.removeChild(dotsG.firstChild);
      (dots || []).forEach(function (d) {
        var g = s('g', { class: 'fb-dot ' + (d.cls || '') });
        var cx = xOf(d.f) + (d.dx || 0); // dx: optional sideways nudge (fingertips sit near the fret wire)
        g.appendChild(s('circle', { cx: cx, cy: yOf(d.s), r: 15 }));
        if (d.label !== undefined && d.label !== null && d.label !== '') {
          g.appendChild(s('text', { x: cx, y: yOf(d.s) + 5, 'text-anchor': 'middle', text: String(d.label) }));
        }
        dotsG.appendChild(g);
      });
    }
    setDots(opts.dots);

    // Tap targets (on top of everything)
    if (opts.onTap) {
      var taps = s('g', { class: 'fb-taps' });
      for (st = 0; st < 4; st++) for (f = lo; f <= hi; f++) {
        (function (ss, ff) {
          var cw = ff === 0 ? LABEL_W + OPEN_W : FW;
          taps.appendChild(s('rect', {
            x: ff === 0 ? 0 : xOf(ff) - cw / 2, y: yOf(ss) - SG / 2, width: cw, height: SG, class: 'fb-tap',
            'data-s': ss, 'data-f': ff
          }));
        })(st, f);
      }
      // A phone can deliver a full touch without synthesizing a click on an SVG rect.
      // Accept a stationary touch once. Let the browser own scrolling and mouse clicks.
      var start = null, handled = false;
      taps.addEventListener('pointerdown', function (e) {
        handled = false;
        start = e.pointerType === 'touch' && e.isPrimary !== false
          ? { id: e.pointerId, target: e.target, x: e.clientX, y: e.clientY } : null;
      });
      taps.addEventListener('pointercancel', function () { start = null; });
      taps.addEventListener('pointerup', function (e) {
        if (!start || e.pointerId !== start.id) return;
        var p = start;
        start = null;
        handled = true;
        if (e.target === p.target && Math.hypot(e.clientX - p.x, e.clientY - p.y) <= 10) tapSpot(p.target);
      });
      taps.addEventListener('click', function (e) {
        if (!handled || !e.detail) tapSpot(e.target);
        handled = false;
      });
      function tapSpot(target) {
        if (target.hasAttribute('data-f')) opts.onTap(+target.getAttribute('data-s'), +target.getAttribute('data-f'));
      }
      root.appendChild(taps);
    }

    root.setDots = setDots;
    root.showNames = drawNames;
    root.layout = { x: xOf, y: yOf, top: top, bottom: bottom, x0: x0, fw: FW, sg: SG, lo: lo, hi: hi, w: w, h: h };
    return root;
  }

  // ---- Tab -----------------------------------------------------------------
  /** notes: [{s, f}] played left to right. */
  function tab(notes, opts) {
    opts = opts || {};
    var gap = 50, left = 46, w = left + notes.length * gap + 20, h = 150, top = 28, lg = 28;
    var root = svgRoot(w, h, 'tab', 'Bass tab');
    root.appendChild(s('text', { x: 6, y: top + 1.5 * lg + 6, class: 'tab-clef', text: 'TAB' }));
    for (var i = 0; i < 4; i++) {
      var y = top + i * lg;
      root.appendChild(s('line', { x1: left - 4, y1: y, x2: w - 8, y2: y, class: 'tab-line' }));
      if (opts.stringLabels !== false) root.appendChild(s('text', { x: left - 12, y: y + 5, 'text-anchor': 'middle', class: 'tab-slabel', text: FB.theory.STRINGS[3 - i].name }));
    }
    root.appendChild(s('line', { x1: left - 4, y1: top, x2: left - 4, y2: top + 3 * lg, class: 'tab-bar' }));
    root.appendChild(s('line', { x1: w - 8, y1: top, x2: w - 8, y2: top + 3 * lg, class: 'tab-bar' }));
    notes.forEach(function (n, k) {
      var x = left + 20 + k * gap, y = top + (3 - n.s) * lg;
      root.appendChild(s('rect', { x: x - 12, y: y - 11, width: 24, height: 22, class: 'tab-bg' }));
      root.appendChild(s('text', { x: x, y: y + 6, 'text-anchor': 'middle', class: 'tab-num' + (n.cls ? ' ' + n.cls : ''), text: String(n.f) }));
    });
    return root;
  }

  // ---- Rhythm symbols ------------------------------------------------------
  function head(cx, cy, filled) {
    return s('ellipse', { cx: cx, cy: cy, rx: 11, ry: 7.5, transform: 'rotate(-20 ' + cx + ' ' + cy + ')', class: filled ? 'rh-fill' : 'rh-hollow' });
  }
  function stem(x, y1, y2) { return s('line', { x1: x, y1: y1, x2: x, y2: y2, class: 'rh-stem' }); }
  function flag(x, y) { return s('path', { d: 'M' + x + ' ' + y + ' c 2 12, 16 14, 12 30 c 0 -10, -6 -14, -12 -16 z', class: 'rh-flag' }); }

  /** value: whole | half | dotted-half | quarter | eighth | sixteenth | eighth-pair | whole-rest | half-rest | quarter-rest */
  function rhythm(value) {
    var root = svgRoot(100, 100, 'rhythm', value + ' note');
    var cx = 42, cy = 70;
    root.appendChild(s('line', { x1: 8, y1: cy, x2: 92, y2: cy, class: 'rh-staff' }));
    if (value === 'whole') {
      root.appendChild(s('ellipse', { cx: 50, cy: cy, rx: 13, ry: 8, class: 'rh-hollow thick' }));
    } else if (value === 'half' || value === 'dotted-half') {
      root.appendChild(head(cx, cy, false));
      root.appendChild(stem(cx + 10, cy - 3, cy - 52));
      if (value === 'dotted-half') root.appendChild(s('circle', { cx: cx + 20, cy: cy - 4, r: 3.5, class: 'rh-fill' }));
    } else if (value === 'quarter') {
      root.appendChild(head(cx, cy, true));
      root.appendChild(stem(cx + 10, cy - 3, cy - 52));
    } else if (value === 'eighth' || value === 'sixteenth') {
      root.appendChild(head(cx, cy, true));
      root.appendChild(stem(cx + 10, cy - 3, cy - 56));
      root.appendChild(flag(cx + 10, cy - 56));
      if (value === 'sixteenth') root.appendChild(flag(cx + 10, cy - 44));
    } else if (value === 'eighth-pair') {
      root.appendChild(head(28, cy, true));
      root.appendChild(head(62, cy, true));
      root.appendChild(stem(38, cy - 3, cy - 52));
      root.appendChild(stem(72, cy - 3, cy - 52));
      root.appendChild(s('rect', { x: 37, y: cy - 56, width: 36, height: 7, class: 'rh-fill' }));
    } else if (value === 'whole-rest') {
      root.appendChild(s('line', { x1: 8, y1: cy - 20, x2: 92, y2: cy - 20, class: 'rh-staff' }));
      root.appendChild(s('rect', { x: 36, y: cy - 20, width: 28, height: 11, class: 'rh-fill' }));
    } else if (value === 'half-rest') {
      root.appendChild(s('rect', { x: 36, y: cy - 11, width: 28, height: 11, class: 'rh-fill' }));
    } else if (value === 'quarter-rest') {
      root.appendChild(s('path', { d: 'M44 18 L58 36 L46 50 L60 66 C48 60 40 66 50 84 C34 74 38 58 50 60 L38 46 L50 32 Z', class: 'rh-fill' }));
    }
    return root;
  }

  function timeSig(top, bottom) {
    var root = svgRoot(70, 100, 'timesig', 'Time signature ' + top + '/' + bottom);
    for (var i = 0; i < 5; i++) root.appendChild(s('line', { x1: 6, y1: 14 + i * 18, x2: 64, y2: 14 + i * 18, class: 'rh-staff' }));
    root.appendChild(s('text', { x: 35, y: 46, 'text-anchor': 'middle', class: 'ts-num', text: String(top) }));
    root.appendChild(s('text', { x: 35, y: 82, 'text-anchor': 'middle', class: 'ts-num', text: String(bottom) }));
    return root;
  }

  FB.svg = { s: s, root: svgRoot, fretboard: fretboard, tab: tab, rhythm: rhythm, timeSig: timeSig };
})();
