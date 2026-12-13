/* ============================================================
   interior.js — the inside of a building.

   A building page is the inside of that building. The shape of the plan
   comes from the building's own `form` in data.js (the same value the town
   reads), and what stands in the plan comes from `rooms` / `parts`. Nothing
   here is drawn per page: a new building in data.js gets its interior.
   ============================================================ */
(function () {
  'use strict';

  var C = window.CITY;
  var WARM = '#ffcf94', LIME = '#c9f24d';

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function n(v) { return Math.round(v * 10) / 10; }
  function at(cx, cy, r, deg) {
    var a = (deg - 90) * Math.PI / 180;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  }
  function pol(cx, cy, r, deg) { var p = at(cx, cy, r, deg); return n(p[0]) + ' ' + n(p[1]); }
  function sectorPath(cx, cy, r0, r1, a0, a1) {
    var big = (a1 - a0) > 180 ? 1 : 0;
    return 'M ' + pol(cx, cy, r1, a0) + ' A ' + r1 + ' ' + r1 + ' 0 ' + big + ' 1 ' + pol(cx, cy, r1, a1) +
      ' L ' + pol(cx, cy, r0, a1) + ' A ' + r0 + ' ' + r0 + ' 0 ' + big + ' 0 ' + pol(cx, cy, r0, a0) + ' Z';
  }
  function T(x, y, s, size, fill, ls, anchor, mono, weight) {
    return '<text x="' + n(x) + '" y="' + n(y) + '" font-family="' + (mono ? 'var(--mono)' : 'var(--sans)') +
      '" font-size="' + (size / 10) + 'em" fill="' + fill + '" letter-spacing="' + (ls || 0) + '" text-anchor="' + (anchor || 'start') +
      '" font-weight="' + (weight || 400) + '">' + esc(s) + '</text>';
  }
  function R(x, y, w, h, fill, stroke, sw, rx) {
    return '<rect x="' + n(x) + '" y="' + n(y) + '" width="' + n(w) + '" height="' + n(h) + '" rx="' + (rx || 0) +
      '" fill="' + fill + '"' + (stroke ? ' stroke="' + stroke + '" stroke-width="' + (sw || 1) + '"' : '') + '/>';
  }
  function L(x1, y1, x2, y2, stroke, w, dash, op) {
    return '<line x1="' + n(x1) + '" y1="' + n(y1) + '" x2="' + n(x2) + '" y2="' + n(y2) + '" stroke="' + stroke +
      '" stroke-width="' + (w || 1) + '"' + (dash ? ' stroke-dasharray="' + dash + '"' : '') +
      (op ? ' opacity="' + op + '"' : '') + '/>';
  }
  function CIR(cx, cy, r, fill, stroke, w, op) {
    return '<circle cx="' + n(cx) + '" cy="' + n(cy) + '" r="' + n(r) + '" fill="' + (fill || 'none') + '"' +
      (stroke ? ' stroke="' + stroke + '" stroke-width="' + (w || 1) + '"' : '') + (op ? ' opacity="' + op + '"' : '') + '/>';
  }
  function roomG(i, inner, label, aria) {
    return '<g class="rm" data-room="' + i + '" tabindex="0" role="button" aria-label="' + esc(aria) + '">' + inner +
      '<text class="rm-t" x="' + n(label[0]) + '" y="' + n(label[1]) + '" text-anchor="middle">' + esc(label[2]) + '</text>' +
      (label[3] ? '<text class="rm-s" x="' + n(label[0]) + '" y="' + n(label[1] + 17) + '" text-anchor="middle">' + esc(label[3]) + '</text>' : '') + '</g>';
  }

  /* ---------- the record: a round plan, rooms as sectors ---------- */

  function planRecord(rooms) {
    var cx = 470, cy = 400, r0 = 118, r1 = 302, out = '';
    var spans = [[0, 72], [72, 168], [168, 288], [288, 360]];
    out += CIR(cx, cy, r1 + 26, 'none', '#141c27', 1) .replace('/>', ' stroke-dasharray="2 7"/>');
    out += CIR(cx, cy, r1, 'none', '#1f2a36', 1);
    for (var i = 0; i < 4; i++) {
      var a0 = spans[i][0] + 1.2, a1 = spans[i][1] - 1.2;
      var mid = (a0 + a1) / 2, lp = at(cx, cy, (r0 + r1) / 2 + 6, mid);
      out += roomG(i, '<path class="rm-p" d="' + sectorPath(cx, cy, r0, r1, a0, a1) + '"/>',
        [lp[0], lp[1], rooms[i].name], [lp[0], lp[1], (rooms[i].caps || rooms[i].items || []).length + ' things'],
        'open ' + rooms[i].name);
    }
    if (rooms[4]) {
      var k = at(cx, cy, r1 + 74, 305);
      out += '<g class="rm rm-chip" data-room="4" tabindex="0" role="button" aria-label="open kayan">' +
        R(k[0] - 52, k[1] - 18, 104, 36, '#12100c', '#3d3527', 1, 2) +
        L(k[0] + 52, k[1], cx + r1 * 0.96, cy - 62, '#3d3527', 1, '2 4') +
        '<text class="rm-t rm-warm" x="' + n(k[0]) + '" y="' + n(k[1] + 4) + '" text-anchor="middle">' + esc(rooms[4].name) + '</text></g>';
    }
    out += CIR(cx, cy, 96, 'none', '#1f2a36', 1);
    out += '<circle class="hub-arc" cx="' + cx + '" cy="' + cy + '" r="84" fill="none" stroke="' + LIME +
      '" stroke-width="2" stroke-dasharray="528" stroke-dashoffset="528" transform="rotate(-90 ' + cx + ' ' + cy + ')" opacity="0.9"/>';
    out += CIR(cx, cy, 84, 'none', '#1a2432', 1);
    out += CIR(cx, cy, 4, LIME, null, 0);
    out += '<text class="hub-t" x="' + cx + '" y="' + (cy + 34) + '" text-anchor="middle">the spindle</text>';
    out += '<text class="hub-s" x="' + cx + '" y="' + (cy + 50) + '" text-anchor="middle">turn it</text>';
    out += '<circle class="hub-hit" cx="' + cx + '" cy="' + cy + '" r="84" fill="transparent"/>';
    return { svg: out, hub: [cx, cy], vb: '100 62 708 680' };
  }

  /* ---------- the court: a dome, an open court, rooms round it ---------- */

  function planCourt(rooms) {
    var out = '', cx = 500;
    out += CIR(cx, 300, 190, '#0b121b', '#22303f', 1);
    out += '<g class="rm" data-room="0" tabindex="0" role="button" aria-label="open ' + esc(rooms[0].name) + '">' +
      '<path class="rm-p" d="M ' + (cx - 190) + ' 300 A 190 190 0 0 1 ' + (cx + 190) + ' 300 Z"/></g>';
    out += CIR(cx, 300, 152, 'none', '#1a2432', 1);
    for (var i = 0; i < 36; i++) {
      var a = 180 + i * (180 / 35), p1 = at(cx, 300, 152, a + 90), p2 = at(cx, 300, 172, a + 90);
      out += L(p1[0], p1[1], p2[0], p2[1], '#243040', 1);
    }
    out += '<g class="rm rm-plain" data-room="0">' +
      '<text class="rm-t" x="' + cx + '" y="232" text-anchor="middle">' + esc(rooms[0].name) + '</text>' +
      '<text class="rm-s" x="' + cx + '" y="249" text-anchor="middle">' + (rooms[0].items || rooms[0].caps || []).length + ' things</text></g>';
    out += R(300, 300, 400, 400, '#0a1019', '#22303f', 1);
    for (var j = 0; j < 26; j++) out += L(306, 314 + j * 14, 694, 314 + j * 14, '#101823', 1);
    out += CIR(cx, 500, 26, 'none', '#22303f', 1) + CIR(cx, 500, 3, LIME, null, 0, 0.8);
    out += L(cx, 300, cx, 700, '#16202c', 1, '3 6') + L(300, 500, 700, 500, '#16202c', 1, '3 6');
    out += T(cx, 560, 'the open court', 13, '#93a1b3', -0.01, 'middle');
    out += T(cx, 578, 'reading, on the page', 9, '#5f6d80', 0.04, 'middle');
    out += L(455, 700, 545, 700, LIME, 2, null, 0.7);
    out += T(cx, 718, 'the gate', 9, '#7c8a9c', 0.06, 'middle');
    var wings = [[1, 110, 300], [2, 110, 510], [3, 710, 300], [4, 710, 510]];
    for (var w = 0; w < wings.length; w++) {
      var idx = wings[w][0], x = wings[w][1], y = wings[w][2], r = rooms[idx];
      if (!r) continue;
      var items = r.items || r.caps || [];
      out += roomG(idx, R(x, y, 180, 190, '#0b1119', '#1f2a36', 1),
        [x + 90, y + 96, r.name, items.length + ' things'], 'open ' + r.name);
      var door = (x < 500) ? x + 180 : x;
      out += L(door, y + 95 - 14, door, y + 95 + 14, LIME, 2, null, 0.4);
    }
    var houses = [], nine = C.buildings.filter(function (o) { return o.district === 'madyan' && o.version; });
    for (var h = 0; h < nine.length; h++) {
      var row = Math.floor(h / 5), inRow = Math.min(5, nine.length - row * 5);
      var col = h % 5, hx = 500 - ((inRow - 1) * 150 + 104) / 2 + col * 150, hy = 760 + row * 38;
      houses.push(R(hx, hy, 13, 13, '#0a1019', '#26313f', 1) +
        T(hx + 19, hy + 10, houseRoom(nine[h].id), 7.5, LIME, 0.02) +
        T(hx + 33, hy + 10, nine[h].name.replace('madyan_', ''), 8.5, '#8b98aa', 0.02));
    }
    out += T(500, 744, 'the nine houses · outside the wall', 9, '#5f6d80', 0.1, 'middle');
    out += houses.join('');
    return { svg: out, hub: [cx, 300], vb: '100 100 800 726' };
  }
  function houseRoom(id) {
    var m = { quran_structure: '01', quran_search: '02', arabic_normalize: '02', qf_client: '03',
      hijri_calendar: '04', notifications: '05', status_banner: '05', connectivity: '05', theme_reveal: '05' };
    return m[id] || '';
  }

  /* ---------- the hall: a package. one hall, a wall, a lane ---------- */

  function planHall(parts) {
    /* the lane starts far enough in for the query to stand outside it */
    var out = '', n0 = parts.length, gap = 22, lane = 620;
    var sw = Math.min(150, Math.floor((lane - (n0 - 1) * gap) / n0));
    var total = n0 * sw + (n0 - 1) * gap;
    var narrow = window.matchMedia && window.matchMedia('(max-width: 900px)').matches;
    var x0 = 250 + (lane - total) / 2, y = 396, hh = narrow ? 76 : (n0 > 4 ? 156 : 132);
    out += R(120, 170, 760, 560, '#0a1019', '#22303f', 1);
    for (var i = 0; i < 26; i++) out += L(126, 196 + i * 20, 874, 196 + i * 20, '#0f1620', 1);
    out += L(120, 170, 880, 170, '#2f3a24', 1);
    var lit = 6;
    for (var w = 0; w < 13; w++) {
      var wx = 150 + w * 55, on = (w === lit);
      out += R(wx, 161, 30, 14, on ? LIME : '#0b121b', '#2a3644', 1);
      if (on) out += R(wx - 4, 157, 38, 22, LIME, null, 0, 2) .replace('/>', ' opacity="0.12"/>');
    }
    out += T(150, 146, 'the wall · thirteen windows, one column lit', 9, '#5f6d80', 0.08);
    var lx = 150 + lit * 55 + 15;
    out += T(lx, 132, 'the match', 10, LIME, 0.06, 'middle');
    for (var s = 0; s < n0; s++) {
      var sx = x0 + s * (sw + gap);
      out += R(sx, y, sw, hh, '#0b1119', '#26313f', 1);
      out += T(sx + 12, y + 22, '0' + (s + 1), 8, '#39465a', 0.08);
      out += T(sx + 12, y + 44, parts[s][0], 14, '#e9eff7', -0.01);
      out += '<foreignObject x="' + (sx + 12) + '" y="' + (y + 52) + '" width="' + (sw - 24) + '" height="' + (hh - 58) + '">' +
        '<div xmlns="http://www.w3.org/1999/xhtml" class="fo">' + esc(parts[s][1]) + '</div></foreignObject>';
      if (s < n0 - 1) {
        out += L(sx + sw, y + hh / 2, sx + sw + gap - 4, y + hh / 2, '#2a3644', 1);
        out += '<path d="M ' + (sx + sw + gap - 4) + ' ' + (y + hh / 2) + ' l -5 -3 l 0 6 z" fill="#3d4b5e"/>';
      }
    }
    out += R(x0 - 116, y + 29, 100, 38, '#0b121b', '#26313f', 1);
    out += T(x0 - 66, y + 45, 'the query', 9, '#93a1b3', 0.08, 'middle');
    out += T(x0 - 66, y + 58, 'any spelling', 8, '#4b586b', 0.02, 'middle');
    out += L(x0 - 16, y + 48, x0 - 4, y + 48, '#2a3644', 1) + '<path d="M ' + (x0 - 4) + ' ' + (y + 48) + ' l -5 -3 l 0 6 z" fill="#3d4b5e"/>';
    var lastX = x0 + (n0 - 1) * (sw + gap) + sw / 2;
    out += '<path class="res-path" d="M ' + lastX + ' ' + y + ' L ' + lastX + ' 330 L ' + lx + ' 330 L ' + lx + ' 178" fill="none" stroke="' + LIME + '" stroke-width="1.6" opacity="0.6"/>';
    out += '<path d="M ' + lx + ' 174 l -3 6 l 6 0 z" fill="' + LIME + '"/>';
    out += T(lastX - 12, 322, 'the result', 9, '#7c8a9c', 0.06, 'end');
    out += T(150, 700, 'the hall · one query at a time', 9, '#3f4b5d', 0.08);
    return { svg: out, hub: [500, 500], vb: '110 118 780 622' };
  }

  /* ---------- the room: one lit room, bolted on ---------- */

  function planRoom(rooms) {
    var r = rooms[0], out = '';
    out += '<defs><radialGradient id="lamp"><stop offset="0%" stop-color="#ffcf94" stop-opacity="0.15"/>' +
      '<stop offset="100%" stop-color="#ffcf94" stop-opacity="0"/></radialGradient></defs>';
    out += R(250, 190, 500, 440, '#0d1016', '#3d3527', 1);
    out += R(262, 202, 476, 416, 'none', '#241f16', 1);
    for (var i = 0; i < 11; i++) out += L(266, 424 + i * 17, 734, 424 + i * 17, '#131110', 1);
    out += CIR(500, 400, 160, 'url(#lamp)', null, 0);
    out += CIR(500, 400, 26, 'none', '#3d3527', 1) + CIR(500, 400, 4, WARM, null, 0, 0.9);
    out += L(250, 340, 250, 400, '#0d1016', 3);
    out += L(250, 340, 250, 400, WARM, 2, null, 0.5);
    out += L(250, 370, 318, 370, '#3d3527', 1, '3 4');
    out += T(326, 366, 'the door to the player', 9, '#8b7a63', 0.04);
    out += T(500, 510, r.name, 15, WARM, -0.01, 'middle');
    out += T(500, 530, (r.caps || r.items || []).length + ' things · open', 9, '#8b7a63', 0.04, 'middle');
    return { svg: out, hub: [500, 400], vb: '240 180 520 460' };
  }

  /* ---------- the card: what is open ---------- */

  function itemsOf(b, room) {
    if (!room) return [];
    if (room.items) return room.items;
    var list = (b.id === 'kayan' ? C.kayan : C.vibe).features, out = [];
    (room.caps || []).forEach(function (nm) {
      for (var i = 0; i < list.length; i++) if (list[i][0] === nm) { out.push([list[i][0], list[i][1]]); return; }
    });
    return out;
  }
  function cardIndex(rooms, b) {
    var rows = rooms.map(function (r, i) {
      var n0 = (r.caps || r.items || []).length;
      return '<li><button type="button" data-room="' + i + '"><span class="ix-n mono">0' + (i + 1) + '</span>' +
        '<span class="ix-b"><b>' + esc(r.name) + '</b><i class="mono">' + n0 + ' things · ' + esc(r.note) + '</i></span></button></li>';
    }).join('');
    return '<p class="ic-kick mono">the plan</p><h2 class="ic-name">no room is open</h2>' +
      '<p class="ic-note">pick a room in the plan<span class="ic-alt">, or in the list at the left</span>.</p>' +
      '<ul class="ic-index">' + rows + '</ul>' +
      '<p class="ic-foot mono">the record is the building · the rooms sit on the corridor ring</p>';
  }
  function cardRoom(b, rooms, i, form) {
    var r = rooms[i], items = itemsOf(b, r), warm = !!r.warm;
    var kick = form === 'hall' ? 'the hall · open' : (rooms.length === 1 ? 'the room · open' : 'room 0' + (i + 1) + ' · open');
    var lis = items.map(function (it) {
      return '<li><span class="dot"></span><div><b>' + esc(it[0]) + '</b><p>' + esc(it[1]) + '</p></div></li>';
    }).join('');
    var shot = r.shot ? '<figure class="ic-shot"><img src="' + r.shot[0] + '" alt="' + esc(b.name + ', ' + r.shot[1]) +
      '" width="640" height="400"><figcaption class="mono">' + esc(r.shot[1]) + '</figcaption></figure>' : '';
    var thumb = r.shot ? '<figure class="ic-thumb"><img src="' + r.shot[0] + '" alt="' + esc(b.name + ', ' + r.shot[1]) +
      '" loading="lazy" width="640" height="400"><figcaption class="mono">' + esc(r.shot[1]) + '</figcaption></figure>' : '';
    var foot = form === 'hall' ? 'the wall is the result · the lane is how it is found'
      : (rooms.length > 1 ? items.length + ' things in this room · the other ' + word(rooms.length - 1) + ' are closed'
        : items.length + ' things in the room');
    return '<div class="ic-head"><div><p class="ic-kick mono">' + kick + '</p><h2 class="ic-name">' + esc(r.name) + '</h2>' +
      '<p class="ic-note">' + esc(r.note) + '</p></div>' + thumb + '</div><ul class="ic-items">' + lis + '</ul>' + shot +
      '<p class="ic-foot mono">' + foot + '</p>';
  }
  function word(n0) { return ['none', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'][n0] || n0; }

  /* ---------- the page ---------- */

  function formOf(b) {
    if (b.version) return 'hall';
    if (b.form === 'madyan') return 'court';
    if (b.form === 'kayan') return 'room';
    return 'record';
  }
  function roomsOf(b) {
    if (b.version) return [{ name: b.name.replace(/^madyan_|^vibe_/, ''), note: 'one hall, and the lane through it', items: C.parts[b.id] || (b.topics || []).map(function (t) { return [t, '']; }) }];
    return C.rooms[b.id] || [{ name: b.name, note: b.line, items: [[b.name, b.line]] }];
  }
  function kickerOf(b) {
    if (b.version) return b.district + ' district · package';
    if (b.id === 'vibe') return 'vibe district · the player';
    if (b.id === 'kayan') return 'inside vibe · the assistant';
    return 'madyan district · the app';
  }
  function verOf(b) {
    if (b.version) return 'v' + b.version + ' · MIT · verified publisher mr-j.work.gd';
    if (b.id === 'kayan') return 'not released · ships inside VIBE';
    if (b.id === 'madyan') return 'not released · arabic first';
    return 'not released · all platforms';
  }
  function sideNoteOf(b) {
    if (b.id === 'vibe') return 'the lit room on its side is Kayan';
    if (b.id === 'kayan') return 'the lit room inside the player';
    if (b.id === 'madyan') return 'nine houses round the dome';
    return 'the lit building on the plan';
  }
  function capOf(b, form) {
    if (form === 'court') return 'a dome, an open court, and four rooms round it';
    if (form === 'hall') return 'one hall, a wall of windows, and the lane through it';
    if (form === 'room') return 'one warm room, bolted onto the player';
    return 'rooms round the platter, one open at a time';
  }
  function nearbyOf(b) {
    var list = C.buildings.filter(function (o) {
      return o.district === b.district && o.id !== b.id && (o.id === 'vibe' || o.id === 'madyan' || o.version);
    });
    var out = list.slice(0, 4).map(function (o) { return '<a href="#/building/' + o.id + '">' + esc(o.name) + '</a>'; }).join('');
    if (list.length > 4) out += '<a href="#/">and ' + (list.length - 4) + ' more</a>';
    return out;
  }

  function page(b) {
    var form = formOf(b), rooms = roomsOf(b);
    var plan = form === 'record' ? planRecord(rooms) : form === 'court' ? planCourt(rooms)
      : form === 'hall' ? planHall(rooms[0].items) : planRoom(rooms);
    var svg = '<svg class="int-svg" font-size="10" viewBox="' + plan.vb + '" preserveAspectRatio="xMidYMid meet" role="group" aria-label="plan of ' +
      esc(b.name) + '">' + plan.svg + '</svg>';
    var nav = rooms.map(function (r, i) {
      return '<li><button type="button" data-room="' + i + '" aria-pressed="false"><span class="rn mono">0' + (i + 1) +
        '</span><b>' + esc(r.name) + '</b><i class="mono">' + (r.caps || r.items || []).length + '</i></button></li>';
    }).join('');
    var h1 = esc(b.name).replace('_', '_<wbr>') + (b.id === 'kayan' ? ' <span class="ar" lang="ar" dir="rtl">كيان</span>' : '');
    return '<article class="page page-int" tabindex="-1" aria-labelledby="page-h">' +
      '<div class="page-top"><a class="back" href="#/"><span aria-hidden="true">←</span> back to the town</a>' +
      '<span class="url mono">mr-j.work.gd/#/building/' + esc(b.id) + '</span></div>' +
      '<div class="int-grid"><aside class="int-side">' +
      '<p class="kicker mono">' + esc(kickerOf(b)) + '</p>' +
      '<h1 id="page-h" class="' + (b.version ? 'is-long' : '') + '">' + h1 + '</h1>' +
      '<p class="ver mono">' + esc(verOf(b)) + '</p>' +
      '<p class="lede">' + esc(b.line) + '</p>' +
      '<p class="hint mono">the shape: ' + esc(C.formNotes[b.id] || '') + '</p>' +
      '<p class="rooms-label mono">' + (b.version ? 'the parts' : 'the rooms') + '</p>' +
      '<ul class="rooms-nav">' + nav + '</ul>' +
      '<div class="side-here"><p class="side-label mono">you are here</p>' +
      (window.TOWNPLAN ? window.TOWNPLAN(b.id) : '') +
      '<p class="side-note mono">' + esc(sideNoteOf(b)) + '</p></div>' +
      '</aside><div class="int-main" data-form="' + form + '">' +
      '<div class="int-plan">' + svg + '</div>' +
      '<aside class="int-card" aria-live="polite">' + cardRoom(b, rooms, 0, form) + '</aside>' +
      '<p class="int-cap mono"><span>' + esc(capOf(b, form)) + '</span><span class="cap-near">also in the ' +
      esc(b.district) + ' district: ' + nearbyOf(b) + '</span></p>' +
      '</div></div></article>';
  }

  /* ---------- wiring: one open at a time, hover, focus, the spindle ---------- */

  function wire(root, b) {
    var form = formOf(b), rooms = roomsOf(b);
    var seg = (location.hash.split('/')[3] || '');
    var state = { open: 0, hover: -1 };
    if (seg === 'closed') state.open = -1;
    else if (/^[1-9]$/.test(seg) && +seg <= rooms.length) state.open = +seg - 1;
    var card = root.querySelector('.int-card');
    var planEl = root.querySelector('.int-plan');

    function sizeCard(n) {
      card.classList.toggle('is-wide', n > 6);
      requestAnimationFrame(function () {
        card.classList.toggle('has-more', card.scrollHeight > card.clientHeight + 2);
      });
    }
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    card.innerHTML = state.open < 0 ? cardIndex(rooms, b) : cardRoom(b, rooms, state.open, form);
    sizeCard(state.open < 0 ? 0 : itemsOf(b, rooms[state.open]).length);

    /* a data-room index is only good while the plan it came from is the plan
       on screen: a part left over from the route before this one can still fire
       a hover, and its index belongs to that building's rooms, not these. */
    function roomAt(i) { return (i >= 0 && i < rooms.length) ? rooms[i] : null; }
    function hubText() {
      var t = root.querySelector('.hub-t');
      if (!t) return;
      var r = roomAt(state.hover);
      t.textContent = r ? r.name : 'the spindle';
    }
    function paint() {
      Array.prototype.forEach.call(root.querySelectorAll('[data-room]'), function (el) {
        var i = +el.getAttribute('data-room');
        if (!roomAt(i)) return;
        el.classList.toggle('is-open', i === state.open);
        el.classList.toggle('is-hover', i === state.hover && i !== state.open);
        if (el.tagName === 'BUTTON') el.setAttribute('aria-pressed', i === state.open ? 'true' : 'false');
      });
      hubText();
    }
    function setOpen(i) {
      if (!roomAt(i)) return;
      if (i === state.open && rooms.length > 1) i = -1;
      state.open = i;
      card.innerHTML = i < 0 ? cardIndex(rooms, b) : cardRoom(b, rooms, i, form);
      sizeCard(i < 0 ? 0 : itemsOf(b, rooms[i]).length);
      if (window.history && history.replaceState) {
        history.replaceState(null, '', '#/building/' + b.id + (i < 0 ? '/closed' : '/' + (i + 1)));
      }
      paint();
    }
    function turn() {
      if (reduce || planEl.classList.contains('is-playing')) return;
      planEl.classList.add('is-playing');
      var s = root.querySelector('.hub-s');
      if (s) s.textContent = 'the record turns';
      window.setTimeout(function () {
        planEl.classList.remove('is-playing');
        var s2 = root.querySelector('.hub-s');
        if (s2) s2.textContent = 'turn it';
      }, 9000);
    }

    root.addEventListener('click', function (e) {
      var t = e.target.closest && e.target.closest('[data-room]');
      if (t && root.contains(t)) { setOpen(+t.getAttribute('data-room')); return; }
      if (e.target.closest && e.target.closest('.hub-hit')) turn();
    });
    root.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' && e.key !== ' ' && e.key !== 'Spacebar') return;
      var t = e.target.closest && e.target.closest('[data-room]');
      if (t && root.contains(t)) { e.preventDefault(); setOpen(+t.getAttribute('data-room')); }
    });
    function hoverOn(e) {
      var t = e.target.closest && e.target.closest('.rm');
      if (!t || !root.contains(t)) return;
      var i = +t.getAttribute('data-room');
      state.hover = roomAt(i) ? i : -1;
      paint();
    }
    function hoverOff(e) {
      var t = e.target.closest && e.target.closest('.rm');
      if (!t) return;
      state.hover = -1;
      paint();
    }
    root.addEventListener('mouseover', hoverOn);
    root.addEventListener('mouseout', hoverOff);
    root.addEventListener('focusin', hoverOn);
    root.addEventListener('focusout', hoverOff);
    paint();
  }

  window.INTERIOR = { page: page, wire: wire };
})();
