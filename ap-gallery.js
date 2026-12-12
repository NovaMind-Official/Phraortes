/* Phraortes galleries
   features: a snow-lit gallery corridor in WebGL. Scroll to walk past the features, framed on the walls; an igloo glows at the end.
   how-it-works: a wall of framed steps. Scroll slides the wall, the active frame steps forward and the others turn away.
   Dependency-free. Falls back to the normal page without WebGL / with reduced motion. */
(function () {
  'use strict';
  var W = window, D = document;
  if (W.__gal) return; W.__gal = 1;
  var file = (location.pathname.split('/').pop() || '').replace(/\.html$/, '').toLowerCase();
  if (file !== 'features' && file !== 'how-it-works') return;
  if (W.matchMedia && W.matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  function clamp(x, a, b) { return x < a ? a : x > b ? b : x }
  function sm(a, b, x) { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x) }
  function css(t) { var s = D.createElement('style'); s.textContent = t; D.head.appendChild(s) }
  function ready(fn) { if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', fn); else fn() }

  /* ======================= features: corridor ======================= */
  function corridor() {
    var hero = D.querySelector('.pg-hero'); if (!hero) return;
    var cards = [].slice.call(D.querySelectorAll('.pg-grid .pg-card')).slice(0, 8); if (cards.length < 3) return;
    var N = cards.length;
    css('.gl{position:relative;background:#060b17}.gl-st{position:sticky;top:0;height:100vh;height:100svh;overflow:hidden}.gl-cv{position:absolute;inset:0;width:100%;height:100%;display:block}' +
      '.gl-cap{position:absolute;left:0;right:0;bottom:0;padding:0 22px max(28px,env(safe-area-inset-bottom));text-align:center;pointer-events:none;background:linear-gradient(transparent,rgba(4,8,18,.82) 55%);padding-top:90px;transition:opacity .35s}' +
      '.gl-cap .t{font:600 11px/1 "Inter Tight",sans-serif;letter-spacing:.18em;text-transform:uppercase;color:#E8C468;margin-bottom:10px}.gl-cap h3{font:600 clamp(24px,5vw,38px)/1.05 "Inter Tight",sans-serif;letter-spacing:-.03em;margin:0 0 8px;color:#F5F2EA}' +
      '.gl-cap p{max-width:46ch;margin:0 auto;font-size:14px;line-height:1.55;color:#b9c3d6}.gl-hint{position:absolute;left:50%;top:84px;transform:translateX(-50%);font:600 10px/1 "Inter Tight",sans-serif;letter-spacing:.2em;color:rgba(185,195,214,.7);text-transform:uppercase;transition:opacity .4s}' +
      '.gl-bar{position:absolute;left:22px;right:22px;top:72px;height:2px;background:rgba(255,255,255,.1);border-radius:2px}.gl-bar i{display:block;height:100%;width:0;background:#E8C468;border-radius:2px}');
    var sec = D.createElement('section'); sec.className = 'gl'; sec.id = 'gallery'; sec.setAttribute('aria-label', 'Feature gallery');
    sec.style.height = (170 + N * 78) + 'vh';
    sec.innerHTML = '<div class="gl-st"><canvas class="gl-cv" aria-hidden="true"></canvas><div class="gl-bar"><i></i></div><div class="gl-cap"><div class="t"></div><h3></h3><p></p></div></div>';
    hero.parentNode.insertBefore(sec, hero.nextSibling);
    var cv = sec.querySelector('canvas'), st = sec.querySelector('.gl-st'), cap = sec.querySelector('.gl-cap'), bar = sec.querySelector('.gl-bar i');
    var gl; try { gl = cv.getContext('webgl', { antialias: true, alpha: false }) } catch (e) { }
    if (!gl) { sec.remove(); return }

    function sh(t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o }
    function prog(v, f) { var p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, v)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('link'); return p }
    var FOGF = 'uniform vec3 uCam;varying vec3 vW;vec3 fogc=vec3(.025,.05,.11);vec3 fog(vec3 c){float d=length(vW-uCam);return mix(c,fogc,1.-exp(-d*.05));}';
    var P1, P2, P3;
    try {
      P1 = prog('attribute vec3 aP;attribute vec3 aN;attribute vec3 aC;uniform mat4 uVP;varying vec3 vW;varying vec3 vN;varying vec3 vC;void main(){vW=aP;vN=aN;vC=aC;gl_Position=uVP*vec4(aP,1.);}',
        'precision mediump float;varying vec3 vN;varying vec3 vC;' + FOGF + 'void main(){vec3 n=normalize(vN);float l=.5+.55*max(dot(n,normalize(vec3(.3,.8,.5))),0.)+.12*n.y;vec3 c=vC*l;if(max(vC.r,max(vC.g,vC.b))>1.)c=vC;gl_FragColor=vec4(fog(c),1.);}');
      P2 = prog('attribute vec3 aP;attribute vec2 aU;uniform mat4 uVP;varying vec3 vW;varying vec2 vU;void main(){vW=aP;vU=aU;gl_Position=uVP*vec4(aP,1.);}',
        'precision mediump float;varying vec2 vU;uniform sampler2D uT;uniform float uG;' + FOGF + 'void main(){vec3 c=texture2D(uT,vU).rgb*(.8+.5*uG);gl_FragColor=vec4(fog(c),1.);}');
      P3 = prog('attribute vec3 aP;attribute float aS;uniform mat4 uVP;uniform vec3 uCam;uniform float uT;uniform float uPx;varying float vA;void main(){vec3 p=aP;p.y=mod(p.y-uT*(.35+aS*.5)+8.,16.)-8.+uCam.y;p.x=mod(p.x+sin(uT*.4+aS*9.)*.6-uCam.x+8.,16.)-8.+uCam.x;p.z=mod(p.z-uCam.z+14.,28.)-14.+uCam.z;vec4 q=uVP*vec4(p,1.);gl_Position=q;gl_PointSize=clamp((1.4+aS*2.4)*uPx/q.w*3.,1.,9.);vA=clamp(1.-q.w/22.,0.,1.);}',
        'precision mediump float;varying float vA;void main(){vec2 d=gl_PointCoord-.5;float a=smoothstep(.5,.05,length(d));gl_FragColor=vec4(vec3(.92,.96,1.)*a*vA,a*vA);}');
    } catch (e) { sec.remove(); return }
    /* ---- scene geometry ---- */
    var W2 = 4, H = 2.5, SP = 9, Z0 = 8, L = Z0 + N * SP + 6;
    var V = [];
    function quad(p0, p1, p2, p3, n, c) { [p0, p1, p2, p0, p2, p3].forEach(function (p) { V.push(p[0], p[1], p[2], n[0], n[1], n[2], c[0], c[1], c[2]) }) }
    for (var z = 12, k = 0; z > -L - 70; z -= 3, k++) {
      var j = (k % 2 ? .93 : 1);
      if (z > -L - 2) {
        quad([-W2, -H, z], [W2, -H, z], [W2, -H, z - 3], [-W2, -H, z - 3], [0, 1, 0], [.42 * j, .52 * j, .68 * j]);
        quad([-W2, -H, z], [-W2, -H, z - 3], [-W2, H * 1.3, z - 3], [-W2, H * 1.3, z], [1, 0, 0], [.5 * j, .62 * j, .78 * j]);
        quad([W2, -H, z - 3], [W2, -H, z], [W2, H * 1.3, z], [W2, H * 1.3, z - 3], [-1, 0, 0], [.5 * j, .62 * j, .78 * j]);
      } else quad([-60, -H, z], [60, -H, z], [60, -H, z - 3], [-60, -H, z - 3], [0, 1, 0], [.7 * j, .8 * j, .92 * j]);
    }
    /* igloo: a dome of ice blocks with a glowing door */
    var IC = [0, -H, -L - 14], R = 6.2, LAT = 8, LON = 26;
    for (var a = 0; a < LAT; a++) for (var b = 0; b < LON; b++) {
      var th0 = a / LAT * Math.PI / 2, th1 = (a + 1) / LAT * Math.PI / 2, ph0 = (b + (a % 2) * .5) / LON * Math.PI * 2, ph1 = (b + 1 + (a % 2) * .5) / LON * Math.PI * 2;
      var mid = (ph0 + ph1) / 2, door = Math.abs(Math.cos(mid - Math.PI / 2)) > .985 && a < 3 && Math.sin(mid) > 0;
      function pt(t, p) { return [IC[0] + R * Math.cos(t) * Math.cos(p), IC[1] + R * Math.sin(t), IC[2] + R * Math.cos(t) * Math.sin(p)] }
      var nn = pt((th0 + th1) / 2, mid).map(function (v, i) { return (v - IC[i]) / R }), jj = .86 + .14 * ((a * 7 + b * 13) % 5) / 4;
      if (door) continue;
      quad(pt(th0, ph0), pt(th0, ph1), pt(th1, ph1), pt(th1, ph0), nn, [.9 * jj, .95 * jj, 1 * jj]);
    }
    var dz = IC[2] + R * .985;
    quad([-.8, -H, dz - .6], [.8, -H, dz - .6], [.8, -H + 1.7, dz - .6], [-.8, -H + 1.7, dz - .6], [0, 0, 1], [1.7, 1.05, .45]);
    var FRAMES = [];
    for (var f = 0; f < N; f++) {
      var side = f % 2 ? 1 : -1, zc = -(Z0 + f * SP), x = side * (W2 - .04), fw = 3.3, fh = 2.2, y = .15, nx = -side;
      function wp(dz2, dy) { return [x - side * .0, y + dy, zc + dz2] }
      quad([x + nx * .02, y - fh / 2 - .16, zc - fw / 2 - .16], [x + nx * .02, y - fh / 2 - .16, zc + fw / 2 + .16], [x + nx * .02, y + fh / 2 + .16, zc + fw / 2 + .16], [x + nx * .02, y + fh / 2 + .16, zc - fw / 2 - .16], [nx, 0, 0], [1.25, .95, .45]);
      FRAMES.push({ x: x + nx * .05, y: y, z: zc, w: fw, h: fh, side: side });
    }
    var buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(V), gl.STATIC_DRAW); var NV = V.length / 9;
    /* textured quads */
    FRAMES.forEach(function (fr) {
      var z0 = fr.z - fr.w / 2, z1 = fr.z + fr.w / 2, y0 = fr.y - fr.h / 2, y1 = fr.y + fr.h / 2, s = fr.side, u0 = s > 0 ? 0 : 1, u1 = 1 - u0;
      /* the wall's inward normal flips the winding with the side, so the u axis flips too */
      var d = new Float32Array([fr.x, y0, z0, u0, 1, fr.x, y0, z1, u1, 1, fr.x, y1, z1, u1, 0, fr.x, y0, z0, u0, 1, fr.x, y1, z1, u1, 0, fr.x, y1, z0, u0, 0]);
      fr.buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, fr.buf); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); fr.tex = gl.createTexture();
    });
    var SN = W.innerWidth < 700 ? 420 : 800, sd = new Float32Array(SN * 4);
    for (var q = 0; q < SN; q++) { sd[q * 4] = Math.random() * 16 - 8; sd[q * 4 + 1] = Math.random() * 16 - 8; sd[q * 4 + 2] = Math.random() * 28 - 14; sd[q * 4 + 3] = Math.random() }
    var sbuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, sbuf); gl.bufferData(gl.ARRAY_BUFFER, sd, gl.STATIC_DRAW);
    /* ---- textures drawn from the real feature cards (so every language works) ---- */
    var info = [];
    function build() {
      info = cards.map(function (c, i) {
        var tg = c.querySelector('.tag'), ic = c.querySelector('.ic'), h = c.querySelector('h3'), p = c.querySelector('p');
        return { t: tg ? tg.textContent : '', i: ic ? ic.textContent.trim() : '', h: h ? h.textContent : '', p: p ? p.textContent : '' };
      });
      FRAMES.forEach(function (fr, i) {
        var c = D.createElement('canvas'); c.width = 768; c.height = 512; var x = c.getContext('2d'), inf = info[i];
        var g = x.createLinearGradient(0, 0, 768, 512), hue = [212, 232, 198, 252][i % 4]; g.addColorStop(0, 'hsl(' + hue + ',52%,22%)'); g.addColorStop(1, 'hsl(' + (hue + 28) + ',60%,9%)'); x.fillStyle = g; x.fillRect(0, 0, 768, 512);
        x.fillStyle = 'rgba(255,255,255,.05)'; for (var s = 0; s < 70; s++) { x.beginPath(); x.arc(Math.random() * 768, Math.random() * 512, Math.random() * 2.4 + .6, 0, 7); x.fill() }
        x.font = '800 300px "Inter Tight",sans-serif'; x.textAlign = 'right'; x.fillStyle = 'rgba(255,255,255,.045)'; x.fillText(String(i + 1).padStart(2, '0'), 740, 380);
        x.textAlign = 'left'; x.fillStyle = '#E8C468'; x.font = '600 150px "Inter Tight",sans-serif'; x.fillText(inf.i || '◆', 52, 220);
        x.fillStyle = '#F5F2EA'; x.font = '600 50px "Inter Tight",sans-serif';
        var words = inf.h.split(/\s+/), line = '', y = 330, n = 0;
        words.forEach(function (w) { var t = line ? line + ' ' + w : w; if (x.measureText(t).width > 660 && line) { x.fillText(line, 52, y); y += 58; line = w; n++ } else line = t });
        x.fillText(line, 52, y);
        x.fillStyle = 'rgba(232,196,104,.9)'; x.font = '600 20px "Inter Tight",sans-serif'; x.fillText((inf.t || '').toUpperCase(), 54, 58);
        gl.bindTexture(gl.TEXTURE_2D, fr.tex); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, c);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      });
    }
    (D.fonts && D.fonts.ready ? D.fonts.ready : Promise.resolve()).then(function () { setTimeout(build, 600) });
    var lastLang = D.documentElement.lang; setInterval(function () { if (D.documentElement.lang !== lastLang) { lastLang = D.documentElement.lang; setTimeout(build, 500) } }, 900);
    /* ---- camera ---- */
    function mul(a, b) { var o = new Float32Array(16); for (var c = 0; c < 4; c++) for (var r = 0; r < 4; r++) { var s = 0; for (var k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s } return o }
    function persp(f, a, n, r) { var t = 1 / Math.tan(f / 2), nf = 1 / (n - r); return new Float32Array([t / a, 0, 0, 0, 0, t, 0, 0, 0, 0, (r + n) * nf, -1, 0, 0, 2 * r * n * nf, 0]) }
    function view(x, y, z, yaw) { var c = Math.cos(yaw), s = Math.sin(yaw); var R = new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]), T = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, -x, -y, -z, 1]); return mul(R, T) }
    var dpr = Math.min(W.devicePixelRatio || 1, 1.75), aspect = 1, PJ;
    function resize() { var r = st.getBoundingClientRect(); cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr); gl.viewport(0, 0, cv.width, cv.height); aspect = cv.width / cv.height; PJ = persp(aspect < 1 ? 1.18 : .95, aspect, .1, 160) }
    resize(); W.addEventListener('resize', resize);
    var vis = true, sp = 0, t0 = performance.now(), shown = -1;
    new IntersectionObserver(function (e) { vis = e[0].isIntersecting }).observe(sec);
    var px = 0; W.addEventListener('pointermove', function (e) { px = e.clientX / W.innerWidth - .5 }, { passive: true });
    var pxs = 0;
    function setCap(i) {
      if (i === shown || !info[i]) return; shown = i;
      cap.style.opacity = 0; setTimeout(function () { cap.querySelector('.t').textContent = info[i].t; cap.querySelector('h3').textContent = info[i].h; cap.querySelector('p').textContent = info[i].p; cap.style.opacity = 1 }, 160);
    }
    function frame(now) {
      requestAnimationFrame(frame); if (!vis) return;
      var t = (now - t0) / 1000, r = sec.getBoundingClientRect(), span = Math.max(1, r.height - W.innerHeight), p = clamp(-r.top / span, 0, 1);
      sp += (p - sp) * .09; pxs += (px - pxs) * .05;
      var walk = sm(0, 1, sp), cz = 7 - walk * (L + 5.8), nearest = 0, best = 1e9, wsum = 0, cx = 0, yaw = 0;
      FRAMES.forEach(function (fr, i) { var d = Math.abs(cz - (fr.z + 7)); if (d < best) { best = d; nearest = i } var w = Math.exp(-Math.pow((cz - (fr.z + 7)) / 3.2, 2)); wsum += w; cx += -fr.side * 1.3 * w; yaw += fr.side * (aspect < 1 ? .72 : .6) * w });
      var door = sm(.9, 1, sp); cx *= (1 - door); yaw *= (1 - door);
      var cy = .1 + Math.sin(t * .7) * .04; cx += pxs * .5;
      var vm = view(cx, cy, cz, yaw), VP = mul(PJ, vm);
      gl.clearColor(.025, .05, .11, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST);
      gl.useProgram(P1); gl.uniformMatrix4fv(gl.getUniformLocation(P1, 'uVP'), false, VP); gl.uniform3f(gl.getUniformLocation(P1, 'uCam'), cx, cy, cz);
      gl.bindBuffer(gl.ARRAY_BUFFER, buf); var a0 = gl.getAttribLocation(P1, 'aP'), a1 = gl.getAttribLocation(P1, 'aN'), a2 = gl.getAttribLocation(P1, 'aC');
      gl.enableVertexAttribArray(a0); gl.enableVertexAttribArray(a1); gl.enableVertexAttribArray(a2);
      gl.vertexAttribPointer(a0, 3, gl.FLOAT, false, 36, 0); gl.vertexAttribPointer(a1, 3, gl.FLOAT, false, 36, 12); gl.vertexAttribPointer(a2, 3, gl.FLOAT, false, 36, 24); gl.drawArrays(gl.TRIANGLES, 0, NV);
      gl.useProgram(P2); gl.uniformMatrix4fv(gl.getUniformLocation(P2, 'uVP'), false, VP); gl.uniform3f(gl.getUniformLocation(P2, 'uCam'), cx, cy, cz); gl.uniform1i(gl.getUniformLocation(P2, 'uT'), 0);
      var b0 = gl.getAttribLocation(P2, 'aP'), b1 = gl.getAttribLocation(P2, 'aU'); gl.enableVertexAttribArray(b0); gl.enableVertexAttribArray(b1); gl.disableVertexAttribArray(a2);
      FRAMES.forEach(function (fr, i) { gl.bindBuffer(gl.ARRAY_BUFFER, fr.buf); gl.vertexAttribPointer(b0, 3, gl.FLOAT, false, 20, 0); gl.vertexAttribPointer(b1, 2, gl.FLOAT, false, 20, 12); gl.bindTexture(gl.TEXTURE_2D, fr.tex); gl.uniform1f(gl.getUniformLocation(P2, 'uG'), i === nearest ? 1 : 0); gl.drawArrays(gl.TRIANGLES, 0, 6) });
      gl.useProgram(P3); gl.uniformMatrix4fv(gl.getUniformLocation(P3, 'uVP'), false, VP); gl.uniform3f(gl.getUniformLocation(P3, 'uCam'), cx, cy, cz); gl.uniform1f(gl.getUniformLocation(P3, 'uT'), t); gl.uniform1f(gl.getUniformLocation(P3, 'uPx'), dpr * cv.height / 700);
      gl.bindBuffer(gl.ARRAY_BUFFER, sbuf); var c0 = gl.getAttribLocation(P3, 'aP'), c1 = gl.getAttribLocation(P3, 'aS');
      gl.enableVertexAttribArray(c0); gl.enableVertexAttribArray(c1); gl.vertexAttribPointer(c0, 3, gl.FLOAT, false, 16, 0); gl.vertexAttribPointer(c1, 1, gl.FLOAT, false, 16, 12);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.drawArrays(gl.POINTS, 0, SN); gl.depthMask(true); gl.disable(gl.BLEND);
      gl.disableVertexAttribArray(b1);
      bar.style.width = (sp * 100).toFixed(1) + '%';
      var near = best < 4 && sp < .92; cap.style.visibility = near ? 'visible' : 'hidden'; if (near) setCap(nearest);
    }
    requestAnimationFrame(frame);
  }

  /* ======================= how it works: wall of frames ======================= */
  function wall() {
    var steps = [].slice.call(D.querySelectorAll('.pg-step')); if (steps.length < 2) return;
    var secOrig = steps[0].closest('section'); if (!secOrig) return;
    css('.hw{position:relative;background:#0b0a0f}.hw-st{position:sticky;top:0;height:100vh;height:100svh;overflow:hidden;perspective:1400px;background:linear-gradient(180deg,#14121a,#0b0a0f)}' +
      '.hw-wall{position:absolute;inset:0;background:radial-gradient(60% 55% at var(--sx,50%) 38%,rgba(255,236,190,.16),transparent 70%),repeating-linear-gradient(90deg,rgba(255,255,255,.012) 0 2px,transparent 2px 120px)}' +
      '.hw-floor{position:absolute;left:0;right:0;bottom:0;height:22%;background:linear-gradient(180deg,rgba(255,255,255,.02),rgba(0,0,0,.55));border-top:1px solid rgba(255,255,255,.06)}' +
      '.hw-strip{position:absolute;left:0;top:0;bottom:0;width:100%;transform-style:preserve-3d}' +
      '.hw-f,.hw-m,.hw-in{box-sizing:border-box}.hw-f{position:absolute;left:50%;top:46%;width:min(78vw,520px);height:min(52vh,420px);margin:calc(min(52vh,420px)/-2) 0 0 calc(min(78vw,520px)/-2);transform-style:preserve-3d;will-change:transform,opacity;padding:14px;background:linear-gradient(145deg,#e8c468,#8f6a22 60%,#e8c468);border-radius:6px;box-shadow:0 40px 80px -30px rgba(0,0,0,.9)}' +
      '.hw-m{height:100%;background:#f3eee2;padding:14px;border-radius:2px;box-shadow:inset 0 0 0 1px rgba(0,0,0,.18)}.hw-in{height:100%;background:linear-gradient(160deg,#171428,#0a0912);color:#F5F2EA;padding:clamp(18px,3.4vw,34px);display:flex;flex-direction:column;justify-content:flex-end;position:relative;overflow:hidden}' +
      '.hw-n{position:absolute;right:10px;top:-8px;font:800 min(34vw,190px)/1 "Inter Tight",sans-serif;color:rgba(255,255,255,.05);letter-spacing:-.06em}.hw-in h3{font:600 clamp(22px,4.6vw,34px)/1.05 "Inter Tight",sans-serif;letter-spacing:-.03em;margin:0 0 10px;position:relative}' +
      '.hw-in p{margin:0;font-size:clamp(13px,2.5vw,15px);line-height:1.55;color:#bdb8cc;position:relative}.hw-in .hw-k{position:relative;font:600 11px/1 "Inter Tight",sans-serif;letter-spacing:.2em;color:#E8C468;margin-bottom:12px}' +
      '.hw-lt{position:absolute;left:50%;top:5%;width:2px;height:7%;background:linear-gradient(#E8C468,transparent);opacity:.7}.hw-dots{position:absolute;left:0;right:0;bottom:6%;display:flex;gap:8px;justify-content:center}.hw-dots i{width:22px;height:3px;border-radius:2px;background:rgba(255,255,255,.18);transition:background .3s,width .3s}.hw-dots i.on{background:#E8C468;width:36px}');
    var sec = D.createElement('section'); sec.className = 'hw'; sec.id = 'wall'; sec.style.height = (100 + steps.length * 95) + 'vh';
    var st = D.createElement('div'); st.className = 'hw-st'; st.innerHTML = '<div class="hw-wall"></div><div class="hw-floor"></div><div class="hw-strip"></div><div class="hw-dots"></div>';
    sec.appendChild(st); secOrig.parentNode.insertBefore(sec, secOrig); secOrig.style.display = 'none';
    var strip = st.querySelector('.hw-strip'), dots = st.querySelector('.hw-dots'), wallEl = st.querySelector('.hw-wall'), frames = [];
    steps.forEach(function (s, i) {
      var f = D.createElement('div'); f.className = 'hw-f'; var mat = D.createElement('div'); mat.className = 'hw-m'; var inn = D.createElement('div'); inn.className = 'hw-in';
      inn.innerHTML = '<span class="hw-n">' + (i + 1) + '</span><div class="hw-k">' + String(i + 1).padStart(2, '0') + '</div>';
      var body = s.firstElementChild || s; while (body.firstChild) inn.appendChild(body.firstChild);
      mat.appendChild(inn); f.appendChild(mat); strip.appendChild(f); frames.push(f);
      var d = D.createElement('i'); dots.appendChild(d);
    });
    var vis = true, sp = 0; new IntersectionObserver(function (e) { vis = e[0].isIntersecting }).observe(sec);
    function frame() {
      requestAnimationFrame(frame); if (!vis) return;
      var r = sec.getBoundingClientRect(), span = Math.max(1, r.height - W.innerHeight), p = clamp(-r.top / span, 0, 1); sp += (p - sp) * .1;
      var pos = sp * (steps.length - 1), vw = Math.min(W.innerWidth, 900), gap = Math.min(W.innerWidth * .74, 560) + 90;
      frames.forEach(function (f, i) {
        var d = i - pos, ad = Math.abs(d), cl = clamp(d, -1.6, 1.6);
        var x = d * gap, rot = -cl * 38, z = -ad * 220 + (ad < 1 ? (1 - ad) * 120 : 0), sc = 1 - Math.min(ad, 1.2) * .1, op = clamp(1.15 - ad * .75, 0, 1);
        f.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + (ad * 14).toFixed(1) + 'px,' + z.toFixed(1) + 'px) rotateY(' + rot.toFixed(1) + 'deg) scale(' + sc.toFixed(3) + ')';
        f.style.opacity = op.toFixed(3); f.style.filter = ad > .05 ? 'brightness(' + (1 - Math.min(ad, 1) * .5).toFixed(2) + ')' : ''; f.style.zIndex = Math.round(100 - ad * 10);
      });
      dots.childNodes.forEach(function (dd, i) { dd.classList.toggle('on', Math.round(pos) === i) });
      wallEl.style.setProperty('--sx', '50%');
    }
    requestAnimationFrame(frame);
  }

  ready(function () { try { if (file === 'features') corridor(); else wall() } catch (e) { } });
})();
