/* Flash Bass - levels.js
 * The 5-level beginner curriculum. See docs/CURRICULUM.md for the teaching plan.
 *
 * Fields:
 *  id, name, icon, color, tagline
 *  learn:  bullet list shown on the level screen
 *  frets:  [lo, hi] fret range used by generated note questions at this level
 *  view:   [lo, hi] fret range drawn on screen (can be wider than frets, for context)
 *  gen:    generated question types per mode. Names must exist in FB.gen.GENERATORS
 *          (js/quiz/generators.js). Authored cards (js/content/*.js) are added on top.
 *  test:   Level Test settings: count of questions, pass mark (0..1)
 */
(function () {
  'use strict';
  var FB = window.FB;

  FB.content.levels = [
    {
      id: 1, name: 'First Contact', icon: '🎸', color: '#ff7a45',
      tagline: 'Meet your bass',
      learn: ['Parts of the bass', 'String names: E A D G', 'Finger numbers for both hands', 'How to hold, pluck and fret'],
      frets: [0, 0], view: [0, 4],
      gen: {
        mc: ['partSpot', 'openStringName', 'stringOrder'],
        fill: ['openStringFill'],
        tap: ['tapOpenString'],
        ear: ['earOpenString', 'earHighLowString']
      },
      test: { count: 12, pass: 0.8 }
    },
    {
      id: 2, name: 'Finding Notes', icon: '🧭', color: '#ffc53d',
      tagline: 'Read tab, name notes on frets 0-5',
      learn: ['The musical alphabet, sharps and flats', 'Half steps and whole steps', 'Notes on frets 0 to 5', 'Reading a line of bass tab', 'One finger per fret'],
      frets: [0, 5], view: [0, 5],
      gen: {
        mc: ['noteAtFret', 'tabRead', 'tabPosition', 'stepSize', 'nextNote'],
        fill: ['noteFill', 'alphabetFill'],
        tap: ['tapNoteOnString', 'tapAnyNote'],
        ear: ['earHigherLower', 'earSameDifferent']
      },
      test: { count: 12, pass: 0.8 }
    },
    {
      id: 3, name: 'Groove Basics', icon: '🥁', color: '#73d13d',
      tagline: 'Rhythm, octaves and the whole neck to fret 12',
      learn: ['Beats, measures, 4/4 time and BPM', 'Counting notes, rests and offbeats', 'Notes up to fret 12', 'Root notes and octave shapes', 'Muting and clean playing'],
      frets: [0, 12], view: [0, 12],
      gen: {
        mc: ['noteAtFret', 'octaveShape', 'tabRead', 'rhythmCount'],
        fill: ['noteFill', 'rhythmFill'],
        tap: ['tapNoteOnString', 'tapOctave'],
        ear: ['earOctave', 'earHigherLower']
      },
      test: { count: 14, pass: 0.8 }
    },
    {
      id: 4, name: 'Shapes & Scales', icon: '🔷', color: '#36cfc9',
      tagline: 'Intervals, scales and the root-fifth groove',
      learn: ['Thirds, fourths, fifths and octaves', 'The major scale (W W H W W W H)', 'Minor pentatonic and flat degrees', 'Root-fifth-octave patterns', 'Hammer-ons, pull-offs, slides'],
      frets: [0, 12], view: [0, 12],
      gen: {
        mc: ['intervalShape', 'scaleDegree', 'scaleMissing'],
        fill: ['scaleFill', 'intervalFill'],
        tap: ['tapFifth', 'tapOctave', 'tapFourth'],
        ear: ['earInterval']
      },
      test: { count: 14, pass: 0.8 }
    },
    {
      id: 5, name: 'Chords & Legends', icon: '👑', color: '#b37feb',
      tagline: 'Arpeggios, progressions and bass heroes',
      learn: ['Triads, maj7, 7 and m7 chords', 'Arpeggios', 'I-IV-V progressions and the 12-bar blues', 'Slap, pop, ghost notes', 'Bass history and legends'],
      frets: [0, 12], view: [0, 12],
      gen: {
        mc: ['chordTone', 'chordFromNotes', 'progressionChord'],
        fill: ['chordFill', 'seventhFill'],
        tap: ['tapChordTone'],
        ear: ['earMajorMinor', 'earInterval']
      },
      test: { count: 15, pass: 0.8 }
    }
  ];

  FB.content.level = function (id) {
    for (var i = 0; i < FB.content.levels.length; i++) if (FB.content.levels[i].id === id) return FB.content.levels[i];
    return null;
  };
})();
