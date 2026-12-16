/* Flash Bass - optional, unscored Bass Library. No network or save access needed to browse.
 * Existing card sources are indexed by id in docs/reviews/2026-12-15-codex.md.
 * Sources for the extra entries are beside each group. Song titles are listening suggestions.
 */
(function () {
  'use strict';
  var FB = window.FB, U = FB.util, el = U.el, T = FB.theory;

  function entry(title, subtitle, body, demo) {
    return { title: title, subtitle: subtitle, body: body, demo: demo };
  }

  function player(name, band, recording, cue) {
    var row = entry(name, band, cue);
    row.recording = recording;
    return row;
  }

  function example(label, notes) {
    return { label: label, sound: { kind: 'seq', gap: 0.5, midis: notes } };
  }

  function collection() {
    var open = T.STRINGS.map(function (s) { return s.midi; });
    var root = T.midiAt(1, 3);
    var triad = T.CHORDS.maj.semis.map(function (n) { return root + n; });
    var riff = [0, 0, 3, 5].map(function (f) { return T.midiAt(0, f); });

    // History and instruments. Also see hist-upright, hist-precision-name and hist-jazz-year.
    // https://www.historylink.org/File/7479
    // https://www.premierguitar.com/escape-from-the-dog-house-fenders-bass-revolution
    // https://www.fender.com/articles/instruments/precision-bass-or-jazz-bass-which-is-right-for-you
    // https://jp.music-man.com/blog/instruments/ernie-ball-music-man-electric-bass-buying-guide
    // https://www.music-man.com/instruments/basses/stingray
    // https://hub.yamaha.com/guitars/bass/choosing-the-right-bass-part-1-four-string-or-five-string/
    // https://www.fender.com/products/classic-vibe-60s-jazz-bass-fretless
    var history = [
      entry('The upright bass', 'Before amplification', 'Picture a player standing next to a large wooden bass. The hollow body helps the room hear the vibrating strings. As bands got louder, players wanted more volume and an easier way to carry their instrument.'),
      entry('An electric bass in Seattle', '1930s', 'Paul Tutmarc’s Audiovox company made the Model 736, a fretted electric bass you could hold across your body. It found a small audience years before Fender entered the picture.'),
      entry('Fender Precision Bass', '1951', 'Leo Fender’s Precision Bass brought the electric bass to a wide audience. The frets gave players fixed places to find pitches. An amplifier helped the bass stand up to loud guitars.'),
      entry('Fender Jazz Bass', '1960', 'A slimmer neck near the headstock changed how the bass felt in the hand. Two pickups let players mix sounds from different places under the strings.'),
      entry('Music Man StingRay', '1976', 'The StingRay put active equalization on the bass itself. That let a player change the balance of lows and highs right on the instrument.'),
      entry('More room down low', '1987', 'Ernie Ball Music Man introduced the five-string StingRay 5. A typical five-string puts a low B below the familiar E string. That leaves the other four strings in their usual tuning.')
    ];

    // Recording credits and group associations. See hist-jamerson through hist-spalding for additional sources.
    // https://www.guitarworld.com/features/the-100-best-bass-players-of-all-time
    // https://www.guitarworld.com/features/the-40-best-basslines-of-all-time
    // https://mixdownmag.com.au/features/the-10-most-innovative-indie-bass-guitar-players-of-all-time/
    // https://www.notreble.com/buzz/2026/08/26/esperanza-spaldings-fretless-bass-work-on-i-know-you-know-is-ridiculous/
    var players = [
      player('James Jamerson', 'The Funk Brothers · Motown', 'Marvin Gaye · What’s Going On', 'Try humming Jamerson’s bass part under the singing. Notice how it keeps moving like a second melody.'),
      player('Carol Kaye', 'The Wrecking Crew · studio musicians', 'Sonny & Cher · The Beat Goes On', 'A session player works on other artists’ recordings. Follow Kaye’s repeating bass pattern and listen for the crisp start of each note.'),
      player('Paul McCartney', 'The Beatles', 'The Beatles · Come Together', 'Try to sing the opening bass part after two repeats. How much of its character comes from the spaces between notes?'),
      player('John Entwistle', 'The Who', 'The Who · My Generation', 'Listen for the moments when the band leaves space for Entwistle’s bass. How does its bright sound help you pick out the quick notes?'),
      player('Larry Graham', 'Sly and the Family Stone', 'Graham Central Station · Hair', 'Graham helped pioneer slap on electric bass. Listen for low thumps and sharp snaps that sound almost like another drum part.'),
      player('Bootsy Collins', 'James Brown · Parliament-Funkadelic', 'James Brown · Super Bad', 'Count to four with the groove. Follow what Collins plays on beat one, then listen for the little changes before the next one.'),
      player('Jaco Pastorius', 'Weather Report', 'Weather Report · Teen Town', 'Listen for how the bass carries the melody like a lead voice. Follow the quick jumps between low and high notes.'),
      player('Tina Weymouth', 'Talking Heads', 'Talking Heads · Psycho Killer', 'Tap your foot to the opening bass line. Keep tapping as the voice comes in. Which notes stay the same underneath?'),
      player('Geddy Lee', 'Rush', 'Rush · Digital Man', 'Lee sang and played bass. Try following just the bass while he sings, then switch your attention to the vocal rhythm.'),
      player('Cliff Burton', 'Metallica', 'Metallica · Orion', 'Listen for the bass stepping out of its supporting role. Can you tell where Burton takes the lead?'),
      player('Flea', 'Red Hot Chili Peppers', 'Red Hot Chili Peppers · Give It Away', 'Listen for the slide that ties the main pattern together. Can you hear where Flea slips a few new notes into a gap?'),
      player('Victor Wooten', 'Béla Fleck and the Flecktones', 'Victor Wooten · A Show of Hands (album)', 'Start with Wooten’s solo work. Pick out a low pulse, then listen for the higher notes that answer it.'),
      player('Esperanza Spalding', 'Solo artist · bass and vocals', 'Esperanza Spalding · I Know You Know', 'Follow her singing for one phrase and her bass for the next. When do they land together?')
    ];

    var basses = [
      entry('Four-string electric', 'The instrument in your lessons', 'Read from thickest to thinnest. In standard tuning the open strings are ' + T.STRINGS.map(function (s) { return s.name; }).join(', ') + '. Count four pitches as the example climbs.', example('Hear the open strings', open)),
      entry('Precision Bass', 'P Bass · one split pickup', 'A classic P Bass has one pickup made of two staggered halves, a design Fender introduced in 1957. The two halves together act as one pickup, which turns string movement into an electrical signal.'),
      entry('Jazz Bass', 'J Bass · two pickups', 'Look for two long pickups under the strings. On a traditional Jazz Bass, each has its own volume knob. Try one at a time and then blend them.'),
      entry('StingRay', 'Active electronics', 'A classic StingRay has a large pickup near the bridge. Its powered tone circuit lets you change the lows and highs before the signal reaches your amp.'),
      entry('Five-string electric', 'An extra string for low notes', 'A common tuning adds a low B. The new string gives you five pitches below the open E. The flash cards and tests here use four strings.'),
      entry('Fretless', 'A smooth playing surface', 'A fretless bass has no metal fret wires. A small change in finger position changes the pitch. Some models have guide lines to help you find the notes.')
    ];

    // Gear and strings
    // https://hub.yamaha.com/guitars/bass/eight-great-tips-for-learning-electric-bass/
    // https://hub.yamaha.com/guitars/bass/how-to-choose-a-bass-amp/
    // https://hub.yamaha.com/proaudio/livesound/the-direct-path/
    // https://articles.boss.info/order-of-operation-a-guide-to-bass-effects-signal-chain/
    // https://hub.yamaha.com/guitars/g-how-to/how-to-choose-the-right-bass-strings/
    var gear = [
      entry('Strap and instrument cable', 'Support the bass and plug it in', 'The strap holds the bass when you stand. A separate instrument cable carries the signal from the output jack on the bass to the input of your amp.'),
      entry('Tuner', 'Check the pitch of each string', 'Pluck one open string and mute the others. If the tuner shows flat, the note is low. Sharp means high. A tuner pedal can silence the signal to the amp while you tune.'),
      entry('Bass amp', 'Make the signal audible', 'A combo puts an amplifier and speaker in one box. A separate amp is often called a head, and the speaker box is a cabinet or cab.'),
      entry('Flatwounds and roundwounds', 'Two ways to wrap a string', 'Flatwound strings feel smooth. Roundwounds have ridges and usually sound brighter. When someone says they play “flats,” they may mean the strings on their bass.'),
      entry('Compressor pedal', 'Even out changes in volume', 'A compressor can tame notes that jump out much louder than the others. Imagine plucking softly, then digging in. Compression can reduce the difference.'),
      entry('Overdrive and fuzz', 'Add grit to the sound', 'These effects distort the bass signal. Try comparing a clean note with an overdriven one at the same volume. Listen to the rough edge around the pitch.'),
      entry('DI box', 'Connect a bass to a mixer', 'A direct box takes the signal from your bass and prepares it for a mixing console. That gives the sound engineer a direct feed from your instrument.')
    ];

    // Jargon. Also see rh-groove, rh-pocket, th-walking, th-arpeggio, tech-ghost and gear-action.
    // https://www.studybass.com/lessons/basics/the-elements-of-music/4
    // https://www.studybass.com/lessons/harmony/scale-tones-in-basslines/
    // https://support.fender.com/hc/en-us/articles/42584762257819-How-do-I-set-up-my-bass-guitar-properly
    var jargon = [
      entry('Riff', 'A short, recognizable musical pattern', 'Try this on your thickest string. Play it open twice, then play frets 3 and 5. Repeat the pattern. Can you hum it?', example('Hear the riff twice', riff.concat(riff))),
      entry('Fill', 'A brief break from the usual pattern', 'A fill can answer the singer in a gap or lead into the next part of a song. Try playing one extra note just before a new bar begins.'),
      entry('Groove', 'The feel that gets you moving', 'Try playing one note four times at a steady pace. Keep the same pace and cut each note short. Notice how the feel changes.'),
      entry('In the pocket', 'Playing tightly with the drummer', 'Listen for the low thump of the kick drum. Try landing one short bass note exactly with each thump.'),
      entry('On the one', 'On the first beat of a bar', 'Count “one, two, three, four” and start over. Play a note only when you say “one.”'),
      entry('Ghost note', 'A muted thud, often written x', 'Rest several fingers lightly across the string and pluck. Listen for a short percussive sound with no clear pitch.'),
      entry('Arpeggio', 'Play the notes of a chord one at a time', 'Here are the notes of a C major chord in order. Listen for ' + T.chordNotes('C', 'maj').map(T.pretty).join(', ') + '.', example('Hear the arpeggio', triad)),
      entry('Walking bass', 'A steady line between chords', 'Picture taking a step on each beat. Try a different note on each step to reach the next chord.'),
      entry('Action', 'The distance between the strings and frets', 'High action takes more effort to press down. Very low action can let a vibrating string buzz against the frets.'),
      entry('Intonation', 'How well the notes stay in tune up the neck', 'First tune the open string. Compare the note at fret 12 with the open string. It should be one octave higher.', example('Hear an octave', [open[0], T.midiAt(0, 12)]))
    ];

    return [
      { label: 'History', title: 'How the bass changed', text: 'Follow the instrument from the upright to the five-string electric.', rows: history },
      { label: 'Players', title: 'Bass greats to discover', text: 'Every listener has favorites. Pick a player and find the suggested recording in your music app.', rows: players },
      { label: 'Basses', title: 'What makes a bass different?', text: 'A model, string count and fret style can describe the same bass.', rows: basses },
      { label: 'Gear', title: 'What goes with a bass?', text: 'Start with a way to tune and hear your bass. Explore effects when you’re curious.', rows: gear },
      { label: 'Jargon', title: 'What the band means', text: 'Try these short examples with your instrument or tap out the rhythm.', rows: jargon }
    ];
  }

  FB.screens.library = function (root) {
    var topics = collection(), active = topics[0];
    var filters = el('div', { class: 'library-filters', role: 'group', 'aria-label': 'Choose a topic' });
    var search = el('input', { type: 'search', class: 'search', placeholder: 'Find a player, band or term', 'aria-label': 'Search the entire Bass Library', oninput: draw });
    var list = el('div', { class: 'library-list' });
    var status = el('p', { class: 'muted small', role: 'status' });
    var heading = el('h2');

    function key(text) {
      return U.norm(text).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/'/g, '');
    }

    function draw() {
      FB.audio.stop();
      var query = key(search.value), count = 0;
      U.clear(list);
      topics.forEach(function (topic, i) {
        filters.children[i].setAttribute('aria-pressed', String(!query && topic === active));
        if (!query && topic !== active) return;
        topic.rows.forEach(function (row) {
          if (query && key([row.title, row.subtitle, row.body, row.recording].join(' ')).indexOf(query) < 0) return;
          var listen = row.demo ? el('button', { class: 'btn small', type: 'button', onclick: function () {
            FB.audio.play(row.demo.sound);
          } }, FB.art.icon('play'), row.demo.label) : null;
          if (listen && !FB.audio.isOn()) { listen.disabled = true; listen.textContent = 'Sound is off in Settings'; }
          list.appendChild(el('details', { class: 'library-item', open: count === 0 },
            el('summary', {},
              el('span', { class: 'library-label', text: (query ? topic.label + ' · ' : '') + row.subtitle }),
              el('strong', { text: row.title }), FB.art.icon('right')),
            el('div', { class: 'library-body' },
              row.recording ? el('strong', { text: row.recording }) : null,
              el('p', { text: row.body }), listen)));
          count++;
        });
      });
      heading.textContent = query ? 'Search results' : active.title;
      status.textContent = !query ? active.text : count ? count + (count === 1 ? ' match' : ' matches') + ' across all topics' : 'No matches. Try a name like Flea or a word like groove.';
    }

    topics.forEach(function (topic) {
      filters.appendChild(el('button', { type: 'button', text: topic.label, onclick: function () {
        search.value = '';
        active = topic;
        draw();
      } }));
    });

    U.clear(root).appendChild(el('main', { class: 'screen library' },
      el('header', { class: 'level-head' },
        el('a', { class: 'icon-btn', href: '#/', 'aria-label': 'Back to home' }, FB.art.icon('back')),
        el('div', {}, el('div', { class: 'lvl-num', text: 'Optional · No scores' }), el('h1', { text: 'Bass Library' }))),
      search, filters, el('section', { class: 'library-section' }, heading, status, list)));
    draw();
  };
})();
