/* Flash Bass - app.js
 * Boot + hash router. Loaded LAST (see index.html).
 * Routes:
 *   #/                 home
 *   #/level/N          level N
 *   #/study/N          independent flash card piles (append /confident for the second pile)
 *   #/play/MODE/N      start a session (MODE: mc match fill tap ear test mix)
 *   #/explore          fretboard explorer
 *   #/library           optional history, gear and player guides
 *   #/glossary         glossary
 *   #/settings         settings
 */
(function () {
  'use strict';
  var FB = window.FB, U = FB.util, el = U.el;
  FB.VERSION = '1.3.0';

  var app = document.getElementById('app');
  var nav = document.getElementById('nav');

  Array.prototype.forEach.call(nav.querySelectorAll('a'), function (link) {
    link.querySelector('span').appendChild(FB.art.icon(link.dataset.route));
  });

  function route() {
    FB.audio.stop();
    var hash = (location.hash || '#/').replace(/\?.*$/, '');
    var parts = hash.replace(/^#\/?/, '').split('/');
    var name = parts[0] || 'home';
    FB.modes._common.bindKeys(null);
    var inQuiz = name === 'play' || name === 'study';
    document.body.classList.toggle('in-quiz', inQuiz);
    setNav(name);
    window.scrollTo(0, 0);
    try {
      if (name === 'home') FB.screens.home(app);
      else if (name === 'level') FB.screens.level(app, parseInt(parts[1], 10));
      else if (name === 'study') FB.study.open(app, parseInt(parts[1], 10), parts[2] === 'confident');
      else if (name === 'play') {
        var lvl = parseInt(parts[2], 10) || 1;
        if (parts[1] !== 'mix' && !FB.store.isUnlocked(lvl)) { location.hash = '#/level/' + lvl; return; }
        if (parts[1] === 'flash') { location.replace('#/study/' + lvl); return; }
        if (parts[1] === 'test' && !FB.store.progress(lvl).ready) { location.replace('#/level/' + lvl); return; }
        FB.engine.start(parts[1], lvl, app);
      }
      else if (name === 'explore') FB.screens.explore(app);
      else if (name === 'library') FB.screens.library(app);
      else if (name === 'glossary') FB.screens.glossary(app);
      else if (name === 'settings') FB.screens.settings(app);
      else location.hash = '#/';
    } catch (err) {
      console.error(err);
      U.clear(app).appendChild(el('div', { class: 'screen center' },
        el('h2', { text: 'Something went wrong' }), el('p', { class: 'muted', text: String(err && err.message || err) }),
        el('a', { class: 'btn', href: '#/', text: 'Home' })));
    }
  }

  function setNav(name) {
    Array.prototype.forEach.call(nav.querySelectorAll('a'), function (a) {
      var on = a.dataset.route === name || (name === 'level' && a.dataset.route === 'home');
      a.classList.toggle('on', on);
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
  }

  // Browsers only allow audio after a real user gesture. On phones a finger-down does NOT
  // count (only touchend/click do), so listen to several events and keep trying until audio runs.
  var unlockEvents = ['touchend', 'click', 'keydown', 'pointerup'];
  function unlockAudio() {
    if (FB.audio.unlock()) unlockEvents.forEach(function (ev) { document.removeEventListener(ev, unlockAudio, true); });
  }
  unlockEvents.forEach(function (ev) { document.addEventListener(ev, unlockAudio, true); });

  window.addEventListener('hashchange', route);
  route();

  // Offline support + "Add to Home Screen" (only works when served over http/https, not file://).
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    navigator.serviceWorker.register('sw.js').catch(function (e) { console.warn('Service worker not registered', e); });
  }
})();
