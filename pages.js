/* ============================================================
   pages.js — the town's pages and its router.

   The town is the home page. Every building has an address of its
   own (#/building/<name>), so a page can be linked, bookmarked and
   reloaded, and the browser's back button walks back to the town.
   ============================================================ */
(function () {
  'use strict';

  var C = window.CITY;
  var byId = {};
  C.buildings.forEach(function (b) { byId[b.id] = b; });

  var view = document.getElementById('view');
  var rail = document.getElementById('rail');
  var root = document.documentElement;

  var esc = function (s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  };
  var districtName = { vibe: 'VIBE', madyan: 'MADYAN' };

  /* ---------- the plan you see on every page ---------- */

  function planSVG(active) {
    var out = ['<svg class="plan" viewBox="-24 -12 47 37" role="img" aria-label="Plan of the town">'];
    out.push('<rect class="pl-plate" x="-21.6" y="-9" width="18.4" height="17.6" rx="0.6"/>');
    out.push('<rect class="pl-plate" x="2.6" y="-5.6" width="16.8" height="26" rx="0.6"/>');
    out.push('<rect class="pl-road" x="-3.2" y="-12" width="5.8" height="37" />');
    out.push('<text class="pl-label" x="-21.4" y="-10.6">VIBE</text>');
    out.push('<text class="pl-label" x="2.8" y="22.4">MADYAN</text>');
    C.buildings.forEach(function (b) {
      var big = b.district === 'vibe' ? b.id === 'vibe' : b.id === 'madyan';
      var s = big ? 3.4 : 2.3;
      out.push('<rect class="pl-b' + (b.id === active ? ' on' : '') + '" x="' + (b.x - s / 2).toFixed(2) +
        '" y="' + (b.z - s / 2).toFixed(2) + '" width="' + s + '" height="' + s + '" rx="0.25"/>');
      if (b.id === active) {
        out.push('<circle class="pl-here" cx="' + b.x + '" cy="' + b.z + '" r="' + (s / 2 + 1.3) + '"/>');
      }
    });
    out.push('</svg>');
    return out.join('');
  }

  function nearby(b) {
    var list = C.buildings.filter(function (o) {
      return o.district === b.district && o.id !== b.id && (o.id === 'vibe' || o.id === 'madyan' || o.version);
    });
    return '<section class="nearby"><h2 class="mono">also in the ' + districtName[b.district] +
      ' district</h2><ul>' + list.map(function (o) {
        return '<li><a href="#/building/' + o.id + '"><span class="nb-name mono">' + esc(o.name) +
          '</span><span class="nb-ver mono">' + (o.version ? esc(o.version) : (o.id === 'kayan' ? 'inside VIBE' : 'app')) +
          '</span></a></li>';
      }).join('') + '</ul></section>';
  }

  function shell(inner, opts) {
    var id = opts.id || '';
    return '<article class="page" tabindex="-1" aria-labelledby="page-h">' +
      '<div class="page-top">' +
        '<a class="back" href="#/"><span aria-hidden="true">\u2190</span> back to the town</a>' +
        '<span class="url mono">mr-j.work.gd/#/' + esc(id) + '</span>' +
      '</div>' +
      '<div class="page-grid">' +
        '<aside class="page-side" aria-hidden="false">' +
          '<p class="side-label mono">you are here</p>' + planSVG(opts.active || '') +
          '<p class="side-note mono">' + esc(opts.sideNote || '') + '</p>' +
        '</aside>' +
        '<div class="page-main">' + inner + '</div>' +
      '</div></article>';
  }

  function pkgPage(b) {
    var inner =
      '<p class="kicker mono">' + b.district + ' district \u00b7 package</p>' +
      '<h1 id="page-h">' + esc(b.name) + '</h1>' +
      '<p class="ver mono">v' + esc(b.version) + ' \u00b7 MIT \u00b7 verified publisher mr-j.work.gd</p>' +
      '<p class="lede">' + esc(b.line) + '</p>' +
      '<ul class="tags">' + (b.topics || []).map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>' +
      '<a class="cta" href="https://pub.dev/packages/' + b.id + '" target="_blank" rel="noopener">open on pub.dev <span aria-hidden="true">\u2197</span></a>' +
      '<p class="form mono">the shape: ' + esc(C.formNotes[b.id] || '') + '</p>' +
      nearby(b);
    return shell(inner, { id: 'building/' + b.id, active: b.id, sideNote: 'the lit building on the plan' });
  }

  function projectPage(b) {
    var d = b.id === 'vibe' ? C.vibe : C.kayan;
    var inner =
      '<p class="kicker mono">' + (b.id === 'vibe' ? 'vibe district \u00b7 the player' : 'inside VIBE \u00b7 the assistant') + '</p>' +
      '<h1 id="page-h">' + esc(b.name) + (b.id === 'kayan' ? ' <span class="ar" lang="ar" dir="rtl">\u0643\u064a\u0627\u0646</span>' : '') + '</h1>' +
      '<p class="ver mono">not released \u00b7 ' + (b.id === 'vibe' ? 'all platforms' : 'ships inside VIBE') + '</p>' +
      '<p class="lede">' + esc(b.line) + '</p>' +
      (d.shots && d.shots.length ? '<div class="shots">' + d.shots.map(function (s) {
        return '<figure><img src="' + s[0] + '" alt="' + esc(b.name + ', ' + s[1]) + '" loading="lazy" width="640" height="400"><figcaption class="mono">' + esc(s[1]) + '</figcaption></figure>';
      }).join('') + '</div>' : '') +
      '<ul class="tags">' + d.tags.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>' +
      '<h2 class="sub-h mono">what it does</h2>' +
      '<ul class="feats">' + d.features.map(function (f) {
        return '<li><h3>' + esc(f[0]) + '</h3><p>' + esc(f[1]) + '</p></li>';
      }).join('') + '</ul>' +
      '<p class="form mono">the shape: ' + esc(C.formNotes[b.id] || '') + '</p>' +
      nearby(b);
    return shell(inner, { id: 'building/' + b.id, active: b.id, sideNote: b.id === 'vibe' ? 'the lit room on its side is Kayan' : 'the lit room inside the player' });
  }

  function madyanPage(b) {
    var nine = C.buildings.filter(function (o) { return o.district === 'madyan' && o.version; });
    var inner =
      '<p class="kicker mono">madyan district \u00b7 the app</p>' +
      '<h1 id="page-h">MADYAN</h1>' +
      '<p class="ver mono">not released \u00b7 arabic first</p>' +
      '<p class="lede">' + esc(b.line) + '</p>' +
      '<p class="body">A Quran and daily-worship app. Arabic search, the structure of the mushaf, tafsir, the Hijri calendar, and the Flutter pieces a daily-worship app leans on: nine of them are published on their own.</p>' +
      '<h2 class="sub-h mono">the nine houses around it</h2>' +
      '<ul class="houses">' + nine.map(function (o) {
        return '<li><a href="#/building/' + o.id + '"><span class="mono">' + esc(o.name) + '</span><span class="mono hv">' + esc(o.version) + '</span></a></li>';
      }).join('') + '</ul>' +
      '<p class="form mono">the shape: ' + esc(C.formNotes[b.id] || '') + '</p>' +
      nearby(b);
    return shell(inner, { id: 'building/' + b.id, active: b.id, sideNote: 'nine houses round the dome' });
  }

  function aboutPage() {
    var a = C.about;
    var inner =
      '<p class="kicker mono">about \u00b7 how I work</p>' +
      '<h1 id="page-h">How I work</h1>' +
      a.paragraphs.map(function (p) { return '<p class="body">' + esc(p) + '</p>'; }).join('') +
      '<p class="pull">' + esc(a.line) + '</p>' +
      '<div class="facts">' +
        '<div><h2 class="sub-h mono">languages</h2><ul class="tags">' + a.languages.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul></div>' +
        '<div><h2 class="sub-h mono">frameworks and tools</h2><ul class="tags">' + a.tools.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul></div>' +
      '</div>' +
      '<ul class="kv">' + a.facts.map(function (f) {
        return '<li><span class="mono">' + esc(f[0]) + '</span>' + esc(f[1]) + '</li>';
      }).join('') + '</ul>' +
      '<p class="pub mono">open source: fifteen packages, MIT, under one verified publisher \u00b7 <a href="https://pub.dev/publishers/mr-j.work.gd" target="_blank" rel="noopener">' + C.publisher + '</a></p>';
    return shell(inner, { id: 'about', active: '', sideNote: 'the town on the home page' });
  }

  function contactPage() {
    var inner =
      '<p class="kicker mono">contact</p>' +
      '<h1 id="page-h">Find me via</h1>' +
      '<p class="lede">' + esc(C.contact.sub) + '</p>' +
      '<ul class="links">' + C.contact.links.map(function (l) {
        return '<li><a href="' + l[1] + '" target="_blank" rel="noopener"><span>' + esc(l[0]) + '</span><span class="mono" aria-hidden="true">\u2197</span></a></li>';
      }).join('') + '</ul>' +
      '<p class="form mono">cairo, egypt \u00b7 answers in the evening</p>';
    return shell(inner, { id: 'contact', active: '', sideNote: 'the town on the home page' });
  }

  /* ---------- routing ---------- */

  var titles = {};
  var wasPage = false;
  C.buildings.forEach(function (b) {
    titles['building/' + b.id] = b.name + (b.version ? ' ' + b.version : '') + ' \u2014 Mohamed Alaa';
  });
  titles.about = 'About \u2014 Mohamed Alaa';
  titles.contact = 'Contact \u2014 Mohamed Alaa';

  function current() {
    return location.hash.replace(/^#\/?/, '');
  }

  function render() {
    var r = current();
    var b = byId[(r.split('/')[1] || '')];
    if (r.indexOf('building/') === 0 && b) {
      view.innerHTML = (b.version ? pkgPage(b) : (b.id === 'madyan' ? madyanPage(b) : projectPage(b)));
    } else if (r === 'about') {
      view.innerHTML = aboutPage();
    } else if (r === 'contact') {
      view.innerHTML = contactPage();
    } else {
      view.innerHTML = '';
      view.removeAttribute('data-page');
      root.classList.remove('on-page');
      document.title = 'Mohamed Alaa \u2014 the town';
      if (window.TOWN) window.TOWN.resume();
      setRailActive('');
      if (wasPage) {
        var mark = document.querySelector('.mark');
        if (mark) mark.focus({ preventScroll: true });
      }
      wasPage = false;
      return;
    }
    wasPage = true;
    view.setAttribute('data-page', r);
    root.classList.add('on-page');
    document.title = titles[r] || 'Mohamed Alaa \u2014 the town';
    if (window.TOWN) window.TOWN.pause();
    setRailActive(r.split('/')[1] || '');
    var page = view.querySelector('.page');
    if (page) page.focus({ preventScroll: true });
    window.scrollTo(0, 0);
    view.scrollTop = 0;
  }

  function setRailActive(id) {
    Array.prototype.forEach.call(document.querySelectorAll('.rail-item'), function (a) {
      var on = a.getAttribute('href') === '#/building/' + id;
      a.classList.toggle('is-active', on);
    });
  }

  /* ---------- the index: one bar, and the whole town behind it ---------- */

  var panel = document.getElementById('index-panel');
  var indexBtn = null;

  function metaOf(b) {
    return b.version ? b.version : (b.id === 'kayan' ? 'inside VIBE' : 'app');
  }

  function indexLink(b) {
    return '<a class="rail-item idx-item" href="#/building/' + b.id + '" data-id="' + b.id + '">' +
      '<span class="ri-name mono">' + esc(b.name) + '</span>' +
      '<span class="ri-meta mono">' + metaOf(b) + '</span></a>';
  }

  function buildRail() {
    var districts = [['vibe', 'VIBE district'], ['madyan', 'MADYAN district']];
    rail.innerHTML =
      '<p class="rail-count mono">17 buildings <b>· 15 packages · 2 apps</b></p>' +
      '<button class="index-btn mono" id="index-btn" type="button" aria-expanded="false" aria-controls="index-panel">' +
      'every building <span class="ib-mark" aria-hidden="true">▴</span></button>';
    indexBtn = document.getElementById('index-btn');

    panel.innerHTML = districts.map(function (g) {
      return '<div class="idx-col"><h2 class="idx-head mono">' + g[1] + '</h2>' +
        C.buildings.filter(function (b) { return b.district === g[0]; }).map(indexLink).join('') +
        '</div>';
    }).join('');

    Array.prototype.forEach.call(document.querySelectorAll('.rail-item'), function (a) {
      a.addEventListener('mouseenter', function () { if (window.TOWN) window.TOWN.hover(a.dataset.id); });
      a.addEventListener('mouseleave', function () { if (window.TOWN) window.TOWN.hover(null); });
      a.addEventListener('focus', function () { if (window.TOWN) window.TOWN.hover(a.dataset.id); });
      a.addEventListener('blur', function () { if (window.TOWN) window.TOWN.hover(null); });
      a.addEventListener('click', function () { closeIndex(); });
    });

    indexBtn.addEventListener('click', function () {
      if (panel.hidden) openIndex(); else closeIndex();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !panel.hidden) { closeIndex(); indexBtn.focus(); }
    });
  }

  function openIndex() {
    panel.hidden = false;
    indexBtn.setAttribute('aria-expanded', 'true');
    var first = panel.querySelector('a');
    if (first) first.focus({ preventScroll: true });
  }
  function closeIndex() {
    if (!panel || panel.hidden) return;
    panel.hidden = true;
    if (indexBtn) indexBtn.setAttribute('aria-expanded', 'false');
  }

  window.CITY_HOVER = function (id) {
    Array.prototype.forEach.call(document.querySelectorAll('.rail-item'), function (a) {
      a.classList.toggle('is-hot', a.dataset.id === id);
    });
  };
  window.CITY_OPEN = function (id) { location.hash = '#/building/' + id; };

  /* ---------- start ---------- */

  buildRail();
  var planFallback = document.getElementById('plan');
  if (planFallback) planFallback.innerHTML = planSVG('');
  window.addEventListener('hashchange', render);
  render();

  // three.js only after the first paint, and never if the browser cannot draw it
  function hasWebGL() {
    try {
      var c = document.createElement('canvas');
      return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
    } catch (e) { return false; }
  }
  function later(fn) {
    if ('requestIdleCallback' in window) requestIdleCallback(fn, { timeout: 1600 });
    else setTimeout(fn, 260);
  }
  function startTown() {
    if (!window.TOWN) return;
    if (!hasWebGL()) { root.classList.add('no-webgl'); return; }
    import('./assets/three.module.min.js?v=2992ecd7').then(function (mod) {
      var ok = window.TOWN.boot(mod, {
        reduced: matchMedia('(prefers-reduced-motion: reduce)').matches,
        mobile: matchMedia('(max-width: 720px)').matches
      });
      if (!ok) { root.classList.add('no-webgl'); return; }
      root.classList.add('town-live');
      if (root.classList.contains('on-page')) window.TOWN.pause();
      else window.TOWN.resume();
    }).catch(function () { root.classList.add('no-webgl'); });
  }
  if (document.readyState === 'complete') later(startTown);
  else window.addEventListener('load', function () { later(startTown); });
})();
