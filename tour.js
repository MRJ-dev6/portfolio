/* ============================================================
   tour.js - the guided opening.

   The guide walks a first-time visitor through the town once, in
   his own voice, with the camera doing the walking. The visitor has
   no control while it runs, so:

   - the skip is on screen from the first frame and always works,
     with the mouse, the keyboard (Enter/Space on the button, Escape
     anywhere) and a screen reader;
   - it runs once. It is remembered in localStorage, so a second
     visit lands straight on the town, and a deep link never starts
     it at all. ?tour=1 forces it back for a look; ?tour=0 kills it;
   - with prefers-reduced-motion the camera does not move and the
     lines are not typed out - the words are simply there, and the
     opening still advances by itself and still hands back;
   - without WebGL there is no guide to look at, so there is no tour;
     the page is already the flat plan with everything written on it.

   It also owns the moment the controls come back: the camera
   returns to the framing the town rests at, the column returns, and
   the page is handed over.
   ============================================================ */
(function () {
  'use strict';

  var KEY = 'mrj.tour.v1';
  var root = document.documentElement;
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* Every line here is his: the town, the work, and what is inside it. */
  var BEATS = [
    { text: 'This is J. I\'m Mohamed Alaa.', cam: 'guide', hold: 800 },
    { text: 'I ship Flutter apps, then open-source the parts that were hard.', cam: 'guide', hold: 750 },
    { text: 'VIBE. A music player for Linux.', cam: 'high', glow: 'vibe', hold: 700 },
    { text: 'MADYAN. A Quran app.', cam: 'high', glow: 'madyan', hold: 700 },
    { text: 'Fifteen packages came out of them, on pub.dev.', cam: 'high', glow: null, hold: 700 },
    { text: 'Kayan, the assistant inside VIBE, ships with it.', cam: 'high', glow: 'kayan', hold: 800 },
    { text: 'Every building here is something I shipped.', cam: 'mid', glow: null, hold: 750 },
    { text: 'Turn it. Open any building.', cam: 'home', glow: null, hold: 900 }
  ];

  var running = false, handing = false, i = 0;
  var jobs = [];
  var home = null, townCam = null;
  var stepEl = null, bubbleEl = null, lineEl = null, srEl = null, chipEl = null;

  /* ---------- timers we own, so a skip can stop all of them ---------- */

  function later(fn, ms) { jobs.push(setTimeout(fn, ms)); }
  function frame(fn) { jobs.push(requestAnimationFrame(fn)); }
  function stopJobs() {
    jobs.forEach(function (j) { clearTimeout(j); cancelAnimationFrame(j); });
    jobs = [];
  }

  /* ---------- the voice ------------------------------------------------
     The guide says its lines out loud from his own recordings, one clip
     per beat, in assets/voice/. Not speech synthesis: that depends on
     voices installed on the visitor's machine, and on his there are none,
     so it produced silence. A real audio file plays from a tap on every
     browser, and the tap is the chip.

     Nothing is loaded or started before that tap. Once it is on, a beat
     does not advance until its clip has finished, so no line is cut off:
     the next beat waits for the later of the usual hold and the end of the
     clip. A clip that will not load is a silent beat, never a stuck one -
     the beat falls back to the plain hold. */
  var VKEY = 'mrj.tour.voice';
  var VOICE_V = 'd792e69e';            /* stamped by stamp.py */
  var NCLIPS = 8;
  var voiceOn = false, voiceTap = false, voiceChip = null;
  var player = null, warm = null, beat = null;
  try { if (localStorage.getItem(VKEY) === '1') { voiceOn = true; voiceTap = true; } } catch (e) {}

  function clipUrl(k) { return 'assets/voice/beat' + (k + 1) + '.mp3?v=' + VOICE_V; }

  /* One element plays every clip. iOS unlocks an element with a gesture,
     not a page, so a fresh element per beat would be refused from beat two
     on; the same element, already unlocked by the tap, keeps playing. */
  function playerEl() {
    if (!player && window.Audio) { player = new Audio(); player.preload = 'auto'; }
    return player;
  }

  /* the next clip is warmed in an element that is never played: it only
     pulls the file into the cache, so the next beat starts at once. */
  function warmNext(k) {
    if (k < 0 || k >= NCLIPS || !window.Audio) return;
    if (!warm) { warm = new Audio(); warm.preload = 'auto'; }
    warm.src = clipUrl(k);
  }

  function stopVoice() {
    if (!beat) return;
    var b = beat;
    beat = null;
    b.w.length = 0;
    try { b.el.onended = b.el.onerror = null; b.el.pause(); b.el.currentTime = 0; } catch (e) {}
  }

  /* at handback and on skip nothing may go on playing over the town */
  function releaseVoice() {
    stopVoice();
    [player, warm].forEach(function (a) {
      if (!a) return;
      try { a.pause(); a.removeAttribute('src'); a.load(); } catch (e) {}
    });
    player = warm = null;
  }

  function speak(k) {
    stopVoice();
    if (!voiceOn || voiceTap || !running) return;   /* armed, but no gesture yet: nothing starts */
    var el = playerEl();
    if (!el) return;
    var b = { el: el, done: false, w: [] };
    beat = b;
    el.onended = function () { finish(b); };
    el.onerror = function () { finish(b); };
    el.src = clipUrl(k);
    try { el.currentTime = 0; } catch (e) {}
    var p = null;
    try { p = el.play(); } catch (e) { finish(b); return; }
    if (p && p.catch) p.catch(function () { finish(b); });   /* refused: the beat just runs on its hold */
    warmNext(k + 1);
  }

  function finish(b) {
    if (b.done) return;
    b.done = true;
    var w = b.w.splice(0);
    w.forEach(function (f) { f(); });
  }

  /* the label always says what the next tap does, so the chip never asks
     for a tap that would turn the voice off. */
  function paintVoice() {
    if (!voiceChip) return;
    voiceChip.innerHTML = !voiceOn ? 'tap for voice'
      : (voiceTap ? 'tap to speak' : 'voice <b>on</b> \u00b7 tap to mute');
    voiceChip.setAttribute('aria-pressed', voiceOn && !voiceTap ? 'true' : 'false');
  }

  function toggleVoice() {
    if (voiceTap) {                    /* armed already: this tap is the gesture */
      voiceTap = false;
      paintVoice();
      if (running) speak(i);
      return;
    }
    voiceOn = !voiceOn;
    try { localStorage.setItem(VKEY, voiceOn ? '1' : '0'); } catch (e) {}
    if (!voiceOn) stopVoice();
    paintVoice();
    if (voiceOn && running) speak(i);  /* the tap is the gesture */
  }

  /* ---------- the camera ---------- */

  function guideCam() {
    var g = window.TOWN.guide();
    var wide = window.innerWidth / window.innerHeight > 1.05;
    return { tx: g.x - (wide ? 0.35 : 0), ty: 1.55, tz: g.z, az: 0, el: 0.03, dist: wide ? 9.0 : 10.2 };
  }
  function wideScreen() { return window.innerWidth / window.innerHeight > 1.05; }
  function midCam() {
    var g = window.TOWN.guide(), wide = wideScreen();
    return { tx: g.x - (wide ? 1.6 : 0.4), ty: 2.6, tz: g.z - (wide ? 2.2 : 1.2), az: 0.10, el: 0.13, dist: wide ? 19 : 13 };
  }
  /* The town beats use the framing fitted to the whole frame, because the
     column is hidden and the town is the only thing on screen. */
  function highCam() { return townCam || home; }
  function camFor(name) {
    if (name === 'guide') return guideCam();
    if (name === 'mid') return midCam();
    if (name === 'high') return highCam();
    return home;
  }

  function tween(to, ms, done) {
    if (!to || reduce || !window.TOWN || !window.TOWN.camSet) { if (done) done(); return; }
    var from = window.TOWN.camNow(), t0 = 0;
    frame(function tick(now) {
      if (!t0) t0 = now;
      var k = Math.min(1, (now - t0) / ms), e = 1 - Math.pow(1 - k, 3);
      window.TOWN.camSet({
        tx: from.tx + (to.tx - from.tx) * e,
        ty: from.ty + (to.ty - from.ty) * e,
        tz: from.tz + (to.tz - from.tz) * e,
        az: from.az + (to.az - from.az) * e,
        el: from.el + (to.el - from.el) * e,
        dist: from.dist + (to.dist - from.dist) * e
      });
      if (k < 1) frame(tick); else if (done) done();
    });
  }

  /* ---------- the words ---------- */

  /* Typed by the clock, not by the frame: a slow phone shows the same line
     in the same time as a fast laptop instead of dragging it out. */
  function say(text, done) {
    if (lineEl) lineEl.textContent = '';
    if (srEl) srEl.textContent = text;
    if (reduce || !lineEl) { if (lineEl) lineEl.textContent = text; done(); return; }
    var t0 = 0;
    frame(function step(now) {
      if (!t0) t0 = now;
      var n = Math.min(text.length, Math.round((now - t0) / 18) + 1);
      lineEl.textContent = text.slice(0, n);
      if (n < text.length) frame(step);
      else later(done, 90);
    });
  }

  function playBeat(k) {
    if (!running) return;
    if (k >= BEATS.length) { handBack(); return; }
    i = k;
    var b = BEATS[k];
    if (stepEl) stepEl.textContent = 'opening \u00b7 ' + (k + 1) + ' of ' + BEATS.length;
    /* the last line is the handback starting: the words come back with it */
    if (k === BEATS.length - 1) root.classList.add('tour-hand');
    tween(camFor(b.cam), k === 0 ? 1200 : 1500);
    /* the building lights up as the camera settles, not while it is still moving */
    later(function () {
      if (running && window.TOWN && window.TOWN.glow) window.TOWN.glow(b.glow || null);
    }, reduce ? 0 : 620);
    speak(k);
    say(b.text, function () {
      if (!running) return;
      later(function () {
        if (!running) return;
        var next = function () { if (running) playBeat(k + 1); };
        /* the later of the hold and the end of the clip: a line is never cut off */
        if (beat && !beat.done) beat.w.push(next); else next();
      }, b.hold);
    });
  }

  /* ---------- the frame around it ---------- */

  function build() {
    stepEl = document.createElement('div');
    stepEl.className = 'tour-step';
    stepEl.setAttribute('aria-hidden', 'true');

    bubbleEl = document.createElement('div');
    bubbleEl.className = 'bubble';
    bubbleEl.setAttribute('role', 'status');
    bubbleEl.setAttribute('aria-live', 'polite');

    var who = document.createElement('span');
    who.className = 'who';
    who.textContent = 'the guide';

    lineEl = document.createElement('span');
    lineEl.className = 'line';
    lineEl.setAttribute('aria-hidden', 'true');

    var caret = document.createElement('span');
    caret.className = 'caret';
    caret.setAttribute('aria-hidden', 'true');

    srEl = document.createElement('span');
    srEl.className = 'sr';

    bubbleEl.appendChild(who);
    bubbleEl.appendChild(lineEl);
    bubbleEl.appendChild(caret);
    bubbleEl.appendChild(srEl);

    chipEl = document.createElement('button');
    chipEl.type = 'button';
    chipEl.className = 'tour-chip';
    chipEl.innerHTML = 'skip the tour <b aria-hidden="true">&rarr;</b>';
    chipEl.addEventListener('click', function () { handBack(); });

    voiceChip = document.createElement('button');
    voiceChip.type = 'button';
    voiceChip.className = 'tour-voice';
    voiceChip.addEventListener('click', toggleVoice);

    document.body.appendChild(stepEl);
    document.body.appendChild(bubbleEl);
    document.body.appendChild(voiceChip);
    document.body.appendChild(chipEl);
    paintVoice();
  }

  function teardown() {
    [stepEl, bubbleEl, voiceChip, chipEl].forEach(function (el) {
      if (el && el.parentNode) el.parentNode.removeChild(el);
    });
    stepEl = bubbleEl = lineEl = srEl = chipEl = voiceChip = null;
  }

  /* ---------- the handback ---------- */

  function handBack() {
    if (!running) return;
    running = false;
    handing = true;
    stopJobs();
    releaseVoice();
    try { localStorage.setItem(KEY, '1'); } catch (e) {}
    window.removeEventListener('keydown', onKey);
    window.removeEventListener('hashchange', onHash);
    window.removeEventListener('resize', onResize);
    root.classList.remove('tour-on');
    root.classList.remove('tour-hand');
    if (window.TOWN && window.TOWN.glow) window.TOWN.glow(null);
    teardown();
    if (!window.TOWN || !window.TOWN.camSet) { handing = false; return; }
    if (reduce) {
      window.TOWN.frameTown();
      handing = false;
      return;
    }
    tween(home, 1000, function () {
      handing = false;
      window.TOWN.frameTown();
    });
  }

  function onKey(e) {
    if (e.key === 'Escape') { e.preventDefault(); handBack(); }
  }
  function onHash() { handBack(); }
  function onResize() {
    if (!running || !window.TOWN || !window.TOWN.camSet) return;
    if (BEATS[i].cam === 'high' && window.TOWN.frameTour) {
      window.TOWN.frameTour();
      townCam = window.TOWN.camNow();
      return;
    }
    var c = camFor(BEATS[i].cam);
    if (c) window.TOWN.camSet(c);
  }

  /* ---------- start ---------- */

  function wanted() {
    var h = location.hash;
    if (h && h !== '#/' && h !== '#') return false;
    if (/[?&]tour=0\b/.test(location.search)) return false;
    if (/[?&]tour=1\b/.test(location.search)) return true;
    try { if (localStorage.getItem(KEY)) return false; } catch (e) {}
    return true;
  }

  function start() {
    if (running || !wanted()) return;
    if (!root.classList.contains('town-live')) return;
    if (!window.TOWN || !window.TOWN.camSet) return;
    running = true;
    home = window.TOWN.camNow();
    /* measure the whole-frame framing once, then put the camera back before
       anything is drawn, so there is no flash of the centred view */
    if (window.TOWN.frameTour) {
      window.TOWN.frameTour();
      townCam = window.TOWN.camNow();
      window.TOWN.camSet(home);
    }
    root.classList.add('tour-on');
    build();
    window.addEventListener('keydown', onKey);
    window.addEventListener('hashchange', onHash);
    window.addEventListener('resize', onResize);
    playBeat(0);
  }

  window.TOUR = {
    start: start,
    skip: handBack,
    busy: function () { return running || handing; },
    /* what the voice is doing, so it can be measured rather than assumed */
    state: function () {
      return {
        beat: i, running: running, voiceOn: voiceOn, voiceTap: voiceTap,
        warmed: warm ? warm.src : null,
        audio: beat ? {
          t: Math.round(beat.el.currentTime * 100) / 100,
          dur: Math.round((beat.el.duration || 0) * 100) / 100,
          paused: beat.el.paused, done: beat.done, src: beat.el.currentSrc
        } : null
      };
    }
  };
})();
