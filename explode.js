/* Mac / Guide — the teardown.
   A MacBook built from real parts, exploded and put back together by the
   visitor's scroll. Self-contained: it loads three.js, builds its own section
   under the hero, and drives itself with GSAP ScrollTrigger. If anything is
   missing it leaves the page alone. */
(function () {
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) return;
  var hero = document.querySelector('.sequence') || document.querySelector('.hero');
  if (!hero) return;

  /* ---------- the section, in the site's own colours ---------- */
  var CSS = ''
    + '#teardown{position:relative;height:340svh;background:linear-gradient(180deg,#08060f,#0d0a18 40%,#08060f)}'
    + '#teardown .td-pin{position:sticky;top:0;height:100svh;min-height:560px;overflow:hidden;display:grid;grid-template-rows:auto 1fr auto;padding:74px 0 18px}'
    + '#teardown .td-head{width:min(1120px,calc(100% - 40px));margin:0 auto;text-align:center;z-index:3;pointer-events:none}'
    + '#teardown .td-pill{display:inline-flex;align-items:center;gap:8px;font:11px/1 ui-monospace,Consolas,monospace;letter-spacing:.16em;text-transform:uppercase;color:#e2b8ff;border:1px solid #b429ff66;border-radius:999px;padding:7px 12px;background:rgba(180,41,255,.10)}'
    + '#teardown h2{margin:14px 0 6px;font-size:clamp(26px,4.4vw,54px);line-height:1.08;letter-spacing:-.04em;color:#fff}'
    + '#teardown h2 em{font-style:normal;background:linear-gradient(180deg,#fff,#c9a4ff);background-clip:text;color:transparent}'
    + '#teardown .td-sub{margin:0;color:#b9a7d4;font-size:13.5px;max-width:44ch;margin-inline:auto}'
    + '#teardown .td-stage{position:relative;z-index:1;min-height:0}'
    + '#teardown canvas{position:absolute;inset:0;width:100%;height:100%;display:block}'
    + '#teardown .td-labels{position:absolute;inset:0;pointer-events:none}'
    + '#teardown .td-label{position:absolute;transform:translate(-50%,-50%);opacity:0;will-change:transform,opacity;white-space:nowrap;'
    + 'font:11px/1.25 ui-monospace,Consolas,monospace;letter-spacing:.04em;color:#f3e9ff;background:rgba(20,12,34,.86);border:1px solid #b429ff66;'
    + 'border-radius:8px;padding:6px 9px;box-shadow:0 8px 24px rgba(0,0,0,.5)}'
    + '#teardown .td-label b{display:block;font:700 11px/1.3 system-ui,Arial;letter-spacing:0;color:#fff}'
    + '#teardown .td-label i{font-style:normal;color:#b9a7d4}'
    + '#teardown .td-label:after{content:"";position:absolute;left:50%;top:100%;width:1px;height:14px;background:linear-gradient(#b429ffaa,transparent)}'
    + '#teardown .td-rail{width:min(1120px,calc(100% - 40px));margin:0 auto;z-index:3}'
    + '#teardown .td-rail div{height:2px;background:rgba(180,41,255,.18);border-radius:2px;overflow:hidden}'
    + '#teardown .td-rail i{display:block;height:100%;width:0%;background:linear-gradient(90deg,#7a2bff,#d36bff);box-shadow:0 0 14px #b429ff}'
    + '#teardown .td-rail p{margin:8px 0 0;display:flex;justify-content:space-between;gap:10px;color:#8f7fac;font:10.5px/1 ui-monospace,Consolas,monospace;letter-spacing:.1em;text-transform:uppercase}'
    + '@media(max-width:740px){#teardown{height:300svh}#teardown .td-pin{padding:66px 0 12px}'
    + '#teardown h2{font-size:clamp(23px,6.4vw,32px)}#teardown .td-sub{font-size:12px;max-width:32ch}'
    + '#teardown .td-label{font-size:10px;padding:5px 7px}}';

  var st = document.createElement('style');
  st.textContent = CSS;
  document.head.appendChild(st);

  var sec = document.createElement('section');
  sec.id = 'teardown';
  sec.setAttribute('aria-label', 'Inside the MacBook Pro');
  sec.innerHTML = ''
    + '<div class="td-pin">'
    + '<div class="td-head">'
    + '<span class="td-pill">Teardown / 3D</span>'
    + '<h2>Every part, <em>one scroll away.</em></h2>'
    + '<p class="td-sub">Scroll: the machine comes apart, then goes back together.</p>'
    + '</div>'
    + '<div class="td-stage"><canvas id="td-canvas" aria-hidden="true"></canvas><div class="td-labels" id="td-labels"></div></div>'
    + '<div class="td-rail"><div><i id="td-bar"></i></div><p><span id="td-phase">assembled</span><span>14-inch MacBook Pro · M6</span></p></div>'
    + '</div>';
  hero.parentNode.insertBefore(sec, hero.nextSibling);

  var canvas = sec.querySelector('#td-canvas');
  var labelHost = sec.querySelector('#td-labels');
  var bar = sec.querySelector('#td-bar');
  var phase = sec.querySelector('#td-phase');

  /* ---------- the parts model ---------- */
  var T = null; // THREE, set on init

  function rr(shape, w, h, r) {
    var x = -w / 2, y = -h / 2;
    r = Math.min(r, w / 2, h / 2);
    shape.moveTo(x + r, y);
    shape.lineTo(x + w - r, y);
    shape.quadraticCurveTo(x + w, y, x + w, y + r);
    shape.lineTo(x + w, y + h - r);
    shape.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    shape.lineTo(x + r, y + h);
    shape.quadraticCurveTo(x, y + h, x, y + h - r);
    shape.lineTo(x, y + r);
    shape.quadraticCurveTo(x, y, x + r, y);
    return shape;
  }

  /* A rounded slab of metal or glass: w × d footprint, h tall, r corner radius.
     Sits with its base at y = 0. */
  function slab(w, h, d, r) {
    var s = rr(new T.Shape(), w, d, r);
    var g = new T.ExtrudeGeometry(s, {
      depth: Math.max(h - 0.02, 0.02), bevelEnabled: true,
      bevelSize: Math.min(r * 0.45, 0.14), bevelThickness: Math.min(h * 0.22, 0.07),
      bevelSegments: 2, curveSegments: 5
    });
    g.rotateX(-Math.PI / 2);
    g.computeBoundingBox();
    var bb = g.boundingBox;
    g.translate(0, -bb.min.y, 0);
    g.computeVertexNormals();
    return g;
  }

  function box(w, h, d) { return new T.BoxGeometry(w, h, d); }

  function mat(color, metal, rough) {
    return new T.MeshStandardMaterial({ color: color, metalness: metal, roughness: rough });
  }

  /* ---------- the screen: a real macOS desktop, drawn once per finish ---------- */
  function screenTexture(tint) {
    var c = document.createElement('canvas');
    c.width = 1024; c.height = 640;
    var g = c.getContext('2d');
    var grd = g.createLinearGradient(0, 0, 1024, 640);
    grd.addColorStop(0, tint[0]); grd.addColorStop(0.55, tint[1]); grd.addColorStop(1, tint[2]);
    g.fillStyle = grd; g.fillRect(0, 0, 1024, 640);
    // soft light bloom
    var rg = g.createRadialGradient(700, 150, 20, 700, 150, 620);
    rg.addColorStop(0, 'rgba(255,255,255,.30)'); rg.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = rg; g.fillRect(0, 0, 1024, 640);
    // menu bar
    g.fillStyle = 'rgba(14,10,22,.42)'; g.fillRect(0, 0, 1024, 26);
    g.fillStyle = 'rgba(255,255,255,.92)';
    g.font = '600 13px system-ui, Arial';
    g.fillText('Finder', 18, 18);
    g.font = '500 13px system-ui, Arial';
    var menu = ['File', 'Edit', 'View', 'Go', 'Window', 'Help'];
    var mx = 78;
    menu.forEach(function (m) { g.fillText(m, mx, 18); mx += g.measureText(m).width + 20; });
    g.textAlign = 'right';
    g.fillText('Sun 13 Dec  20:14', 1000, 18);
    g.fillRect(930, 9, 16, 10);
    g.beginPath(); g.arc(908, 14, 7, Math.PI * 0.2, Math.PI * 1.8); g.fill();
    g.textAlign = 'left';
    // window
    var wx = 120, wy = 96, ww = 560, wh = 340;
    g.save();
    g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 30; g.shadowOffsetY = 14;
    g.fillStyle = 'rgba(246,242,255,.97)';
    rr2(g, wx, wy, ww, wh, 12); g.fill();
    g.restore();
    g.fillStyle = '#ece6f7'; rr2(g, wx, wy, ww, 30, 12); g.fill();
    g.fillStyle = '#ece6f7'; g.fillRect(wx, wy + 18, ww, 12);
    ['#e2705f', '#e6b04a', '#79b76a'].forEach(function (c2, i) {
      g.fillStyle = c2; g.beginPath(); g.arc(wx + 18 + i * 18, wy + 15, 5.2, 0, 7); g.fill();
    });
    g.fillStyle = '#6a6079'; g.font = '600 12px system-ui, Arial'; g.textAlign = 'center';
    g.fillText('Mac / Guide', wx + ww / 2, wy + 19);
    g.textAlign = 'left';
    // sidebar
    g.fillStyle = '#f4f0fb'; g.fillRect(wx + 1, wy + 30, 150, wh - 31);
    g.fillStyle = '#8d7fa8'; g.font = '600 11px system-ui, Arial';
    ['Mac', 'Guide', 'Portfolio', 'Projects', 'Certificates', 'Notes'].forEach(function (it, i) {
      g.fillStyle = i === 1 ? '#3a2d52' : '#8d7fa8';
      g.fillText(it, wx + 20, wy + 56 + i * 26);
    });
    // rows
    for (var i = 0; i < 5; i++) {
      g.fillStyle = 'rgba(120,90,180,.10)'; rr2(g, wx + 172, wy + 50 + i * 46, ww - 196, 34, 7); g.fill();
      g.fillStyle = 'rgba(90,70,130,.35)';
      g.fillRect(wx + 188, wy + 60 + i * 46, 90 + (i % 3) * 40, 5);
      g.fillRect(wx + 188, wy + 71 + i * 46, 150 + (i % 2) * 60, 4);
    }
    // dock
    g.fillStyle = 'rgba(250,247,255,.30)'; rr2(g, 300, 566, 424, 56, 16); g.fill();
    var cols = ['#b98cff', '#7fd3ff', '#ffb36b', '#8fe0a8', '#ff8fb3', '#c9c2ff', '#9aa6ff'];
    cols.forEach(function (c2, i) {
      g.fillStyle = c2; rr2(g, 322 + i * 56, 578, 38, 34, 9); g.fill();
    });
    var t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace || undefined;
    t.anisotropy = 4;
    return t;
  }
  function rr2(g, x, y, w, h, r) {
    g.beginPath();
    g.moveTo(x + r, y); g.lineTo(x + w - r, y); g.quadraticCurveTo(x + w, y, x + w, y + r);
    g.lineTo(x + w, y + h - r); g.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    g.lineTo(x + r, y + h); g.quadraticCurveTo(x, y + h, x, y + h - r);
    g.lineTo(x, y + r); g.quadraticCurveTo(x, y, x + r, y);
    g.closePath();
  }

  /* ---------- grille / fan textures ---------- */
  function grilleTexture() {
    var c = document.createElement('canvas'); c.width = 128; c.height = 32;
    var g = c.getContext('2d');
    g.clearRect(0, 0, 128, 32);
    g.fillStyle = 'rgba(0,0,0,.55)';
    for (var y = 6; y < 32; y += 7) for (var x = 4; x < 128; x += 7) {
      g.beginPath(); g.arc(x, y, 1.9, 0, 7); g.fill();
    }
    return new T.CanvasTexture(c);
  }
  function fanTexture() {
    var c = document.createElement('canvas'); c.width = 256; c.height = 256;
    var g = c.getContext('2d');
    g.fillStyle = '#15131a'; g.fillRect(0, 0, 256, 256);
    g.translate(128, 128);
    for (var i = 0; i < 9; i++) {
      g.rotate(Math.PI * 2 / 9);
      g.fillStyle = 'rgba(190,180,205,.55)';
      g.beginPath(); g.ellipse(0, -62, 20, 58, 0, 0, 7); g.fill();
    }
    g.fillStyle = '#2a2633'; g.beginPath(); g.arc(0, 0, 34, 0, 7); g.fill();
    return new T.CanvasTexture(c);
  }
  function chipTexture() {
    var c = document.createElement('canvas'); c.width = 256; c.height = 256;
    var g = c.getContext('2d');
    g.fillStyle = '#b9bcc6'; g.fillRect(0, 0, 256, 256);
    g.fillStyle = 'rgba(255,255,255,.35)';
    for (var i = 0; i < 10; i++) g.fillRect(10 + i * 24, 8, 12, 240);
    g.fillStyle = '#23222a'; g.font = '700 74px system-ui, Arial'; g.textAlign = 'center';
    g.fillText('M6', 128, 150);
    g.font = '600 20px system-ui, Arial'; g.fillText('PRO', 128, 186);
    return new T.CanvasTexture(c);
  }

  /* ---------- the machine ---------- */
  /* cfg: {w,d,h,lidD,finish,internals} */
  function build(cfg) {
    var W = cfg.w, D = cfg.d, H = cfg.h, LD = cfg.lidD;
    var baseH = H * 0.52, deckH = H * 0.48;
    var alu = mat(cfg.finish.body, 0.92, 0.34);
    var aluDark = mat(cfg.finish.dark, 0.85, 0.42);
    var keyMat = mat(0x1b1a20, 0.35, 0.62);
    var glass = new T.MeshStandardMaterial({ color: 0x08070c, metalness: 0.15, roughness: 0.06 });
    var black = mat(0x0d0c11, 0.3, 0.55);

    var root = new T.Group();
    var parts = {};

    /* bottom case */
    var bottom = new T.Group();
    var bm = new T.Mesh(slab(W, baseH, D, Math.min(W, D) * 0.045), alu);
    bottom.add(bm);
    // feet
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (q) {
      var f = new T.Mesh(new T.CylinderGeometry(0.7, 0.7, 0.16, 12), black);
      f.position.set(q[0] * (W / 2 - 3.4), -0.02, q[1] * (D / 2 - 3.4));
      bottom.add(f);
    });
    // side vents
    [-1, 1].forEach(function (s) {
      var v = new T.Mesh(box(0.06, 0.32, D * 0.42), black);
      v.position.set(s * (W / 2 - 0.02), baseH * 0.62, 0);
      bottom.add(v);
    });
    parts.bottom = bottom;
    root.add(bottom);

    /* ports on the side walls */
    var ports = new T.Group();
    var portRows = [
      { s: -1, y: baseH * 0.62, items: [[1.0, 0.34, 2.4], [1.0, 0.30, 1.6], [1.0, 0.30, 1.6], [1.0, 0.28, 0.9]] },
      { s: 1, y: baseH * 0.62, items: [[1.0, 0.30, 1.5], [1.0, 0.30, 1.5], [1.0, 0.34, 2.0], [1.0, 0.30, 3.2]] }
    ];
    portRows.forEach(function (row) {
      var z = -D * 0.30;
      row.items.forEach(function (it) {
        var p = new T.Mesh(box(0.5, it[1], it[2]), black);
        p.position.set(row.s * (W / 2 - 0.16), row.y, z);
        ports.add(p);
        z += it[2] + 0.55;
      });
    });
    parts.ports = ports;
    root.add(ports);

    /* top case / deck */
    var top = new T.Group();
    top.position.y = baseH;
    var tm = new T.Mesh(slab(W, deckH, D, Math.min(W, D) * 0.045), alu);
    top.add(tm);
    // keyboard well
    var kw = W * 0.82, kd = D * 0.40;
    var well = new T.Mesh(box(kw + 0.5, 0.06, kd + 0.5), aluDark);
    well.position.set(0, deckH - 0.02, -D * 0.06);
    top.add(well);
    // speaker grilles
    var gt = grilleTexture();
    [-1, 1].forEach(function (s) {
      var gr = new T.Mesh(new T.PlaneGeometry(kw * 0.46, kd * 0.30),
        new T.MeshBasicMaterial({ map: gt, transparent: true, opacity: 0.5 }));
      gr.rotation.x = -Math.PI / 2;
      gr.position.set(s * (kw * 0.30), deckH + 0.005, -D * 0.30);
      top.add(gr);
    });
    parts.top = top;
    root.add(top);

    /* keyboard */
    var keys = new T.Group();
    keys.position.set(0, baseH + deckH - 0.01, -D * 0.06);
    var cols = 14, rows = 6;
    var kwid = kw / cols, kh = kd / rows;
    var keyGeo = slab(kwid * 0.90, 0.14, kh * 0.86, 0.09);
    var inst = new T.InstancedMesh(keyGeo, keyMat, cols * rows);
    var m4 = new T.Matrix4();
    var idx = 0, keyPos = [];
    for (var r = 0; r < rows; r++) {
      for (var c = 0; c < cols; c++) {
        var kx = -kw / 2 + kwid * (c + 0.5);
        var kz = -kd / 2 + kh * (r + 0.5);
        var sc = (r === 0 ? 0.72 : 1);
        m4.makeScale(1, sc, 1);
        m4.setPosition(kx, r === 0 ? -0.04 : 0, kz);
        inst.setMatrixAt(idx, m4);
        keyPos.push([kx, kz, c]);
        idx++;
      }
    }
    inst.instanceMatrix.needsUpdate = true;
    keys.add(inst);
    parts.keys = keys;
    root.add(keys);

    /* trackpad */
    var pad = new T.Group();
    var pw = W * 0.42, pd = D * 0.30;
    var padMesh = new T.Mesh(slab(pw, 0.06, pd, 0.6),
      new T.MeshStandardMaterial({ color: cfg.finish.pad, metalness: 0.45, roughness: 0.16 }));
    padMesh.position.y = baseH + deckH - 0.02;
    padMesh.position.z = D * 0.24;
    pad.add(padMesh);
    parts.trackpad = pad;
    root.add(pad);

    /* internals: battery, board, chip, fans */
    var internals = new T.Group();
    if (cfg.internals) {
      var bat = new T.Group();
      var cellW = W * 0.28, cellD = D * 0.30;
      var cellMat = mat(0x26242b, 0.25, 0.72);
      var cellTop = mat(0x3a3742, 0.2, 0.6);
      for (var bx = 0; bx < 3; bx++) for (var bz = 0; bz < 2; bz++) {
        var cell = new T.Mesh(slab(cellW, baseH * 0.62, cellD, 0.5), cellMat);
        cell.position.set((bx - 1) * (cellW + 0.5), 0.12, (bz - 0.5) * (cellD + 0.6));
        bat.add(cell);
        var lab = new T.Mesh(new T.PlaneGeometry(cellW * 0.7, cellD * 0.5), new T.MeshBasicMaterial({ color: 0x6f6a7d, transparent: true, opacity: 0.35 }));
        lab.rotation.x = -Math.PI / 2; lab.position.set(cell.position.x, 0.12 + baseH * 0.62 + 0.005, cell.position.z);
        bat.add(lab);
      }
      parts.battery = bat;
      internals.add(bat);

      var board = new T.Group();
      var pcb = new T.Mesh(box(W * 0.42, 0.14, D * 0.34), mat(0x18321f, 0.2, 0.8));
      pcb.position.set(0, 0.30, -D * 0.30);
      board.add(pcb);
      var chip = new T.Mesh(slab(2.4, 0.22, 2.4, 0.12), new T.MeshStandardMaterial({ color: 0xbfc3cc, metalness: 0.95, roughness: 0.28, map: chipTexture() }));
      chip.position.set(-1.2, 0.38, -D * 0.30);
      board.add(chip);
      [[3.4, -0.9], [3.4, 1.2], [-4.6, -0.9], [-4.6, 1.2]].forEach(function (p) {
        var ram = new T.Mesh(box(1.5, 0.14, 1.0), mat(0x2a2a33, 0.6, 0.4));
        ram.position.set(p[0], 0.40, -D * 0.30 + p[1]);
        board.add(ram);
      });
      var ssd = new T.Mesh(box(3.2, 0.12, 1.6), mat(0x33333d, 0.7, 0.35));
      ssd.position.set(6.4, 0.39, -D * 0.30);
      board.add(ssd);
      parts.board = board;
      internals.add(board);

      var fans = new T.Group();
      var ft = fanTexture();
      [-1, 1].forEach(function (s) {
        var fan = new T.Mesh(new T.CylinderGeometry(2.9, 2.9, 0.55, 24), mat(0x1a1a20, 0.4, 0.6));
        fan.position.set(s * (W * 0.28), 0.34, -D * 0.34);
        fans.add(fan);
        var top2 = new T.Mesh(new T.CircleGeometry(2.7, 24), new T.MeshBasicMaterial({ map: ft }));
        top2.rotation.x = -Math.PI / 2;
        top2.position.set(s * (W * 0.28), 0.62, -D * 0.34);
        fans.add(top2);
      });
      parts.fans = fans;
      internals.add(fans);
    }
    root.add(internals);

    /* display assembly — built flat, then the group tilts it open */
    var display = new T.Group();
    display.position.set(0, baseH + deckH - 0.12, -D / 2 + 0.2);
    var lid = new T.Mesh(slab(W, 0.34, LD, Math.min(W, LD) * 0.05), alu);
    lid.position.set(0, 0, LD / 2);
    display.add(lid);
    var bezel = new T.Mesh(new T.PlaneGeometry(W - 1.3, LD - 1.5), glass);
    bezel.rotation.x = Math.PI / 2;
    bezel.position.set(0, -0.012, LD / 2);
    display.add(bezel);
    var scr = new T.Mesh(new T.PlaneGeometry(W - 3.1, (W - 3.1) * 0.625),
      new T.MeshBasicMaterial({ map: screenTexture(cfg.finish.screen) }));
    scr.rotation.x = Math.PI / 2;
    scr.rotation.z = Math.PI;
    scr.position.set(0, -0.02, LD / 2 - 0.7);
    display.add(scr);
    var notch = new T.Mesh(box(3.4, 0.04, 0.55), black);
    notch.position.set(0, -0.025, LD - 1.0);
    display.add(notch);
    var hinge = new T.Mesh(new T.CylinderGeometry(0.4, 0.4, W - 8, 18), aluDark);
    hinge.rotation.z = Math.PI / 2;
    hinge.position.set(0, 0.06, 0.12);
    display.add(hinge);
    parts.display = display;
    parts.screen = scr;
    root.add(display);

    return { root: root, parts: parts, W: W, D: D, H: H, baseH: baseH, deckH: deckH, keyPos: keyPos, cols: cols };
  }

  /* ---------- three.js, loaded on demand ---------- */
  function loadThree(cb) {
    if (window.THREE) { cb(); return; }
    var s = document.createElement('script');
    s.src = 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js';
    s.onload = cb;
    s.onerror = function () { sec.style.display = 'none'; };
    document.head.appendChild(s);
  }

  var P = null, T = null, cam = null, renderer = null, scene = null;
  var state = { p: 0, spin: -0.42, run: false };

  var LABELS = [
    { k: 'display', a: 'الشاشة', e: 'Display', b: 'Liquid Retina XDR', f: 'Liquid Retina XDR', o: [0, -40], t: [0.10, 0.55] },
    { k: 'keys', a: 'الكيبورد', e: 'Keyboard', b: '14 مفتاح + Touch ID', f: '14 keys + Touch ID', o: [-0.26, -4], t: [0.34, 0.88] },
    { k: 'trackpad', a: 'التراك باد', e: 'Trackpad', b: 'زجاج · Force Touch', f: 'Glass · Force Touch', o: [0.26, 40], t: [0.40, 0.92] },
    { k: 'board', a: 'اللوحة والشرائح', e: 'Logic board', b: 'M6 Pro', f: 'M6 Pro', o: [-0.28, -34], t: [0.52, 1.0] },
    { k: 'fans', a: 'مراوح', e: 'Fans', b: '2 × تبريد', f: '2 × cooling', o: [0.28, -58], t: [0.54, 1.0] },
    { k: 'battery', a: 'البطارية', e: 'Battery', b: '6 خلايا', f: '6-cell', o: [0.28, 22], t: [0.56, 1.0] },
    { k: 'bottom', a: 'الهيكل', e: 'Enclosure', b: 'ألومنيوم', f: 'Aluminium', o: [0, 84], t: [0.62, 1.0] }
  ];
  function isAr() { return (document.documentElement.getAttribute('lang') || 'en').indexOf('ar') === 0; }
  var labelEls = LABELS.map(function (l) {
    var d = document.createElement('div');
    d.className = 'td-label';
    labelHost.appendChild(d);
    return d;
  });
  function paintLabels() {
    var ar = isAr();
    LABELS.forEach(function (l, i) {
      labelEls[i].innerHTML = '<b>' + (ar ? l.a : l.e) + '</b><i>' + (ar ? l.b : l.f) + '</i>';
    });
    if (!state.p) phase.textContent = ar ? 'مجمع' : 'assembled';
  }
  paintLabels();
  new MutationObserver(paintLabels).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });

  function boot() {
    T = window.THREE;
    renderer = new T.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
    renderer.outputColorSpace = T.SRGBColorSpace;
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;

    scene = new T.Scene();
    (function env() {
      var c = document.createElement('canvas'); c.width = 64; c.height = 256;
      var g = c.getContext('2d');
      var grd = g.createLinearGradient(0, 0, 0, 256);
      grd.addColorStop(0, '#cfc8e6'); grd.addColorStop(.30, '#8b81a8');
      grd.addColorStop(.52, '#3a3450'); grd.addColorStop(.62, '#221d33'); grd.addColorStop(1, '#0c0a14');
      g.fillStyle = grd; g.fillRect(0, 0, 64, 256);
      g.fillStyle = '#ffffff'; g.fillRect(0, 6, 64, 30);
      g.fillStyle = '#b7a4ff'; g.fillRect(0, 40, 64, 14);
      var t = new T.CanvasTexture(c);
      t.mapping = T.EquirectangularReflectionMapping;
      t.colorSpace = T.SRGBColorSpace;
      scene.environment = t;
    })();
    scene.add(new T.AmbientLight(0xffffff, .55));
    var key = new T.DirectionalLight(0xffffff, 4.2); key.position.set(8, 16, 12); scene.add(key);
    var rim = new T.DirectionalLight(0xc08bff, 5.0); rim.position.set(-14, 9, -12); scene.add(rim);
    var fill = new T.DirectionalLight(0x9fb8ff, 2.2); fill.position.set(14, 4, 10); scene.add(fill);
    var edge = new T.DirectionalLight(0xffffff, 2.6); edge.position.set(-10, -4, 8); scene.add(edge);

    var FIN = { body: 0x3a3a42, dark: 0x24242a, pad: 0x2e2e36, screen: ['#241a3c', '#3b2160', '#120d1e'] };
    var m = build({ w: 31.26, d: 22.12, h: 1.55, lidD: 21.6, finish: FIN, internals: true });
    scene.add(m.root);
    state.root = m.root;
    P = m.parts;
    m.parts.display.rotation.x = -1.35;
    Object.keys(P).forEach(function (k) { P[k].userData.base = P[k].position.clone(); });

    cam = new T.PerspectiveCamera(30, 1, .5, 500);
    resize();
    state.run = true;
    tick();
    if (window.ScrollTrigger) wire();
  }

  /* explode: one value, per-part ranges, so it comes apart and goes back */
  function applyExplode(e) {
    if (!P) return;
    var st2 = { battery: [.06, .30], fans: [.10, .34], board: [.16, .44], top: [.30, .58],
      trackpad: [.36, .64], keys: [.42, .72], bottom: [.50, .78], display: [.10, .62] };
    function ease(t) { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }
    Object.keys(st2).forEach(function (k) {
      var el = P[k]; if (!el) return;
      var r = st2[k], p = ease((e - r[0]) / (r[1] - r[0])), b = el.userData.base;
      if (k === 'display') { el.position.set(b.x, b.y + p * 11.5, b.z - p * 1.2); el.rotation.x = -1.35 - p * 0.30; }
      else if (k === 'keys') { el.position.set(b.x, b.y + p * 9.2, b.z); }
      else if (k === 'trackpad') { el.position.set(b.x, b.y + p * 7.9, b.z); }
      else if (k === 'top') { el.position.set(b.x, b.y + p * 6.4, b.z); }
      else if (k === 'board') { el.position.set(b.x, b.y + p * 4.4, b.z); }
      else if (k === 'fans') { el.position.set(b.x, b.y + p * 3.6, b.z); }
      else if (k === 'battery') { el.position.set(b.x, b.y + p * 2.2, b.z); }
      else if (k === 'bottom') { el.position.set(b.x, b.y - p * 0.9, b.z); }
    });
  }

  var v3 = null;
  function project(pos) {
    v3 = v3 || new T.Vector3();
    v3.copy(pos).project(cam);
    return { x: (v3.x * .5 + .5) * canvas.clientWidth, y: (-v3.y * .5 + .5) * canvas.clientHeight };
  }

  function tick() {
    if (!state.run) return;
    requestAnimationFrame(tick);
    var r = canvas.getBoundingClientRect();
    if (r.bottom < -80 || r.top > innerHeight + 80) return;
    applyExplode(state.p);
    if (P && P.root) P.root.rotation.y = state.spin + Math.sin(state.p * 3.1) * 0.06;
    /* labels follow their part, pushed apart so they never stack */
    var W = canvas.clientWidth, live = [];
    LABELS.forEach(function (l, i) {
      var el = P && P[l.k]; if (!el) return;
      var on = state.p >= l.t[0] && state.p <= l.t[1];
      var box = labelEls[i];
      box.style.opacity = on ? 1 : 0;
      if (!on) return;
      var pt = project(el.position.clone().add(new T.Vector3(0, l.k === 'display' ? 6 : 1.6, 0)));
      var dx = Math.max(-150, Math.min(150, l.o[0] * W));
      live.push({ box: box, x: pt.x + dx, y: pt.y + l.o[1] });
    });
    live.sort(function (a, b) { return a.y - b.y; });
    for (var i = 1; i < live.length; i++) {
      var gap = 34, min = live[i - 1].y + gap;
      if (live[i].y < min) live[i].y = min;
    }
    live.forEach(function (q) {
      q.box.style.transform = 'translate(-50%,-50%) translate(' + q.x.toFixed(1) + 'px,' + q.y.toFixed(1) + 'px)';
    });
    renderer.render(scene, cam);
  }

  function resize() {
    var r = canvas.getBoundingClientRect();
    var w = Math.max(1, Math.round(r.width)), h = Math.max(1, Math.round(r.height));
    renderer.setSize(w, h, false);
    cam.aspect = w / h;
    var bb = new T.Box3().setFromObject(state.root || scene);
    var sph = bb.getBoundingSphere(new T.Sphere());
    var fov = 30 * Math.PI / 180;
    var dv = sph.radius / Math.sin(fov / 2);
    var dh = sph.radius / Math.sin(Math.atan(Math.tan(fov / 2) * cam.aspect));
    var d = Math.max(dv, dh) * 1.06;
    var pitch = 0.34;
    var c = sph.center;
    cam.position.set(c.x + Math.sin(state.spin) * d * Math.cos(pitch), c.y + d * Math.sin(pitch), c.z + Math.cos(state.spin) * d * Math.cos(pitch));
    cam.lookAt(c);
    cam.updateProjectionMatrix();
  }

  function wire() {
    var ST = window.ScrollTrigger;
    ST.create({
      trigger: sec, start: 'top top', end: 'bottom bottom', scrub: 0.5,
      onUpdate: function (self) {
        var t = self.progress;
        /* 0 -> 1 explodes, 1 -> 0 comes back together */
        state.p = t < 0.55 ? t / 0.55 : Math.max(0, 1 - (t - 0.55) / 0.45);
        state.spin = -0.42 + t * 0.85;
        bar.style.width = (t * 100).toFixed(1) + '%';
        var ar = isAr();
        phase.textContent = ar ? (t < 0.45 ? 'يتفكك' : t < 0.62 ? 'مفكوك' : 'يرجع تاني')
                              : (t < 0.45 ? 'coming apart' : t < 0.62 ? 'in pieces' : 'reassembling');
        resize();
      }
    });
    addEventListener('resize', function () { if (P) resize(); }, { passive: true });
  }

  loadThree(boot);
})();
