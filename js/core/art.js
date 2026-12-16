/* Flash Bass - original interface icons and the decorative four-string on Home. */
(function () {
  'use strict';
  var FB = window.FB, s = FB.svg.s;
  var paths = {
    home: 'M3 10 12 3 21 10V21H15V14H9V21H3Z',
    explore: 'M3 5H21V19H3Z M3 10H21 M3 14H21 M9 5V19 M15 5V19',
    library: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0 M5.5 12Q6 6.5 12 5.5 M18.5 12Q18 17.5 12 18.5',
    glossary: 'M12 6Q8 3 2 5V20Q8 18 12 21Q16 18 22 20V5Q16 3 12 6V21',
    settings: 'M3 7H8 M14 7H21 M3 17H12 M18 17H21 M14 7a3 3 0 1 1-6 0 3 3 0 1 1 6 0 M18 17a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
    lock: 'M5 11H19V21H5Z M8 11V7A4 4 0 0 1 16 7V11 M12 15V17',
    right: 'M9 5 16 12 9 19',
    back: 'M11 5 4 12 11 19 M4 12H20',
    flame: 'M10 2C12 8 4 8 4 15A8 8 0 0 0 20 15Q20 11 17 8L15 11Q16 5 10 2Z M12 14Q6 21 12 22Q18 21 12 14Z',
    mix: 'M3 6H6C11 6 13 18 18 18H22 M19 15 22 18 19 21 M3 18H6Q8 18 10 15 M14 9Q16 6 18 6H22 M19 3 22 6 19 9',
    flash: 'M8 6H21V21H8Z M4 17V2H17 M15 10 12 14H17L14 18',
    mc: 'M3 4H21V20H3Z M7 12 10 15 17 8',
    match: 'M4 3H10V9H4Z M14 15H20V21H14Z M14 6H20V11 M4 13V18H10',
    fill: 'M4 16 17 3 21 7 8 20 3 21Z M14 6 18 10 M13 21H21',
    tap: 'M8 12V4a2 2 0 0 1 4 0V11 M12 9Q15 8 15 11Q18 10 18 13Q21 12 21 15L19 21H9L3 14Q2 11 5 11L8 14V10',
    ear: 'M3 15V12A9 9 0 0 1 21 12V15 M3 13H7V20H5Q3 20 3 18Z M21 13H17V20H19Q21 20 21 18Z',
    trophy: 'M6 3H18V9Q18 15 12 16Q6 15 6 9Z M6 6H2Q2 12 7 12 M18 6H22Q22 12 17 12 M12 16V21 M7 21H17',
    play: 'M6 4 20 12 6 20Z',
    bolt: 'M14 2 4 14H11L9 22 20 9H13Z'
  };

  function icon(name) {
    return s('svg', { viewBox: '0 0 24 24', class: 'glyph', 'aria-hidden': 'true', focusable: 'false',
      fill: name === 'play' || name === 'bolt' ? 'currentColor' : 'none', stroke: 'currentColor',
      'stroke-width': 1.9, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, s('path', { d: paths[name] }));
  }

  // The body is drawn upright in local coordinates. The four strings run from the bridge up the neck.
  function poster() {
    var svg = s('svg', { class: 'poster', 'aria-hidden': 'true', viewBox: '0 0 200 220', fill: 'none' });
    var g = s('g', { transform: 'translate(106 148) rotate(31)' });
    var body = 'M-13 -43Q-28 -37 -36 -70C-42 -91 -60 -64 -47 -32C-36 -5 -64 2 -58 33C-52 67 -9 78 24 63C55 50 66 27 48 3C33 -17 57 -32 43 -49C33 -59 31 -25 13 -32Z';
    svg.appendChild(s('circle', { cx: 147, cy: 113, r: 85, fill: '#b599ff', opacity: 0.19 }));
    [68, 97, 163, 197].forEach(function (x, i) {
      svg.appendChild(s('path', { d: 'M' + x + ' 230l143 -240', stroke: '#d9bcff', 'stroke-width': i % 2 ? 3 : 12, opacity: 0.22 }));
    });
    g.appendChild(s('path', { d: body, fill: '#9b2d22', transform: 'translate(-3 5)', stroke: '#2d174a', 'stroke-width': 4 }));
    g.appendChild(s('path', { d: body, fill: '#ff722f', stroke: '#ffc572', 'stroke-width': 2 }));
    g.appendChild(s('path', { d: 'M-31 -40Q-6 -23 15 -25Q36 -25 24 -1Q17 7 29 17C51 42 6 53 13 26Q13 10 -15 11C-46 12 -22 -14 -31 -40Z', fill: '#261c38', stroke: '#ffe8ad', 'stroke-width': 1.5 }));
    g.appendChild(s('path', { d: 'M-11 -195H11L14 -24H-14Z', fill: '#3b2441', stroke: '#ffc170', 'stroke-width': 3 }));
    for (var i = 0; i < 15; i++) {
      var y = -31 - 6 * i - 0.42 * i * i;
      g.appendChild(s('path', { d: 'M-13 ' + y + 'h26', stroke: '#bc9290', 'stroke-width': 1.2 }));
      if (i % 3 === 1) g.appendChild(s('circle', { cx: 0, cy: y - 4 - 0.3 * i, r: 2, fill: '#fff6d5' }));
    }
    [-16, -2, 30].forEach(function (y) {
      g.appendChild(s('rect', { x: -16, y: y, width: 32, height: 9, rx: 2, fill: y === 30 ? '#f5dfbf' : '#100e21', stroke: '#afa5be' }));
    });
    for (var n = 0; n < 4; n++) {
      g.appendChild(s('line', { x1: -10.5 + n * 7, x2: -7.5 + n * 5, y1: 36, y2: -195, stroke: '#fff4ce', 'stroke-width': 1.6 - n * 0.23 }));
    }
    [0, 1, 2].forEach(function (n) {
      g.appendChild(s('circle', { cx: 28 - n * 3, cy: 20 + n * 10, r: 3.5, fill: '#100e21', stroke: '#efdfd4' }));
    });
    svg.appendChild(g);
    [[55, 63, 1], [84, 26, 0.52], [177, 152, 0.76], [39, 158, 0.55]].forEach(function (p) {
      svg.appendChild(s('path', { transform: 'translate(' + p[0] + ' ' + p[1] + ') scale(' + p[2] + ')',
        d: 'M0 -11Q1 -1 9 0Q1 1 0 11Q-1 1 -9 0Q-1 -1 0 -11', fill: '#fff5bd' }));
    });
    return svg;
  }

  FB.art = { icon: icon, poster: poster };
})();
