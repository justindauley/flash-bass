/* Flash Bass - cards-history.js
 * Bass history and famous bassists. Schema: see cards-basics.js / docs/CONTENT-GUIDE.md.
 *
 * Sources by card: docs/reviews/2026-12-15-codex.md. The updated cards below
 * also cite their sources directly. Distractors reuse facts about other players
 * in this deck so learners can tell the players and their music apart.
 * Song titles are fine; never quote lyrics.
 */
(function () {
  'use strict';
  var FB = window.FB;

  FB.content.addCards([
    // Upright, Precision name and portability: https://www.premierguitar.com/escape-from-the-dog-house-fenders-bass-revolution
    { id: 'hist-upright', level: 2, deck: 'history', kind: 'qa',
      front: 'Before electric bass, which large fretless instrument did many bass players stand behind to play?',
      short: 'The upright (double) bass', wrong: ['A cello', 'An acoustic guitar', 'A concert harp'],
      back: 'The upright or double bass is large, hard to carry and hard to hear in a loud band. Those problems led to the electric bass.' },
    { id: 'hist-leo', level: 2, deck: 'history', kind: 'qa',
      front: 'Who designed the Precision Bass?',
      short: 'Leo Fender', wrong: ['Les Paul', 'Orville Gibson', 'James Jamerson'],
      back: 'Leo Fender\'s company released the Precision Bass in 1951. It became the template for the electric bass.' },
    { id: 'hist-precision-year', level: 2, deck: 'history', kind: 'qa',
      front: 'When did Fender release the Precision Bass?',
      short: '1951', wrong: ['1936', '1960', '1976'],
      back: 'Released in 1951, it was the first electric bass to be mass-produced and widely used.' },
    // Fretted pitch can vary: https://support.fender.com/hc/en-us/articles/42584762257819-How-do-I-set-up-my-bass-guitar-properly
    { id: 'hist-precision-name', level: 3, deck: 'history', kind: 'qa',
      front: 'Which feature helped give the Precision Bass its name?',
      short: 'Frets made the right pitch easier to find',
      wrong: ['A built-in tuner checked the pitch', 'A special bridge tuned itself', 'Each fret moved to suit the player'],
      back: 'On a fretless upright, small changes in finger position change the pitch. Frets give you fixed places to aim for. You still need to tune the strings.' },
    { id: 'hist-why-electric', level: 3, deck: 'history', kind: 'qa',
      front: 'Why did the electric bass catch on?',
      short: 'Easier to carry and hear than an upright',
      wrong: ['It played an octave below the upright', 'Its extra strings eased chord playing', 'Its hollow body was louder without an amp'],
      back: 'A bass player could plug in, be heard over drums and guitars, and carry the instrument in one hand.' },
    { id: 'hist-jazz-year', level: 3, deck: 'history', kind: 'qa',
      front: 'Fender\'s second bass model, the Jazz Bass, arrived in...',
      short: '1960', wrong: ['1951', '1945', '1981'],
      back: 'The Jazz Bass (1960) has a slimmer neck near the nut and two pickups, giving a brighter, more flexible tone.' },
    // https://tonalics.com/tuning/bass-standard
    { id: 'hist-lowE', level: 4, deck: 'history', kind: 'qa',
      front: 'About how low is the open E string on a bass?',
      short: 'About ' + Math.round(FB.theory.freq(FB.theory.midiAt(0, 0))) + ' Hz', wrong: ['About 82 Hz', 'About 110 Hz', 'About 440 Hz'],
      back: 'Open E vibrates about 41 times per second. That\'s why small phone speakers struggle to play it and you "feel" bass as much as hear it.' },
    { id: 'hist-jamerson', level: 4, deck: 'history', kind: 'qa',
      front: 'Which bassist played on a huge number of 1960s Motown hits?',
      short: 'James Jamerson', wrong: ['Jaco Pastorius', 'Flea', 'Geddy Lee'],
      back: 'James Jamerson\'s melodic, syncopated Precision Bass lines shaped the Motown sound. He famously plucked with just his index finger, which he called "The Hook".' },
    // https://library.rockhall.com/carol_kaye
    { id: 'hist-kaye', level: 4, deck: 'history', kind: 'qa',
      front: 'Carol Kaye is famous as...',
      short: 'A top 1960s Los Angeles session bassist',
      wrong: ['The bassist of Talking Heads', 'The bassist of The Who', 'The bassist and singer of Rush'],
      back: 'Carol Kaye played on thousands of recordings as part of the studio musicians later nicknamed the Wrecking Crew. She often played with a pick.' },
    { id: 'hist-mccartney', level: 4, deck: 'history', kind: 'qa',
      front: 'Paul McCartney is famous for which violin-shaped bass?',
      short: 'Höfner 500/1', wrong: ['Fender Precision', 'Fender Jazz', 'Music Man StingRay'],
      back: 'McCartney\'s light, violin-shaped Höfner bass became one of the most recognisable basses in the world through The Beatles.' },
    { id: 'hist-flea', level: 4, deck: 'history', kind: 'qa',
      front: 'Flea plays bass in which band?',
      short: 'Red Hot Chili Peppers', wrong: ['Metallica', 'The Who', 'Rush'],
      back: 'Flea mixes punk energy with funk slap bass and is one of the best-known rock bassists.' },
    // https://www.premierguitar.com/artists/interview-larry-graham-sheer-energy
    // Earlier upright slap: https://blogs.loc.gov/now-see-hear/2021/08/from-the-recording-registry-black-bottom-stomp-1926/
    { id: 'hist-graham', level: 5, deck: 'history', kind: 'qa',
      front: 'Who is widely credited with pioneering slap on electric bass?',
      short: 'Larry Graham', wrong: ['Paul McCartney', 'Carol Kaye', 'Geddy Lee'],
      back: 'In the 1960s Larry Graham brought his "thumpin\' and pluckin\'" sound to Sly and the Family Stone. Upright bass players had used slap techniques decades earlier.' },
    { id: 'hist-jaco', level: 5, deck: 'history', kind: 'qa',
      front: 'Jaco Pastorius made which kind of bass famous in jazz?',
      short: 'Fretless electric bass', wrong: ['5-string bass', 'Short-scale bass', 'Acoustic bass guitar'],
      back: 'Jaco became a legend for the singing tone of his fretless Fender Jazz Bass, including with the band Weather Report.' },
    // https://mixdownmag.com.au/features/gear-rundown-bootsy-collins/
    { id: 'hist-bootsy', level: 5, deck: 'history', kind: 'qa',
      front: 'Bootsy Collins is best known for...',
      short: 'Funk grooves on a star-shaped bass',
      wrong: ['Fretless jazz with Weather Report', 'Metal riffs with Metallica', 'Dance grooves with Talking Heads'],
      back: 'Bootsy played with James Brown and Parliament-Funkadelic, famous for deep funk grooves, effects and his star-shaped "Space Bass".' },
    // https://www.2112.net/powerwindows/transcripts/19840900keyboard.htm
    { id: 'hist-geddy', level: 5, deck: 'history', kind: 'qa',
      front: 'Which musical feat helped make Geddy Lee famous?',
      short: 'Singing, playing bass and using keyboard pedals',
      wrong: ['Playing funk bass with James Brown', 'Playing fretless bass with Weather Report', 'Recording Motown hits with one plucking finger'],
      back: 'In Rush, Geddy Lee sang lead and played bass. He could also play keyboard parts with his feet using pedals.' },
    { id: 'hist-cliff', level: 5, deck: 'history', kind: 'qa',
      front: 'Cliff Burton was the bassist of...',
      short: 'Metallica', wrong: ['Red Hot Chili Peppers', 'Talking Heads', 'Rush'],
      back: 'Cliff Burton brought classical ideas and effects pedals to heavy metal bass in the 1980s.' },
    { id: 'hist-weymouth', level: 5, deck: 'history', kind: 'qa',
      front: 'Tina Weymouth played bass in...',
      short: 'Talking Heads', wrong: ['Metallica', 'The Who', 'Red Hot Chili Peppers'],
      back: 'Her simple, catchy, danceable lines are a great example of how much a few well-chosen notes can do.' },
    { id: 'hist-entwistle', level: 5, deck: 'history', kind: 'qa',
      front: 'John Entwistle of The Who was nicknamed...',
      short: '"The Ox"', wrong: ['"The Hook"', '"Mr. Pocket"', '"The Professor"'],
      back: 'Entwistle was known for loud, fast, trebly bass playing that went far beyond simple root notes.' },
    // https://www.guitarworld.com/features/victor-wooten-sums-up-his-slap-technique
    { id: 'hist-wooten', level: 5, deck: 'history', kind: 'qa',
      front: 'Victor Wooten is famous for...',
      short: 'Slap, tapping and thumb technique',
      wrong: ['Playing violin bass in the Beatles', 'Recording Motown hits with one finger', 'Playing a star-shaped bass with Parliament'],
      back: 'Wooten, known for his work with Béla Fleck and the Flecktones, pushed thumb and tapping techniques to new levels.' },
    // https://www.berklee.edu/news/esperanza-spalding-wins-best-new-artist-grammy
    // https://www.guitarworld.com/artists/bassists/esperanza-spalding-emilys-devolution
    { id: 'hist-spalding', level: 5, deck: 'history', kind: 'qa',
      front: 'Esperanza Spalding is a jazz bassist who also...',
      short: 'Sings and won a Grammy for Best New Artist',
      wrong: ['Played bass with Weather Report', 'Played bass for Talking Heads', 'Recorded 1960s hits with the Wrecking Crew'],
      back: 'She plays upright and electric bass while singing, and won the Best New Artist Grammy in 2011.' }
  ]);
})();
