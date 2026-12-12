/* Phraortes cinematic hero · dependency-free WebGL.
   A dark, warm scene: gold coins, rings, atoms and glass blocks rain through giant type as you scroll,
   spin in depth, then gather into a ring. Preloader with a live percentage ring on the first visit.
   Falls back to the static hero when WebGL or motion is unavailable. */
(function () {
  'use strict';
  var W = window, D = document;
  var root = D.getElementById('overview');
  if (!root || !root.classList.contains('cn')) return;
  var rm = W.matchMedia && W.matchMedia('(prefers-reduced-motion:reduce)').matches;
  var fb = D.querySelector('.h3-fb');
  var cv = root.querySelector('.cn-cv'), st = root.querySelector('.cn-st');
  var gl = null;
  function off() { root.classList.add('cn-off'); root.id = 'overview-3d'; if (fb) { fb.id = 'overview'; fb.classList.add('on') } killPre() }
  try { gl = cv.getContext('webgl', { antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: 'high-performance' }) } catch (e) { }

  /* ---------- preloader ---------- */
  var pre = null, preDone = false, seen = false;
  try { seen = sessionStorage.getItem('cn_seen') === '1' } catch (e) { }
  function killPre() { if (pre && pre.parentNode) pre.parentNode.removeChild(pre); pre = null; D.documentElement.classList.remove('cn-lock') }
  function buildPre() {
    pre = D.createElement('div'); pre.className = 'cn-pre'; pre.setAttribute('aria-hidden', 'true');
    var dots = ''; for (var i = 0; i < 28; i++) { var a = i / 28 * 360; dots += '<i style="transform:rotate(' + a + 'deg) translateY(-46px)"></i>' }
    pre.innerHTML = '<div class="cn-ring">' + dots + '<b id="cn-pct">0%</b></div>';
    D.body.appendChild(pre); D.documentElement.classList.add('cn-lock');
  }
  function runPre(ready) {
    var dots = pre.querySelectorAll('.cn-ring i'), pct = pre.querySelector('#cn-pct');
    var t0 = performance.now(), val = 0, finished = false;
    function step() {
      var el = (performance.now() - t0) / 1000;
      var target = ready() ? 1 : Math.min(.9, el / 2.4);
      val += (target - val) * .12; if (target >= 1 && val > .995) val = 1;
      var n = Math.round(val * 28);
      for (var i = 0; i < dots.length; i++) dots[i].classList.toggle('on', i < n);
      pct.textContent = Math.round(val * 100) + '%';
      if (val >= 1 && el > 1.1 && !finished) {
        finished = true; pre.classList.add('out'); preDone = true;
        try { sessionStorage.setItem('cn_seen', '1') } catch (e) { }
        setTimeout(function () { killPre(); root.classList.add('cn-in') }, 900); return
      }
      requestAnimationFrame(step)
    }
    step()
  }

  if (!gl || rm) {
    off(); return
  }
  if (!seen) buildPre(); else root.classList.add('cn-in');
  var loaded = D.readyState === 'complete';
  if (!loaded) W.addEventListener('load', function () { loaded = true });
  if (pre) runPre(function () { return loaded && ready });

  /* ---------- math ---------- */
  function persp(f, a, n, r) { var t = 1 / Math.tan(f / 2), nf = 1 / (n - r); return new Float32Array([t / a, 0, 0, 0, 0, t, 0, 0, 0, 0, (r + n) * nf, -1, 0, 0, 2 * r * n * nf, 0]) }
  function rot(rx, ry, rz) {
    var cx = Math.cos(rx), sx = Math.sin(rx), cy = Math.cos(ry), sy = Math.sin(ry), cz = Math.cos(rz), sz = Math.sin(rz);
    /* R = Rz * Ry * Rx, column major 3x3 */
    return [cz * cy, sz * cy, -sy,
      cz * sy * sx - sz * cx, sz * sy * sx + cz * cx, cy * sx,
      cz * sy * cx + sz * sx, sz * sy * cx - cz * sx, cy * cx]
  }
  function model(out, R, s, x, y, z) {
    out[0] = R[0] * s; out[1] = R[1] * s; out[2] = R[2] * s; out[3] = 0;
    out[4] = R[3] * s; out[5] = R[4] * s; out[6] = R[5] * s; out[7] = 0;
    out[8] = R[6] * s; out[9] = R[7] * s; out[10] = R[8] * s; out[11] = 0;
    out[12] = x; out[13] = y; out[14] = z; out[15] = 1;
  }
  function sstep(a, b, x) { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x) }
  function clamp(x, a, b) { return x < a ? a : x > b ? b : x }

  /* ---------- geometry ---------- */
  function mk() { return { p: [], n: [], i: [] } }
  function lathe(prof, seg) {
    var g = mk();
    for (var s = 0; s < prof.length - 1; s++) {
      var a = prof[s], b = prof[s + 1], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nr = dy / l, ny = -dx / l;
      var base = g.p.length / 3;
      for (var k = 0; k <= seg; k++) {
        var t = k / seg * Math.PI * 2, c = Math.cos(t), sn = Math.sin(t);
        g.p.push(a[0] * c, a[1], a[0] * sn, b[0] * c, b[1], b[0] * sn);
        g.n.push(nr * c, ny, nr * sn, nr * c, ny, nr * sn);
        if (k < seg) { var q = base + k * 2; g.i.push(q, q + 1, q + 2, q + 1, q + 3, q + 2) }
      }
    }
    return g;
  }
  function sphere(r, sg) {
    var g = mk();
    for (var y = 0; y <= sg; y++) for (var x = 0; x <= sg * 2; x++) {
      var v = y / sg * Math.PI, u = x / (sg * 2) * Math.PI * 2, nx = Math.sin(v) * Math.cos(u), ny = Math.cos(v), nz = Math.sin(v) * Math.sin(u);
      g.p.push(nx * r, ny * r, nz * r); g.n.push(nx, ny, nz);
    }
    for (var y2 = 0; y2 < sg; y2++) for (var x2 = 0; x2 < sg * 2; x2++) { var a = y2 * (sg * 2 + 1) + x2, b = a + sg * 2 + 1; g.i.push(a, b, a + 1, b, b + 1, a + 1) }
    return g;
  }
  function torus(R, r, sa, sb) {
    var g = mk();
    for (var i = 0; i <= sa; i++) for (var j = 0; j <= sb; j++) {
      var u = i / sa * Math.PI * 2, v = j / sb * Math.PI * 2, cu = Math.cos(u), su = Math.sin(u), cv2 = Math.cos(v), sv = Math.sin(v);
      g.p.push((R + r * cv2) * cu, r * sv, (R + r * cv2) * su); g.n.push(cv2 * cu, sv, cv2 * su);
    }
    for (var i2 = 0; i2 < sa; i2++) for (var j2 = 0; j2 < sb; j2++) { var a = i2 * (sb + 1) + j2, b = a + sb + 1; g.i.push(a, b, a + 1, b, b + 1, a + 1) }
    return g;
  }
  function box(w, h, d, bv) {
    /* box with a small chamfer: 6 big faces + 12 edge strips + 8 corner tris is heavy; use 6 faces slightly inset and chamfer via lathe-free trick = rounded normals blend */
    var g = mk(), x = w / 2, y = h / 2, z = d / 2;
    var F = [[[1, 0, 0], [[x, -y, -z], [x, y, -z], [x, y, z], [x, -y, z]]], [[-1, 0, 0], [[-x, -y, z], [-x, y, z], [-x, y, -z], [-x, -y, -z]]],
      [[0, 1, 0], [[-x, y, -z], [-x, y, z], [x, y, z], [x, y, -z]]], [[0, -1, 0], [[-x, -y, z], [-x, -y, -z], [x, -y, -z], [x, -y, z]]],
      [[0, 0, 1], [[-x, -y, z], [x, -y, z], [x, y, z], [-x, y, z]]], [[0, 0, -1], [[x, -y, -z], [-x, -y, -z], [-x, y, -z], [x, y, -z]]]];
    F.forEach(function (f) {
      var b = g.p.length / 3;
      f[1].forEach(function (p) {
        g.p.push(p[0], p[1], p[2]);
        /* blend the face normal toward the corner direction for a soft, bevelled highlight */
        var cn = [p[0] / x, p[1] / y, p[2] / z], nn = [f[0][0] + cn[0] * bv, f[0][1] + cn[1] * bv, f[0][2] + cn[2] * bv], l = Math.hypot(nn[0], nn[1], nn[2]);
        g.n.push(nn[0] / l, nn[1] / l, nn[2] / l)
      });
      g.i.push(b, b + 1, b + 2, b, b + 2, b + 3)
    });
    return g;
  }
  var GEO = {
    coin: lathe([[0, .09], [.5, .09], [.56, .13], [.9, .13], [1, .06], [1, -.06], [.9, -.13], [.56, -.13], [.5, -.09], [0, -.09]], 48),
    ring: torus(.7, .2, 40, 20),
    ball: sphere(.5, 20),
    pearl: sphere(1, 22),
    cube: box(1, 1, 1, .22),
    disc: lathe([[0, .04], [.95, .04], [1, 0], [.95, -.04], [0, -.04]], 40)
  };

  /* ---------- gl program ---------- */
  var vs = 'attribute vec3 aP;attribute vec3 aN;uniform mat4 uM;uniform mat4 uVP;varying vec3 vN;varying vec3 vW;' +
    'void main(){vec4 w=uM*vec4(aP,1.);vW=w.xyz;vN=(uM*vec4(aN,0.)).xyz;gl_Position=uVP*w;}';
  var fs = 'precision mediump float;varying vec3 vN;varying vec3 vW;uniform vec3 uCam;uniform vec3 uCol;uniform float uMet;uniform float uA;uniform float uFog;uniform float uT;' +
    'vec3 env(vec3 r){float h=r.y*.5+.5;vec3 top=vec3(1.,.66,.34)*1.15;vec3 mid=vec3(.06,.035,.03);vec3 bot=vec3(.95,.2,.08)*.8;' +
    'vec3 c=mix(bot,mid,smoothstep(.0,.42,h));c=mix(c,top,smoothstep(.55,1.,h));' +
    'c+=vec3(1.,.92,.78)*pow(max(dot(r,normalize(vec3(-.55,.55,.62))),0.),22.)*1.7;' +
    'c+=vec3(1.,.35,.18)*pow(max(dot(r,normalize(vec3(.85,.05,.35))),0.),10.)*.9;return c;}' +
    'void main(){vec3 N=normalize(vN);vec3 V=normalize(uCam-vW);vec3 R=reflect(-V,N);float nv=max(dot(N,V),0.);' +
    'float fr=pow(1.-nv,3.);vec3 L=normalize(vec3(-.5,.7,.6));float df=max(dot(N,L),0.);' +
    'vec3 dif=uCol*(.1+.85*df)*vec3(1.,.86,.72);vec3 e=env(R);vec3 sp=e*mix(vec3(.05),uCol,uMet);' +
    'vec3 col=mix(dif,sp,.1+uMet*.88)+fr*e*(.25+.3*uMet);' +
    'col+=vec3(1.,.28,.12)*pow(1.-nv,4.)*max(dot(N,normalize(vec3(.8,.1,.3))),0.)*.7;' +
    'col=col/(1.+col*.55);col=pow(col,vec3(.4545));col=mix(col,vec3(.035,.016,.01),uFog);gl_FragColor=vec4(col*uA,uA);}';
  function sh(t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o }
  var prog;
  try {
    prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error('link');
  } catch (e) { off(); return }
  gl.useProgram(prog);
  var aP = gl.getAttribLocation(prog, 'aP'), aN = gl.getAttribLocation(prog, 'aN');
  var U = {}; ['uM', 'uVP', 'uCam', 'uCol', 'uMet', 'uA', 'uFog', 'uT'].forEach(function (n) { U[n] = gl.getUniformLocation(prog, n) });
  Object.keys(GEO).forEach(function (k) {
    var g = GEO[k]; g.bp = gl.createBuffer(); g.bn = gl.createBuffer(); g.bi = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, g.bp); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(g.p), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, g.bn); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(g.n), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, g.bi); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(g.i), gl.STATIC_DRAW); g.c = g.i.length;
  });
  gl.enableVertexAttribArray(aP); gl.enableVertexAttribArray(aN);
  gl.enable(gl.DEPTH_TEST); gl.clearColor(0, 0, 0, 0);

  /* ---------- objects ---------- */
  var GOLD = [.93, .74, .34], ROSE = [.9, .45, .32], CREAM = [.95, .9, .8], INK = [.14, .1, .09], VIO = [.55, .42, .85];
  var KINDS = [
    { w: 4, parts: [{ g: 'coin', c: GOLD, m: 1, s: 1 }] },
    { w: 3, parts: [{ g: 'ring', c: GOLD, m: 1, s: 1 }] },
    { w: 2, parts: [{ g: 'ball', c: CREAM, m: .25, s: 1 }, { g: 'pearl', c: GOLD, m: 1, s: .18, o: [.72, 0, 0] }, { g: 'pearl', c: ROSE, m: .9, s: .15, o: [-.36, .62, 0] }, { g: 'pearl', c: GOLD, m: 1, s: .16, o: [-.36, -.62, .1] }] },
    { w: 2, parts: [{ g: 'cube', c: INK, m: .55, s: .8 }] },
    { w: 1, parts: [{ g: 'disc', c: VIO, m: .8, s: 1 }] }
  ];
  var N = Math.min(W.innerWidth < 700 ? 30 : 46, 60), objs = [], seed = 7;
  function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646 }
  var pool = []; KINDS.forEach(function (k, i) { for (var j = 0; j < k.w; j++) pool.push(i) });
  for (var i = 0; i < N; i++) {
    var z = -6 + rnd() * 6.3;
    objs.push({
      k: KINDS[pool[Math.floor(rnd() * pool.length)]], z: z, x0: (rnd() * 2 - 1), y0: rnd(), v: .55 + rnd() * .9, s: .5 + rnd() * .5,
      rx: rnd() * 6, ry: rnd() * 6, rz: rnd() * 6, sx: (rnd() - .5) * 2.2, sy: (rnd() - .5) * 2.2, sz: (rnd() - .5) * 1.4, ph: rnd() * 6.28, order: rnd()
    });
  }
  objs.sort(function (a, b) { return a.z - b.z });

  /* ---------- sizing + loop ---------- */
  var VP, M = new Float32Array(16), proj, ready = false, dpr = 1, wpx = 1, hpx = 1, camZ = 9, aspect = 1;
  function resize() {
    dpr = Math.min(W.devicePixelRatio || 1, W.innerWidth < 700 ? 2 : 1.75);
    var r = st.getBoundingClientRect(); wpx = Math.max(2, Math.round(r.width * dpr)); hpx = Math.max(2, Math.round(r.height * dpr));
    cv.width = wpx; cv.height = hpx; gl.viewport(0, 0, wpx, hpx); aspect = wpx / hpx;
    proj = persp(aspect < 1 ? .86 : .7, aspect, .1, 60);
  }
  var pointer = { x: 0, y: 0, sx: 0, sy: 0 };
  W.addEventListener('pointermove', function (e) { pointer.x = e.clientX / W.innerWidth * 2 - 1; pointer.y = e.clientY / W.innerHeight * 2 - 1 }, { passive: true });
  var big1 = root.querySelector('.cn-big .l1'), big2 = root.querySelector('.cn-big .l2'), big = root.querySelector('.cn-big');
  var phs = [].slice.call(root.querySelectorAll('.cn-ph')), hint = root.querySelector('.cn-hint');
  var RANGES = [[-1, .17], [.2, .4], [.43, .63], [.66, .88]], STY = ['rise', 'mask', 'flip', 'zoom'];
  function phase(i, p) {
    var el = phs[i]; if (!el) return;
    var a = RANGES[i][0], b = RANGES[i][1], fin = i === 0 ? 1 : sstep(a, a + .05, p), fout = 1 - sstep(b - .04, b, p);
    if (i === phs.length - 1) fout = 1 - sstep(.97, 1, p) * 0;
    var e = Math.min(fin, fout), ie = 1 - fin, ox = 1 - fout, T = '', cp = '', bl = 0;
    var kind = STY[i];
    if (kind === 'rise') { T = 'translate3d(0,' + (-40 * ox) + 'px,0)'; bl = 6 * ox }
    if (kind === 'mask') { T = 'translate3d(0,' + (60 * ie - 30 * ox) + 'px,0)'; cp = 'inset(0 0 ' + (100 * ie + 60 * ox) + '% 0)' }
    if (kind === 'flip') { T = 'perspective(900px) rotateX(' + (-70 * ie + 50 * ox) + 'deg) translate3d(0,' + (30 * ie) + 'px,0)'; bl = 5 * (ie + ox) }
    if (kind === 'zoom') { T = 'scale(' + (1.25 - .25 * fin + .15 * ox) + ')'; bl = 10 * (ie + ox) }
    el.style.opacity = e.toFixed(3); el.style.transform = T; el.style.filter = bl > .3 ? 'blur(' + bl.toFixed(1) + 'px)' : ''; el.style.clipPath = cp || ''; el.style.visibility = e < .01 ? 'hidden' : 'visible';
    el.style.pointerEvents = e > .6 ? 'auto' : 'none';
  }
  var t0 = performance.now(), prog01 = 0, vis = true, last = 0;
  new IntersectionObserver(function (es) { vis = es[0].isIntersecting }, { threshold: 0 }).observe(st);
  function draw(now) {
    requestAnimationFrame(draw);
    if (!vis) return;
    var t = (now - t0) / 1000;
    var r = root.getBoundingClientRect(), span = Math.max(1, r.height - W.innerHeight);
    var target = clamp(-r.top / span, 0, 1); prog01 += (target - prog01) * .14; var p = prog01;
    pointer.sx += (pointer.x - pointer.sx) * .05; pointer.sy += (pointer.y - pointer.sy) * .05;
    /* DOM choreography */
    phs.forEach(function (_, i) { phase(i, p) });
    if (big1) { big1.style.transform = 'translate3d(' + (-p * 34 + 6) + 'vw,0,0)' }
    if (big2) { big2.style.transform = 'translate3d(' + (p * 34 - 6) + 'vw,0,0)' }
    if (big) { big.style.opacity = (1 - sstep(.86, 1, p) * .85).toFixed(3) }
    if (hint) hint.style.opacity = (1 - sstep(.02, .08, p)).toFixed(3);
    /* camera */
    camZ = 9.5 - p * 2.2;
    var cx = pointer.sx * .7, cy = -pointer.sy * .45;
    var vp = new Float32Array(16), tz = -camZ;
    /* view = translate(-cx,-cy,-camZ); vp = proj * view */
    for (var c = 0; c < 4; c++) { var a0 = proj[c * 4], a1 = proj[c * 4 + 1], a2 = proj[c * 4 + 2], a3 = proj[c * 4 + 3]; vp[c * 4] = a0; vp[c * 4 + 1] = a1; vp[c * 4 + 2] = a2; vp[c * 4 + 3] = a3 }
    vp[12] = proj[0] * -cx + proj[4] * -cy + proj[8] * tz + proj[12]; vp[13] = proj[1] * -cx + proj[5] * -cy + proj[9] * tz + proj[13];
    vp[14] = proj[2] * -cx + proj[6] * -cy + proj[10] * tz + proj[14]; vp[15] = proj[3] * -cx + proj[7] * -cy + proj[11] * tz + proj[15];
    gl.uniformMatrix4fv(U.uVP, false, vp); gl.uniform3f(U.uCam, cx, cy, camZ);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    var dens = .3 + .5 * sstep(.05, .45, p), gather = sstep(.84, 1, p), travel = p * 15 + t * .18;
    objs.forEach(function (o, idx) {
      var show = sstep(o.order * .6, o.order * .6 + .15, dens + (o.order < dens ? .15 : 0) - .0);
      var spawn = o.order < dens ? 1 : 0; if (!spawn && gather < .01) return;
      var depthScale = 1 + (o.z + 6) * .02, halfH = (camZ - o.z) * Math.tan((aspect < 1 ? .86 : .7) / 2), halfW = halfH * aspect;
      var range = halfH * 2.6, y = ((o.y0 * range - travel * o.v * halfH * .55) % range + range) % range - range / 2;
      var x = o.x0 * halfW * 1.05 + Math.sin(t * .4 + o.ph) * .25 * o.v;
      var z = o.z, sc = o.s * (aspect < 1 ? .8 : 1);
      if (gather > 0) {
        var ang = idx / objs.length * Math.PI * 2 + t * .25, rr = (aspect < 1 ? 2.1 : 3.1);
        var gx = Math.cos(ang) * rr, gy = Math.sin(ang) * rr * .96, gz = -1;
        x += (gx - x) * gather; y += (gy - y) * gather; z += (gz - z) * gather; sc = sc + (.5 - sc) * gather;
      }
      var appear = spawn ? clamp(dens * 1.4 - o.order * 1.1 + .35, 0, 1) : gather;
      var fog = clamp((-z - 1.5) / 7, 0, .75) * (1 - gather * .7);
      var rxv = o.rx + t * o.sx * .6 + p * 9 * o.sx, ryv = o.ry + t * o.sy * .6 + p * 11 * o.sy, rzv = o.rz + t * o.sz * .4;
      if (gather > 0) { rxv *= 1 - gather * .8; ryv = ryv * (1 - gather) + (ang0(idx, t)) * gather; rzv *= 1 - gather }
      var R = rot(rxv, ryv, rzv);
      o.k.parts.forEach(function (pt) {
        var g = GEO[pt.g], so = (pt.o || [0, 0, 0]), s = sc * pt.s * appear * (pt.g === 'pearl' ? 1 : 1);
        if (s < .01) return;
        var ox = so[0] * sc, oy = so[1] * sc, oz = so[2] * sc;
        var wx = x + R[0] * ox + R[3] * oy + R[6] * oz, wy = y + R[1] * ox + R[4] * oy + R[7] * oz, wz = z + R[2] * ox + R[5] * oy + R[8] * oz;
        model(M, R, s * 1.15, wx, wy, wz);
        gl.uniformMatrix4fv(U.uM, false, M); gl.uniform3fv(U.uCol, pt.c); gl.uniform1f(U.uMet, pt.m); gl.uniform1f(U.uA, 1); gl.uniform1f(U.uFog, fog);
        gl.bindBuffer(gl.ARRAY_BUFFER, g.bp); gl.vertexAttribPointer(aP, 3, gl.FLOAT, false, 0, 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, g.bn); gl.vertexAttribPointer(aN, 3, gl.FLOAT, false, 0, 0);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, g.bi); gl.drawElements(gl.TRIANGLES, g.c, gl.UNSIGNED_SHORT, 0);
      });
    });
    if (!ready) { ready = true; root.classList.add('cn-ok') }
  }
  function ang0(i, t) { return Math.PI / 2 + Math.sin(t * .5 + i) * .2 }
  resize(); W.addEventListener('resize', resize);
  requestAnimationFrame(draw);
})();
