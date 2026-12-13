/* ============================================================
   town.js — Mohamed's town, drawn in three.js.

   Seventeen buildings. Each one is built by hand from boxes,
   cylinders and roofs so its shape says what is inside it:
   a record on its face for the player, a queue of crates at the
   door of the limiter, 114 windows for the surah index.

   Two districts either side of one street: VIBE to the north,
   MADYAN to the south. Kayan is a lit room bolted onto the player,
   because it ships inside it.

   The camera orbits the town all the way round. Drag to turn it,
   click a building to open its page. Nothing here is loaded until
   the first paint is done.
   ============================================================ */
(function () {
  'use strict';

  var CITY = window.CITY;
  var BASE = 0.24;              // buildings stand on the district plates
  var THREE = null;             // filled in by init()

  var PAL = {
    bg: 0x070b13, ground: 0x090e16, plate: 0x101824, plateTop: 0x141d2b,
    road: 0x0b111a, curb: 0x22303f,
    body: 0x151e2b, body2: 0x1a2432, roof: 0x202c3c, trim: 0x2b3a4d,
    lime: 0xc9f24d, warm: 0xffcf94, cool: 0x8ad6ff, dim: 0x1b2432,
    stone: 0x1b2534, stone2: 0x242f3f, water: 0x0a1722, waterLit: 0x123047,
    park: 0x0d1712
  };

  /* ---------- small geometry helpers ---------- */

  function box(g, w, h, d, x, y, z, mat, ry) {
    var m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y + h / 2, z);
    if (ry) m.rotation.y = ry;
    g.add(m); return m;
  }
  function put(g, geo, mat, x, y, z) {
    var m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    g.add(m); return m;
  }
  function cyl(g, rt, rb, h, seg, x, y, z, mat) {
    var m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
    m.position.set(x, y + h / 2, z);
    g.add(m); return m;
  }
  function torus(r, t, arc) {
    return new THREE.TorusGeometry(r, t, 6, 30, arc || Math.PI * 2);
  }
  function prismGeo(w, h, d) {          // gable roof, ridge along z
    var hw = w / 2, hd = d / 2;
    var v = [-hw, 0, -hd, hw, 0, -hd, 0, h, -hd, -hw, 0, hd, hw, 0, hd, 0, h, hd];
    var idx = [0, 2, 1, 3, 4, 5, 0, 1, 4, 0, 4, 3, 0, 3, 5, 0, 5, 2, 1, 2, 5, 1, 5, 4];
    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
    geo.setIndex(idx); geo.computeVertexNormals(); return geo;
  }
  function gable(g, w, h, d, x, y, z, mat) {
    return put(g, prismGeo(w, h, d), mat, x, y, z);
  }

  /* ---------- windows: one instanced mesh for the whole town ---------- */

  var WIN = [], _o = null, CUR = { gm: null };

  function win(x, y, z, w, h, d, ry, color) {
    _o.position.set(x, y, z);
    _o.rotation.set(0, ry || 0, 0);
    _o.scale.set(w, h, d);
    _o.updateMatrix();
    WIN.push({ m: _o.matrix.clone().premultiply(CUR.gm), c: new THREE.Color(color) });
  }
  // a grid of windows on one facade. face: 'z+','z-','x+','x-'
  function grid(face, x, y, z, w, h, cols, rows, ww, wh, fn) {
    var gx = (w - cols * ww) / (cols + 1), gy = (h - rows * wh) / (rows + 1);
    for (var r = 0; r < rows; r++) {
      for (var c = 0; c < cols; c++) {
        var lx = -w / 2 + gx + ww / 2 + c * (ww + gx);
        var ly = y + gy + wh / 2 + r * (wh + gy);
        var col = fn ? fn(c, r) : PAL.dim;
        if (!col) continue;
        if (face === 'z+') win(x + lx, ly, z + 0.05, ww, wh, 0.1, 0, col);
        else if (face === 'z-') win(x + lx, ly, z - 0.05, ww, wh, 0.1, 0, col);
        else if (face === 'x+') win(x + 0.05, ly, z + lx, 0.1, wh, ww, 0, col);
        else win(x - 0.05, ly, z + lx, 0.1, wh, ww, 0, col);
      }
    }
  }
  function lights(g, n, r, y0, y1, len, ww, hh) {   // slit windows round a cylinder
    for (var i = 0; i < n; i++) {
      var a = (i / n) * Math.PI * 2;
      win(Math.sin(a) * r, y0, Math.cos(a) * r, ww, hh, 0.1, a, i % 3 ? PAL.dim : PAL.warm);
    }
  }

  /* ---------- the seventeen forms ---------- */

  var FORMS = {};

  FORMS.vibe = function (g, M) {
    box(g, 7.6, 0.5, 6.6, 0, 0, 0, M.trim);                  // plinth
    cyl(g, 2.9, 3.1, 7.0, 30, 0, 0.5, 0, M.body);            // the tower
    // a record stood on its face
    var disc = put(g, new THREE.CylinderGeometry(2.35, 2.35, 0.24, 40), M.body2, 0, 3.6, 2.9);
    disc.rotation.x = Math.PI / 2;
    put(g, torus(1.75, 0.045), M.trim, 0, 3.6, 3.05);
    put(g, torus(1.15, 0.04), M.trim, 0, 3.6, 3.06);
    win(0, 3.6, 3.1, 0.36, 0.36, 0.06, 0, PAL.lime);          // the spindle
    // lit windows round the tower, two bands
    for (var b = 0; b < 2; b++) {
      for (var i = 0; i < 14; i++) {
        var a = (i / 14) * Math.PI * 2;
        if (Math.abs(a) < 0.35) continue;                     // leave the record clear
        win(Math.sin(a) * 3.02, 1.9 + b * 3.0, Math.cos(a) * 3.02, 0.34, 1.5, 0.1, a,
          (i * 7 + b * 3) % 5 === 0 ? PAL.warm : PAL.dim);
      }
    }
    cyl(g, 1.55, 1.75, 0.9, 26, 0, 7.5, 0, M.roof);           // turntable cap
    put(g, torus(1.6, 0.07), M.trim, 0, 8.4, 0);
    win(0, 8.44, 0, 2.9, 0.09, 2.9, 0, PAL.lime);             // lit rim
    cyl(g, 0.07, 0.07, 1.5, 6, 0, 8.5, 0, M.trim);
    win(0, 10.0, 0, 0.22, 0.22, 0.22, 0, PAL.lime);
  };

  FORMS.kayan = function (g, M) {
    box(g, 1.5, 1.0, 1.2, -2.05, 1.5, 0.2, M.trim);           // the bridge into the player
    box(g, 3.0, 2.9, 2.9, 0, 0, 0, M.body2);                  // the lit room
    box(g, 3.4, 0.22, 3.3, 0, 2.9, 0, M.roof);
    ['z+', 'z-', 'x+', 'x-'].forEach(function (f) {
      if (f === 'z+') grid('z+', 0, 0.55, 1.45, 2.5, 1.8, 2, 1, 1.0, 1.5, function () { return PAL.lime; });
      if (f === 'z-') grid('z-', 0, 0.55, -1.45, 2.5, 1.8, 2, 1, 1.0, 1.5, function () { return PAL.warm; });
      if (f === 'x+') grid('x+', 1.5, 0.55, 0, 2.4, 1.8, 2, 1, 0.9, 1.5, function () { return PAL.lime; });
      if (f === 'x-') grid('x-', -1.5, 0.55, 0, 2.4, 1.8, 2, 1, 0.9, 1.5, function () { return PAL.warm; });
    });
    cyl(g, 0.05, 0.05, 0.9, 5, 1.0, 3.1, -1.0, M.trim);
    win(1.0, 4.1, -1.0, 0.18, 0.18, 0.18, 0, PAL.lime);
  };

  FORMS.analysis = function (g, M) {                          // roof bars set to the tempo
    box(g, 5.4, 2.4, 4.0, 0, 0, 0, M.body);
    box(g, 5.6, 0.18, 4.2, 0, 2.4, 0, M.roof);
    var bars = [1.3, 2.1, 3.0, 1.7, 2.6, 3.5, 2.2, 1.4, 2.7];
    for (var i = 0; i < bars.length; i++) {
      box(g, 0.4, bars[i], 3.2, -2.2 + i * 0.55, 2.58, 0, i % 3 === 1 ? M.roof : M.body2);
      win(-2.2 + i * 0.55, 2.58 + bars[i] - 0.16, 1.62, 0.34, 0.14, 0.1, 0, i === 5 ? PAL.lime : PAL.warm);
    }
    grid('z+', 0, 0.4, 2.02, 4.2, 1.5, 4, 1, 0.6, 1.0, function (c) { return c === 2 ? PAL.lime : PAL.dim; });
    win(0, 0.02, 2.03, 1.4, 0.06, 0.1, 0, PAL.warm);
  };

  FORMS.ipc = function (g, M) {                               // two blocks, one pipe
    box(g, 2.3, 3.4, 3.0, -1.65, 0, 0, M.body);
    box(g, 2.3, 2.4, 3.0, 1.65, 0, 0, M.body2);
    box(g, 2.5, 0.16, 3.2, -1.65, 3.4, 0, M.roof);
    box(g, 2.5, 0.16, 3.2, 1.65, 2.4, 0, M.roof);
    var pipe = put(g, new THREE.CylinderGeometry(0.15, 0.15, 1.2, 12), M.trim, 0, 2.2, 0);
    pipe.rotation.z = Math.PI / 2;
    win(0, 2.2, 0, 1.1, 0.12, 0.12, 0, PAL.lime);
    box(g, 0.5, 0.5, 0.5, -0.75, 1.95, 0, M.trim);
    box(g, 0.5, 0.5, 0.5, 0.75, 1.95, 0, M.trim);
    grid('z+', -1.65, 0.6, 1.52, 1.7, 2.2, 2, 2, 0.4, 0.5, function (c, r) { return r === 1 ? PAL.warm : PAL.dim; });
    grid('z+', 1.65, 0.5, 1.52, 1.7, 1.4, 2, 1, 0.4, 0.6, function () { return PAL.dim; });
  };

  FORMS.limiter = function (g, M) {                           // stack of floors, queue at the door
    box(g, 5.6, 1.3, 4.2, 0, 0, 0, M.body);
    box(g, 4.0, 1.0, 3.2, 0, 1.3, 0, M.body2);
    box(g, 2.9, 0.9, 2.5, 0, 2.3, 0, M.body);
    box(g, 1.9, 0.8, 1.8, 0, 3.2, 0, M.body2);
    box(g, 2.1, 0.14, 2.0, 0, 4.0, 0, M.roof);
    for (var i = 0; i < 5; i++) {                             // the queue
      box(g, 0.5, 0.5, 0.5, -1.5 + i * 0.75, 0, 2.55, M.trim);
      win(-1.5 + i * 0.75, 0.36, 2.81, 0.3, 0.08, 0.06, 0, i === 0 ? PAL.lime : PAL.dim);
    }
    win(0, 0.02, 2.12, 1.5, 0.1, 0.06, 0, PAL.lime);          // the strip over the door
    grid('z+', 0, 0.45, 2.12, 4.6, 0.6, 5, 1, 0.4, 0.3, function (c) { return c === 3 ? PAL.warm : PAL.dim; });
    grid('z+', 0, 1.45, 1.62, 3.2, 0.5, 3, 1, 0.4, 0.3, function () { return PAL.dim; });
  };

  FORMS.downloader = function (g, M) {                        // the file arriving in segments
    box(g, 5.8, 2.2, 3.2, 0, 0, 0, M.body);
    for (var i = 0; i < 3; i++) {
      var seg = put(g, prismGeo(1.9, 0.95, 3.3), M.roof, -1.93 + i * 1.93, 2.2, 0);
      seg.material = i === 1 ? M.body2 : M.roof;
    }
    for (var s = 0; s < 6; s++) {                             // the spine of chunks
      box(g, 0.46, 0.2, 0.46, -2.0 + s * 0.8, 3.15, 0, M.trim);
      win(-2.0 + s * 0.8, 3.36, 0, 0.3, 0.05, 0.3, 0, s < 4 ? PAL.lime : PAL.dim);
    }
    box(g, 2.0, 0.55, 0.4, 0.4, 1.0, 1.75, M.trim);           // conveyor
    for (var c = 0; c < 4; c++) win(-0.3 + c * 0.55, 1.06, 1.96, 0.4, 0.4, 0.08, 0, PAL.warm);
    win(-1.9, 0.02, 1.62, 1.5, 1.5, 0.08, 0, PAL.lime);       // the bay door
    grid('z+', 1.4, 0.4, 1.62, 2.0, 1.0, 2, 1, 0.6, 0.5, function () { return PAL.dim; });
  };

  FORMS.shortcut = function (g, M) {                          // one key, held up
    box(g, 2.0, 5.4, 2.0, 0, 0, 0, M.body);
    box(g, 2.2, 0.16, 2.2, 0, 5.4, 0, M.roof);
    box(g, 1.3, 0.45, 1.3, 0, 5.56, 0, M.trim);               // the stem
    box(g, 2.9, 0.8, 2.9, 0, 6.0, 0, M.body2);                // the keycap
    win(0, 6.81, 0, 2.3, 0.06, 2.3, 0, PAL.lime);
    box(g, 2.0, 0.12, 2.0, 0, 6.83, 0, M.roof);
    win(0, 0.6, 1.02, 0.28, 3.6, 0.08, 0, PAL.warm);
    win(0, 0.02, -1.02, 0.9, 0.9, 0.08, 0, PAL.dim);
  };

  FORMS.markdown = function (g, M) {                          // lines of text, some right to left
    var rows = [
      [-0.45, 4.5], [0.35, 3.9], [-0.2, 4.7], [0.55, 3.6], [0, 4.2], [0.25, 3.4], [-0.35, 2.6]
    ];
    for (var i = 0; i < rows.length; i++) {
      var y = i * 0.63;
      box(g, rows[i][1], 0.55, 3.0, rows[i][0], y, 0, i % 2 ? M.body2 : M.body);
      win(rows[i][0] + (rows[i][0] > 0 ? rows[i][1] / 2 - 0.3 : -rows[i][1] / 2 + 0.3), y + 0.27, 1.53,
        0.5, 0.18, 0.06, 0, i === 2 || i === 5 ? PAL.lime : PAL.dim);
    }
  };

  FORMS.madyan = function (g, M) {                            // a dome with an open court
    box(g, 7.6, 0.35, 7.2, 0, 0, 0, M.trim);
    cyl(g, 3.7, 3.95, 3.1, 8, 0, 0.35, 0, M.body);
    cyl(g, 2.95, 2.95, 0.5, 18, 0, 3.45, 0, M.roof);
    put(g, new THREE.SphereGeometry(3.0, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), M.body2, 0, 3.95, 0);
    cyl(g, 0.1, 0.1, 1.1, 6, 0, 6.85, 0, M.trim);
    put(g, new THREE.SphereGeometry(0.3, 10, 8), M.trim, 0, 8.05, 0);
    win(0, 8.05, 0, 0.34, 0.34, 0.34, 0, PAL.lime);
    for (var i = 0; i < 8; i++) {                             // the arcade round the drum
      var a = (i / 8) * Math.PI * 2 + 0.39;
      if (Math.abs(Math.sin(a)) < 0.2 && Math.cos(a) > 0) continue;
      win(Math.sin(a) * 3.85, 1.1, Math.cos(a) * 3.85, 0.7, 1.6, 0.12, a, i % 3 ? PAL.warm : PAL.dim);
    }
    win(0, 0.35, 3.98, 2.0, 2.7, 0.1, 0, PAL.lime);           // the door
    box(g, 0.35, 3.0, 0.3, -1.15, 0.35, 4.0, M.trim);
    box(g, 0.35, 3.0, 0.3, 1.15, 0.35, 4.0, M.trim);
    cyl(g, 0.52, 0.64, 7.2, 10, -3.5, 0, 2.1, M.body2);       // the minaret
    cyl(g, 0.72, 0.72, 0.22, 10, -3.5, 7.2, 2.1, M.roof);
    put(g, new THREE.SphereGeometry(0.5, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2), M.roof, -3.5, 7.4, 2.1);
    win(-3.5, 7.5, 2.1, 0.2, 0.5, 0.2, 0, PAL.lime);
    win(-3.5, 5.4, 2.1, 0.24, 0.6, 0.24, 0, PAL.warm);
    box(g, 5.6, 1.5, 0.4, 0, 0, 4.5, M.trim);                 // the court wall
    box(g, 0.4, 1.5, 2.2, -2.6, 0, 3.4, M.trim);
    box(g, 0.4, 1.5, 2.2, 2.6, 0, 3.4, M.trim);
    for (var w = 0; w < 5; w++) win(-2.0 + w * 1.0, 0.55, 4.72, 0.5, 0.6, 0.06, 0, PAL.dim);
  };

  FORMS.search = function (g, M) {                            // a wall of windows, one column lit
    box(g, 5.0, 3.6, 3.6, 0, 0, 0, M.body);
    box(g, 5.3, 0.22, 3.9, 0, 3.6, 0, M.roof);
    box(g, 4.6, 0.18, 3.4, 0, 3.82, 0, M.body2);
    grid('z+', 0, 0.35, 1.82, 4.2, 2.9, 7, 5, 0.36, 0.34, function (c, r) {
      if (c === 3 && r < 3) return PAL.lime;                  // the match
      return (c + r * 3) % 11 === 0 ? PAL.warm : PAL.dim;
    });
    grid('x+', 2.52, 0.4, 0, 2.9, 2.6, 5, 4, 0.34, 0.32, function (c, r) { return (c + r) % 5 === 0 ? PAL.dim : 0; });
    win(0, 0.02, 1.83, 1.3, 0.07, 0.06, 0, PAL.warm);
  };

  FORMS.structure = function (g, M) {                         // 114 windows, one per surah
    box(g, 5.4, 1.9, 4.4, 0, 0, 0, M.body);
    box(g, 4.8, 2.3, 3.9, 0, 1.9, 0, M.body2);
    box(g, 5.0, 0.18, 4.1, 0, 4.2, 0, M.roof);
    grid('z+', 0, 2.0, 1.97, 4.3, 1.9, 19, 6, 0.15, 0.17, function (c, r) {
      return (c === 4 && r === 5) || (c === 11 && r === 2) ? PAL.lime : 0x2b3a1c;
    });
    for (var b = 0; b < 3; b++) win(0, 0.35 + b * 0.5, 2.22, 4.2, 0.1, 0.06, 0, b === 1 ? PAL.lime : PAL.dim);
    win(0, 0.02, 2.22, 1.6, 0.06, 0.06, 0, PAL.warm);
  };

  FORMS.qf = function (g, M) {                                // two doors, one round the back
    box(g, 4.6, 3.2, 3.6, 0, 0, 0, M.body);
    box(g, 4.9, 0.2, 3.9, 0, 3.2, 0, M.roof);
    win(-0.9, 0.02, 1.82, 1.7, 2.5, 0.08, 0, PAL.lime);       // the front door
    box(g, 0.28, 2.8, 0.24, -1.85, 0.02, 1.86, M.trim);
    box(g, 0.28, 2.8, 0.24, 0.05, 0.02, 1.86, M.trim);
    win(1.35, 0.02, 1.82, 0.95, 1.55, 0.08, 0, PAL.warm);     // the way round the back
    cyl(g, 1.05, 1.05, 4.4, 16, 1.5, 0, -1.4, M.body2);       // the cache
    cyl(g, 1.25, 1.25, 0.22, 16, 1.5, 4.4, -1.4, M.roof);
    put(g, torus(1.1, 0.05), M.trim, 1.5, 1.3, -1.4);
    put(g, torus(1.1, 0.05), M.trim, 1.5, 2.4, -1.4);
    put(g, torus(1.1, 0.05), M.trim, 1.5, 3.5, -1.4);
    win(1.5, 4.55, -1.4, 1.7, 0.1, 1.7, 0, PAL.lime);
    grid('z+', 0, 3.0, 1.82, 4.0, 0.4, 4, 1, 0.5, 0.18, function () { return PAL.dim; });
  };

  FORMS.normalize = function (g, M) {                         // the outer layer lifted off
    box(g, 3.2, 3.2, 3.2, 0, 0, 0, M.body2);
    var ox = 0.3, oy = 3.3, s = 4.0, t = 0.16, h = s / 2;
    [-h, h].forEach(function (cx) {                           // the cage, lifted off the core
      [-h, h].forEach(function (cz) { box(g, t, s, t, ox + cx, oy - h, cz, M.trim); });
    });
    [-h, h].forEach(function (cz) {
      box(g, s, t, t, ox, oy - h, cz, M.trim);
      box(g, s, t, t, ox, oy + h, cz, M.trim);
    });
    [-h, h].forEach(function (cx) {
      box(g, t, t, s, ox + cx, oy - h, 0, M.trim);
      box(g, t, t, s, ox + cx, oy + h, 0, M.trim);
    });
    grid('z+', 0, 0.4, 1.62, 2.4, 2.2, 3, 3, 0.4, 0.4, function (c, r) {
      if (c === 1 && r === 2) return 0;                       // the mark that was folded away
      return (c + r) % 2 ? PAL.dim : PAL.warm;
    });
    win(0, 0.02, 1.63, 1.1, 0.06, 0.06, 0, PAL.lime);
  };

  FORMS.hijri = function (g, M) {                             // a month of windows, a crescent
    box(g, 4.9, 2.7, 3.7, 0, 0, 0, M.body);
    box(g, 5.2, 0.18, 4.0, 0, 2.7, 0, M.roof);
    box(g, 5.2, 0.4, 0.2, 0, 2.88, 1.9, M.body2);
    box(g, 5.2, 0.4, 0.2, 0, 2.88, -1.9, M.body2);
    box(g, 0.2, 0.4, 4.0, 2.5, 2.88, 0, M.body2);
    box(g, 0.2, 0.4, 4.0, -2.5, 2.88, 0, M.body2);
    grid('z+', 0, 0.35, 1.87, 4.2, 2.1, 7, 4, 0.42, 0.32, function (c, r) {
      return (c === 0 && r === 3) ? PAL.lime : ((c + r) % 6 === 0 ? PAL.warm : PAL.dim);
    });
    var cr = put(g, torus(0.85, 0.14, Math.PI * 1.15), M.trim, 0, 4.0, 0.4);
    cr.rotation.z = -0.5;
    var cr2 = put(g, torus(0.85, 0.05, Math.PI * 1.15), M.trim, 0, 4.0, 0.5);
    cr2.rotation.z = -0.5;
    win(0, 4.0, 0.45, 0.9, 0.9, 0.06, 0, PAL.lime);
    win(0, 0.02, 1.88, 1.4, 0.06, 0.06, 0, PAL.warm);
  };

  FORMS.connectivity = function (g, M) {                      // a mast, two lamps that disagree
    box(g, 3.7, 2.8, 3.3, 0, 0, 0, M.body);
    box(g, 4.0, 0.18, 3.6, 0, 2.8, 0, M.roof);
    cyl(g, 0.07, 0.1, 5.4, 6, -1.1, 2.8, -1.1, M.trim);
    for (var i = 0; i < 3; i++) {
      var bar = box(g, 0.9, 0.06, 0.06, -1.1, 5.0 + i * 1.0, -1.1, M.trim);
      bar.rotation.y = i * 0.7;
      win(-1.1, 5.1 + i * 1.0, -1.1, 0.16, 0.16, 0.16, 0, i === 2 ? PAL.lime : PAL.dim);
    }
    win(0.6, 1.85, 1.67, 0.6, 0.6, 0.1, 0, PAL.lime);         // online
    box(g, 0.6, 0.6, 0.12, 0.6, 0.9, 1.67, M.trim);           // offline
    win(0.6, 0.9, 1.75, 0.5, 0.5, 0.06, 0, 0x101822);
    win(0, 0.02, 1.67, 1.2, 0.06, 0.06, 0, PAL.warm);
    grid('x-', -1.87, 0.5, 0, 2.2, 1.6, 2, 2, 0.5, 0.4, function () { return PAL.dim; });
  };

  FORMS.notifications = function (g, M) {                     // a badge on the roof, rows on the wall
    box(g, 3.7, 3.0, 3.0, 0, 0, 0, M.body);
    box(g, 4.0, 0.18, 3.3, 0, 3.0, 0, M.roof);
    box(g, 1.05, 1.05, 1.05, 1.15, 3.18, 0.75, M.body2);      // the badge
    win(1.15, 3.18, 1.29, 0.85, 0.85, 0.06, 0, PAL.lime);
    win(1.15, 4.24, 0.75, 0.85, 0.06, 0.85, 0, PAL.lime);
    for (var i = 0; i < 5; i++) {                             // the rows
      box(g, 2.0, 0.3, 0.1, -0.55, 0.6 + i * 0.46, 1.53, M.trim);
      win(-0.55, 0.6 + i * 0.46, 1.6, 1.7, 0.2, 0.05, 0, i === 4 ? PAL.lime : PAL.dim);
    }
    win(0, 0.02, 1.52, 1.0, 0.06, 0.06, 0, PAL.warm);
  };

  FORMS.banner = function (g, M) {                            // a banner, and the chip it folds into
    box(g, 5.4, 1.9, 2.9, 0, 0, 0, M.body);
    box(g, 5.7, 0.18, 3.2, 0, 1.9, 0, M.roof);
    win(0, 1.0, 1.47, 4.9, 0.68, 0.08, 0, PAL.lime);          // the banner
    grid('z+', 0, 0.3, 1.47, 4.6, 0.6, 6, 1, 0.4, 0.3, function () { return PAL.dim; });
    box(g, 0.98, 0.98, 0.98, 3.6, 0, 1.3, M.body2);           // the chip it folds into
    win(3.6, 0.12, 1.8, 0.8, 0.74, 0.06, 0, PAL.lime);
    win(3.6, 0.98, 1.3, 0.8, 0.06, 0.8, 0, PAL.warm);
  };

  FORMS.reveal = function (g, M) {                            // a circle opening out of the corner
    box(g, 4.3, 3.2, 3.4, 0, 0, 0, M.body);
    box(g, 4.6, 0.2, 3.7, 0, 3.2, 0, M.roof);
    var disc = put(g, new THREE.CylinderGeometry(1.35, 1.35, 0.2, 28), M.body2, -0.85, 1.7, 1.72);
    disc.rotation.x = Math.PI / 2;
    win(-0.85, 1.7, 1.84, 2.5, 2.5, 0.06, 0, PAL.lime);
    put(g, torus(1.42, 0.07), M.trim, -0.85, 1.7, 1.86);
    put(g, torus(2.0, 0.035), M.trim, -0.85, 1.7, 1.8);
    win(1.5, 0.6, 1.72, 0.7, 1.6, 0.06, 0, PAL.warm);
    win(0, 0.02, 1.72, 0.9, 0.06, 0.06, 0, PAL.dim);
  };

  /* ---------- the world ---------- */

  var scene, camera, renderer, root, host, canvas;
  var pickables = [], built = [];
  var raycaster, ndc, raf = 0, running = false, lastT = 0;
  var reduced = false, paused = false, hovered = null;
  var cam = { az: 0.55, el: 0.62, dist: 70, target: null };
  var vel = { az: 0, el: 0 }, idle = 0, pr = 1, mobileCap = 1.75;

  function lam(c) { return new THREE.MeshLambertMaterial({ color: c }); }
  var EDGE_MAT = null;

  function plate(x1, x2, z1, z2) {
    var w = x2 - x1, d = z2 - z1, cx = (x1 + x2) / 2, cz = (z1 + z2) / 2;
    var m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.24, d), lam(PAL.plate));
    m.position.set(cx, 0.12, cz); root.add(m);
    var top = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.5, d - 0.5), lam(PAL.plateTop));
    top.rotation.x = -Math.PI / 2; top.position.set(cx, 0.243, cz); root.add(top);
  }
  function strip(x1, x2, z1, z2, y, color) {
    var m = new THREE.Mesh(new THREE.PlaneGeometry(x2 - x1, z2 - z1), lam(color));
    m.rotation.x = -Math.PI / 2;
    m.position.set((x1 + x2) / 2, y, (z1 + z2) / 2);
    root.add(m); return m;
  }

  /* ---------- the water ------------------------------------------------
     A flat dark strip does not read as water, it reads as a hole in the
     frame. What reads as water in one look is: a surface bluer and a
     little deeper than the stone, thin light lying along it, and the
     lamps above coming back as columns broken by the swell. So the
     reflections are not stripes - they are stacks of soft blobs that
     break apart as the surface moves, which is what a reflection on
     water actually does. Every additive thing here stays dimmer than the
     buildings: his seventeen are still the only lit thing. */
  var SEA = null, SEA_AMP = 0.100, SEA_BASE = 0x0f2233;
  var SEA_TMP = null;

  /* the swell stays shallow on purpose. The surface sits at 0.13 and the
     ground plane is at 0, so a deep trough punched through the water and
     the near-black ground showed up as black blobs drifting on it. Keep
     the trough above the ground and the water reads as one surface. */
  function seaH(x, z, t) {
    return 0.044 * Math.sin(x * 0.52 + t * 1.60)
         + 0.032 * Math.sin(z * 0.44 - t * 1.35)
         + 0.020 * Math.sin((x + z) * 0.83 + t * 2.10);
  }

  function waterfront(lampSpots) {
    var X1 = -70, X2 = 70, Z1 = 28.2, Z2 = 64, ZC = (Z1 + Z2) / 2, Y = 0.13;

    /* the quay wall: the water has to meet an edge, not the ground */
    box(root, X2 - X1, 0.30, 0.24, 0, 0, 28.12, lam(PAL.stone));
    put(root, new THREE.BoxGeometry(X2 - X1, 0.05, 0.30), lam(0x35485e), 0, 0.30, 28.12);

    /* the surface: one colour, and a swell that only shades it */
    var geo = new THREE.PlaneGeometry(X2 - X1, Z2 - Z1, 96, 28);
    /* unlit on purpose. Lit, every facet of the swell turned away from
       the light and the water broke into ink blots; the colour ramp
       below is the whole of its shading, so the swell reads as one
       smooth surface moving. */
    var sea = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({
      color: SEA_BASE, vertexColors: true }));
    sea.rotation.x = -Math.PI / 2;
    sea.position.set((X1 + X2) / 2, Y, ZC);
    root.add(sea);
    var pos = geo.attributes.position;
    geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(pos.count * 3), 3));

    /* a seed of its own: the water must not move the houses around */
    var gs = 0x1f3a5c;
    function gr() { gs = (Math.imul(gs, 1664525) + 1013904223) >>> 0; return gs / 4294967296; }

    /* a soft round of light, so nothing in the water has a hard edge */
    var SOFT = (function () {
      var cv = document.createElement('canvas');
      cv.width = cv.height = 64;
      var c2 = cv.getContext('2d');
      var rg = c2.createRadialGradient(32, 32, 1, 32, 32, 31);
      rg.addColorStop(0, 'rgba(255,255,255,0.95)');
      rg.addColorStop(0.45, 'rgba(255,255,255,0.42)');
      rg.addColorStop(1, 'rgba(255,255,255,0)');
      c2.fillStyle = rg; c2.fillRect(0, 0, 64, 64);
      var tx = new THREE.CanvasTexture(cv);
      tx.minFilter = THREE.LinearFilter;
      return tx;
    })();
    var FLAT = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);

    var P = [];
    function blob(x, z, w, len, c, s, sp) {
      P.push({ x: x, z: z, w: w, len: len, c: c, s: s, sp: sp || 0.3, ph: gr() * 6.283,
               col: new THREE.Color(c).multiplyScalar(s) });
    }

    /* the lamps above, coming back as a column broken by the swell */
    lampSpots.forEach(function (lp) {
      if (lp[1] < 24.6) return;
      for (var i = 0; i < 10; i++) {
        if (i > 2 && gr() < 0.22) continue;          // the swell breaks the column
        blob(lp[0] + (gr() - 0.5) * 0.55, Z1 + 0.30 + i * 0.60 + (gr() - 0.5) * 0.24,
             (1.15 + i * 0.14) * (0.78 + gr() * 0.5), 0.34 + gr() * 0.22,
             0xffc182, 0.085 * (1 - i * 0.075) * (0.55 + gr() * 0.9), 0.30 + i * 0.02);
      }
    });
    /* the boat lanterns */
    [[-14, 34.6], [6.5, 40.6], [22, 34.1]].forEach(function (b) {
      for (var i = 0; i < 5; i++) {
        blob(b[0] + (gr() - 0.5) * 0.3, b[1] + 0.55 + i * 0.42 + (gr() - 0.5) * 0.2,
             (0.9 + i * 0.1) * (0.8 + gr() * 0.45), 0.3 + gr() * 0.2,
             0xffd7a0, 0.075 * (1 - i * 0.13) * (0.6 + gr() * 0.8), 0.42);
      }
    });
    /* and the two districts' own light, further out and much fainter */
    [-12.5, 11.0].forEach(function (bx) {
      for (var i = 0; i < 8; i++) {
        if (gr() < 0.25) continue;
        blob(bx + (gr() - 0.5) * 1.1, Z1 + 1.2 + i * 1.15 + (gr() - 0.5) * 0.4,
             (2.6 + i * 0.28) * (0.8 + gr() * 0.4), 0.8 + gr() * 0.5,
             0x9dbb52, 0.022 * (1 - i * 0.08) * (0.6 + gr() * 0.8), 0.20);
      }
    });
    /* the surface catching light in shallow runs */
    for (var bi = 0; bi < 34; bi++) {
      blob(-44 + gr() * 88, 29.4 + gr() * 31, 2.6 + gr() * 6.4, 0.5 + gr() * 0.8,
           0xa8c8de, 0.022 + gr() * 0.045, 0.07 + gr() * 0.10);
    }

    var dashes = inst(FLAT, new THREE.MeshBasicMaterial({ map: SOFT, transparent: true,
      depthWrite: false, blending: THREE.AdditiveBlending }), P.length, true);
    dashes.frustumCulled = false; root.add(dashes);
    P.forEach(function (d, i) {
      place(dashes, i, d.x, 0.30, d.z, d.w, 1, d.len, 0, d.col);
    });
    dashes.instanceMatrix.needsUpdate = true;

    /* wave fronts travelling in to the shore. This is the part that says
       moving water in one look: a line of light arrives, fades, and the
       next one comes behind it, slowly, all the way across. */
    var W = [];
    for (var wi = 0; wi < 26; wi++) {
      var ws = 0.12 + gr() * 0.13;
      W.push({ x: -40 + gr() * 80, z0: gr() * 1.0, w: 22 + gr() * 22,
               len: 1.3 + gr() * 1.3, s: ws, sp: 1.6 + gr() * 1.2,
               col: new THREE.Color(0xbcd8ea).multiplyScalar(ws) });
    }
    var fronts = inst(FLAT, new THREE.MeshBasicMaterial({ map: SOFT, transparent: true,
      depthWrite: false, blending: THREE.AdditiveBlending }), W.length, true);
    fronts.frustumCulled = false; root.add(fronts);
    W.forEach(function (w, i) {
      place(fronts, i, w.x, 0.31, Z1 + 1, w.w, 1, w.len, 0, w.col);
    });
    fronts.instanceMatrix.needsUpdate = true;

    /* the waterline: a thin bright edge at the foot of the wall */
    var edge = new THREE.Mesh(new THREE.PlaneGeometry(X2 - X1, 0.12),
      new THREE.MeshBasicMaterial({ color: 0xd7e6f0, transparent: true,
        depthWrite: false, blending: THREE.AdditiveBlending }));
    edge.material.color.multiplyScalar(0.09);
    edge.rotation.x = -Math.PI / 2; edge.position.set((X1 + X2) / 2, 0.305, Z1 + 0.15);
    root.add(edge);

    SEA_TMP = new THREE.Color();
    SEA = { geo: geo, pos: pos, base: pos.array.slice(0), dashes: dashes, P: P,
            fronts: fronts, W: W, z1: Z1, span: Z2 - Z1 - 2.4, t: 0, o: new THREE.Object3D() };
    stepWater(0);
  }

  function stepWater(dt) {
    if (!SEA) return;
    SEA.t += dt;
    var t = SEA.t, a = SEA.pos.array, b = SEA.base, col = SEA.geo.attributes.color.array;
    var n = SEA.pos.count, i, wx, wz, h, k, d;
    for (i = 0; i < n; i++) {
      wx = b[i * 3]; wz = 46.1 - b[i * 3 + 1];
      var damp = 0.42 + 0.58 * Math.min(1, Math.max(0, (wz - 28.2) / 9));
      h = seaH(wx, wz, t) * damp;
      a[i * 3 + 2] = h;
      k = 0.5 + 0.5 * (h / (SEA_AMP * damp));
      /* k squared: the light sits on the crests and the troughs stay
         dark, so the swell reads as bands travelling rather than as a
         flat blue sheet. */
      d = (0.70 + 0.80 * k * k) * (1 - 0.34 * Math.min(1, Math.max(0, (wz - 28.2) / 34)));
      col[i * 3] = d; col[i * 3 + 1] = d; col[i * 3 + 2] = d;
    }
    SEA.pos.needsUpdate = true;
    SEA.geo.attributes.color.needsUpdate = true;
    if (!dt) return;                 // the first pass only places things
    var o = SEA.o, g;
    for (i = 0; i < SEA.P.length; i++) {
      g = SEA.P[i];
      var pulse = 0.42 + 0.58 * Math.sin(t * (0.75 + g.sp * 1.4) + g.ph);
      if (pulse < 0.12) pulse = 0.12;
      o.position.set(g.x + Math.sin(t * g.sp * 2.4 + g.ph) * 2.2, 0.30, g.z + Math.sin(t * g.sp * 1.7 + g.ph * 1.7) * 0.9);
      o.scale.set(g.w * (0.86 + 0.34 * Math.sin(t * 0.8 + g.ph)), 1,
                  g.len * (0.45 + 1.05 * pulse));
      o.updateMatrix(); SEA.dashes.setMatrixAt(i, o.matrix);
      SEA_TMP.copy(g.col).multiplyScalar(pulse);
      SEA.dashes.setColorAt(i, SEA_TMP);
    }
    SEA.dashes.instanceMatrix.needsUpdate = true;
    if (SEA.dashes.instanceColor) SEA.dashes.instanceColor.needsUpdate = true;
    for (i = 0; i < SEA.W.length; i++) {
      g = SEA.W[i];
      var prog = ((g.z0 + t * g.sp) % SEA.span) / SEA.span;
      o.position.set(g.x, 0.31, SEA.z1 + 1.4 + SEA.span * (1 - prog));
      o.scale.set(g.w * (0.94 + 0.08 * Math.sin(t * 0.6 + i)), 1, g.len);
      o.updateMatrix(); SEA.fronts.setMatrixAt(i, o.matrix);
      SEA_TMP.copy(g.col).multiplyScalar(0.25 + 1.15 * Math.sin(prog * Math.PI));
      SEA.fronts.setColorAt(i, SEA_TMP);
    }
    SEA.fronts.instanceMatrix.needsUpdate = true;
    if (SEA.fronts.instanceColor) SEA.fronts.instanceColor.needsUpdate = true;
  }

  function ground() {
    var g = new THREE.Mesh(new THREE.PlaneGeometry(340, 340), lam(PAL.ground));
    g.rotation.x = -Math.PI / 2; root.add(g);
    // the two district blocks, and the street between them
    plate(-25.0, -3.2, -15.0, 12.6);
    plate(2.6, 26.4, -8.6, 22.6);
    strip(-3.2, 2.6, -21.4, 28, 0.03, PAL.road);
    strip(-3.6, -3.2, -21.4, 28, 0.05, PAL.curb);
    strip(2.6, 3.0, -21.4, 28, 0.05, PAL.curb);
    for (var z2 = -18; z2 < 27; z2 += 4.4) strip(-1.6, -1.2, z2, z2 + 1.5, 0.05, 0x2c3d20);
    // lanes inside the districts
    strip(-21.4, -3.4, 3.1, 4.1, 0.253, PAL.road);
    strip(2.8, 19.2, 10.4, 11.4, 0.253, PAL.road);
    strip(2.8, 19.2, 15.4, 16.4, 0.253, PAL.road);
    strip(6.9, 7.8, 4.4, 20.2, 0.253, PAL.road);
    strip(12.4, 13.3, 4.4, 20.2, 0.253, PAL.road);
    // the square at the crossing
    var sq = new THREE.Mesh(new THREE.CircleGeometry(2.9, 36), lam(PAL.plate));
    sq.rotation.x = -Math.PI / 2; sq.position.set(-0.3, 0.05, -7.4); root.add(sq);
    var ring = new THREE.Mesh(torus(2.9, 0.07), lam(PAL.curb));
    ring.rotation.x = Math.PI / 2; ring.position.set(-0.3, 0.08, -7.4); root.add(ring);
    var basin = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.1, 0.45, 22), lam(PAL.trim));
    basin.position.set(-0.3, 0.23, -7.4); root.add(basin);
    var water = new THREE.Mesh(new THREE.CircleGeometry(0.9, 22), lam(0x0d2a2a));
    water.rotation.x = -Math.PI / 2; water.position.set(-0.3, 0.46, -7.4); root.add(water);
    var jet = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.3, 8),
      new THREE.MeshBasicMaterial({ color: PAL.lime }));
    jet.position.set(-0.3, 1.15, -7.4); root.add(jet);
    var cap = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), new THREE.MeshBasicMaterial({ color: PAL.lime }));
    cap.position.set(-0.3, 1.85, -7.4); root.add(cap);
  }

  function props() {
    var lamp = [], heads = [], trees = [], trunks = [];
    for (var z = -10; z <= 22; z += 5.2) { lamp.push([-4.2, z]); lamp.push([3.6, z + 2.4]); }
    for (var x = -19; x <= 18; x += 6.2) { lamp.push([x, 9.9]); }
    var lampGeo = new THREE.BoxGeometry(0.13, 2.5, 0.13);
    var headGeo = new THREE.BoxGeometry(0.42, 0.13, 0.42);
    var im = new THREE.InstancedMesh(lampGeo, lam(PAL.trim), lamp.length);
    var hm = new THREE.InstancedMesh(headGeo, new THREE.MeshBasicMaterial({ color: 0xffd7a0 }), lamp.length);
    var d = new THREE.Object3D();
    lamp.forEach(function (p, i) {
      d.position.set(p[0], 1.25, p[1]); d.rotation.set(0, 0, 0); d.scale.set(1, 1, 1); d.updateMatrix();
      im.setMatrixAt(i, d.matrix);
      d.position.set(p[0], 2.55, p[1]); d.updateMatrix(); hm.setMatrixAt(i, d.matrix);
    });
    root.add(im); root.add(hm);

    var spots = [[-2.6, -11], [-2.6, 21], [-3.8, -3], [-3.8, 12], [3.2, -2], [3.2, 12.5],
      [-22.5, -2], [-22.5, 2.5], [-22.5, 10], [-2.2, -1], [20.6, 2], [20.6, 10], [20.6, 17],
      [-9.4, -8.2], [-15.6, 9.4], [3.4, 4.4], [7.6, 4.6], [18.9, -3.4], [-20.8, -7.2],
      [-4.6, 9.6], [1.2, 18.4], [13.9, 21.4]];
    var coneGeo = new THREE.ConeGeometry(0.95, 2.6, 7);
    var trunkGeo = new THREE.CylinderGeometry(0.09, 0.11, 0.9, 5);
    var tm = new THREE.InstancedMesh(coneGeo, lam(0x122019), spots.length);
    var trm = new THREE.InstancedMesh(trunkGeo, lam(0x151b16), spots.length);
    spots.forEach(function (p, i) {
      var s = 0.8 + ((i * 37) % 7) / 12;
      d.position.set(p[0], 1.75 * s + 0.5, p[1]); d.scale.set(s, s, s); d.rotation.set(0, i, 0); d.updateMatrix();
      tm.setMatrixAt(i, d.matrix);
      d.position.set(p[0], 0.45, p[1]); d.scale.set(s, s, s); d.updateMatrix();
      trm.setMatrixAt(i, d.matrix);
    });
    root.add(tm); root.add(trm);
  }

  /* ---------- the world the town sits in ------------------------------
     The two districts are the subject, not the whole city. A ring of
     streets, a promenade along the water, a park and blocks of ordinary
     houses fill the ground past the edge of the frame, so the town sits
     in a place instead of on a plate. None of it is clickable and none of
     it is framed by the camera. */

  var seed = 0x5eed1a;
  function rnd() { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; }
  function rr(a, b) { return a + (b - a) * rnd(); }

  function inst(geo, mat, n, colors) {
    var m = new THREE.InstancedMesh(geo, mat, n);
    if (colors) m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3);
    return m;
  }
  var _m4 = null;
  function place(im, i, x, y, z, sx, sy, sz, ry, col) {
    _m4.position.set(x, y, z);
    _m4.rotation.set(0, ry || 0, 0);
    _m4.scale.set(sx, sy, sz);
    _m4.updateMatrix();
    im.setMatrixAt(i, _m4.matrix);
    if (col) im.setColorAt(i, col);
  }

  function world() {
    if (!_m4) _m4 = new THREE.Object3D();

    /* the ring of streets, so the town has an edge you can drive round */
    strip(-34.0, 29.8, -21.4, -18.0, 0.03, PAL.road);
    strip(-34.0, -30.6, -21.4, 28.0, 0.03, PAL.road);
    strip(26.4, 29.8, -21.4, 28.0, 0.03, PAL.road);
    strip(-34.0, 29.8, -21.4, -21.0, 0.05, PAL.curb);
    strip(-34.0, 29.8, -18.4, -18.0, 0.05, PAL.curb);
    var dash = inst(new THREE.PlaneGeometry(1.5, 0.16), new THREE.MeshBasicMaterial({ color: 0x2c3d20 }), 14);
    for (var i = 0; i < 14; i++) {
      place(dash, i, -32 + i * 4.6, 0.06, -19.7, 1, 1, 1, Math.PI / 2);
    }
    dash.instanceMatrix.needsUpdate = true;
    root.add(dash);

    /* the waterfront: a boulevard along the water, then the walkway */
    strip(-34.0, 29.8, 22.6, 25.4, 0.03, PAL.road);
    strip(-34.0, 29.8, 22.6, 22.9, 0.05, PAL.curb);
    strip(-34.0, 29.8, 25.1, 25.4, 0.05, PAL.curb);
    strip(-34.0, 29.8, 25.4, 28.0, 0.26, PAL.stone);
    strip(-34.0, 29.8, 25.4, 25.9, 0.268, PAL.stone2);
    strip(-34.0, 29.8, 27.4, 28.0, 0.268, PAL.stone2);
    /* the water is built last, in waterfront(), once the lamps exist:
       their light is what lies in it */

    /* the railing, and the palms along it */
    var posts = inst(new THREE.BoxGeometry(0.09, 0.9, 0.09), lam(0x22303f), 33);
    for (i = 0; i < 33; i++) place(posts, i, -23.6 + i * 1.7, 0.71, 27.7, 1, 1, 1, 0);
    posts.instanceMatrix.needsUpdate = true;
    root.add(posts);
    put(root, new THREE.BoxGeometry(55.0, 0.08, 0.1), lam(0x22303f), 3.4, 1.16, 27.7);

    var trunk = inst(new THREE.CylinderGeometry(0.1, 0.14, 2.3, 5), lam(0x1a1f18), 12);
    var crown = inst(new THREE.ConeGeometry(0.95, 1.7, 6), lam(0x13221a), 12);
    for (i = 0; i < 12; i++) {
      var px = -12 + i * 4.6, s = 0.85 + ((i * 29) % 5) / 9;
      place(trunk, i, px, 1.4, 26.9, s, s, s, 0);
      place(crown, i, px, 3.1 * s, 26.9, s, s, s, i);
    }
    trunk.instanceMatrix.needsUpdate = true; crown.instanceMatrix.needsUpdate = true;
    root.add(trunk); root.add(crown);
    var bench = inst(new THREE.BoxGeometry(1.15, 0.13, 0.36), lam(0x1d2733), 10);
    for (i = 0; i < 10; i++) place(bench, i, -11 + i * 4.7, 0.62, 27.5, 1, 1, 1, 0);
    bench.instanceMatrix.needsUpdate = true;
    root.add(bench);

    /* the park between VIBE and the promenade */
    strip(-17.5, -3.2, 13.0, 22.4, 0.255, PAL.park);
    strip(-17.0, -16.4, 13.0, 22.4, 0.262, PAL.stone2);
    strip(-17.5, -3.2, 17.4, 18.0, 0.262, PAL.stone2);
    var pt = inst(new THREE.CylinderGeometry(0.1, 0.13, 1.4, 5), lam(0x1a1f18), 9);
    var pc = inst(new THREE.ConeGeometry(1.25, 3.0, 7), lam(0x122019), 9);
    for (i = 0; i < 9; i++) {
      var tx = rr(-16.6, -4.2), tz = rr(13.8, 21.6);
      if (Math.abs(tx + 16.7) < 1.4 || Math.abs(tz - 17.7) < 1.2) { tx += 2.6; }
      var ts = rr(0.62, 0.92);
      place(pt, i, tx, 0.95, tz, ts, ts, ts, 0);
      place(pc, i, tx, 2.35 * ts, tz, ts, ts, ts, i);
    }
    pt.instanceMatrix.needsUpdate = true; pc.instanceMatrix.needsUpdate = true;
    root.add(pt); root.add(pc);

    /* three boats out on the water, one lantern each */
    var hull = inst(new THREE.BoxGeometry(1.5, 0.34, 4.2), lam(0x37485e), 3);
    var lamp = inst(new THREE.BoxGeometry(0.16, 0.16, 0.16), new THREE.MeshBasicMaterial({ color: 0xffd7a0 }), 3);
    [[-14, 34, 0.4], [6.5, 40, -0.7], [22, 33.5, 1.2]].forEach(function (b, i) {
      place(hull, i, b[0], 0.34, b[1], 1, 1, 1, b[2]);
      place(lamp, i, b[0], 0.78, b[1], 1, 1, 1, 0);
    });
    hull.instanceMatrix.needsUpdate = true; lamp.instanceMatrix.needsUpdate = true;
    root.add(hull); root.add(lamp);

    /* street lights, and the pools they throw on the ground */
    var lp = [], x2, z3;
    for (x2 = -20; x2 <= 29; x2 += 7.4) { lp.push([x2, 22.2, 0.06]); lp.push([x2 + 3.6, 26.9, 0.28]); }
    for (x2 = -24; x2 <= 26; x2 += 7.0) lp.push([x2, -17.2, 0.06]);
    for (z3 = -12; z3 <= 18; z3 += 7.2) { lp.push([-29.6, z3, 0.06]); lp.push([25.6, z3, 0.06]); }
    for (x2 = -12; x2 <= 21; x2 += 8.0) lp.push([x2, 12.2, 0.26]);
    var post = inst(new THREE.BoxGeometry(0.11, 2.4, 0.11), lam(0x2a3a4d), lp.length);
    var lhead = inst(new THREE.BoxGeometry(0.36, 0.12, 0.36), new THREE.MeshBasicMaterial({ color: 0xffd9a6 }), lp.length);
    // three rings, each fainter than the one inside it: a falloff rather than
    // a disc, which is what a pool of light on the ground actually looks like
    var poolA = inst(new THREE.CircleGeometry(0.85, 12).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: 0xffc182, transparent: true, opacity: 0.07, depthWrite: false, blending: THREE.AdditiveBlending }), lp.length);
    var poolB = inst(new THREE.CircleGeometry(1.8, 14).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: 0xffab63, transparent: true, opacity: 0.035, depthWrite: false, blending: THREE.AdditiveBlending }), lp.length);
    var poolC = inst(new THREE.CircleGeometry(3.0, 16).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: 0xff9142, transparent: true, opacity: 0.016, depthWrite: false, blending: THREE.AdditiveBlending }), lp.length);
    lp.forEach(function (p, k) {
      place(post, k, p[0], 1.2, p[1], 1, 1, 1, 0);
      place(lhead, k, p[0], 2.45, p[1], 1, 1, 1, 0);
      place(poolA, k, p[0], p[2], p[1], 1, 1, 1, 0);
      place(poolB, k, p[0], p[2] - 0.001, p[1], 1, 1, 1, 0);
      place(poolC, k, p[0], p[2] - 0.002, p[1], 1, 1, 1, 0);
    });
    post.instanceMatrix.needsUpdate = true; lhead.instanceMatrix.needsUpdate = true;
    poolA.instanceMatrix.needsUpdate = true; poolB.instanceMatrix.needsUpdate = true;
    poolC.instanceMatrix.needsUpdate = true;
    root.add(post); root.add(lhead); root.add(poolC); root.add(poolB); root.add(poolA);

    /* the water, with the lamps it reflects */
    waterfront(lp);

    /* the ordinary blocks: houses, so the districts are part of a city */
    var hs = [];
    function block(x1, x2, z1, z2, step) {
      for (var x = x1; x <= x2; x += step) {
        for (var z = z1; z <= z2; z += step) {
          hs.push([x + rr(-0.45, 0.45), z + rr(-0.45, 0.45),
            rr(1.5, 2.5), rr(1.1, 2.7), rr(1.5, 2.5)]);
        }
      }
    }
    block(-24.2, -22.0, -14.0, 11.6, 3.5);   // the old quarter west of VIBE
    block(-21.0, -4.6, -14.0, -9.8, 3.3);    // and north of it
    block(20.2, 25.4, -7.6, 21.2, 3.4);      // east of MADYAN
    block(4.0, 25.4, -17.2, -9.6, 3.4);      // and north of it

    var hb = inst(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial(), hs.length);
    var hr = inst(new THREE.BoxGeometry(1, 1, 1), lam(0x1a2433), hs.length);
    var hw = inst(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial(), hs.length);
    var HOUSE = [0x121a26, 0x141d2a, 0x101823, 0x161f2c, 0x131b27];
    var LAMP = [0xffc07a, 0xffd39a, 0xffab5e, 0xffe0b0, 0xffb877];
    var lit = 0;
    hs.forEach(function (h, i) {
      var x = h[0], z = h[1], w = h[2], d = h[4], ht = h[3];
      place(hb, i, x, ht / 2, z, w, ht, d, 0, new THREE.Color(HOUSE[i % HOUSE.length]));
      place(hr, i, x, ht + 0.09, z, w + 0.26, 0.18, d + 0.26, 0);
      var on = rnd() < 0.8;
      place(hw, i, x + rr(-w * 0.22, w * 0.22), rr(0.5, ht - 0.35), z + d / 2 + 0.03,
        0.26, 0.24, 0.06, 0, on ? new THREE.Color(LAMP[(rnd() * 4) | 0]) : new THREE.Color(0x0a0f17));
      if (on) lit++;
    });
    hb.instanceMatrix.needsUpdate = true; if (hb.instanceColor) hb.instanceColor.needsUpdate = true;
    hr.instanceMatrix.needsUpdate = true;
    hw.instanceMatrix.needsUpdate = true; if (hw.instanceColor) hw.instanceColor.needsUpdate = true;
    root.add(hb); root.add(hr); root.add(hw);

    /* the rest of the city, far enough out that the fog eats it */
    var far = [];
    function band(x1, x2, z1, z2, step) {
      for (var x = x1; x <= x2; x += step) {
        for (var z = z1; z <= z2; z += step) {
          if (rnd() < 0.32) continue;
          far.push([x + rr(-1.4, 1.4), z + rr(-1.4, 1.4), rr(2.8, 6.4), rr(2.5, 8.5), rr(2.8, 6.4)]);
        }
      }
    }
    band(-58, 52, -62, -34, 5.6);
    band(-72, -48, -34, 26, 6.0);
    band(48, 74, -34, 26, 6.0);
    var fb = inst(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial({ color: 0x1a2534 }), far.length);
    far.forEach(function (h, i) {
      place(fb, i, h[0], h[3] / 2, h[1], h[2], h[3], h[4], 0);
    });
    var fw = inst(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial(), far.length);
    var FW = [0xffc07a, 0xffd39a, 0xffab5e];
    far.forEach(function (h, i) {
      var on = rnd() < 0.55;
      place(fw, i, h[0] + rr(-h[2] * 0.3, h[2] * 0.3), rr(1.2, h[3] - 1.4), h[1] + h[4] / 2 + 0.05,
        0.42, 0.34, 0.06, 0, on ? new THREE.Color(FW[(rnd() * 3) | 0]) : new THREE.Color(0x0a0f17));
    });
    fw.instanceMatrix.needsUpdate = true; if (fw.instanceColor) fw.instanceColor.needsUpdate = true;
    fb.instanceMatrix.needsUpdate = true;
    root.add(fb); root.add(fw);
  }

  /* ---------- life in the street --------------------------------------
     People on the pavements and cars in the lanes, in four instanced
     meshes: the whole street is a few draw calls and a couple of hundred
     matrix writes a frame. Under reduced motion they stand where they
     are instead of moving, and the loop stops when the tab is hidden. */

  /* ---------- life in the street --------------------------------------
     People on the pavements and cars in the lanes, in five instanced
     meshes: the whole street is a handful of draw calls and a couple of
     hundred matrix writes a frame. Under reduced motion they stand where
     they are instead of moving, and the loop stops when the tab is hidden. */

  var WALK = [
    [[-32.4, 26.2], [28.6, 26.2], 14],   // the promenade, where people go at night
    [[-4.05, -14.6], [-4.05, 12.0], 8],  // the VIBE pavement on the main street
    [[3.55, -8.2], [3.55, 21.8], 8],     // the MADYAN pavement
    [[-29.4, 17.7], [-5.2, 17.7], 6],    // the park
    [[-16.7, 13.6], [-16.7, 21.8], 3],
    [[-21.0, 2.7], [-4.0, 2.7], 6],      // lanes inside the districts
    [[2.9, 5.2], [19.0, 5.2], 5],
    [[28.1, 22.0], [28.1, -17.0], 4],    // the ring road
    [[-32.2, -17.0], [-32.2, 22.0], 4],
    [[-31.6, -17.6], [27.0, -17.6], 5]
  ];
  var DRIVE = [
    { a: [-34.0, 23.4], b: [30.0, 23.4], v: 5.2 },
    { a: [30.0, 24.6], b: [-34.0, 24.6], v: 4.8 },
    { a: [-34.0, -20.2], b: [30.0, -20.2], v: 6.4 },
    { a: [30.0, -18.8], b: [-34.0, -18.8], v: 5.4 },
    { a: [-21.2, 3.6], b: [-3.8, 3.6], v: 3.6 },
    { a: [-3.8, 4.6], b: [-21.2, 4.6], v: 3.4 },
    { a: [2.9, 10.9], b: [19.0, 10.9], v: 3.8 },
    { a: [19.0, 15.9], b: [2.9, 15.9], v: 3.6 },
    { a: [7.35, 20.0], b: [7.35, 4.8], v: 3.9 },
    { a: [12.85, 4.8], b: [12.85, 20.0], v: 4.1 },
    { a: [27.4, 24.0], b: [27.4, -20.0], v: 6.6 },
    { a: [-32.9, -20.0], b: [-32.9, 24.0], v: 5.0 }
  ];

  var LIFE = null;

  function life() {
    var d = new THREE.Object3D(), i, k, N = 0;
    var COAT = [0x1b2532, 0x212a38, 0x272434, 0x1c2b2d, 0x2b3038, 0xb8ab92, 0x232c3a, 0x1f1d28, 0x2a303c, 0x1d2634, 0x242b30, 0x9c9280];
    var CARC = [0x36455c, 0x3d4a60, 0x4a3d5c, 0x2f4d56, 0x54463f, 0x3a4456];
    WALK.forEach(function (p) { N += p[2]; });
    LIFE = { n: [], c: [], d: d, body: null, head: null, car: null, cab: null, lit: null };

    var body = inst(new THREE.BoxGeometry(0.26, 0.8, 0.26), new THREE.MeshLambertMaterial(), N, true);
    var head = inst(new THREE.SphereGeometry(0.145, 6, 5), new THREE.MeshLambertMaterial(), N, true);
    k = 0;
    WALK.forEach(function (p, pi) {
      for (var j = 0; j < p[2]; j++, k++) {
        LIFE.n.push({ p: pi, t: (j + rnd() * 0.6) / p[2], dir: rnd() < 0.5 ? 1 : -1,
          v: rr(0.5, 0.95), ph: rnd() * 6.283, s: rr(0.9, 1.1) });
        body.setColorAt(k, new THREE.Color(COAT[(k * 3 + pi) % COAT.length]));
        head.setColorAt(k, new THREE.Color(k % 6 === 0 ? 0x6f6656 : 0x2c333d));
      }
    });
    root.add(body); root.add(head);

    var NC = 12;
    var car = inst(new THREE.BoxGeometry(0.94, 0.4, 2.2), new THREE.MeshLambertMaterial(), NC, true);
    var cab = inst(new THREE.BoxGeometry(0.78, 0.34, 1.05), new THREE.MeshLambertMaterial({ color: 0x101822 }), NC, true);
    var lit = inst(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial(), NC * 2, true);
    for (i = 0; i < NC; i++) {
      LIFE.c.push({ l: i % DRIVE.length, t: (i / NC + rnd() * 0.12) % 1, v: DRIVE[i % DRIVE.length].v * rr(0.85, 1.15) });
      car.setColorAt(i, new THREE.Color(CARC[i % CARC.length]));
    }
    root.add(car); root.add(cab); root.add(lit);

    LIFE.body = body; LIFE.head = head; LIFE.car = car; LIFE.cab = cab; LIFE.lit = lit;
    stepLife(0);
  }

  function stepLife(dt) {
    var d = LIFE.d, i, n, p, ax, az, bx, bz, len, x, z, ry;
    for (i = 0; i < LIFE.n.length; i++) {
      n = LIFE.n[i]; p = WALK[n.p];
      ax = p[0][0]; az = p[0][1]; bx = p[1][0]; bz = p[1][1];
      len = Math.hypot(bx - ax, bz - az) || 1;
      if (dt) {
        n.t += (n.v * dt / len) * n.dir;
        if (n.t > 1) { n.t = 1; n.dir = -1; }
        else if (n.t < 0) { n.t = 0; n.dir = 1; }
        n.ph += dt * 6.4;
      }
      x = ax + (bx - ax) * n.t; z = az + (bz - az) * n.t;
      ry = Math.atan2((bx - ax) * n.dir, (bz - az) * n.dir);
      d.position.set(x, 0.24 + 0.42 * n.s + Math.sin(n.ph) * 0.026 * n.s, z);
      d.rotation.set(0, ry, 0); d.scale.set(n.s, n.s, n.s); d.updateMatrix();
      LIFE.body.setMatrixAt(i, d.matrix);
      d.position.y += 0.5 * n.s; d.updateMatrix();
      LIFE.head.setMatrixAt(i, d.matrix);
    }
    LIFE.body.instanceMatrix.needsUpdate = true;
    LIFE.head.instanceMatrix.needsUpdate = true;

    for (i = 0; i < LIFE.c.length; i++) {
      var c = LIFE.c[i], q = DRIVE[c.l];
      ax = q.a[0]; az = q.a[1]; bx = q.b[0]; bz = q.b[1];
      len = Math.hypot(bx - ax, bz - az) || 1;
      if (dt) { c.t += c.v * dt / len; if (c.t > 1) c.t -= 1; }
      x = ax + (bx - ax) * c.t; z = az + (bz - az) * c.t;
      ry = Math.atan2(bx - ax, bz - az);
      d.position.set(x, 0.44, z); d.rotation.set(0, ry, 0); d.scale.set(1, 1, 1); d.updateMatrix();
      LIFE.car.setMatrixAt(i, d.matrix);
      d.position.y = 0.79; d.position.x -= Math.sin(ry) * 0.12; d.position.z -= Math.cos(ry) * 0.12;
      d.updateMatrix(); LIFE.cab.setMatrixAt(i, d.matrix);
      // a warm bar across the front, a red one across the back
      d.position.set(x + Math.sin(ry) * 1.06, 0.44, z + Math.cos(ry) * 1.06);
      d.scale.set(0.86, 0.15, 0.1); d.updateMatrix();
      LIFE.lit.setMatrixAt(i * 2, d.matrix);
      LIFE.lit.setColorAt(i * 2, new THREE.Color(0xffedc8));
      d.position.set(x - Math.sin(ry) * 1.06, 0.5, z - Math.cos(ry) * 1.06);
      d.scale.set(0.74, 0.1, 0.08); d.updateMatrix();
      LIFE.lit.setMatrixAt(i * 2 + 1, d.matrix);
      LIFE.lit.setColorAt(i * 2 + 1, new THREE.Color(0xff4a2c));
    }
    LIFE.car.instanceMatrix.needsUpdate = true;
    LIFE.cab.instanceMatrix.needsUpdate = true;
    LIFE.lit.instanceMatrix.needsUpdate = true;
    if (LIFE.lit.instanceColor) LIFE.lit.instanceColor.needsUpdate = true;
  }

  function buildings() {
    CITY.buildings.forEach(function (b) {
      var g = new THREE.Group();
      g.position.set(b.x, BASE, b.z);
      g.rotation.y = b.rot;
      root.add(g);
      g.updateMatrixWorld(true);
      CUR.gm = g.matrixWorld.clone();
      var M = {
        body: new THREE.MeshLambertMaterial({ color: PAL.body, emissive: 0x05080e }),
        body2: new THREE.MeshLambertMaterial({ color: PAL.body2, emissive: 0x05080e }),
        roof: new THREE.MeshLambertMaterial({ color: PAL.roof, emissive: 0x04070c, side: THREE.DoubleSide }),
        trim: new THREE.MeshLambertMaterial({ color: PAL.trim, emissive: 0x04070c })
      };
      var form = FORMS[b.form];
      if (form) form(g, M);
      var rec = { b: b, g: g, M: M, meshes: [] };
      g.traverse(function (o) {
        if (o.isMesh) { o.userData.bid = b.id; rec.meshes.push(o); pickables.push(o); }
      });
      built.push(rec);
    });
    // every window in the town, one draw call, with a dark reveal behind each
    var unit = new THREE.BoxGeometry(1, 1, 1);
    var wm = new THREE.InstancedMesh(unit, new THREE.MeshBasicMaterial(), WIN.length);
    var fm = new THREE.InstancedMesh(unit, lam(0x0a0f17), WIN.length);
    var sc = new THREE.Matrix4(), grow = new THREE.Matrix4();
    WIN.forEach(function (w, i) {
      wm.setMatrixAt(i, w.m); wm.setColorAt(i, w.c);
      grow.makeScale(1.34, 1.3, 0.55);
      sc.copy(w.m).multiply(grow);
      fm.setMatrixAt(i, sc);
    });
    wm.instanceMatrix.needsUpdate = true;
    if (wm.instanceColor) wm.instanceColor.needsUpdate = true;
    fm.instanceMatrix.needsUpdate = true;
    root.add(fm);
    root.add(wm);
  }

  /* ---------- camera and hands ---------- */

  function bounds() {
    var minX = 1e9, maxX = -1e9, minZ = 1e9, maxZ = -1e9;
    CITY.buildings.forEach(function (b) {
      minX = Math.min(minX, b.x - 3.2); maxX = Math.max(maxX, b.x + 3.2);
      minZ = Math.min(minZ, b.z - 3.2); maxZ = Math.max(maxZ, b.z + 3.2);
    });
    return { minX: minX, maxX: maxX, minZ: minZ, maxZ: maxZ };
  }
  // Fit the town into the part of the screen the words leave free, then slide
  // it there. The corners are projected for real, so perspective cannot push a
  // roof off the edge.
  var _v = null, _r = null;
  function frameTown(mode) {
    // 'tour' fits the town into the whole frame, for the guided opening where
    // the column is hidden. The home framing keeps its column and is untouched.
    var centred = mode === 'tour';
    if (!centred && window.TOUR && window.TOUR.busy && window.TOUR.busy()) return;
    if (!_v) { _v = new THREE.Vector3(); _r = new THREE.Vector3(); }
    var bb = bounds();
    var cx = (bb.minX + bb.maxX) / 2, cz = (bb.minZ + bb.maxZ) / 2;
    var wide = camera.aspect > 1.05;
    // The box the town may occupy, in screen terms: the name keeps the left
    // column, the index keeps the bottom strip, so the town is fitted into what
    // is left rather than into the whole frame.
    var B = centred
      ? (wide ? { x0: -0.95, x1: 0.95, y0: -0.74, y1: 0.94 }
              : { x0: -1.0, x1: 1.0, y0: -0.40, y1: 0.84 })
      : (wide ? { x0: -0.42, x1: 0.975, y0: -0.84, y1: 0.94 }
              : { x0: -1.02, x1: 1.02, y0: -0.88, y1: 0.16 });
    var corners = [];
    CITY.buildings.forEach(function (b) {
      [-4.0, 4.0].forEach(function (dx) {
        [-4.0, 4.0].forEach(function (dz) {
          corners.push(new THREE.Vector3(b.x + dx, 0.2, b.z + dz),
            new THREE.Vector3(b.x + dx, 10, b.z + dz));
        });
      });
    });
    cam.el = wide ? 0.5 : 0.9;
    var d = 34, i, a, step, m;
    var az0 = cam.az;
    function measure(az) {
      cam.az = az;
      updateCam();
      camera.updateMatrixWorld(true);
      var x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (i = 0; i < corners.length; i++) {
        _v.copy(corners[i]).project(camera);
        if (_v.x < x0) x0 = _v.x; if (_v.x > x1) x1 = _v.x;
        if (_v.y < y0) y0 = _v.y; if (_v.y > y1) y1 = _v.y;
      }
      return { x0: x0, x1: x1, y0: y0, y1: y1 };
    }
    // At the angles the town rests at it must clear the words; half a turn
    // between them it may use the whole frame.
    // The box is centred afterwards, so fit against its half-extents. The
    // resting angle keeps clear of the words; the angles in between may fill
    // more of the screen, which is what makes turning it feel like a town.
    var B2 = centred
      ? (wide ? { x0: -0.99, x1: 0.99, y0: -0.86, y1: 0.99 }
              : { x0: -1.06, x1: 1.06, y0: -0.54, y1: 0.94 })
      : (wide ? { x0: -0.78, x1: 1.0, y0: -0.94, y1: 0.99 }
              : { x0: -1.6, x1: 1.6, y0: -0.98, y1: 1.02 });
    var Bm = centred ? B2 : (wide ? B : { x0: -1.30, x1: 1.30, y0: -0.98, y1: 1.02 });
    var halves = function (o) { return { hx: (o.x1 - o.x0) / 2, hy: (o.y1 - o.y0) / 2 }; };
    var boxes = [halves(B), halves(B2), halves(Bm), halves(B2)];
    for (step = 0; step < 60; step++) {
      var fits = true;
      cam.target.set(cx, 2.4, cz);
      cam.dist = d;
      for (a = 0; a < 4 && fits; a++) {
        m = measure(az0 + a * Math.PI / 4);
        var bx = boxes[a];
        if (Math.max(Math.abs(m.x0), Math.abs(m.x1)) > bx.hx ||
            Math.max(Math.abs(m.y0), Math.abs(m.y1)) > bx.hy) fits = false;
      }
      if (fits) break;
      d *= 1.03;
    }
    // The words are a fixed width in pixels, so the line they must not cross is
    // measured from the page, not assumed: the column is 470px wide at 1440 and
    // 437 at 1280, and one guessed number would be wrong at one of them.
    var colX = B.x0;
    if (wide && !centred) {
      var cr = host.getBoundingClientRect();
      var hero = document.querySelector('.hero'), foot = document.querySelector('.hero-foot');
      var edge = 0;
      if (hero) edge = Math.max(edge, hero.getBoundingClientRect().right);
      if (foot) edge = Math.max(edge, foot.getBoundingClientRect().right);
      if (edge > 0 && cr.width) {
        colX = Math.max(colX, ((edge - cr.left) / cr.width) * 2 - 1 + 0.015);
      }
    }

    // Come in a tenth so the outer blocks run off the picture, but only as far
    // in as the town still fits between the column and the right edge. The
    // left edge is then pinned to that line, which is what keeps the words
    // clear at every width without shrinking the town back to where it was.
    cam.dist = Math.min(240, d * 0.9);
    for (var k = 0; k < 6; k++) {
      m = measure(az0);
      var avail = 0.99 - colX, need = m.x1 - m.x0;
      if (need <= avail || cam.dist >= 240) break;
      cam.dist = Math.min(240, cam.dist * (need / avail) * 1.01);
    }
    if (scene && scene.fog) { scene.fog.near = cam.dist * 0.9; scene.fog.far = cam.dist * 2.9; }

    // Measure the town all the way round the orbit, so the slide below also
    // holds while it turns and the column stays empty at every angle.
    var wl = 1e9, wb = 1e9;
    for (a = 0; a < 4; a++) {
      m = measure(az0 + a * Math.PI / 4);
      if (m.x0 < wl) wl = m.x0;
      if (m.y0 < wb) wb = m.y0;
    }
    m = measure(az0);
    var halfH = cam.dist * Math.tan(camera.fov * Math.PI / 360);
    var dx = centred
      ? ((B.x0 + B.x1) / 2) - (m.x0 + m.x1) / 2      // centred in the whole frame
      : colX - m.x0;                                  // pinned to the column line
    var dy = ((B.y0 + B.y1) / 2) - (m.y0 + m.y1) / 2;
    var limX = centred ? B.x0 + 0.03 : colX - 0.06;
    if (wl + dx < limX) dx = limX - wl;                 // a little more for the turn
    if (wb + dy < B.y0) dy = B.y0 - wb;      // nor over the block at its foot
    _r.setFromMatrixColumn(camera.matrixWorld, 0);
    cam.target.addScaledVector(_r, -dx * halfH * camera.aspect);
    var upv = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 1);
    cam.target.addScaledVector(upv, -dy * halfH);
    cam.az = az0;
    updateCam();
  }
  function updateCam() {
    var ce = Math.cos(cam.el), se = Math.sin(cam.el);
    camera.position.set(
      cam.target.x + cam.dist * ce * Math.sin(cam.az),
      cam.target.y + cam.dist * se,
      cam.target.z + cam.dist * ce * Math.cos(cam.az));
    camera.lookAt(cam.target);
  }

  function setHover(id) {
    if (hovered === id) return;
    if (hovered) {
      var prev = built.filter(function (r) { return r.b.id === hovered; })[0];
      if (prev) { prev.M.body.emissive.setHex(0x000000); prev.M.body2.emissive.setHex(0x000000); prev.M.roof.emissive.setHex(0x000000); }
    }
    hovered = id;
    if (id) {
      var cur = built.filter(function (r) { return r.b.id === id; })[0];
      if (cur) { cur.M.body.emissive.setHex(0x1b2610); cur.M.body2.emissive.setHex(0x1b2610); cur.M.roof.emissive.setHex(0x111a0a); }
      canvas.style.cursor = 'pointer';
    } else canvas.style.cursor = 'grab';
    if (window.CITY_HOVER) window.CITY_HOVER(id);
  }

  function pickAt(clientX, clientY) {
    var r = canvas.getBoundingClientRect();
    ndc.set(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1);
    raycaster.setFromCamera(ndc, camera);
    var hit = raycaster.intersectObjects(pickables, false);
    return hit.length ? hit[0].object.userData.bid : null;
  }

  var ptrs = {}, downAt = 0, moved = 0, lastX = 0, lastY = 0, pinch0 = 0, dist0 = 0;

  function bind() {
    canvas.addEventListener('pointerdown', function (e) {
      canvas.setPointerCapture(e.pointerId);
      ptrs[e.pointerId] = { x: e.clientX, y: e.clientY };
      var n = Object.keys(ptrs).length;
      if (n === 1) { downAt = Date.now(); moved = 0; lastX = e.clientX; lastY = e.clientY; vel.az = vel.el = 0; }
      if (n === 2) { var p = Object.keys(ptrs).map(function (k) { return ptrs[k]; }); pinch0 = Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y); dist0 = cam.dist; }
      idle = 0;
    });
    canvas.addEventListener('pointermove', function (e) {
      var p = ptrs[e.pointerId];
      if (!p) {
        if (!paused) { var id = pickAt(e.clientX, e.clientY); setHover(id); }
        return;
      }
      var n = Object.keys(ptrs).length;
      if (n === 2) {
        p.x = e.clientX; p.y = e.clientY;
        var q = Object.keys(ptrs).map(function (k) { return ptrs[k]; });
        var d = Math.hypot(q[0].x - q[1].x, q[0].y - q[1].y);
        if (pinch0 > 0) cam.dist = Math.max(40, Math.min(240, dist0 * (pinch0 / d)));
        updateCam(); return;
      }
      var dx = e.clientX - lastX, dy = e.clientY - lastY;
      lastX = e.clientX; lastY = e.clientY;
      moved += Math.abs(dx) + Math.abs(dy);
      cam.az -= dx * 0.0055;
      cam.el = Math.max(0.16, Math.min(1.28, cam.el + dy * 0.0042));
      vel.az = -dx * 0.0055; vel.el = dy * 0.0042;
      p.x = e.clientX; p.y = e.clientY;
      updateCam(); idle = 0;
    });
    canvas.addEventListener('pointerup', function (e) {
      delete ptrs[e.pointerId];
      var quick = Date.now() - downAt < 600;
      if (quick && moved < 8) {
        var id = pickAt(e.clientX, e.clientY);
        if (id && window.CITY_OPEN) window.CITY_OPEN(id);
      }
    });
    canvas.addEventListener('pointercancel', function (e) { delete ptrs[e.pointerId]; });
    canvas.addEventListener('pointerleave', function () { setHover(null); });
    canvas.addEventListener('wheel', function (e) {
      e.preventDefault();
      cam.dist = Math.max(28, Math.min(240, cam.dist * (1 + e.deltaY * 0.0011)));
      updateCam(); idle = 0;
    }, { passive: false });
    canvas.addEventListener('keydown', function (e) {
      var k = e.key;
      if (k === 'ArrowLeft') cam.az += 0.12;
      else if (k === 'ArrowRight') cam.az -= 0.12;
      else if (k === 'ArrowUp') cam.el = Math.min(1.28, cam.el + 0.07);
      else if (k === 'ArrowDown') cam.el = Math.max(0.16, cam.el - 0.07);
      else if (k === '+' || k === '=') cam.dist = Math.max(40, cam.dist * 0.92);
      else if (k === '-') cam.dist = Math.min(240, cam.dist * 1.08);
      else return;
      e.preventDefault(); updateCam(); idle = 0;
    });
    window.addEventListener('resize', function () { syncSize(); });
    window.addEventListener('orientationchange', function () { setTimeout(function () { syncSize(true); }, 80); });
    if (window.ResizeObserver) {
      // fires for any change to the box the canvas lives in, including the ones
      // that never reach window.resize: zoom, a devtools pane, a font swap.
      var ro = new ResizeObserver(function () { syncSize(); });
      ro.observe(host);
    }
  }

  /* ---------- keeping the canvas and the camera on the same box ----------
     Every size change goes through here: the drawing buffer, the camera's
     aspect and the framing are always derived from the live box in the same
     breath. If any of them is ever set from a stale number the town renders
     squashed, so nothing else is allowed to call setSize. */
  var lastW = 0, lastH = 0, lastDpr = 0, frameNo = 0;

  function syncSize(force) {
    if (!renderer || !camera || !host) return;
    var w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;                       // not laid out yet; try again next frame
    var dpr = window.devicePixelRatio || 1;
    if (!force && w === lastW && h === lastH && dpr === lastDpr) return;
    lastW = w; lastH = h; lastDpr = dpr;
    pr = Math.min(dpr, mobileCap);
    renderer.setPixelRatio(pr);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    frameTown();
    renderer.render(scene, camera);
  }

  /* ---------- the loop ---------- */

  function tick(t) {
    raf = requestAnimationFrame(tick);
    if (++frameNo % 30 === 0) syncSize();
    var raw = (t - lastT) / 1000; lastT = t;
    var dt = Math.min(raw, 0.05);
    idle += dt;
    if (!reduced && idle > 4 && !Object.keys(ptrs).length) cam.az += dt * 0.075;
    if (!Object.keys(ptrs).length && (Math.abs(vel.az) > 0.0002 || Math.abs(vel.el) > 0.0002)) {
      cam.az += vel.az; cam.el = Math.max(0.16, Math.min(1.28, cam.el + vel.el));
      vel.az *= 0.94; vel.el *= 0.94; updateCam();
    }
    if (dt && !reduced && LIFE) stepLife(dt);
    if (dt) stepWater(dt);   // slow surface water survives reduced motion: it is the camera that hurts
    updateCam();
    renderer.render(scene, camera);
    // keep the frame budget: if we are slow, render fewer pixels
    if (raw > 0.03 && pr > 1) { pr = Math.max(1, pr - 0.25); renderer.setPixelRatio(pr); }
    else if (raw < 0.014 && pr < Math.min(window.devicePixelRatio || 1, 1.75)) {
      pr = Math.min(Math.min(window.devicePixelRatio || 1, 1.75), pr + 0.25); renderer.setPixelRatio(pr);
    }
  }
  function start() {
    if (running || !renderer) return;
    running = true; lastT = performance.now(); raf = requestAnimationFrame(tick);
  }
  function stop() {
    running = false; if (raf) cancelAnimationFrame(raf); raf = 0;
  }

  /* ---------- boot ---------- */

  function boot(THREEmod, opts) {
    THREE = THREEmod;
    host = document.getElementById('town-canvas');
    if (!host) return false;
    cam.target = new THREE.Vector3();
    _o = new THREE.Object3D();
    reduced = !!(opts && opts.reduced);
    mobileCap = opts && opts.mobile ? 1.6 : 1.75;
    pr = Math.min(window.devicePixelRatio || 1, mobileCap);
    renderer = new THREE.WebGLRenderer({ antialias: !(opts && opts.mobile), alpha: false, powerPreference: 'high-performance' });
    renderer.setPixelRatio(pr);
    renderer.setSize(host.clientWidth || 1, host.clientHeight || 1, false);
    canvas = renderer.domElement;
    canvas.setAttribute('tabindex', '0');
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', 'The town: seventeen buildings. Drag to turn it, or use the list of buildings below.');
    host.appendChild(canvas);
    camera = new THREE.PerspectiveCamera(30, (host.clientWidth || 1) / (host.clientHeight || 1), 0.5, 600);
    scene = new THREE.Scene();
    scene.background = new THREE.Color(PAL.bg);
    scene.fog = new THREE.Fog(PAL.bg, 120, 300);
    raycaster = new THREE.Raycaster();
    ndc = new THREE.Vector2();
    EDGE_MAT = new THREE.LineBasicMaterial({ color: 0x2b3a4e, transparent: true, opacity: 0.5 });

    scene.add(new THREE.HemisphereLight(0x3a5175, 0x0c131c, 3.1));
    var key = new THREE.DirectionalLight(0xbfd4f5, 2.4); key.position.set(-46, 64, 30); scene.add(key);
    var rim = new THREE.DirectionalLight(0x7f9ecb, 1.1); rim.position.set(40, 22, -46); scene.add(rim);
    var fill = new THREE.DirectionalLight(0xa8bcd6, 1.15); fill.position.set(20, 14, 50); scene.add(fill);
    var l1 = new THREE.PointLight(PAL.lime, 60, 40, 2); l1.position.set(-12.5, 11, 0); scene.add(l1);
    var l2 = new THREE.PointLight(0xffc48a, 40, 34, 2); l2.position.set(11, 8, 2); scene.add(l2);
    var l3 = new THREE.PointLight(0x8ad6ff, 26, 30, 2); l3.position.set(-0.3, 5, -7); scene.add(l3);

    root = new THREE.Group(); scene.add(root);
    ground(); world(); props(); buildings(); life(); buildGuide();
    syncSize(true);
    bind();
    start();
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) stop(); else if (!paused) start();
    });
    return true;
  }


  /* ---------- the guide ------------------------------------------------
     An old court jester, made of the same primitives as the buildings:
     cylinders, cones, boxes and one sphere for the face, in the town's
     own ink. He stands in the street so he belongs to the place, and he
     is only built when the tour needs him. The diamonds are flat and
     unlit on purpose - a shaded pattern sank into the tunic at night. */
  var GX = 1.6, GZ = 3.6, GUIDE = null;

  function buildGuide() {
    var CL = new THREE.Group();
    var mBody = lam(0x24303f), mFoot = lam(0x33445a);
    var mTrim = new THREE.MeshLambertMaterial({ color: 0x93a3b8, emissive: 0x222933 });
    var mHood = new THREE.MeshLambertMaterial({ color: 0x50647a, emissive: 0x161d26 });
    var mSkin = new THREE.MeshLambertMaterial({ color: 0xf9fcff, emissive: 0x363d47 });
    var mDark = new THREE.MeshBasicMaterial({ color: 0x0b1018 });
    var mBell = new THREE.MeshBasicMaterial({ color: 0xf0c05a });
    var mDiaA = new THREE.MeshBasicMaterial({ color: 0x9aabc0 });
    var mDiaB = new THREE.MeshBasicMaterial({ color: 0x33445a });
    box(CL, 0.19, 0.11, 0.32, -0.16, 0.0, 0.07, mFoot);
    box(CL, 0.19, 0.11, 0.32, 0.16, 0.0, 0.07, mFoot);
    cyl(CL, 0.10, 0.11, 0.36, 8, -0.16, 0.09, 0, mFoot);
    cyl(CL, 0.10, 0.11, 0.36, 8, 0.16, 0.09, 0, mFoot);
    var BY = 0.40, BH = 1.12, RT = 0.30, RB = 0.48;
    cyl(CL, RT, RB, BH, 18, 0, BY, 0, mBody);
    var rows = [0.56, 0.82, 1.08, 1.34];
    for (var dy = 0; dy < rows.length; dy++) {
      var y = rows[dy], r = RB - ((y - BY) / BH) * (RB - RT) + 0.028;
      for (var dx = -1; dx <= 1; dx += 2) {
        var a = dx * 0.44;
        var dm = new THREE.Mesh(new THREE.PlaneGeometry(0.215, 0.215), (dy + dx) % 2 ? mDiaB : mDiaA);
        dm.position.set(Math.sin(a) * r, y, Math.cos(a) * r);
        dm.rotation.y = a; dm.rotation.z = Math.PI / 4; CL.add(dm);
      }
    }
    for (var k2 = 0; k2 < 9; k2++) {
      var a2 = -Math.PI * 0.82 + k2 * (Math.PI * 1.64 / 8);
      var cp = new THREE.Mesh(new THREE.ConeGeometry(0.095, 0.30, 4), mTrim);
      cp.position.set(Math.sin(a2) * 0.35, 1.54, Math.cos(a2) * 0.35);
      cp.rotation.x = Math.PI; cp.rotation.y = a2; CL.add(cp);
    }
    put(CL, new THREE.SphereGeometry(0.31, 22, 16), mSkin, 0, 1.90, 0);
    put(CL, new THREE.SphereGeometry(0.060, 12, 10), mDark, -0.113, 1.965, 0.272);
    put(CL, new THREE.SphereGeometry(0.060, 12, 10), mDark, 0.113, 1.965, 0.272);
    var br1 = box(CL, 0.13, 0.024, 0.02, -0.116, 2.045, 0.262, mDark); br1.rotation.z = 0.15;
    var br2 = box(CL, 0.13, 0.024, 0.02, 0.116, 2.045, 0.262, mDark); br2.rotation.z = -0.15;
    var smile = new THREE.Mesh(new THREE.TorusGeometry(0.082, 0.019, 6, 16, Math.PI), mDark);
    smile.position.set(0, 1.83, 0.268); smile.rotation.z = Math.PI; CL.add(smile);
    var hood = new THREE.Mesh(new THREE.SphereGeometry(0.325, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.32), mHood);
    hood.position.set(0, 1.92, 0); CL.add(hood);
    [[-0.95, 0.05], [0.95, 0.05], [0.0, -1.02]].forEach(function (h) {
      var dir = new THREE.Vector3(Math.sin(h[0]), Math.cos(h[0]) * 0.94, Math.sin(h[1]));
      var horn = new THREE.Mesh(new THREE.ConeGeometry(0.13, 1.02, 8), mHood);
      horn.position.set(dir.x * 0.56, 2.02 + dir.y * 0.56, dir.z * 0.56);
      horn.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
      CL.add(horn);
      put(CL, new THREE.SphereGeometry(0.105, 12, 9), mBell, dir.x * 1.07, 2.02 + dir.y * 1.07, dir.z * 1.07);
    });
    CL.position.set(GX, 0.24, GZ);
    root.add(CL);
    GUIDE = CL;
  }

  /* a building lit for a moment, so the tour can point at one without a
     cursor. Lime is the districts' colour and these are his buildings. */
  function glow(id) {
    if (!built) return;
    built.forEach(function (r) {
      var on = !!id && r.b.id === id;
      r.M.body.emissive.setHex(on ? 0x22300e : 0x000000);
      r.M.body2.emissive.setHex(on ? 0x22300e : 0x000000);
      r.M.roof.emissive.setHex(on ? 0x141d08 : 0x000000);
    });
    hovered = id || null;
  }

  window.TOWN = {
    boot: boot,
    pause: function () { paused = true; stop(); },
    resume: function () { paused = false; start(); },
    hover: function (id) { if (renderer) setHover(id); },
    frameTown: function () { if (camera) { frameTown(); renderer.render(scene, camera); } },
    frameTour: function () { if (camera) { frameTown('tour'); } },
    camNow: function () {
      return { tx: cam.target.x, ty: cam.target.y, tz: cam.target.z, az: cam.az, el: cam.el, dist: cam.dist };
    },
    camSet: function (o) {
      if (!camera) return;
      if (o.tx !== undefined) cam.target.set(o.tx, o.ty, o.tz);
      if (o.az !== undefined) { cam.az = o.az; cam.el = o.el; cam.dist = o.dist; }
      updateCam();
    },
    guide: function () { return { x: GX, z: GZ }; },
    glow: glow,
    screenOf: function (id) {
      var b = null;
      CITY.buildings.forEach(function (o) { if (o.id === id) b = o; });
      if (!b || !camera) return null;
      var v = new THREE.Vector3(b.x, BASE + 2.6, b.z).project(camera);
      var r = canvas.getBoundingClientRect();
      return { x: (v.x * 0.5 + 0.5) * r.width, y: (-v.y * 0.5 + 0.5) * r.height };
    },
    ready: false
  };
})();
