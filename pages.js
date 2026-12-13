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

  window.TOWNPLAN = planSVG;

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
      view.innerHTML = window.INTERIOR ? window.INTERIOR.page(b)
        : (b.version ? pkgPage(b) : (b.id === 'madyan' ? madyanPage(b) : projectPage(b)));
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
      if (window.ADHAN) window.ADHAN.onRoute('');
      return;
    }
    wasPage = true;
    view.setAttribute('data-page', r);
    root.classList.add('on-page');
    document.title = titles[r] || titles['building/' + (r.split('/')[1] || '')] || 'Mohamed Alaa \u2014 the town';
    if (window.TOWN) window.TOWN.pause();
    setRailActive(r.split('/')[1] || '');
    var page = view.querySelector('.page');
    if (b && window.INTERIOR) window.INTERIOR.wire(view, b);
    if (page) page.focus({ preventScroll: true });
    window.scrollTo(0, 0);
    view.scrollTop = 0;
    if (window.ADHAN) window.ADHAN.onRoute(r);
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

  /* ---------- the adhan in MADYAN -------------------------------------
     The domed hall plays the adhan that ships with the MADYAN app, and
     only inside the adhan window of the visitor's own city: opening it
     at any other hour stays quiet.

     Where the visitor is comes from their timezone, never from a
     location prompt: Intl gives us the zone, the table below turns that
     into a city and its coordinates, and the five times for today are
     worked out on the spot from the sun's position. No network call, no
     permission dialog, nothing stored.

     Angles: the Egyptian General Authority of Survey for Cairo, the
     Muslim World League (18 and 17 degrees) everywhere else. The
     calculation is good to a minute or two, which is why the window is
     generous. */

  var DEG = Math.PI / 180;
  var ADHAN_SRC = 'assets/adhan.m4a';
  var WINDOW_MIN = 25;

  // zone -> city, latitude, longitude, and 1 for the Egyptian angles
  var ZONES = {
    'Africa/Cairo': ['Cairo', 30.0444, 31.2357, 1],
    'Africa/Alexandria': ['Alexandria', 31.2001, 29.9187, 1],
    'Africa/Casablanca': ['Casablanca', 33.5731, -7.5898],
    'Africa/Algiers': ['Algiers', 36.7538, 3.0588],
    'Africa/Tunis': ['Tunis', 36.8065, 10.1815],
    'Africa/Tripoli': ['Tripoli', 32.8872, 13.1913],
    'Africa/Khartoum': ['Khartoum', 15.5007, 32.5599],
    'Africa/Lagos': ['Lagos', 6.5244, 3.3792],
    'Africa/Accra': ['Accra', 5.6037, -0.187],
    'Africa/Dakar': ['Dakar', 14.7167, -17.4677],
    'Africa/Abidjan': ['Abidjan', 5.36, -4.0083],
    'Africa/Nairobi': ['Nairobi', -1.2921, 36.8219],
    'Africa/Addis_Ababa': ['Addis Ababa', 9.03, 38.74],
    'Africa/Dar_es_Salaam': ['Dar es Salaam', -6.7924, 39.2083],
    'Africa/Kampala': ['Kampala', 0.3476, 32.5825],
    'Africa/Mogadishu': ['Mogadishu', 2.0469, 45.3182],
    'Africa/Djibouti': ['Djibouti', 11.5721, 43.1456],
    'Africa/Johannesburg': ['Johannesburg', -26.2041, 28.0473],
    'Africa/Maputo': ['Maputo', -25.9692, 32.5732],
    'Africa/Harare': ['Harare', -17.8252, 31.0335],
    'Africa/Luanda': ['Luanda', -8.839, 13.2894],
    'Africa/Kinshasa': ['Kinshasa', -4.4419, 15.2663],
    'Africa/Asmara': ['Asmara', 15.3229, 38.9251],
    'Africa/Nouakchott': ['Nouakchott', 18.0735, -15.9582],
    'Africa/Bamako': ['Bamako', 12.6392, -8.0029],
    'Africa/Niamey': ['Niamey', 13.5116, 2.1254],
    'Africa/Ouagadougou': ['Ouagadougou', 12.3714, -1.5197],
    'Africa/Conakry': ['Conakry', 9.6412, -13.5784],
    'Africa/Freetown': ['Freetown', 8.4657, -13.2317],
    'Africa/Monrovia': ['Monrovia', 6.3156, -10.8074],
    'Africa/Lome': ['Lome', 6.1256, 1.2254],
    'Africa/Cotonou': ['Cotonou', 6.3703, 2.3912],
    'Africa/Libreville': ['Libreville', 0.4162, 9.4673],
    'Africa/Brazzaville': ['Brazzaville', -4.2634, 15.2429],
    'Africa/Kigali': ['Kigali', -1.9441, 30.0619],
    'Africa/Bujumbura': ['Bujumbura', -3.3614, 29.3599],
    'Africa/Lusaka': ['Lusaka', -15.3875, 28.3228],
    'Africa/Gaborone': ['Gaborone', -24.6282, 25.9231],
    'Africa/Windhoek': ['Windhoek', -22.5609, 17.0658],
    'Africa/Antananarivo': ['Antananarivo', -18.8792, 47.5079],
    'Africa/Maseru': ['Maseru', -29.3151, 27.4869],
    'Africa/Mbabane': ['Mbabane', -26.3054, 31.1367],
    'Atlantic/Azores': ['Ponta Delgada', 37.7412, -25.6756],
    'Atlantic/Canary': ['Las Palmas', 28.1235, -15.4363],
    'Atlantic/Cape_Verde': ['Praia', 14.933, -23.5133],
    'Europe/London': ['London', 51.5074, -0.1278],
    'Europe/Dublin': ['Dublin', 53.3498, -6.2603],
    'Europe/Lisbon': ['Lisbon', 38.7223, -9.1393],
    'Europe/Madrid': ['Madrid', 40.4168, -3.7038],
    'Europe/Paris': ['Paris', 48.8566, 2.3522],
    'Europe/Brussels': ['Brussels', 50.8503, 4.3517],
    'Europe/Amsterdam': ['Amsterdam', 52.3676, 4.9041],
    'Europe/Berlin': ['Berlin', 52.52, 13.405],
    'Europe/Zurich': ['Zurich', 47.3769, 8.5417],
    'Europe/Vienna': ['Vienna', 48.2082, 16.3738],
    'Europe/Rome': ['Rome', 41.9028, 12.4964],
    'Europe/Malta': ['Valletta', 35.8989, 14.5146],
    'Europe/Stockholm': ['Stockholm', 59.3293, 18.0686],
    'Europe/Oslo': ['Oslo', 59.9139, 10.7522],
    'Europe/Copenhagen': ['Copenhagen', 55.6761, 12.5683],
    'Europe/Helsinki': ['Helsinki', 60.1699, 24.9384],
    'Europe/Warsaw': ['Warsaw', 52.2297, 21.0122],
    'Europe/Prague': ['Prague', 50.0755, 14.4378],
    'Europe/Budapest': ['Budapest', 47.4979, 19.0402],
    'Europe/Athens': ['Athens', 37.9838, 23.7275],
    'Europe/Bucharest': ['Bucharest', 44.4268, 26.1025],
    'Europe/Sofia': ['Sofia', 42.6977, 23.3219],
    'Europe/Belgrade': ['Belgrade', 44.7866, 20.4489],
    'Europe/Zagreb': ['Zagreb', 45.815, 15.9819],
    'Europe/Sarajevo': ['Sarajevo', 43.8563, 18.4131],
    'Europe/Skopje': ['Skopje', 41.9973, 21.428],
    'Europe/Tirane': ['Tirana', 41.3275, 19.8187],
    'Europe/Kiev': ['Kyiv', 50.4501, 30.5234],
    'Europe/Kyiv': ['Kyiv', 50.4501, 30.5234],
    'Europe/Istanbul': ['Istanbul', 41.0082, 28.9784],
    'Europe/Moscow': ['Moscow', 55.7558, 37.6173],
    'Europe/Riga': ['Riga', 56.9496, 24.1052],
    'Europe/Vilnius': ['Vilnius', 54.6872, 25.2797],
    'Europe/Tallinn': ['Tallinn', 59.437, 24.7536],
    'Europe/Reykjavik': ['Reykjavik', 64.1466, -21.9426],
    'Asia/Riyadh': ['Riyadh', 24.7136, 46.6753],
    'Asia/Jeddah': ['Jeddah', 21.4858, 39.1925],
    'Asia/Mecca': ['Mecca', 21.3891, 39.8579],
    'Asia/Dubai': ['Dubai', 25.2048, 55.2708],
    'Asia/Qatar': ['Doha', 25.2854, 51.531],
    'Asia/Kuwait': ['Kuwait City', 29.3759, 47.9774],
    'Asia/Bahrain': ['Manama', 26.2285, 50.586],
    'Asia/Muscat': ['Muscat', 23.588, 58.3829],
    'Asia/Amman': ['Amman', 31.9454, 35.9284],
    'Asia/Beirut': ['Beirut', 33.8938, 35.5018],
    'Asia/Damascus': ['Damascus', 33.5138, 36.2765],
    'Asia/Baghdad': ['Baghdad', 33.3152, 44.3661],
    'Asia/Tehran': ['Tehran', 35.6892, 51.389],
    'Asia/Jerusalem': ['Jerusalem', 31.7683, 35.2137],
    'Asia/Gaza': ['Gaza', 31.5017, 34.4668],
    'Asia/Hebron': ['Hebron', 31.5326, 35.0998],
    'Asia/Aden': ['Aden', 12.7855, 45.0187],
    'Asia/Karachi': ['Karachi', 24.8607, 67.0011],
    'Asia/Lahore': ['Lahore', 31.5204, 74.3587],
    'Asia/Kolkata': ['Kolkata', 22.5726, 88.3639],
    'Asia/Calcutta': ['Kolkata', 22.5726, 88.3639],
    'Asia/Dhaka': ['Dhaka', 23.8103, 90.4125],
    'Asia/Colombo': ['Colombo', 6.9271, 79.8612],
    'Asia/Kathmandu': ['Kathmandu', 27.7172, 85.324],
    'Asia/Kabul': ['Kabul', 34.5553, 69.2075],
    'Asia/Tashkent': ['Tashkent', 41.2995, 69.2401],
    'Asia/Almaty': ['Almaty', 43.222, 76.8512],
    'Asia/Bishkek': ['Bishkek', 42.8746, 74.5698],
    'Asia/Dushanbe': ['Dushanbe', 38.5598, 68.787],
    'Asia/Ashgabat': ['Ashgabat', 37.9601, 58.3261],
    'Asia/Baku': ['Baku', 40.4093, 49.8671],
    'Asia/Yerevan': ['Yerevan', 40.1792, 44.4991],
    'Asia/Tbilisi': ['Tbilisi', 41.7151, 44.8271],
    'Asia/Kuala_Lumpur': ['Kuala Lumpur', 3.139, 101.6869],
    'Asia/Singapore': ['Singapore', 1.3521, 103.8198],
    'Asia/Jakarta': ['Jakarta', -6.2088, 106.8456],
    'Asia/Makassar': ['Makassar', -5.1477, 119.4327],
    'Asia/Bangkok': ['Bangkok', 13.7563, 100.5018],
    'Asia/Ho_Chi_Minh': ['Ho Chi Minh City', 10.8231, 106.6297],
    'Asia/Manila': ['Manila', 14.5995, 120.9842],
    'Asia/Hong_Kong': ['Hong Kong', 22.3193, 114.1694],
    'Asia/Shanghai': ['Shanghai', 31.2304, 121.4737],
    'Asia/Taipei': ['Taipei', 25.033, 121.5654],
    'Asia/Seoul': ['Seoul', 37.5665, 126.978],
    'Asia/Tokyo': ['Tokyo', 35.6762, 139.6503],
    'Asia/Ulaanbaatar': ['Ulaanbaatar', 47.8864, 106.9057],
    'Asia/Yangon': ['Yangon', 16.8661, 96.1951],
    'Australia/Sydney': ['Sydney', -33.8688, 151.2093],
    'Australia/Melbourne': ['Melbourne', -37.8136, 144.9631],
    'Australia/Brisbane': ['Brisbane', -27.4698, 153.0251],
    'Australia/Perth': ['Perth', -31.9505, 115.8605],
    'Australia/Adelaide': ['Adelaide', -34.9285, 138.6007],
    'Pacific/Auckland': ['Auckland', -36.8485, 174.7633],
    'America/New_York': ['New York', 40.7128, -74.006],
    'America/Chicago': ['Chicago', 41.8781, -87.6298],
    'America/Denver': ['Denver', 39.7392, -104.9903],
    'America/Phoenix': ['Phoenix', 33.4484, -112.074],
    'America/Los_Angeles': ['Los Angeles', 34.0522, -118.2437],
    'America/Anchorage': ['Anchorage', 61.2181, -149.9003],
    'Pacific/Honolulu': ['Honolulu', 21.3069, -157.8583],
    'America/Toronto': ['Toronto', 43.6532, -79.3832],
    'America/Vancouver': ['Vancouver', 49.2827, -123.1207],
    'America/Edmonton': ['Edmonton', 53.5461, -113.4938],
    'America/Mexico_City': ['Mexico City', 19.4326, -99.1332],
    'America/Bogota': ['Bogota', 4.711, -74.0721],
    'America/Lima': ['Lima', -12.0464, -77.0428],
    'America/Santiago': ['Santiago', -33.4489, -70.6693],
    'America/Argentina/Buenos_Aires': ['Buenos Aires', -34.6037, -58.3816],
    'America/Sao_Paulo': ['Sao Paulo', -23.5505, -46.6333],
    'America/Caracas': ['Caracas', 10.4806, -66.9036],
    'America/Guayaquil': ['Quito', -0.1807, -78.4678],
    'America/La_Paz': ['La Paz', -16.4897, -68.1193],
    'America/Montevideo': ['Montevideo', -34.9011, -56.1645],
    'America/Asuncion': ['Asuncion', -25.2637, -57.5759],
    'America/Panama': ['Panama City', 8.9824, -79.5199],
    'America/Guatemala': ['Guatemala City', 14.6349, -90.5069],
    'America/Havana': ['Havana', 23.1136, -82.3666],
    'America/Santo_Domingo': ['Santo Domingo', 18.4861, -69.9312],
    'America/Puerto_Rico': ['San Juan', 18.4655, -66.1057],
    'America/Port-au-Prince': ['Port-au-Prince', 18.5944, -72.3074]
  };

  function zone() {
    try {
      var z = Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (z && ZONES[z]) return ZONES[z];
    } catch (e) {}
    return ZONES['Africa/Cairo'];
  }

  function fixAngle(a) { a = a % 360; return a < 0 ? a + 360 : a; }

  // declination of the sun and the equation of time, in degrees and hours
  function sunPos(jd) {
    var D = jd - 2451545.0;
    var g = fixAngle(357.529 + 0.98560028 * D);
    var q = fixAngle(280.459 + 0.98564736 * D);
    var L = fixAngle(q + 1.915 * Math.sin(g * DEG) + 0.020 * Math.sin(2 * g * DEG));
    var e = 23.439 - 0.00000036 * D;
    var RA = Math.atan2(Math.cos(e * DEG) * Math.sin(L * DEG), Math.cos(L * DEG)) / DEG / 15;
    return {
      decl: Math.asin(Math.sin(e * DEG) * Math.sin(L * DEG)) / DEG,
      eqt: q / 15 - (RA < 0 ? RA + 24 : RA)
    };
  }

  // the five times for one UTC day, as timestamps
  function prayerTimes(dayMs, city) {
    var lat = city[1], lng = city[2], egy = city[3] === 1;
    var fajrA = egy ? 19.5 : 18, ishaA = egy ? 17.5 : 17;
    var sp = sunPos(dayMs / 86400000 + 2440587.5);
    var noon = 12 - sp.eqt - lng / 15;      // UTC hours of solar noon
    function at(angle, before) {
      var c = (-Math.sin(angle * DEG) - Math.sin(sp.decl * DEG) * Math.sin(lat * DEG)) /
              (Math.cos(sp.decl * DEG) * Math.cos(lat * DEG));
      if (c > 1 || c < -1) return null;
      var h = Math.acos(c) / DEG / 15;
      return dayMs + (noon + (before ? -h : h)) * 3600000;
    }
    var asrA = -Math.atan(1 / (1 + Math.tan(Math.abs(lat - sp.decl) * DEG))) / DEG;
    return [
      ['fajr', at(fajrA, true)],
      ['dhuhr', dayMs + noon * 3600000],
      ['asr', at(asrA, false)],
      ['maghrib', at(0.833, false)],
      ['isha', at(ishaA, false)]
    ];
  }

  // the prayer whose call is still going on right now, if any
  function currentPrayer(now, city) {
    var d = new Date(now);
    var midnight = Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
    var days = [midnight, midnight - 86400000];
    for (var i = 0; i < days.length; i++) {
      var t = prayerTimes(days[i], city);
      for (var j = 0; j < t.length; j++) {
        if (t[j][1] === null) continue;
        if (now >= t[j][1] && now < t[j][1] + WINDOW_MIN * 60000) return t[j][0];
      }
    }
    return null;
  }

  var audio = null, bar = null, playing = false, cityNow = null, prayerName = '';

  function paint() {
    if (!bar) return;
    bar.innerHTML = '<span class="ab-dot' + (playing ? '' : ' ab-off') + '" aria-hidden="true"></span>' +
      'the adhan \u00b7 ' + prayerName + ' \u00b7 ' + cityNow[0] +
      ' <b>' + (playing ? 'stop' : 'play') + '</b>';
  }

  function start() {
    if (!audio) {
      audio = new Audio();
      audio.preload = 'none';
      audio.volume = 0.65;
      audio.src = ADHAN_SRC;
      audio.addEventListener('error', stopAdhan);   // no recording yet: stay quiet
    }
    var p = audio.play();
    playing = true;
    paint();
    if (p && p.then) {
      p.then(function () { playing = true; paint(); },
             function () { playing = false; paint(); });
    }
  }

  function stopAdhan() {
    if (audio) { try { audio.pause(); audio.currentTime = 0; } catch (e) {} }
    playing = false;
    if (bar && bar.parentNode) bar.parentNode.removeChild(bar);
    bar = null;
  }

  function toggle() {
    if (playing) {
      if (audio) { try { audio.pause(); } catch (e) {} }
      playing = false;
      paint();
    } else start();
  }

  function showBar(name, city) {
    prayerName = name;
    cityNow = city;
    bar = document.createElement('button');
    bar.type = 'button';
    bar.className = 'adhan-bar mono';
    bar.addEventListener('click', toggle);
    var main = view.querySelector('.page-main') || view.querySelector('.page-grid') || view;
    main.insertBefore(bar, main.firstChild);
    paint();
  }

  var ADHAN = {
    onRoute: function (route) {
      if (route !== 'building/madyan') { stopAdhan(); return; }
      var city = zone();
      var name = currentPrayer(Date.now(), city);
      if (!name) return;
      // only offer it if the recording is actually there, so a build without
      // the file stays silent instead of showing a button that does nothing
      fetch(ADHAN_SRC, { method: 'HEAD' }).then(function (r) {
        if (!r.ok) return;
        if (location.hash !== '#/building/madyan') return;
        showBar(name, city);
        start();
      }).catch(function () {});
    },
    // the numbers, so the trigger can be checked without waiting for a prayer
    times: function (ms) { return prayerTimes(ms || Date.now(), zone()); },
    now: function (ms) { return currentPrayer(ms || Date.now(), zone()); },
    zone: function () { return zone(); },
    stop: stopAdhan
  };
  window.ADHAN = ADHAN;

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
      if (window.TOUR) window.TOUR.start();
      if (root.classList.contains('on-page')) window.TOWN.pause();
      else window.TOWN.resume();
    }).catch(function () { root.classList.add('no-webgl'); });
  }
  if (document.readyState === 'complete') later(startTown);
  else window.addEventListener('load', function () { later(startTown); });
})();
