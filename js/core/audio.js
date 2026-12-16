/* Flash Bass - audio.js
 * All sound is made in the browser (Web Audio API). No audio files, no downloads.
 *  - Bass notes: Karplus-Strong plucked-string synthesis (noise burst fed through a
 *    short delay loop). Buffers are cached per MIDI note.
 *  - Game sounds (correct, wrong, level up, flip): short oscillator blips.
 * Browsers only allow sound after a tap, so FB.audio.unlock() runs on the first tap (see app.js).
 * Settings read at play time from FB.store: sound on/off, volume, octaveUp (phone speakers
 * can't reproduce the lowest bass notes, so this plays everything one octave higher).
 */
(function () {
  'use strict';
  var FB = window.FB;
  var ctx = null, master = null, cache = {};
  var pending = null, current = null;

  function settings() {
    return (FB.store && FB.store.settings()) || { sound: true, volume: 0.8, octaveUp: false };
  }

  function ensure() {
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      // iPhone: treat this page like a music player so the silent switch doesn't mute it
      // (Safari 17+; ignored elsewhere).
      try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* not supported */ }
      ctx = new AC();
      master = ctx.createGain();
      // Gentle compressor keeps loud plucks from clipping on phones.
      var comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -12;
      comp.ratio.value = 4;
      master.connect(comp);
      comp.connect(ctx.destination);
    }
    // 'suspended' (no tap yet) or 'interrupted' (iPhone after a call or alarm): try to restart.
    if (ctx.state !== 'running' && ctx.state !== 'closed') {
      var p = ctx.resume();
      if (p && p.catch) p.catch(function () { /* needs a tap; unlock() retries */ });
    }
    master.gain.value = settings().volume;
    return ctx;
  }

  /**
   * Call from tap/click/key handlers. Starts the audio engine and plays one silent sample,
   * which older iPhones need before any sound is allowed. Returns true once audio is running.
   */
  function unlock() {
    if (!ensure()) return false;
    try {
      var b = ctx.createBuffer(1, 1, ctx.sampleRate), src = ctx.createBufferSource();
      src.buffer = b;
      src.connect(ctx.destination);
      src.start(0);
    } catch (e) { /* ignore */ }
    return ctx.state === 'running';
  }

  /** Warn (once per page load) when a sound was requested but audio can't start yet. */
  var warned = false;
  function checkRunning() {
    if (!ctx || ctx.state === 'running' || warned) return;
    setTimeout(function () {
      if (ctx.state !== 'running' && !warned && FB.toast) {
        warned = true;
        FB.toast('Sound is blocked. Tap the screen once, and check your phone isn\'t on silent or volume zero.');
      }
    }, 600);
  }

  /** Karplus-Strong buffer for one frequency. */
  function ksBuffer(hz) {
    var sr = ctx.sampleRate;
    var dur = 2.4;
    var n = Math.floor(sr * dur);
    var buf = ctx.createBuffer(1, n, sr);
    var out = buf.getChannelData(0);
    // The loop below computes x[n+P] = avg(x[n], x[n+1]), so the true period is P - 0.5 samples.
    // Add the half sample back. Measured pitch error after this: about 0-3 cents (tests/audio check).
    var period = Math.max(2, Math.round(sr / hz + 0.5));
    var line = new Float32Array(period);
    // Warm pluck: low-passed noise (fingers, not a pick).
    var last = 0;
    for (var i = 0; i < period; i++) {
      var noise = Math.random() * 2 - 1;
      last = last + 0.35 * (noise - last);
      line[i] = last;
    }
    // Remove DC offset so the note doesn't thump.
    var mean = 0;
    for (i = 0; i < period; i++) mean += line[i];
    mean /= period;
    for (i = 0; i < period; i++) line[i] -= mean;

    var decay = 0.9965, idx = 0, peak = 0;
    for (var t = 0; t < n; t++) {
      var nxt = idx + 1 === period ? 0 : idx + 1;
      var v = line[idx];
      out[t] = v;
      line[idx] = decay * 0.5 * (v + line[nxt]);
      idx = nxt;
      var a = v < 0 ? -v : v;
      if (a > peak) peak = a;
    }
    var gain = peak > 0 ? 0.9 / peak : 1;
    for (t = 0; t < n; t++) out[t] *= gain;
    return buf;
  }

  function bufferFor(midi) {
    if (!cache[midi]) cache[midi] = ksBuffer(FB.theory.freq(midi));
    return cache[midi];
  }

  // A listening example owns one group of notes, including notes scheduled in the future.
  // Fade the old group out before the next pluck starts. Game blips bypass this group.
  function stop() {
    clearTimeout(pending);
    pending = null;
    if (!current) return;
    var until = ctx.currentTime + 0.006;
    current.bus.gain.setValueAtTime(1, ctx.currentTime);
    current.bus.gain.linearRampToValueAtTime(0, until);
    current.notes.forEach(function (src) { src.stop(until); });
    current = null;
  }

  /** One shared timer for autoplay, flips and answer feedback. Listen always wins. */
  function playLater(spec, delayMs, onStart) {
    stop();
    if (!spec) return;
    pending = setTimeout(function () {
      pending = null;
      play(spec);
      if (onStart) onStart();
    }, delayMs);
  }

  /**
   * Add a note to the current example.
   * opts: when (seconds from now), dur (seconds, default 1.6), vel (0..1)
   */
  function scheduleNote(midi, opts) {
    opts = opts || {};
    var st = settings();
    if (!st.sound || st.volume <= 0) return;
    if (!current) {
      if (!ensure()) return;
      checkRunning();
      current = { bus: ctx.createGain(), notes: [], start: ctx.currentTime + 0.01 };
      current.bus.connect(master);
    }
    var group = current;
    if (st.octaveUp) midi += 12;
    var start = group.start + (opts.when || 0);
    var dur = opts.dur || 1.6;
    var src = ctx.createBufferSource();
    src.buffer = bufferFor(midi);
    var tone = ctx.createBiquadFilter();
    tone.type = 'lowpass';
    tone.frequency.value = 2200;
    var env = ctx.createGain();
    var vel = opts.vel === undefined ? 0.9 : opts.vel;
    env.gain.setValueAtTime(0, start);
    env.gain.linearRampToValueAtTime(vel, start + 0.006);
    env.gain.setValueAtTime(vel, start + dur - 0.12);
    env.gain.linearRampToValueAtTime(0, start + dur);
    src.connect(tone);
    tone.connect(env);
    env.connect(group.bus);
    group.notes.push(src);
    src.onended = function () {
      group.notes.splice(group.notes.indexOf(src), 1);
      if (!group.notes.length) {
        group.bus.disconnect();
        if (current === group) current = null;
      }
    };
    src.start(start);
    src.stop(start + dur + 0.05);
  }

  function playNote(midi, opts) { stop(); scheduleNote(midi, opts); }
  function playPos(s, f, opts) { playNote(FB.theory.midiAt(s, f), opts); }

  /** Notes one after another. gap = seconds between note starts. */
  function playSeq(midis, gap, dur) {
    stop();
    gap = gap || 0.55;
    for (var i = 0; i < midis.length; i++) scheduleNote(midis[i], { when: i * gap, dur: dur || Math.max(0.5, gap + 0.3) });
    return midis.length * gap;
  }

  /** Notes together (an interval or chord). */
  function scheduleChord(midis, dur, when) {
    for (var i = 0; i < midis.length; i++) scheduleNote(midis[i], { when: when, dur: dur || 2, vel: 0.7 });
  }
  function playTogether(midis, dur) { stop(); scheduleChord(midis, dur, 0); }

  /**
   * Play a sound spec from a question/card. Spec shapes:
   *  {kind:'note', midi}  {kind:'pos', s, f}  {kind:'seq', midis, gap}  {kind:'together', midis}
   *  {kind:'arp', midis} (seq then together)
   */
  function play(spec) {
    if (!spec) return;
    if (spec.kind === 'note') playNote(spec.midi);
    else if (spec.kind === 'pos') playPos(spec.s, spec.f);
    else if (spec.kind === 'seq') playSeq(spec.midis, spec.gap);
    else if (spec.kind === 'together') playTogether(spec.midis);
    else if (spec.kind === 'arp') {
      var t = playSeq(spec.midis, spec.gap || 0.4);
      scheduleChord(spec.midis, 1.8, t);
    }
  }

  // ---- Game sounds -------------------------------------------------------
  function blip(freqs, type, len, vol, gap) {
    var st = settings();
    if (!st.sound || !ensure()) return;
    checkRunning();
    var now = ctx.currentTime + 0.01;
    for (var i = 0; i < freqs.length; i++) {
      var o = ctx.createOscillator(), g = ctx.createGain();
      var t0 = now + i * (gap || 0.08);
      o.type = type;
      o.frequency.value = freqs[i];
      g.gain.setValueAtTime(0, t0);
      g.gain.linearRampToValueAtTime(vol, t0 + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + len);
      o.connect(g);
      g.connect(master);
      o.start(t0);
      o.stop(t0 + len + 0.05);
    }
  }

  FB.audio = {
    /** Call from user taps/keys (app.js does this). Safe to call many times. */
    unlock: unlock,
    /** True when the player can hear notes: sound on and volume above zero. */
    isOn: function () { var st = settings(); return !!st.sound && st.volume > 0; },
    /** 'running' once sound works; 'suspended' until the first tap; 'none' before any use. */
    state: function () { return ctx ? ctx.state : 'none'; },
    /** For tests: the raw synthesized buffer for a MIDI note (tests/ checks its pitch). */
    _bufferFor: function (midi) { return ensure() ? bufferFor(midi) : null; },
    _playback: function () { return { pending: pending !== null, notes: current ? current.notes.length : 0 }; },
    stop: stop,
    playLater: playLater,
    playNote: playNote,
    playPos: playPos,
    playSeq: playSeq,
    playTogether: playTogether,
    play: play,
    sfx: {
      correct: function () { blip([660, 880], 'triangle', 0.18, 0.25, 0.07); },
      wrong: function () { blip([180, 140], 'sawtooth', 0.22, 0.12, 0.1); },
      flip: function () { blip([520], 'sine', 0.08, 0.12); },
      tap: function () { blip([400], 'sine', 0.05, 0.08); },
      combo: function () { blip([660, 880, 1100], 'triangle', 0.15, 0.2, 0.05); },
      levelUp: function () { blip([523, 659, 784, 1047, 1319], 'triangle', 0.35, 0.22, 0.11); }
    }
  };
})();
