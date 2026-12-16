/* Flash Bass - diagrams.js
 * Custom illustrations drawn in code (all original artwork, generic bass shape):
 *  - bass({part})       whole bass; highlights one named part with a pulsing ring
 *  - hands()            fretting-hand finger numbers (1-4) + plucking-hand letters (p, i, m)
 *  - fretHand(opts)     fretboard with finger dots and a stylized fretting hand above it
 *  - pluck({style})     plucking-hand techniques (alternate, rest stroke, anchor, slap, pop, mute)
 * FB.visual.render(spec) turns a card/question "visual" spec into a DOM node.
 * Spec types are documented in docs/CONTENT-GUIDE.md.
 */
(function () {
  'use strict';
  var FB = window.FB;
  var s = FB.svg.s;

  // ---- Whole bass ---------------------------------------------------------
  var NUT_X = 116, BRIDGE_X = 585, SCALE = BRIDGE_X - NUT_X;
  function fretX(n) { return NUT_X + SCALE * (1 - Math.pow(2, -n / 12)); }
  var STRING_Y = [119, 113, 107, 101]; // E A D G at the nut

  // Where the highlight ring sits for each part, and the label shown on reveal.
  var PARTS = {
    headstock: { x: 40, y: 112, label: 'Headstock' },
    tuners: { x: 56, y: 66, label: 'Tuning pegs' },
    nut: { x: NUT_X + 3, y: 110, label: 'Nut' },
    neck: { x: 250, y: 132, label: 'Neck' },
    fretboard: { x: 200, y: 110, label: 'Fretboard' },
    frets: { x: fretX(5), y: 110, label: 'Frets' },
    inlays: { x: (fretX(4) + fretX(5)) / 2, y: 110, label: 'Fret markers' },
    body: { x: 590, y: 60, label: 'Body' },
    pickguard: { x: 430, y: 150, label: 'Pickguard' },
    pickups: { x: 497, y: 110, label: 'Pickups' },
    bridge: { x: 585, y: 110, label: 'Bridge' },
    strings: { x: 330, y: 110, label: 'Strings' },
    knobs: { x: 575, y: 160, label: 'Volume and tone knobs' },
    jack: { x: 612, y: 172, label: 'Output jack' },
    strapButtons: { x: 397, y: 38, label: 'Strap buttons' }
  };

  function bass(opts) {
    opts = opts || {};
    var hl = opts.part;
    var root = FB.svg.root(640, 220, 'bass-diagram', hl ? 'Bass diagram with one part highlighted' : 'Bass diagram');
    function g(part, children) {
      var grp = s('g', { class: 'bp bp-' + part + (hl === part ? ' bp-hl' : '') });
      children.forEach(function (c) { grp.appendChild(c); });
      return grp;
    }

    // Body + pickguard
    root.appendChild(g('body', [s('path', { class: 'bd-body', d: 'M400 92 C395 70 380 45 395 35 C410 25 440 30 470 45 C500 60 520 40 560 35 C610 30 630 70 628 110 C630 150 610 190 560 185 C520 180 500 165 470 175 C440 188 410 195 398 180 C388 168 392 140 400 128 Z' })]));
    root.appendChild(g('pickguard', [s('path', { class: 'bd-guard', d: 'M412 82 C420 58 462 50 492 64 L540 88 L540 134 L494 156 C462 170 420 162 412 138 Z' })]));

    // Headstock + tuners
    root.appendChild(g('headstock', [s('path', { class: 'bd-head', d: 'M116 94 L116 126 L62 138 C30 142 12 130 14 112 C16 94 30 80 62 78 Z' })]));
    var tun = [];
    [30, 50, 70, 90].forEach(function (x) {
      tun.push(s('line', { x1: x, y1: 84, x2: x, y2: 68, class: 'bd-tuner-stem' }));
      tun.push(s('rect', { x: x - 7, y: 56, width: 14, height: 14, rx: 4, class: 'bd-tuner' }));
      tun.push(s('circle', { cx: x, cy: 92, r: 4, class: 'bd-post' }));
    });
    root.appendChild(g('tuners', tun));

    // Neck + fretboard (drawn over the body like a real bolt-on neck)
    root.appendChild(g('neck', [s('rect', { x: NUT_X, y: 92, width: fretX(20) - NUT_X + 6, height: 36, rx: 3, class: 'bd-neck' })]));
    root.appendChild(g('fretboard', [s('rect', { x: NUT_X, y: 95, width: fretX(20) - NUT_X, height: 30, class: 'bd-board' })]));
    var frets = [];
    for (var n = 1; n <= 20; n++) frets.push(s('line', { x1: fretX(n), y1: 95, x2: fretX(n), y2: 125, class: 'bd-fret' }));
    root.appendChild(g('frets', frets));
    var inl = [];
    [3, 5, 7, 9, 15, 17].forEach(function (k) { inl.push(s('circle', { cx: (fretX(k - 1) + fretX(k)) / 2, cy: 110, r: 3, class: 'bd-inlay' })); });
    var x12 = (fretX(11) + fretX(12)) / 2;
    inl.push(s('circle', { cx: x12, cy: 103, r: 3, class: 'bd-inlay' }));
    inl.push(s('circle', { cx: x12, cy: 117, r: 3, class: 'bd-inlay' }));
    root.appendChild(g('inlays', inl));
    root.appendChild(g('nut', [s('rect', { x: NUT_X, y: 93, width: 6, height: 34, class: 'bd-nut' })]));

    // Pickups, bridge, controls, jack, strap buttons
    root.appendChild(g('pickups', [
      s('rect', { x: 468, y: 98, width: 16, height: 24, rx: 4, class: 'bd-pickup' }),
      s('rect', { x: 510, y: 96, width: 16, height: 28, rx: 4, class: 'bd-pickup' })
    ]));
    root.appendChild(g('bridge', [s('rect', { x: 574, y: 94, width: 24, height: 32, rx: 3, class: 'bd-bridge' })]));
    root.appendChild(g('knobs', [
      s('circle', { cx: 562, cy: 160, r: 9, class: 'bd-knob' }),
      s('circle', { cx: 590, cy: 152, r: 9, class: 'bd-knob' })
    ]));
    root.appendChild(g('jack', [s('circle', { cx: 612, cy: 172, r: 6, class: 'bd-jack' })]));
    root.appendChild(g('strapButtons', [
      s('circle', { cx: 397, cy: 38, r: 5, class: 'bd-strap' }),
      s('circle', { cx: 627, cy: 112, r: 5, class: 'bd-strap' })
    ]));

    // Strings (posts -> nut -> bridge)
    var str = [];
    [30, 50, 70, 90].forEach(function (px, i) {
      var y = STRING_Y[i];
      str.push(s('path', { d: 'M' + px + ' 92 L' + NUT_X + ' ' + y + ' L' + BRIDGE_X + ' ' + y, class: 'bd-string', 'stroke-width': [2.4, 2, 1.6, 1.3][i] }));
    });
    root.appendChild(g('strings', str));

    if (hl && PARTS[hl]) {
      var p = PARTS[hl];
      root.appendChild(s('circle', { cx: p.x, cy: p.y, r: 22, class: 'bp-ring' }));
      if (opts.showLabel) {
        var ly = p.y < 110 ? Math.min(p.y + 52, 212) : Math.max(p.y - 40, 16);
        root.appendChild(s('text', { x: Math.min(Math.max(p.x, 70), 570), y: ly, 'text-anchor': 'middle', class: 'bp-label', text: p.label }));
      }
    }
    return root;
  }

  // ---- Hands: finger numbers -------------------------------------------------
  function handShape(cx, fingers, thumbSide, cls) {
    // fingers: [{label, len}] left->right; thumbSide 'left'|'right'
    var g = s('g', { class: 'hand ' + (cls || '') });
    g.appendChild(s('rect', { x: cx - 48, y: 120, width: 96, height: 80, rx: 30, class: 'hand-skin' }));
    var xs = [cx - 36, cx - 12, cx + 12, cx + 36];
    fingers.forEach(function (f, i) {
      var top = 124 - f.len;
      g.appendChild(s('rect', { x: xs[i] - 10, y: top, width: 20, height: f.len + 16, rx: 10, class: 'hand-skin' }));
      if (f.label) {
        g.appendChild(s('circle', { cx: xs[i], cy: top + 12, r: 11, class: 'hand-num-bg' }));
        g.appendChild(s('text', { x: xs[i], y: top + 17, 'text-anchor': 'middle', class: 'hand-num', text: f.label }));
      }
    });
    var tx = thumbSide === 'right' ? cx + 58 : cx - 58;
    var rot = thumbSide === 'right' ? 35 : -35;
    g.appendChild(s('rect', { x: tx - 11, y: 120, width: 22, height: 56, rx: 11, class: 'hand-skin', transform: 'rotate(' + rot + ' ' + tx + ' 160)' }));
    return { g: g, thumbX: tx + (thumbSide === 'right' ? 10 : -10) };
  }

  function hands() {
    var root = FB.svg.root(420, 250, 'hands', 'Finger names for both hands');
    // Left hand (frets notes), palm facing you: thumb on the right.
    var left = handShape(110, [{ label: '4', len: 52 }, { label: '3', len: 70 }, { label: '2', len: 78 }, { label: '1', len: 68 }], 'right');
    root.appendChild(left.g);
    root.appendChild(s('text', { x: left.thumbX + 8, y: 128, 'text-anchor': 'middle', class: 'hand-num-t', text: 'T' }));
    root.appendChild(s('text', { x: 110, y: 236, 'text-anchor': 'middle', class: 'hand-cap', text: 'Fretting hand (left)' }));
    // Right hand (plucks), palm facing you: thumb on the left.
    var right = handShape(310, [{ label: 'i', len: 68 }, { label: 'm', len: 78 }, { label: 'a', len: 70 }, { label: '', len: 52 }], 'left');
    root.appendChild(right.g);
    root.appendChild(s('text', { x: right.thumbX - 8, y: 128, 'text-anchor': 'middle', class: 'hand-num-t', text: 'p' }));
    root.appendChild(s('text', { x: 310, y: 236, 'text-anchor': 'middle', class: 'hand-cap', text: 'Plucking hand (right)' }));
    return root;
  }

  // ---- Fretting hand on the fretboard ------------------------------------
  /**
   * opts: lo, hi (fret range), fingers: [{s, f, n}] (n = finger 1-4),
   *       thumb: true to show the thumb behind the neck, caption: text under the board
   */
  function fretHand(opts) {
    var board = FB.svg.fretboard({ lo: opts.lo, hi: opts.hi });
    // Press behind the wire, touch directly over it for a harmonic, or rest several fingers to mute.
    var wire = board.layout.fw / 2;
    var offset = opts.contact === 'harmonic' ? wire : opts.contact === 'mute' ? 0 : wire - 16;
    board.setDots(opts.fingers.map(function (d) {
      return { s: d.s, f: d.f, label: d.n, cls: opts.contact ? 'light' : 'finger', dx: d.f > 0 ? offset : 0 };
    }));
    if (opts.contact) board.setAttribute('aria-label', opts.contact === 'harmonic'
      ? 'Touch the string lightly over fret wire 12' : 'Rest three fingers lightly on the same string');
    var L = board.layout, rise = 92;
    board.setAttribute('viewBox', '0 ' + (-rise) + ' ' + L.w + ' ' + (L.h + rise));
    var hand = s('g', { class: 'fret-hand' });
    // Palm hovering above the G-string edge of the neck.
    var xs = opts.fingers.map(function (d) { return L.x(d.f) + (d.f > 0 ? offset : 0); });
    var minX = Math.min.apply(null, xs) - 30, maxX = Math.max.apply(null, xs) + 30;
    hand.appendChild(s('rect', { x: minX, y: -rise + 6, width: maxX - minX, height: 56, rx: 26, class: 'hand-skin ghost' }));
    opts.fingers.forEach(function (d) {
      var x = L.x(d.f) + (d.f > 0 ? offset : 0), y = L.y(d.s);
      hand.appendChild(s('rect', { x: x - 9, y: -rise + 40, width: 18, height: y + rise - 52, rx: 9, class: 'hand-skin ghost' }));
    });
    if (opts.thumb) {
      var tx = (Math.min.apply(null, xs) + Math.max.apply(null, xs)) / 2;
      hand.appendChild(s('ellipse', { cx: tx, cy: L.y(1.5), rx: 22, ry: 13, class: 'thumb-behind' }));
      hand.appendChild(s('text', { x: tx, y: L.y(1.5) + 32, 'text-anchor': 'middle', class: 'thumb-label', text: 'thumb (behind neck)' }));
    }
    // Hand goes under the finger dots so the numbers stay readable.
    board.insertBefore(hand, board.querySelector('.fb-dots'));
    return board;
  }

  // ---- Plucking hand techniques -----------------------------------------
  function arrow(x1, y1, x2, y2, cls) {
    return s('path', { d: 'M' + x1 + ' ' + y1 + ' Q ' + ((x1 + x2) / 2 + 18) + ' ' + ((y1 + y2) / 2) + ' ' + x2 + ' ' + y2, class: 'pl-arrow ' + (cls || ''), 'marker-end': 'url(#fb-arrowhead)' });
  }

  function pluck(opts) {
    var style = (opts && opts.style) || 'alternate';
    var root = FB.svg.root(420, 210, 'pluck', 'Plucking hand: ' + style);
    root.appendChild(s('defs', {}, s('marker', { id: 'fb-arrowhead', viewBox: '0 0 10 10', refX: 8, refY: 5, markerWidth: 6, markerHeight: 6, orient: 'auto-start-reverse' }, s('path', { d: 'M0 0 L10 5 L0 10 z', class: 'pl-arrowhead' }))));
    // Strings run left-right; G at top, E at bottom. Neck end on the left, bridge on the right.
    var ys = [150, 125, 100, 75]; // E A D G
    root.appendChild(s('rect', { x: 0, y: 60, width: 70, height: 105, class: 'pl-neck' }));
    root.appendChild(s('rect', { x: 200, y: 62, width: 34, height: 100, rx: 8, class: 'bd-pickup' }));
    root.appendChild(s('rect', { x: 370, y: 62, width: 30, height: 100, rx: 4, class: 'bd-bridge' }));
    ys.forEach(function (y, i) {
      root.appendChild(s('line', { x1: 0, y1: y, x2: 400, y2: y, class: 'bd-string', 'stroke-width': [3.6, 2.8, 2.2, 1.6][i] }));
      root.appendChild(s('text', { x: 410, y: y + 5, class: 'pl-slabel', text: FB.theory.STRINGS[i].name }));
    });
    function tip(x, y, label, cls) {
      root.appendChild(s('circle', { cx: x, cy: y, r: 13, class: 'pl-tip ' + (cls || '') }));
      root.appendChild(s('text', { x: x, y: y + 5, 'text-anchor': 'middle', class: 'pl-tip-label', text: label }));
    }
    var cap = '';
    if (style === 'alternate') {
      tip(140, 125, 'i'); tip(168, 125, 'm', 'second');
      root.appendChild(arrow(140, 110, 140, 145)); root.appendChild(arrow(168, 110, 168, 145));
      tip(217, 178, 'p', 'thumb');
      cap = 'Alternate i and m: index, middle, index, middle';
    } else if (style === 'rest') {
      tip(150, 125, 'i');
      root.appendChild(arrow(150, 112, 150, 140));
      root.appendChild(s('circle', { cx: 150, cy: 150, r: 15, class: 'pl-rest' }));
      cap = 'Rest stroke: pluck the A string and land on the E string';
    } else if (style === 'anchor') {
      tip(217, 178, 'p', 'thumb hl');
      tip(150, 100, 'i');
      cap = 'Thumb rests on the pickup (anchor) while fingers pluck';
    } else if (style === 'slap') {
      root.appendChild(s('ellipse', { cx: 100, cy: 150, rx: 26, ry: 14, class: 'pl-tip thumb hl' }));
      root.appendChild(s('text', { x: 100, y: 155, 'text-anchor': 'middle', class: 'pl-tip-label', text: 'p' }));
      root.appendChild(arrow(100, 100, 100, 135, 'strike'));
      cap = 'Slap: bounce the side of your thumb off the E string near the neck';
    } else if (style === 'pop') {
      tip(110, 75, 'i', 'hl');
      root.appendChild(arrow(110, 62, 110, 22, 'strike'));
      cap = 'Pop: hook a finger under the G string, pull it up, let it snap back';
    } else if (style === 'mute') {
      root.appendChild(s('rect', { x: 330, y: 64, width: 34, height: 98, rx: 16, class: 'hand-skin ghost' }));
      cap = 'Palm mute: the side of your palm rests on the strings by the bridge';
    }
    root.appendChild(s('text', { x: 210, y: 202, 'text-anchor': 'middle', class: 'hand-cap', text: cap }));
    return root;
  }

  // ---- Spec -> node ---------------------------------------------------------
  function render(spec) {
    if (!spec) return null;
    var node;
    switch (spec.type) {
      case 'bass': node = bass(spec); break;
      case 'hands': node = hands(); break;
      case 'fret-hand': node = fretHand(spec); break;
      case 'pluck': node = pluck(spec); break;
      case 'fretboard': node = FB.svg.fretboard(spec); break;
      case 'tab': node = FB.svg.tab(spec.notes, spec); break;
      case 'rhythm': node = FB.svg.rhythm(spec.value); break;
      case 'timesig': node = FB.svg.timeSig(spec.top, spec.bottom); break;
      case 'emoji': node = FB.util.el('div', { class: 'visual-emoji', text: spec.emoji }); break;
      default: return null;
    }
    var wrap = FB.util.el('div', { class: 'visual visual-' + spec.type + (spec.small ? ' small' : '') });
    wrap.appendChild(node);
    if (spec.type === 'bass' && PARTS[spec.part]) {
      // Keep the whole instrument for orientation and enlarge the same part below it.
      var p = PARTS[spec.part], detail = node.cloneNode(true);
      var width = ['neck', 'strings', 'body', 'fretboard'].indexOf(spec.part) >= 0 ? 306 : 202;
      var height = width * 0.38;
      var x = FB.util.clamp(p.x - width / 2, 0, 640 - width);
      var y = FB.util.clamp(p.y - height / 2, 0, 220 - height);
      detail.setAttribute('viewBox', [x, y, width, height].join(' '));
      detail.classList.add('bass-detail');
      detail.setAttribute('aria-hidden', 'true');
      var label = detail.querySelector('.bp-label');
      if (label) label.remove();
      wrap.appendChild(detail);
    }
    return wrap;
  }

  FB.diagrams = { bass: bass, hands: hands, fretHand: fretHand, pluck: pluck, PARTS: PARTS };
  FB.visual = { render: render };
})();
