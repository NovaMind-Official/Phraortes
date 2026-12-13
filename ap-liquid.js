/* Phraortes · real liquid — a stable-fluids (Navier–Stokes) simulation in raw WebGL2.
   Drag a finger through it: velocity + ink are injected, the ink swirls, pools and drips and is lit like glossy paint.
   window.APLiquid(host,{rgb:[r,g,b]}) → true when running, false when WebGL2 float rendering is unavailable (caller falls back). */
(function (W, D) {
  'use strict';
  var VS = '#version 300 es\nprecision highp float;in vec2 aP;out vec2 vUv,vL,vR,vT,vB;uniform vec2 tx;void main(){vUv=aP*.5+.5;vL=vUv-vec2(tx.x,0.);vR=vUv+vec2(tx.x,0.);vT=vUv+vec2(0.,tx.y);vB=vUv-vec2(0.,tx.y);gl_Position=vec4(aP,0.,1.);}';
  var H = '#version 300 es\nprecision highp float;precision highp sampler2D;in vec2 vUv,vL,vR,vT,vB;out vec4 o;';
  var FS = {
    splat: H + 'uniform sampler2D uT;uniform float ar,rad;uniform vec3 col;uniform vec2 pt;void main(){vec2 p=vUv-pt;p.x*=ar;vec3 b=texture(uT,vUv).xyz;o=vec4(b+exp(-dot(p,p)/rad)*col,1.);}',
    adv: H + 'uniform sampler2D uV,uS;uniform vec2 tx;uniform float dt,dis;void main(){vec2 c=vUv-dt*texture(uV,vUv).xy*tx;o=texture(uS,c)/(1.+dis*dt);}',
    div: H + 'uniform sampler2D uV;void main(){float L=texture(uV,vL).x,R=texture(uV,vR).x,T=texture(uV,vT).y,B=texture(uV,vB).y;vec2 C=texture(uV,vUv).xy;if(vL.x<0.)L=-C.x;if(vR.x>1.)R=-C.x;if(vT.y>1.)T=-C.y;if(vB.y<0.)B=-C.y;o=vec4(.5*(R-L+T-B),0.,0.,1.);}',
    curl: H + 'uniform sampler2D uV;void main(){float L=texture(uV,vL).y,R=texture(uV,vR).y,T=texture(uV,vT).x,B=texture(uV,vB).x;o=vec4(.5*(R-L-T+B),0.,0.,1.);}',
    vort: H + 'uniform sampler2D uV,uC;uniform float cu,dt;void main(){float L=texture(uC,vL).x,R=texture(uC,vR).x,T=texture(uC,vT).x,B=texture(uC,vB).x,C=texture(uC,vUv).x;vec2 f=.5*vec2(abs(T)-abs(B),abs(R)-abs(L));f/=length(f)+.0001;f*=cu*C;f.y*=-1.;vec2 v=texture(uV,vUv).xy+f*dt;o=vec4(clamp(v,-1000.,1000.),0.,1.);}',
    grav: H + 'uniform sampler2D uV,uD;uniform float g,dt;void main(){vec2 v=texture(uV,vUv).xy;float d=texture(uD,vUv).x;v.y-=g*d*dt;o=vec4(v,0.,1.);}',
    pres: H + 'uniform sampler2D uP,uD;void main(){float L=texture(uP,vL).x,R=texture(uP,vR).x,T=texture(uP,vT).x,B=texture(uP,vB).x,d=texture(uD,vUv).x;o=vec4((L+R+B+T-d)*.25,0.,0.,1.);}',
    clear: H + 'uniform sampler2D uT;uniform float v;void main(){o=v*texture(uT,vUv);}',
    grad: H + 'uniform sampler2D uP,uV;void main(){float L=texture(uP,vL).x,R=texture(uP,vR).x,T=texture(uP,vT).x,B=texture(uP,vB).x;vec2 v=texture(uV,vUv).xy-vec2(R-L,T-B);o=vec4(v,0.,1.);}',
    disp: H + 'uniform sampler2D uD;uniform vec3 col;uniform vec2 tx;uniform float aa;void main(){' +
      'float h=texture(uD,vUv).x;float hl=texture(uD,vL).x,hr=texture(uD,vR).x,ht=texture(uD,vT).x,hb=texture(uD,vB).x;' +
      'float a=smoothstep(.28,.5,h);if(a<.002){o=vec4(0.);return;}' +
      'vec3 n=normalize(vec3((hl-hr)*3.2,(hb-ht)*3.2,.6));vec3 L=normalize(vec3(-.45,.6,.75));float df=clamp(dot(n,L)*.5+.5,0.,1.);' +
      'vec3 hv=normalize(L+vec3(0.,0.,1.));float sp=pow(max(dot(n,hv),0.),48.)*1.15+pow(max(dot(n,hv),0.),9.)*.18;' +
      'float thick=clamp((h-.45)*.9,0.,1.);vec3 base=col*(.45+.75*df)*(1.-.28*thick);' +
      'float rim=1.-smoothstep(.0,.22,h-.3);base=mix(base,col*.35,rim*.55);' +
      'vec3 c=base+vec3(1.,.96,.86)*sp;o=vec4(c*a,a);}'
  };
  function compile(gl, type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s }
  function prog(gl, fs) {
    var p = gl.createProgram(); gl.attachShader(p, compile(gl, gl.VERTEX_SHADER, VS)); gl.attachShader(p, compile(gl, gl.FRAGMENT_SHADER, fs)); gl.bindAttribLocation(p, 0, 'aP'); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    var u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (var i = 0; i < n; i++) { var nm = gl.getActiveUniform(p, i).name; u[nm] = gl.getUniformLocation(p, nm) } return { p: p, u: u }
  }
  window.APLiquid = function (host, opt) {
    opt = opt || {}; var rgb = opt.rgb || [232, 196, 104];
    var cv = D.createElement('canvas'); cv.className = 'fx-ink'; cv.setAttribute('aria-hidden', 'true');
    var gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: false });
    if (!gl) return false;
    var ext = gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'); if (!ext) return false;
    var progs; try { progs = {}; for (var k in FS) progs[k] = prog(gl, FS[k]) } catch (e) { try { console.warn('[liquid]', e.message) } catch (_) { } return false }
    var vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, -1, 1, 1, 1, 1, -1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    var ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array([0, 1, 2, 0, 2, 3]), gl.STATIC_DRAW);
    function fbo(w, h, filt) {
      var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filt); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filt); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
      var f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
      if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error('fbo'); gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT);
      return { t: t, f: f, w: w, h: h, tx: [1 / w, 1 / h] }
    }
    function pair(w, h, filt) { var a = fbo(w, h, filt), b = fbo(w, h, filt); return { r: a, w: b, swap: function () { var t = this.r; this.r = this.w; this.w = t } } }
    var vel, dye, prs, dvg, crl, sw = 0, sh = 0, cw = 0, ch = 0;
    var LIN = gl.LINEAR, NEA = gl.NEAREST;
    function build() {
      var r = host.getBoundingClientRect(), dpr = Math.min(W.devicePixelRatio || 1, 1.5);
      cw = Math.max(16, Math.round(r.width * dpr)); ch = Math.max(16, Math.round(r.height * dpr)); cv.width = cw; cv.height = ch;
      var ar = cw / ch, sim = 112, dyeR = Math.min(640, Math.max(256, Math.round(Math.max(cw, ch) * .5)));
      function res(base) { return ar >= 1 ? [Math.round(base * ar), base] : [base, Math.round(base / ar)] }
      var s = res(sim), d = res(dyeR); sw = s[0]; sh = s[1];
      vel = pair(s[0], s[1], LIN); dye = pair(d[0], d[1], LIN); prs = pair(s[0], s[1], NEA); dvg = fbo(s[0], s[1], NEA); crl = fbo(s[0], s[1], NEA);
    }
    function use(p) { gl.useProgram(p.p); return p.u }
    function blit(target) { if (target) { gl.bindFramebuffer(gl.FRAMEBUFFER, target.f); gl.viewport(0, 0, target.w, target.h) } else { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cw, ch) } gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0) }
    function tex(i, t) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); return i }
    function txu(u, t) { gl.uniform2f(u.tx, t.tx[0], t.tx[1]) }
    function splat(x, y, dx, dy, amount, rad) {
      var ar = cw / ch, u = use(progs.splat);amount*=1.25;
      gl.uniform1i(u.uT, tex(0, vel.r.t)); gl.uniform1f(u.ar, ar); gl.uniform2f(u.pt, x, y); gl.uniform3f(u.col, dx, dy, 0); gl.uniform1f(u.rad, rad * .6); blit(vel.w); vel.swap();
      gl.uniform1i(u.uT, tex(0, dye.r.t)); gl.uniform3f(u.col, amount, 0, 0); gl.uniform1f(u.rad, rad); blit(dye.w); dye.swap();
    }
    function step(dt) {
      var u;
      u = use(progs.curl); txu(u, vel.r); gl.uniform1i(u.uV, tex(0, vel.r.t)); blit(crl);
      u = use(progs.vort); txu(u, vel.r); gl.uniform1i(u.uV, tex(0, vel.r.t)); gl.uniform1i(u.uC, tex(1, crl.t)); gl.uniform1f(u.cu, 3.5); gl.uniform1f(u.dt, dt); blit(vel.w); vel.swap();
      u = use(progs.grav); gl.uniform1i(u.uV, tex(0, vel.r.t)); gl.uniform1i(u.uD, tex(1, dye.r.t)); gl.uniform1f(u.g, opt.gravity == null ? 3.5 : opt.gravity); gl.uniform1f(u.dt, dt); blit(vel.w); vel.swap();
      u = use(progs.div); txu(u, vel.r); gl.uniform1i(u.uV, tex(0, vel.r.t)); blit(dvg);
      u = use(progs.clear); gl.uniform1i(u.uT, tex(0, prs.r.t)); gl.uniform1f(u.v, .75); blit(prs.w); prs.swap();
      u = use(progs.pres); txu(u, vel.r); gl.uniform1i(u.uD, tex(1, dvg.t)); for (var i = 0; i < 18; i++) { gl.uniform1i(u.uP, tex(0, prs.r.t)); blit(prs.w); prs.swap() }
      u = use(progs.grad); txu(u, vel.r); gl.uniform1i(u.uP, tex(0, prs.r.t)); gl.uniform1i(u.uV, tex(1, vel.r.t)); blit(vel.w); vel.swap();
      u = use(progs.adv); txu(u, vel.r); gl.uniform1i(u.uV, tex(0, vel.r.t)); gl.uniform1i(u.uS, tex(0, vel.r.t)); gl.uniform1f(u.dt, dt); gl.uniform1f(u.dis, 1.4); blit(vel.w); vel.swap();
      u = use(progs.adv); txu(u, vel.r); gl.uniform1i(u.uV, tex(0, vel.r.t)); gl.uniform1i(u.uS, tex(1, dye.r.t)); gl.uniform1f(u.dt, dt); gl.uniform1f(u.dis, opt.fade == null ? .12 : opt.fade); blit(dye.w); dye.swap();
    }
    function draw() {
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cw, ch); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      var u = use(progs.disp); txu(u, dye.r); gl.uniform1i(u.uD, tex(0, dye.r.t)); gl.uniform3f(u.col, rgb[0] / 255, rgb[1] / 255, rgb[2] / 255); blit(null); gl.disable(gl.BLEND);
    }
    cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;z-index:0;pointer-events:none';
    host.classList.add('fx-ink-h'); host.insertBefore(cv, host.firstChild);
    try { build() } catch (e) { cv.remove(); return false }
    var vis = true, last = null, t0 = performance.now(), prev = t0, idleT = 0, auto = 0;
    new IntersectionObserver(function (e) { vis = e[0].isIntersecting }).observe(host);
    var ro = W.ResizeObserver ? new ResizeObserver(function () { clearTimeout(ro._t); ro._t = setTimeout(function () { try { build() } catch (e) { } }, 120) }) : null; if (ro) ro.observe(host);
    function move(cx, cy) {
      var r = host.getBoundingClientRect(), x = (cx - r.left) / r.width, y = 1 - (cy - r.top) / r.height;
      if (last) { var dx = x - last.x, dy = y - last.y, sp = Math.hypot(dx * r.width, dy * r.height); if (sp > 0) { var n = Math.max(1, Math.floor(sp / 10)); for (var i = 1; i <= n; i++) splat(last.x + dx * i / n, last.y + dy * i / n, dx * 5200 / n * 1.0, dy * 5200 / n * 1.0, .55 + Math.min(sp, 60) / 120, .0030 + Math.min(sp, 80) * 0.00003) } }
      else splat(x, y, 0, 0, 1, .0032);
      last = { x: x, y: y }; idleT = 0;
    }
    host.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse' || e.buttons || e.pointerType === 'touch') move(e.clientX, e.clientY) }, { passive: true });
    host.addEventListener('touchmove', function (e) { var t = e.touches[0]; if (t) move(t.clientX, t.clientY) }, { passive: true });
    host.addEventListener('pointerdown', function (e) { last = null; move(e.clientX, e.clientY); var r = host.getBoundingClientRect(); splat((e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height, 0, -30, 1.4, .0042) }, { passive: true });
    function end() { last = null } host.addEventListener('pointerup', end); host.addEventListener('pointerleave', end); host.addEventListener('touchend', end);
    gl.bindBuffer(gl.ARRAY_BUFFER, vb);
    function frame(now) {
      requestAnimationFrame(frame); if (!vis || D.hidden) return;
      var dt = Math.min((now - prev) / 1000, .033); prev = now; var t = (now - t0) / 1000;
      /* opening gesture: an invisible finger paints a slow loop so the effect announces itself */
      if (t < 3.2 && !auto) { var r = host.getBoundingClientRect(), a = t * 2.4, px = .5 + Math.cos(a) * .24 * Math.min(1, t * 1.2), py = .5 + Math.sin(a * 1.3) * .14; if (W._apl_prev) { move(r.left + px * r.width, r.top + (1 - py) * r.height) } else { last = null; W._apl_prev = 1; move(r.left + px * r.width, r.top + (1 - py) * r.height) } } else if (!auto) { auto = 1; last = null }
      idleT += dt; if (auto && idleT > 5.5) { idleT = 0; last = null; var rx = .2 + Math.random() * .6, ry = .3 + Math.random() * .4; splat(rx, ry, (Math.random() - .5) * 400, (Math.random() - .5) * 400, 1.1, .003) }
      step(dt || .016); draw();
    }
    W._apl_prev = 0; requestAnimationFrame(frame);
    cv.addEventListener('webglcontextlost', function (e) { e.preventDefault() });
    return true;
  };
})(window, document);
