(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* year */
  var year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());

  /* cairo clock */
  var clock = document.getElementById('clock');
  if (clock) {
    var tick = function () {
      try {
        var t = new Intl.DateTimeFormat('en-GB', {
          timeZone: 'Africa/Cairo', hour: '2-digit', minute: '2-digit', hour12: false
        }).format(new Date());
        clock.textContent = t;
      } catch (e) {
        clock.textContent = '--:--';
      }
    };
    tick();
    setInterval(tick, 30000);
  }

  /* sticky border once scrolled */
  var bar = document.querySelector('.topbar');
  var onScroll = function () {
    if (bar) bar.classList.toggle('scrolled', window.scrollY > 6);
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* typewriter */
  var typed = document.getElementById('typed');
  if (typed) {
    var phrases = [
      'I build Flutter apps and the tools behind them.',
      'I publish the hard parts as MIT Dart packages.',
      'I taught an agent to speak Egyptian Arabic.'
    ];
    if (reduce) {
      typed.textContent = phrases[0];
    } else {
      var pi = 0, ci = 0, deleting = false;
      var step = function () {
        var phrase = phrases[pi];
        typed.textContent = phrase.slice(0, ci);
        var delay = deleting ? 26 : 46;
        if (!deleting && ci === phrase.length) {
          deleting = true;
          delay = 1900;
        } else if (deleting && ci === 0) {
          deleting = false;
          pi = (pi + 1) % phrases.length;
          delay = 320;
        } else {
          ci += deleting ? -1 : 1;
        }
        setTimeout(step, delay);
      };
      step();
    }
  }

  /* terminal output reveal */
  var art = document.querySelector('.hero-art');
  if (art) {
    if (reduce) {
      art.classList.add('in');
    } else {
      setTimeout(function () { art.classList.add('in'); }, 420);
    }
  }

  /* scroll reveal */
  var items = document.querySelectorAll('.section-head, .pkg-card, .work-card, .about-copy, .facts, .sticky, .contact-row, .note');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('reveal', 'in');
        io.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.05 });
    items.forEach(function (el, i) {
      el.style.animationDelay = Math.min(i % 4, 3) * 55 + 'ms';
      io.observe(el);
    });
  }

  /* active nav link */
  var links = Array.prototype.slice.call(document.querySelectorAll('.pill a'));
  var sections = links.map(function (a) { return document.querySelector(a.getAttribute('href')); }).filter(Boolean);
  if ('IntersectionObserver' in window && sections.length) {
    var nav = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (a) {
          a.classList.toggle('active', a.getAttribute('href') === '#' + entry.target.id);
        });
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    sections.forEach(function (s) { nav.observe(s); });
  }

  /* draggable stickers */
  var chips = document.querySelectorAll('.chip');
  Array.prototype.forEach.call(chips, function (chip) {
    var startX = 0, startY = 0, baseLeft = 0, baseTop = 0, dragging = false;
    var parent = chip.parentElement;

    chip.addEventListener('pointerdown', function (e) {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      dragging = true;
      chip.classList.add('dragging');
      chip.setPointerCapture(e.pointerId);
      var r = chip.getBoundingClientRect();
      var pr = parent.getBoundingClientRect();
      baseLeft = r.left - pr.left;
      baseTop = r.top - pr.top;
      chip.style.left = baseLeft + 'px';
      chip.style.top = baseTop + 'px';
      startX = e.clientX;
      startY = e.clientY;
      e.preventDefault();
    });

    chip.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      var pr = parent.getBoundingClientRect();
      var w = chip.offsetWidth, h = chip.offsetHeight;
      var x = Math.min(Math.max(0, baseLeft + e.clientX - startX), pr.width - w);
      var y = Math.min(Math.max(0, baseTop + e.clientY - startY), pr.height - h);
      chip.style.left = x + 'px';
      chip.style.top = y + 'px';
    });

    var stop = function (e) {
      if (!dragging) return;
      dragging = false;
      chip.classList.remove('dragging');
      if (chip.hasPointerCapture && chip.hasPointerCapture(e.pointerId)) {
        chip.releasePointerCapture(e.pointerId);
      }
    };
    chip.addEventListener('pointerup', stop);
    chip.addEventListener('pointercancel', stop);
  });

  /* ---------- scattered screenshots ----------
     The ten screenshots below are pinned at "random" spots around the page:
     small polaroids with a hand-drawn arrow and note. Click one and it grows
     from its spot; click it again (or the dimmed background, or Esc) and it
     goes back. To change one: put the file in assets/shots/ and edit its line.
     spot = CSS selector the polaroid is pinned after (how 'hero' pins it
     inside the hero instead), side = which edge it floats to, rot = tilt.
  */
  var SNAPS = [
    { src: 'assets/shots/kayan-quick-prompt.jpg', alt: 'Kayan quick prompt bar floating over the desktop wallpaper, with a song request field, a microphone button and a send button', caption: 'Quick prompt on the desktop', note: 'my desktop', spot: '.hero', how: 'hero', side: 'right', rot: -4 },
    { src: 'assets/shots/vibe-home.jpg', alt: 'VIBE home screen showing 161 audio files on the device, song mixes and recently added tracks', caption: 'Home', note: 'the player', spot: '#packages .section-head', how: 'after', side: 'right', rot: 3 },
    { src: 'assets/shots/kayan-proactive-note.jpg', alt: 'VIBE Insights page in the bold theme with a Kayan note banner reading From your VIBE insights', caption: 'Proactive note', note: 'a note from kayan', spot: '#packages .stack:last-of-type', how: 'after', side: 'right', rot: 3, mt: -6 },
    { src: 'assets/shots/vibe-insights.jpg', alt: 'VIBE Insights page with listening totals, a listening activity chart and the top songs list, with the Kayan panel open', caption: 'Insights', note: 'insights', spot: '#work .section-head', how: 'after', side: 'right', rot: -2 },
    { src: 'assets/shots/vibe-bold-theme.jpg', alt: 'VIBE Insights page in a bold theme with thick black outlines, teal highlights and a yellow background', caption: 'Theme Studio, bold theme', note: 'theme studio', spot: '#work article.project', how: 'after', side: 'right', rot: 4, light: true },
    { src: 'assets/shots/kayan-panel.jpg', alt: 'VIBE home screen with the Kayan side panel open, showing library statistics and a question field', caption: 'Kayan panel', note: 'kayan inside', spot: '#work article.project', how: 'after', side: 'left', rot: -3, mt: -70, light: true },
    { src: 'assets/shots/kayan-chat-dark.jpg', alt: 'Kayan chat page in the dark theme, with the chat list on the left and a short reply from Kayan', caption: 'Chat page, dark theme', note: 'dark chat', spot: '#kayan', how: 'after', side: 'right', rot: -2 },
    { src: 'assets/shots/vibe-now-playing.jpg', alt: 'VIBE home screen in the dark theme with a track playing in the mini player along the bottom', caption: 'Home, now playing', note: 'now playing', spot: '#about .section-head', how: 'after', side: 'right', rot: 3, callout: 'below' },
    { src: 'assets/shots/kayan-chat-bold.jpg', alt: 'Kayan chat page in the bold theme, with thick outlines, teal accents and a cream background', caption: 'Chat page, bold theme', note: 'bold chat', spot: '#about .about-grid', how: 'after', side: 'left', rot: -4 },
    { src: 'assets/shots/kayan-greeting.jpg', alt: 'VIBE home screen in the dark teal theme with a Kayan greeting popup next to the Kayan button', caption: 'Greeting', note: 'it says hi', spot: '#contact .section-head', how: 'after', side: 'right', rot: -3, mt: -120 }
  ];

  var ARROW_SVG = '<svg viewBox="0 0 90 70" aria-hidden="true"><path d="M6 66 C 24 60, 52 46, 76 16" /><path d="M62 22 L 76 16 L 74 30" /></svg>';

  var openZoom = function (snap) {
    if (document.querySelector('.snap-zoom')) return;
    var img = snap.querySelector('img');
    var r = img.getBoundingClientRect();
    if (!r.width) return;

    var zoom = document.createElement('div');
    zoom.className = 'snap-zoom';
    var bg = document.createElement('div');
    bg.className = 'sz-bg';
    var z = new Image();
    z.className = 'sz-img';
    z.src = img.currentSrc || img.src;
    z.alt = img.alt;
    z.style.left = r.left + 'px';
    z.style.top = r.top + 'px';
    z.style.width = r.width + 'px';
    z.style.height = r.height + 'px';
    var cap = document.createElement('p');
    cap.className = 'sz-cap';
    cap.textContent = snap.getAttribute('data-caption') || '';
    zoom.appendChild(bg);
    zoom.appendChild(z);
    zoom.appendChild(cap);
    document.body.appendChild(zoom);

    img.style.visibility = 'hidden';
    document.body.style.overflow = 'hidden';

    var vw = window.innerWidth, vh = window.innerHeight;
    var tw = Math.min(vw * 0.92, 1150);
    var th = tw * r.height / r.width;
    if (th > vh * 0.78) { th = vh * 0.78; tw = th * r.width / r.height; }
    var tl = (vw - tw) / 2;
    var tt = Math.max(12, (vh - th) / 2 - 16);

    if (reduce) {
      z.style.transition = 'none';
      bg.style.transition = 'none';
      cap.style.transition = 'none';
    }
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        zoom.classList.add('on');
        z.style.left = tl + 'px';
        z.style.top = tt + 'px';
        z.style.width = tw + 'px';
        z.style.height = th + 'px';
        cap.style.top = Math.min(vh - 34, tt + th + 12) + 'px';
      });
    });

    var closed = false;
    var close = function () {
      if (closed) return;
      closed = true;
      zoom.classList.remove('on');
      z.style.left = r.left + 'px';
      z.style.top = r.top + 'px';
      z.style.width = r.width + 'px';
      z.style.height = r.height + 'px';
      document.removeEventListener('keydown', onKey, true);
      setTimeout(function () {
        zoom.remove();
        img.style.visibility = '';
        document.body.style.overflow = '';
      }, reduce ? 30 : 340);
    };
    var onKey = function (e) {
      if (e.key === 'Escape') { e.preventDefault(); close(); }
    };
    document.addEventListener('keydown', onKey, true);
    bg.addEventListener('click', close);
    z.addEventListener('click', close);
  };

  SNAPS.forEach(function (cfg) {
    var anchor = document.querySelector(cfg.spot);
    if (!anchor) return;
    var slot = document.createElement('div');
    slot.className = 'snap-slot ' + cfg.side + (cfg.how === 'hero' ? ' hero-slot' : '') + (cfg.callout === 'below' ? ' below' : '');
    if (typeof cfg.mt === 'number') slot.style.marginTop = cfg.mt + 'px';
    var fig = document.createElement('figure');
    fig.className = 'snap';
    fig.style.setProperty('--r', cfg.rot + 'deg');
    fig.setAttribute('data-caption', cfg.caption);
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'snap-btn';
    btn.setAttribute('aria-label', 'Enlarge screenshot: ' + cfg.alt);
    var img = document.createElement('img');
    img.src = cfg.src;
    img.alt = cfg.alt;
    img.loading = 'lazy';
    img.decoding = 'async';
    var capIn = document.createElement('span');
    capIn.className = 'snap-cap';
    capIn.textContent = cfg.caption;
    btn.appendChild(img);
    btn.appendChild(capIn);
    var callout = document.createElement('span');
    callout.className = 'snap-callout' + (cfg.light ? ' light' : '');
    callout.setAttribute('aria-hidden', 'true');
    var note = document.createElement('span');
    note.className = 'snap-note';
    note.textContent = cfg.note;
    callout.innerHTML = ARROW_SVG;
    callout.insertBefore(note, callout.firstChild);
    fig.appendChild(btn);
    fig.appendChild(callout);
    slot.appendChild(fig);
    if (cfg.how === 'hero') anchor.appendChild(slot);
    else anchor.insertAdjacentElement('afterend', slot);
    btn.addEventListener('click', function () { openZoom(fig); });
  });

})();
