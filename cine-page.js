/* Phraortes page heroes · the cinematic engine from the home page, themed per page.
   Gold objects drift and spin behind the page title; scroll pushes them through giant outlined type.
   Skips light heroes, reduced motion and devices without WebGL. */
(function () {
  'use strict';
  var W = window, D = document;
  if (W.__cp) return; W.__cp = 1;
  var file = (location.pathname.split('/').pop() || 'index.html').replace(/\.html$/, '').toLowerCase();
  if (file === 'index' || file === '') return;
  var rm = W.matchMedia && W.matchMedia('(prefers-reduced-motion:reduce)').matches; if (rm) return;
  var host = D.querySelector('.pg-hero,.pr-hero,.lm-hero'); if (!host) return;
  if (host.closest('[data-theme=light]') || host.getAttribute('data-theme') === 'light') return;
  var THEMES = {
    agent: ['AGENT', ['coin', 'ring', 'atom']], features: ['FEATURES', ['coin', 'cube', 'atom']], pricing: ['PRICING', ['coin', 'coin', 'ring']],
    'how-it-works': ['HOW', ['ring', 'atom', 'cube']], images: ['IMAGES', ['pearl', 'disc', 'ring']], compare: ['COMPARE', ['cube', 'coin', 'disc']],
    learn: ['LEARN', ['atom', 'ring', 'disc']], changelog: ['NEW', ['disc', 'coin', 'cube']], brand: ['BRAND', ['ring', 'coin', 'pearl']], legal: ['', []]
  };
  var T = THEMES[file] || ['', ['coin', 'ring', 'atom']]; if (!T[1].length) return;
  var cs = D.createElement('style');
  cs.textContent = '.cp{position:relative;overflow:hidden;isolation:isolate}.cp-w{position:absolute;inset:0;z-index:0;pointer-events:none}.cp-w canvas{position:absolute;inset:0;width:100%;height:100%;opacity:0;transition:opacity 1.2s ease .15s}.cp-ok .cp-w canvas{opacity:1}' +
    '.cp-b{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;z-index:0}.cp-b span{display:block;white-space:nowrap;font:800 min(30vw,24vh)/.84 "Inter Tight",-apple-system,sans-serif;letter-spacing:-.05em;color:rgba(245,242,234,.05);-webkit-text-stroke:1.5px rgba(245,242,234,.22);text-transform:uppercase;will-change:transform}' +
    '.cp>*:not(.cp-w){position:relative;z-index:2}.cp::before{z-index:0}';
  D.head.appendChild(cs);
  host.classList.add('cp');
  var wrap = D.createElement('div'); wrap.className = 'cp-w'; wrap.setAttribute('aria-hidden', 'true');
  wrap.innerHTML = (T[0] ? '<div class="cp-b"><span>' + T[0] + '</span></div>' : '') + '<canvas></canvas>';
  host.insertBefore(wrap, host.firstChild);
  var cv = wrap.querySelector('canvas'), big = wrap.querySelector('.cp-b span'), gl = null;
  function off() { if (wrap.parentNode) wrap.parentNode.removeChild(wrap); host.classList.remove('cp') }
  try { gl = cv.getContext('webgl', { antialias: true, alpha: true, premultipliedAlpha: true }) } catch (e) { }
  if (!gl) { off(); return }
  var st = host;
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
  var DEF = {
    coin: { parts: [{ g: 'coin', c: GOLD, m: 1, s: 1 }] }, ring: { parts: [{ g: 'ring', c: GOLD, m: 1, s: 1 }] },
    atom: { parts: [{ g: 'ball', c: CREAM, m: .25, s: 1 }, { g: 'pearl', c: GOLD, m: 1, s: .18, o: [.72, 0, 0] }, { g: 'pearl', c: ROSE, m: .9, s: .15, o: [-.36, .62, 0] }, { g: 'pearl', c: GOLD, m: 1, s: .16, o: [-.36, -.62, .1] }] },
    cube: { parts: [{ g: 'cube', c: INK, m: .55, s: .8 }] }, disc: { parts: [{ g: 'disc', c: VIO, m: .8, s: 1 }] }, pearl: { parts: [{ g: 'pearl', c: ROSE, m: .9, s: .5 }] }
  };
  var N = W.innerWidth < 700 ? 13 : 22, objs = [], seed = 11;
  function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646 }
  for (var i = 0; i < N; i++) objs.push({ k: DEF[T[1][Math.floor(rnd() * T[1].length)]], z: -6.5 + rnd() * 5.6, x0: rnd() * 2 - 1, y0: rnd(), v: .5 + rnd() * .8, s: .45 + rnd() * .45, rx: rnd() * 6, ry: rnd() * 6, rz: rnd() * 6, sx: (rnd() - .5) * 2, sy: (rnd() - .5) * 2, sz: (rnd() - .5) * 1.2, ph: rnd() * 6.28 });
  objs.sort(function (a, b) { return a.z - b.z });
  var M = new Float32Array(16), proj, aspect = 1, dpr = 1, ok = false, vis = true, pointer = { x: 0, y: 0, sx: 0, sy: 0 };
  function resize() {
    dpr = Math.min(W.devicePixelRatio || 1, 1.75);
    var r = host.getBoundingClientRect(), w = Math.max(2, Math.round(r.width * dpr)), h = Math.max(2, Math.round(r.height * dpr));
    cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); aspect = w / h; proj = persp(aspect < 1 ? .86 : .7, aspect, .1, 60);
  }
  W.addEventListener('pointermove', function (e) { pointer.x = e.clientX / W.innerWidth * 2 - 1; pointer.y = e.clientY / W.innerHeight * 2 - 1 }, { passive: true });
  new IntersectionObserver(function (es) { vis = es[0].isIntersecting }).observe(host);
  var t0 = performance.now(), sp = 0;
  function draw(now) {
    requestAnimationFrame(draw); if (!vis) return;
    var t = (now - t0) / 1000, r = host.getBoundingClientRect(), p = clamp(-r.top / Math.max(1, r.height), 0, 1.2);
    sp += (p - sp) * .12; pointer.sx += (pointer.x - pointer.sx) * .05; pointer.sy += (pointer.y - pointer.sy) * .05;
    if (big) big.style.transform = 'translate3d(' + (sp * -22) + 'vw,' + (sp * 8) + 'vh,0) scale(' + (1 + sp * .25) + ')';
    var camZ = 9.5 - sp * 1.4, cx = pointer.sx * .6, cy = -pointer.sy * .4, tz = -camZ, vp = new Float32Array(16);
    for (var c = 0; c < 4; c++) { vp[c * 4] = proj[c * 4]; vp[c * 4 + 1] = proj[c * 4 + 1]; vp[c * 4 + 2] = proj[c * 4 + 2]; vp[c * 4 + 3] = proj[c * 4 + 3] }
    vp[12] = proj[0] * -cx + proj[4] * -cy + proj[8] * tz + proj[12]; vp[13] = proj[1] * -cx + proj[5] * -cy + proj[9] * tz + proj[13];
    vp[14] = proj[2] * -cx + proj[6] * -cy + proj[10] * tz + proj[14]; vp[15] = proj[3] * -cx + proj[7] * -cy + proj[11] * tz + proj[15];
    gl.uniformMatrix4fv(U.uVP, false, vp); gl.uniform3f(U.uCam, cx, cy, camZ);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    var travel = sp * 6 + t * .16, intro = clamp(t / 1.6, 0, 1);
    objs.forEach(function (o) {
      var halfH = (camZ - o.z) * Math.tan((aspect < 1 ? .86 : .7) / 2), halfW = halfH * aspect, range = halfH * 2.5;
      var y = ((o.y0 * range - travel * o.v * halfH * .5) % range + range) % range - range / 2;
      var x = o.x0 * halfW * 1.05 + Math.sin(t * .4 + o.ph) * .22 * o.v, z = o.z, sc = o.s * (aspect < 1 ? .8 : 1) * intro;
      var fog = clamp((-z - 1.5) / 7, 0, .75), R = rot(o.rx + t * o.sx * .6 + sp * 7 * o.sx, o.ry + t * o.sy * .6 + sp * 9 * o.sy, o.rz + t * o.sz * .4);
      o.k.parts.forEach(function (pt) {
        var g = GEO[pt.g], so = pt.o || [0, 0, 0], s = sc * pt.s; if (s < .01) return;
        var ox = so[0] * sc, oy = so[1] * sc, oz = so[2] * sc;
        model(M, R, s * 1.15, x + R[0] * ox + R[3] * oy + R[6] * oz, y + R[1] * ox + R[4] * oy + R[7] * oz, z + R[2] * ox + R[5] * oy + R[8] * oz);
        gl.uniformMatrix4fv(U.uM, false, M); gl.uniform3fv(U.uCol, pt.c); gl.uniform1f(U.uMet, pt.m); gl.uniform1f(U.uA, 1); gl.uniform1f(U.uFog, fog);
        gl.bindBuffer(gl.ARRAY_BUFFER, g.bp); gl.vertexAttribPointer(aP, 3, gl.FLOAT, false, 0, 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, g.bn); gl.vertexAttribPointer(aN, 3, gl.FLOAT, false, 0, 0);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, g.bi); gl.drawElements(gl.TRIANGLES, g.c, gl.UNSIGNED_SHORT, 0);
      });
    });
    if (!ok) { ok = true; host.classList.add('cp-ok') }
  }
  resize(); W.addEventListener('resize', resize); requestAnimationFrame(draw);
})();
