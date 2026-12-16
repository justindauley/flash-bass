/* Study topics and computed examples. The quiz builder never draws from these piles. */
(function () {
  'use strict';
  var FB = window.FB, T = FB.theory;
  var topics = {
    'basic-map': 'Open strings on the diagram', 'basic-direction': 'Moving to a higher pitch',
    'basic-lowest': 'Lowest open string', 'basic-highest': 'Highest open string',
    'basic-count': 'Strings on a standard bass', 'basic-guitar': 'Bass tuning compared with guitar',
    'basic-finger1': 'Fretting finger 1', 'basic-finger4': 'Fretting finger 4',
    'basic-im': 'Plucking fingers i and m', 'basic-posture': 'Fretting wrist position',
    'tech-behind-fret': 'Clean fingertip placement', 'tech-thumb': 'Fretting thumb position',
    'th-tab-order': 'Reading order in tab', 'th-tab-change': 'Same number, different tab line',
    'th-nosharp': 'Natural notes one fret apart', 'th-tab-top': 'The top line of tab',
    'th-tab-zero': 'Zero in tab', 'rh-dot': 'Dot after a note', 'rh-count8': 'Counting eighth notes in 4/4',
    'th-octave-shape': 'The octave shape', 'th-flat-degree': 'Reading ♭3',
    'th-flat-seven': 'Finding ♭7 below the octave', 'th-third-major': 'Major third on one string',
    'th-third-minor': 'Minor third on one string', 'th-major-pattern': 'Major scale step pattern',
    'th-skip': 'Letters of a seventh chord', 'th-minor3': 'Turning a major triad into a minor triad'
  };
  ['maj7', 'min7', 'dom7'].forEach(function (type) {
    topics['th-symbol-' + type] = 'Chord symbol ' + T.chordName('C', type);
  });

  function notes(list) { return list.map(T.pretty).join(' '); }

  // A compact reference for each family of generated answers, using the actual lesson keys.
  function examples(level) {
    var extra = [];
    function add(id, front, short, back, rows, sound) {
      extra.push({ id: 'study-' + level + '-' + id, level: level, deck: 'guide', front: front,
        short: short, back: back, rows: rows, sound: sound });
    }
    if (level === 1) {
      T.STRINGS.forEach(function (s, i) {
        add('open-' + i, ['Bottom', 'Third from the top', 'Second from the top', 'Top'][i] + ' string in the diagram', 'Open ' + s.name,
          'The ' + s.name + ' string is the ' + s.gauge + '. Listen to it without pressing a fret.',
          null, { kind: 'note', midi: s.midi });
      });
    }
    if (level === 2 || level === 3) {
      T.STRINGS.forEach(function (s, i) {
        var ranges = level === 2 ? [[0, 5]] : [[0, 6], [7, 12]];
        ranges.forEach(function (range) {
          var rows = [];
          for (var f = range[0]; f <= range[1]; f++) rows.push([f ? 'Fret ' + f : 'Open', T.labelOf(T.midiAt(i, f))]);
          add('neck-' + i + '-' + range[0], s.name + ' string · frets ' + range.join(' to '), 'One half step per fret',
            'Two names with a slash share a fret. Count from the open string as zero.', rows);
        });
      });
    }
    if (level === 3) {
      add('bar', 'Filling a bar of 4/4', 'Count four beats',
        'Use one note length at a time. If a half note has already taken two beats, fill the other two.',
        ['whole', 'half', 'quarter', 'eighth', 'sixteenth'].map(function (unit) {
          return [unit, T.rhythmBeats('whole') / T.rhythmBeats(unit) + ' per bar'];
        }));
    }
    if (level === 4) {
      ['major', 'minorPent'].forEach(function (scale) {
        (scale === 'major' ? T.MAJOR_KEYS : T.MINOR_KEYS).forEach(function (key) {
          var spelled = T.scaleNotes(key, scale), spec = T.SCALES[scale];
          var base = T.STRINGS[0].midi + T.mod12(T.pc(key) - T.STRINGS[0].midi);
          add(scale + '-' + key, T.pretty(key) + ' ' + spec.name, notes(spelled),
            scale === 'major' ? 'Count the root as degree 1. Use these letter names when spelling the scale.' :
              'Use degrees 1, ♭3, 4, 5 and ♭7 of the major scale.',
            null, { kind: 'seq', gap: 0.45, midis: spec.semis.map(function (n) { return base + n; }) });
        });
      });
      add('distance', 'Intervals on one string', 'Count frets from the root',
        'Start at zero. Move toward the body for a higher pitch.',
        [T.SCALES.minor.semis[2], T.SCALES.major.semis[2], T.SCALES.major.semis[3], T.SCALES.major.semis[4], 12].map(function (n) {
          return [T.intervalName(n), n + ' frets'];
        }));
    }
    if (level === 5) {
      T.MAJOR_KEYS.forEach(function (key) {
        add('chords-' + key, 'Major chords in ' + T.pretty(key), 'I · IV · V',
          'The roots of these three major chords come from degrees 1, 4 and 5.',
          [1, 4, 5].map(function (degree, i) {
            var root = T.degreeRoot(key, degree);
            return [['I', 'IV', 'V'][i] + ' · ' + T.pretty(root), notes(T.chordNotes(root, 'maj'))];
          }));
      });
      T.MAJOR_KEYS.concat(T.MINOR_KEYS).filter(function (k, i, a) { return a.indexOf(k) === i; }).forEach(function (root) {
        add('spelling-' + root, 'Chord family on ' + T.pretty(root), 'Triads and sevenths',
          'Read each line from the root. Compare the third note of the scale and the seventh.',
          ['maj', 'min', 'maj7', 'dom7', 'min7'].map(function (type) {
            return [T.chordName(root, type), notes(T.chordNotes(root, type))];
          }));
      });
    }
    return extra;
  }

  function cards(level) {
    return FB.gen.cardsAt(level).map(function (card) {
      return Object.assign({}, card, { front: topics[card.id] || card.front });
    }).concat(examples(level));
  }

  function piles(level) {
    var saved = FB.store.get().study;
    var groups = { learning: [], confident: [] };
    cards(level).forEach(function (c) {
      var current = saved[c.id];
      groups[current && current.confident ? 'confident' : 'learning'].push(c);
    });
    Object.keys(groups).forEach(function (k) {
      groups[k].sort(function (a, b) { return (saved[a.id] ? saved[a.id].at : 0) - (saved[b.id] ? saved[b.id].at : 0); });
    });
    return groups;
  }

  FB.study = { cards: cards, piles: piles };
})();
