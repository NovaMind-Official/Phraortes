/* Phraortes page effects · one idea per page, none repeated.
   agent: liquid ink under the finger · tools/learn: ink + self-drawing titles · compare: self-drawing type
   pricing: a climber scaling the plans · images: scattered collage that settles as you scroll
   everywhere: magnetic buttons (pointer devices). Dependency-free, honours reduced motion. */
(function () {
  'use strict';
  var W = window, D = document;
  if (W.__fx) return; W.__fx = 1;
  var rm = W.matchMedia && W.matchMedia('(prefers-reduced-motion:reduce)').matches;
  var file = (location.pathname.split('/').pop() || 'index.html').replace(/\.html$/, '').toLowerCase();
  var coarse = W.matchMedia && W.matchMedia('(hover:none)').matches;
  function clamp(x, a, b) { return x < a ? a : x > b ? b : x }
  function sm(a, b, x) { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x) }
  function css(t) { var s = D.createElement('style'); s.textContent = t; D.head.appendChild(s) }
  function ready(fn) { if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', fn); else fn() }

  /* ================= liquid ink ================= */
  function ink(host, rgb) {
    var tries = 0; (function go() {
      if (W.APLiquid) { var ok = false; try { ok = !/[?&]noliquid/.test(location.search) && W.APLiquid(host, { rgb: rgb }) } catch (e) { } if (!ok) inkOld(host, rgb) }
      else if (tries++ < 30) setTimeout(go, 80); else inkOld(host, rgb)
    })()
  }
  function inkOld(host, rgb) {
    css('.fx-ink{position:absolute;inset:0;width:100%;height:100%;z-index:0;pointer-events:none;filter:blur(.8px)}.fx-ink-h>*:not(.fx-ink){position:relative;z-index:2}.fx-ink-h{position:relative;overflow:hidden}');
    host.classList.add('fx-ink-h');
    var cv = D.createElement('canvas'); cv.className = 'fx-ink'; cv.setAttribute('aria-hidden', 'true'); host.insertBefore(cv, host.firstChild);
    var ctx = cv.getContext('2d'), CELL = 3, gw = 0, gh = 0, img, field, blobs = [], last = null, vis = true, t0 = performance.now(), idle = 0;
    function size() { var r = host.getBoundingClientRect(); gw = Math.max(8, Math.ceil(r.width / CELL)); gh = Math.max(8, Math.ceil(r.height / CELL)); cv.width = gw; cv.height = gh; img = ctx.createImageData(gw, gh); field = new Float32Array(gw * gh) }
    size(); W.addEventListener('resize', size);
    new IntersectionObserver(function (e) { vis = e[0].isIntersecting }).observe(host);
    function add(x, y, v) { blobs.push({ x: x / CELL, y: y / CELL, r: (7 + Math.random() * 7 + v * 1.5) / CELL, vy: .02 + Math.random() * .05, vx: (Math.random() - .5) * .04, life: 1 }) }
    function move(cx, cy) {
      var r = host.getBoundingClientRect(), x = cx - r.left, y = cy - r.top;
      if (last) { var dx = x - last.x, dy = y - last.y, d = Math.hypot(dx, dy), n = Math.floor(d / 7); for (var i = 1; i <= n; i++) add(last.x + dx * i / n, last.y + dy * i / n, Math.min(d, 40) / 10) } else add(x, y, 1);
      last = { x: x, y: y }; if (blobs.length > 140) blobs.splice(0, blobs.length - 140);
    }
    host.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse' || e.buttons || e.pointerType === 'touch') move(e.clientX, e.clientY) }, { passive: true });
    host.addEventListener('touchmove', function (e) { var t = e.touches[0]; if (t) move(t.clientX, t.clientY) }, { passive: true });
    host.addEventListener('pointerdown', function (e) { last = null; move(e.clientX, e.clientY); for (var i = 0; i < 5; i++) add(e.clientX - host.getBoundingClientRect().left + (Math.random() - .5) * 20, e.clientY - host.getBoundingClientRect().top + (Math.random() - .5) * 20, 3) }, { passive: true });
    function end() { last = null } host.addEventListener('pointerup', end); host.addEventListener('pointerleave', end); host.addEventListener('touchend', end);
    function frame(now) {
      requestAnimationFrame(frame); if (!vis) return;
      var t = (now - t0) / 1000;
      /* a small orbiting drop so the effect announces itself, until the first touch */
      if (!idle && t < 3.4 && frame.n++ % 2 === 0) { var r = host.getBoundingClientRect(); move(r.width * .5 + Math.cos(t * 2.2) * r.width * .28 * Math.min(1, t), r.height * .55 + Math.sin(t * 2.9) * r.height * .12) } else if (t >= 3.4 && !idle) { idle = 1; last = null }
      field.fill(0);
      for (var b = blobs.length - 1; b >= 0; b--) {
        var o = blobs[b]; o.life -= .008; o.r *= .993; o.y += o.vy; o.x += o.vx; o.vy += .0004;
        if (o.life <= 0 || o.r < .8) { blobs.splice(b, 1); continue }
        var rr = o.r * 2.6, x0 = Math.max(0, Math.floor(o.x - rr)), x1 = Math.min(gw - 1, Math.ceil(o.x + rr)), y0 = Math.max(0, Math.floor(o.y - rr)), y1 = Math.min(gh - 1, Math.ceil(o.y + rr)), q = o.r * o.r;
        for (var y = y0; y <= y1; y++) for (var x = x0; x <= x1; x++) { var dx = x - o.x, dy = y - o.y; field[y * gw + x] += q / (dx * dx + dy * dy + .6) }
      }
      var d = img.data;
      for (var i = 0, n = gw * gh; i < n; i++) {
        var v = field[i], a = sm(.75, 1.3, v);
        if (a <= 0) { d[i * 4 + 3] = 0; continue }
        var gx2 = (field[i + 1] || v) - (field[i - 1] || v), gy2 = (field[i + gw] || v) - (field[i - gw] || v);
        var li = clamp(.62 + (-gx2 * .5 - gy2 * .9) * 1.4 + (v - 1) * .08, .25, 1.35), sp2 = Math.pow(clamp(li - .95, 0, 1), 2) * 3;
        d[i * 4] = clamp(rgb[0] * li + sp2 * 120, 0, 255); d[i * 4 + 1] = clamp(rgb[1] * li + sp2 * 110, 0, 255); d[i * 4 + 2] = clamp(rgb[2] * li * .9 + sp2 * 90, 0, 255); d[i * 4 + 3] = a * 255;
      }
      ctx.putImageData(img, 0, 0);
    }
    frame.n = 0; requestAnimationFrame(frame);
  }

  /* ================= self-drawing type ================= */
  var SVGNS = 'http://www.w3.org/2000/svg';
  function draw(h, opts) {
    opts = opts || {};
    var svg = null, words = [], built = '', fs = 0;
    css('.fx-dr{position:absolute;left:0;top:0;pointer-events:none;overflow:visible;z-index:3}.fx-dr text{fill:transparent;stroke-linecap:round;stroke-linejoin:round}');
    function build() {
      if (svg && svg.parentNode) svg.parentNode.removeChild(svg);
      var cs = getComputedStyle(h), hr = h.getBoundingClientRect(); fs = parseFloat(cs.fontSize);
      if (getComputedStyle(h.parentNode).position === 'static') h.parentNode.style.position = 'relative';
      svg = D.createElementNS(SVGNS, 'svg'); svg.setAttribute('class', 'fx-dr'); svg.setAttribute('aria-hidden', 'true');
      var pr = h.parentNode.getBoundingClientRect(); svg.style.left = (hr.left - pr.left) + 'px'; svg.style.top = (hr.top - pr.top) + 'px'; svg.setAttribute('width', hr.width); svg.setAttribute('height', hr.height);
      words = [];
      var walker = D.createTreeWalker(h, NodeFilter.SHOW_TEXT), nodes = [], n; while ((n = walker.nextNode())) if (n.nodeValue.trim()) nodes.push(n);
      nodes.forEach(function (tn) {
        var em = tn.parentNode.closest('em'), txt = tn.nodeValue, re = /\S+/g, m;
        while ((m = re.exec(txt))) {
          var rg = D.createRange(); rg.setStart(tn, m.index); rg.setEnd(tn, m.index + m[0].length);
          var rc = rg.getClientRects()[0]; if (!rc) continue;
          var t = D.createElementNS(SVGNS, 'text'); t.textContent = m[0];
          t.setAttribute('x', rc.left - hr.left); t.setAttribute('y', rc.top - hr.top + rc.height * .78);
          var c2 = getComputedStyle(tn.parentNode); t.style.font = c2.font; t.style.letterSpacing = c2.letterSpacing;
          t.style.stroke = em ? (opts.accent || '#E8C468') : (opts.color || '#F5F2EA'); t.style.strokeWidth = Math.max(1, fs * .018) + 'px';
          t.style.strokeDasharray = (fs * 9) + ''; t.style.strokeDashoffset = (fs * 9) + '';
          svg.appendChild(t); words.push(t);
        }
      });
      h.parentNode.appendChild(svg); built = h.textContent;
    }
    var vis = true, t0 = performance.now(), p = 0;
    function setP(v) {
      p = v; var n = words.length || 1;
      words.forEach(function (t, i) {
        var a = clamp(v * (n + 1.2) - i * .85, 0, 1), e = a * a * (3 - 2 * a);
        t.style.strokeDashoffset = (fs * 9 * (1 - e)) + ''; t.style.opacity = (1 - sm(.92, 1, e) * 0) + '';
      });
      h.style.transition = '-webkit-text-fill-color .7s ease'; h.style.webkitTextFillColor = v < .85 ? 'transparent' : '';
      if (svg) svg.style.opacity = (1 - sm(.9, 1, v)).toFixed(3);
    }
    function frame(now) {
      requestAnimationFrame(frame);
      if (built !== h.textContent) build();
      var v;
      if (opts.scroll) { var r = h.getBoundingClientRect(); v = clamp((W.innerHeight * .92 - r.top) / (W.innerHeight * .45), 0, 1) }
      else { v = clamp(((now - t0) / 1000 - .35) / 1.9, 0, 1) }
      if (Math.abs(v - p) > .0005) setP(v);
    }
    function start() { build(); setP(0); requestAnimationFrame(frame) }
    if (D.fonts && D.fonts.ready) D.fonts.ready.then(start); else start();
    W.addEventListener('resize', function () { built = '' });
  }

  /* ================= climber (pricing): two real-proportioned people on a climbing wall; one climbs up and over the other ================= */
  function climber(stage) {
    css('.fx-cl{position:fixed;right:0;top:0;width:230px;height:100%;z-index:40;pointer-events:none;opacity:0;transition:opacity .5s}.fx-cl.on{opacity:1}@media(max-width:560px){.fx-cl{width:176px}}');
    var cv = D.createElement('canvas'); cv.className = 'fx-cl'; cv.setAttribute('aria-hidden', 'true'); D.body.appendChild(cv);
    var ctx = cv.getContext('2d'), dpr = Math.min(W.devicePixelRatio || 1, 2), w = 0, h = 0;
    function size() { w = cv.clientWidth; h = cv.clientHeight; cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0) }
    size(); W.addEventListener('resize', size);
    var sp = 0;
    /* two-bone IK; `bendToward` = +1 puts the middle joint on the +x side (knees toward the wall), -1 on the -x side (elbows away) */
    function ik(ax, ay, tx, ty, l1, l2, bend) {
      var dx = tx - ax, dy = ty - ay, d = Math.min(Math.hypot(dx, dy), l1 + l2 - .01), a = Math.atan2(dy, dx), c = clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1), k = Math.acos(c);
      var j1 = [ax + Math.cos(a + k) * l1, ay + Math.sin(a + k) * l1], j2 = [ax + Math.cos(a - k) * l1, ay + Math.sin(a - k) * l1];
      var j = (bend > 0) === (j1[0] > j2[0]) ? j1 : j2; return { j: j, e: [ax + Math.cos(a) * d, ay + Math.sin(a) * d] };
    }
    function shade(hex, f) { var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255, t = f < 0 ? 0 : 255, p = Math.abs(f); return 'rgb(' + Math.round((t - r) * p + r) + ',' + Math.round((t - g) * p + g) + ',' + Math.round((t - b) * p + b) + ')' }
    /* a tapered, shaded limb segment */
    function tube(x1, y1, x2, y2, r1, r2, col, dark) {
      var dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, mx = (x1 + x2) / 2, my = (y1 + y2) / 2, rm = (r1 + r2) / 2;
      var g = ctx.createLinearGradient(mx + nx * rm, my + ny * rm, mx - nx * rm, my - ny * rm);
      var s = nx > 0 ? 1 : -1; /* light comes from the wall side (+x) */
      g.addColorStop(0, shade(col, s > 0 ? .28 : -.34)); g.addColorStop(.45, col); g.addColorStop(1, shade(col, s > 0 ? -.34 : .28));
      ctx.fillStyle = g; ctx.strokeStyle = dark ? 'rgba(0,0,0,.5)' : 'rgba(0,0,0,.32)'; ctx.lineWidth = .8;
      ctx.beginPath(); ctx.moveTo(x1 + nx * r1, y1 + ny * r1); ctx.lineTo(x2 + nx * r2, y2 + ny * r2); ctx.arc(x2, y2, r2, Math.atan2(ny, nx), Math.atan2(-ny, -nx), nx * 0 + (nx * dy - ny * dx > 0)); ctx.lineTo(x1 - nx * r1, y1 - ny * r1); ctx.arc(x1, y1, r1, Math.atan2(-ny, -nx), Math.atan2(ny, nx), (nx * dy - ny * dx > 0)); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    function blob(x, y, rx, ry, rot, col) { var g = ctx.createRadialGradient(x + rx * .35, y - ry * .3, 1, x, y, Math.max(rx, ry)); g.addColorStop(0, shade(col, .3)); g.addColorStop(1, shade(col, -.3)); ctx.fillStyle = g; ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = .8; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, 7); ctx.fill(); ctx.stroke() }
    /* draws one person. P = {hip:[x,y], lean, hands:[h1,h2] (near,far), feet:[f1,f2], H, col:{top,pants,skin,hair,shoe}, look} */
    function person(P) {
      var H = P.H, c = P.col, hip = P.hip, lean = P.lean, Lt = .3 * H, dirx = -Math.sin(lean), diry = -Math.cos(lean);
      var sh = [hip[0] + dirx * Lt, hip[1] + diry * Lt], nrm = [-diry, dirx]; /* nrm points toward the wall side */
      var neck = [sh[0] + dirx * .045 * H, sh[1] + diry * .045 * H], hd = [neck[0] + (dirx + .22) * .085 * H + (P.look || 0) * H * .02, neck[1] + diry * .085 * H + (P.look || 0) * H * .012];
      var legs = [], arms = [];
      [1, 0].forEach(function (i) { var f = P.feet[i]; legs[i] = ik(hip[0] + (i ? -1 : 1) * 1.5, hip[1], f[0], f[1], .245 * H, .245 * H, 1) });
      [1, 0].forEach(function (i) { var hd2 = P.hands[i]; arms[i] = ik(sh[0] + (i ? -1.5 : 0), sh[1] + .02 * H, hd2[0], hd2[1], .17 * H, .15 * H, -1) });
      /* far limbs (darker) */
      var pa = shade(c.pants, -.28), ta = shade(c.top, -.28);
      tube(hip[0], hip[1], legs[0].j[0], legs[0].j[1], .052 * H, .04 * H, pa, 1); tube(legs[0].j[0], legs[0].j[1], legs[0].e[0], legs[0].e[1], .04 * H, .028 * H, pa, 1);
      var ft = function (e, col) { blob(e[0] + .035 * H, e[1] + .012 * H, .058 * H, .028 * H, 0, col) };
      ft(legs[0].e, shade(c.shoe, -.25));
      tube(sh[0], sh[1], arms[0].j[0], arms[0].j[1], .034 * H, .028 * H, ta, 1); tube(arms[0].j[0], arms[0].j[1], arms[0].e[0], arms[0].e[1], .028 * H, .021 * H, ta, 1); blob(arms[0].e[0], arms[0].e[1], .024 * H, .024 * H, 0, shade(c.skin, -.25));
      /* torso */
      var T = function (t, k) { return [sh[0] + (hip[0] - sh[0]) * t + nrm[0] * k * H, sh[1] + (hip[1] - sh[1]) * t + nrm[1] * k * H] };
      var p0 = T(0, .035), p1 = T(.05, .062), p2 = T(.45, .05), p3 = T(.95, .058), p4 = T(1.04, -.01), p5 = T(.95, -.072), p6 = T(.5, -.052), p7 = T(.06, -.07), p8 = T(-.04, -.025);
      var g = ctx.createLinearGradient(sh[0] + nrm[0] * .09 * H, sh[1] + nrm[1] * .09 * H, sh[0] - nrm[0] * .09 * H, sh[1] - nrm[1] * .09 * H); g.addColorStop(0, shade(c.top, .26)); g.addColorStop(.5, c.top); g.addColorStop(1, shade(c.top, -.38));
      ctx.fillStyle = g; ctx.strokeStyle = 'rgba(0,0,0,.4)'; ctx.lineWidth = .9; ctx.beginPath(); ctx.moveTo(p8[0], p8[1]); ctx.bezierCurveTo(p0[0], p0[1], p1[0], p1[1], p1[0], p1[1]); ctx.quadraticCurveTo(p2[0], p2[1], p3[0], p3[1]); ctx.quadraticCurveTo(p4[0], p4[1], p5[0], p5[1]); ctx.quadraticCurveTo(p6[0], p6[1], p7[0], p7[1]); ctx.quadraticCurveTo(p8[0] - nrm[0] * .03 * H, p8[1] - nrm[1] * .03 * H, p8[0], p8[1]); ctx.closePath(); ctx.fill(); ctx.stroke();
      /* waistband + zipper hint */
      var wb = T(.93, 0); ctx.strokeStyle = 'rgba(0,0,0,.28)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(T(.93, -.08)[0], T(.93, -.08)[1]); ctx.lineTo(T(.93, .075)[0], T(.93, .075)[1]); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,.2)'; ctx.beginPath(); ctx.moveTo(T(.08, .06)[0], T(.08, .06)[1]); ctx.lineTo(T(.9, .05)[0], T(.9, .05)[1]); ctx.stroke();
      /* near leg + shoe */
      tube(hip[0], hip[1], legs[1].j[0], legs[1].j[1], .056 * H, .042 * H, c.pants); tube(legs[1].j[0], legs[1].j[1], legs[1].e[0], legs[1].e[1], .042 * H, .03 * H, c.pants); ft(legs[1].e, c.shoe);
      /* neck + head */
      tube(neck[0], neck[1], sh[0], sh[1], .024 * H, .03 * H, c.skin);
      blob(hd[0], hd[1], .068 * H, .086 * H, .25, c.skin);
      ctx.fillStyle = c.hair; ctx.beginPath(); ctx.ellipse(hd[0] - .014 * H, hd[1] - .02 * H, .07 * H, .084 * H, .2, Math.PI * .55, Math.PI * 1.95); ctx.fill();
      ctx.fillStyle = shade(c.skin, -.38); ctx.beginPath(); ctx.moveTo(hd[0] + .058 * H, hd[1] + .004 * H); ctx.lineTo(hd[0] + .078 * H, hd[1] + .026 * H); ctx.lineTo(hd[0] + .056 * H, hd[1] + .032 * H); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(20,12,6,.8)'; ctx.beginPath(); ctx.arc(hd[0] + .036 * H, hd[1] - .008 * H, .0065 * H, 0, 7); ctx.fill();
      /* near arm */
      tube(sh[0], sh[1], arms[1].j[0], arms[1].j[1], .037 * H, .03 * H, c.top); tube(arms[1].j[0], arms[1].j[1], arms[1].e[0], arms[1].e[1], .03 * H, .022 * H, c.top); blob(arms[1].e[0], arms[1].e[1], .026 * H, .026 * H, 0, c.skin);
      return { sh: sh, hip: hip, head: hd };
    }
    var COL_A = { top: '#EDE6D6', pants: '#2b3040', skin: '#d9a47e', hair: '#1c1410', shoe: '#E8C468' }, COL_B = { top: '#C58A2A', pants: '#232834', skin: '#b87f5a', hair: '#0f0b08', shoe: '#8a8f99' };
    function frame() {
      requestAnimationFrame(frame);
      var r = stage.getBoundingClientRect(), vh = W.innerHeight, on = r.top < vh * .6 && r.bottom > vh * .4;
      cv.classList.toggle('on', on); if (!on) return;
      var p = clamp((vh * .5 - r.top) / Math.max(1, r.height - vh * .2), 0, 1); sp += (p - sp) * .09; var k = sp;
      ctx.clearRect(0, 0, w, h);
      var H = clamp(h * .24, 150, 205), wx = w - 30, gap = .2 * H, topY = h * .13;
      /* wall slab + holds */
      var sg = ctx.createLinearGradient(wx, 0, w, 0); sg.addColorStop(0, '#1b140b'); sg.addColorStop(1, '#0c0805'); ctx.fillStyle = sg; ctx.fillRect(wx + 4, 0, w - wx, h);
      ctx.strokeStyle = 'rgba(232,196,104,.5)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(wx + 4, 0); ctx.lineTo(wx + 4, h); ctx.stroke();
      for (var y = h * 1.05, j = 0; y > -20; y -= gap * .55, j++) { ctx.fillStyle = j % 3 ? 'rgba(202,162,74,.38)' : 'rgba(168,53,46,.4)'; ctx.beginPath(); ctx.ellipse(wx + 6 + (j * 37 % 9) * .6, y, 5 + (j % 3), 3.4, 0, 0, 7); ctx.fill() }
      /* person B: braced low on the wall, watching the climber come */
      var yB = h * .55, bsway = Math.sin(performance.now() / 900) * .8;
      var hipB = [wx - .13 * H, yB + bsway], leanB = .17;
      var B = person({ hip: hipB, lean: leanB, H: H * .98, col: COL_B, look: -1, hands: [[wx, yB - .52 * H], [wx, yB - .36 * H]], feet: [[wx, yB + .44 * H], [wx, yB + .52 * H]] });
      /* person A: climbs the wall from below, steps on B's shoulder and goes over him */
      var rg = h * .98 - topY - .2 * H, N = Math.max(6, Math.round(rg / (.22 * H))), gw = rg / N, s = k * N, aY = h - s * gw;
      var hipA = [wx - .125 * H + Math.sin(s * 3.14) * 1.4, aY], leanA = .15 + Math.sin(s * 6.28) * .03, holds = [];
      /* each limb holds one grip per cycle and steps to the next one in the last third; offsets keep every reach inside arm / leg length */
      function lim(phi, off) {
        var sl = s + phi, i = Math.floor(sl), f = sl - i, mv = f < .68 ? 0 : sm(.68, 1, f), ya = h - (i - phi) * gw + off, yb = ya - gw, y = ya + (yb - ya) * mv;
        holds.push([wx + 2, ya], [wx + 2, yb]); return [wx - Math.sin(mv * Math.PI) * 5, y];
      }
      var hOff = -.5 * H, fOff = .27 * H, LH = lim(0, hOff), RH = lim(.5, hOff), RF = lim(.25, fOff), LF = lim(.75, fOff);
      holds.forEach(function (q) { ctx.fillStyle = '#e8c468'; ctx.beginPath(); ctx.ellipse(q[0], q[1], 8, 5, 0, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.beginPath(); ctx.ellipse(q[0] - 2, q[1] - 1.5, 3.2, 1.5, 0, 0, 7); ctx.fill() });
      /* crossing B: one foot on his shoulder, the other on his back; hand on his head, then on the wall above */
      var shB = B.sh, cw = 1 - sm(0, 1, Math.abs((aY - (yB - .58 * H)) / (.62 * H)));
      if (cw > 0) { var fS = [shB[0] + .03 * H, shB[1] - .03 * H], fH = [B.hip[0] + .02 * H, B.hip[1] - .12 * H];
        RF = [RF[0] + (fS[0] - RF[0]) * cw, RF[1] + (fS[1] - RF[1]) * cw]; LF = [LF[0] + (fH[0] - LF[0]) * cw, LF[1] + (fH[1] - LF[1]) * cw];
        var hd = [B.head[0] + .02 * H, B.head[1] - .08 * H]; LH = [LH[0] + (hd[0] - LH[0]) * cw * .85, LH[1] + (hd[1] - LH[1]) * cw * .85] }
      var A = person({ hip: hipA, lean: leanA, H: H, col: COL_A, look: 1, hands: [RH, LH], feet: [LF, RF] });
      if (k > .94) { var fy = topY - .1 * H, ps = ctx; ps.strokeStyle = '#E8C468'; ps.lineWidth = 2.2; ps.beginPath(); ps.moveTo(wx + 4, fy + 4); ps.lineTo(wx + 4, fy - 52); ps.stroke(); ps.fillStyle = '#E8C468'; ps.beginPath(); ps.moveTo(wx + 4, fy - 52); ps.lineTo(wx - 34, fy - 42); ps.lineTo(wx + 4, fy - 32); ps.fill() }
    }
    requestAnimationFrame(frame);
  }

  /* ================= scattered collage (images) ================= */
  function collage(host) {
    var IM = ['agent-m', 'periodic-m', 'molecule-m', 'graph-m', 'studio-m', 'circuit-m', 'memory-m', 'data-m', 'aura-m'];
    css('.fx-co{position:absolute;inset:0;z-index:0;pointer-events:none;overflow:hidden}.fx-co img{position:absolute;left:0;top:0;border-radius:14px;box-shadow:0 24px 50px -20px rgba(0,0,0,.85);border:1px solid rgba(255,255,255,.1);will-change:transform;opacity:0;transition:opacity .8s}.fx-co-h>*:not(.fx-co){position:relative;z-index:2}.fx-co-h{position:relative;overflow:hidden}');
    host.classList.add('fx-co-h');
    var box = D.createElement('div'); box.className = 'fx-co'; box.setAttribute('aria-hidden', 'true'); host.insertBefore(box, host.firstChild);
    var seed = 5; function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646 }
    var items = IM.map(function (n, i) { var im = new Image(); im.src = n + '.webp'; im.alt = ''; im.decoding = 'async'; box.appendChild(im); im.onload = function () { im.style.opacity = '.92' }; return { el: im, ax: rnd(), ay: rnd(), r: (rnd() - .5) * 26, s: .75 + rnd() * .5, sp: .4 + rnd() * 1.1, ph: rnd() * 6.3, i: i } });
    var vis = true, p = 0, sp = 0, px = 0, py = 0, tx = 0, ty = 0;
    new IntersectionObserver(function (e) { vis = e[0].isIntersecting }).observe(host);
    W.addEventListener('pointermove', function (e) { tx = e.clientX / W.innerWidth - .5; ty = e.clientY / W.innerHeight - .5 }, { passive: true });
    function frame(now) {
      requestAnimationFrame(frame); if (!vis) return;
      var t = now / 1000, r = host.getBoundingClientRect(), w = r.width, h = r.height;
      sp += (clamp(-r.top / h, 0, 1) - sp) * .12; px += (tx - px) * .06; py += (ty - py) * .06;
      var base = w < 600 ? 62 : 96, n = items.length, settle = sm(.45, 1, sp);
      items.forEach(function (o) {
        var bw = base * o.s, bh = bw * 2.16, z = o.sp;
        /* scattered position, drifting with scroll at its own speed */
        var sx = o.ax * (w - bw) + px * 40 * z, sy = o.ay * (h - bh * .6) - sp * h * .6 * z + Math.sin(t * .6 + o.ph) * 8;
        /* settled position: a tidy row along the bottom */
        var gx = (o.i + .5) / n * w - bw / 2, gy = h * .72;
        var x = sx + (gx - sx) * settle, y = sy + (gy - sy) * settle, rot = o.r * (1 - settle) + Math.sin(t * .5 + o.ph) * 2 * (1 - settle);
        o.el.style.width = bw + 'px'; o.el.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) rotate(' + rot.toFixed(2) + 'deg)'; o.el.style.zIndex = Math.round(o.sp * 10);
      });
    }
    requestAnimationFrame(frame);
  }

  /* ================= thread (changelog): a gold line fills as you read; entries glitch in ================= */
  function thread(tl) {
    css('.fx-th{position:absolute;left:5px;top:8px;width:2px;height:0;background:#E8C468;box-shadow:0 0 12px rgba(232,196,104,.8);z-index:1;pointer-events:none}' +
      '@keyframes fxg{0%{transform:translateX(-6px);filter:hue-rotate(60deg);clip-path:inset(10% 0 55% 0)}20%{transform:translateX(5px);clip-path:inset(55% 0 10% 0)}40%{transform:translateX(-3px);clip-path:inset(30% 0 30% 0)}60%{transform:translateX(2px);clip-path:inset(0)}100%{transform:none;filter:none;clip-path:inset(0)}}' +
      '.fx-g b{animation:fxg .45s steps(2,end) 1}.fx-g b::before,.fx-g b::after{content:attr(data-t);position:absolute;left:0;top:0}.tl-i{position:relative}.fx-dot{position:absolute;left:-26px;top:22px;width:9px;height:9px;border-radius:50%;background:#2a2417;border:1.5px solid rgba(232,196,104,.5);transition:background .3s,box-shadow .3s}.fx-on>.fx-dot{background:#E8C468;box-shadow:0 0 10px #E8C468}');
    var line = D.createElement('i'); line.className = 'fx-th'; tl.appendChild(line);
    var items = [].slice.call(tl.querySelectorAll('.tl-i')); items.forEach(function (it) { var d = D.createElement('i'); d.className = 'fx-dot'; it.appendChild(d) });
    function frame() {
      requestAnimationFrame(frame);
      var r = tl.getBoundingClientRect(), mid = W.innerHeight * .62, h = clamp(mid - r.top - 8, 0, r.height - 16); line.style.height = h + 'px';
      items.forEach(function (it) { var ir = it.getBoundingClientRect(), on = ir.top < mid; if (on && !it.classList.contains('fx-on')) { it.classList.add('fx-on'); if (it.classList.contains('nw')) { it.classList.add('fx-g'); setTimeout(function () { it.classList.remove('fx-g') }, 520) } } else if (!on && it.classList.contains('fx-on')) it.classList.remove('fx-on') })
    }
    requestAnimationFrame(frame);
  }

  /* ================= brand: colour posters that sweep across as you scroll ================= */
  function posters(main) {
    var COL = [['#F5F2EA', '#090503', 'Phraortes'], ['#E8C468', '#090503', 'Gold'], ['#7C5CDC', '#F5F2EA', 'Violet'], ['#090503', '#E8C468', 'Ink']];
    css('.fx-po{position:relative;height:' + (COL.length * 70 + 40) + 'vh;margin:0 0 20px}.fx-po-st{position:sticky;top:0;height:100vh;height:100svh;overflow:hidden}.fx-po-b{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;will-change:clip-path;overflow:hidden}' +
      '.fx-po-b span{font:800 min(34vw,32vh)/.85 "Inter Tight",sans-serif;letter-spacing:-.06em;text-transform:uppercase;white-space:nowrap;will-change:transform}.fx-po-t{position:absolute;left:22px;right:22px;bottom:26px;display:flex;justify-content:space-between;font:600 11px/1 "Inter Tight",sans-serif;letter-spacing:.2em;text-transform:uppercase}');
    var sec = D.createElement('section'); sec.className = 'fx-po'; sec.setAttribute('aria-hidden', 'true');
    sec.innerHTML = '<div class="fx-po-st">' + COL.map(function (c, i) { return '<div class="fx-po-b" style="background:' + c[0] + ';color:' + c[1] + ';z-index:' + i + '"><span>' + c[2] + '</span><div class="fx-po-t"><b>' + c[0] + '</b><b>0' + (i + 1) + ' / 0' + COL.length + '</b></div></div>' }).join('') + '</div>';
    var hero = main.querySelector('.pg-hero'); hero.parentNode.insertBefore(sec, hero.nextSibling);
    var bl = [].slice.call(sec.querySelectorAll('.fx-po-b')), vis = true; new IntersectionObserver(function (e) { vis = e[0].isIntersecting }).observe(sec);
    var sp = 0;
    function frame() {
      requestAnimationFrame(frame); if (!vis) return;
      var r = sec.getBoundingClientRect(), p = clamp(-r.top / Math.max(1, r.height - W.innerHeight), 0, 1); sp += (p - sp) * .12; var pos = sp * (COL.length - 1);
      bl.forEach(function (b, i) {
        var f = clamp(pos - (i - 1), 0, 1), e = f * f * (3 - 2 * f); if (i === 0) e = 1;
        b.style.clipPath = 'polygon(0 0,' + (e * 130 - 15) + '% 0,' + (e * 130 - 35) + '% 100%,0 100%)';
        b.firstChild.style.transform = 'translate3d(' + ((1 - e) * -14 + (i % 2 ? 4 : -4) * (pos - i)) + 'vw,0,0)';
      });
    }
    requestAnimationFrame(frame);
  }

  /* ================= learn articles: ink underline progress + self-drawing section titles ================= */
  function article() {
    var art = D.querySelector('.art'); if (!art) return;
    css('.fx-rd{position:fixed;left:0;right:0;top:0;height:3px;z-index:60;pointer-events:none}.fx-rd svg{display:block;width:100%;height:6px;overflow:visible}.fx-rd path{fill:none;stroke:#6b4fd6;stroke-width:3;stroke-linecap:round}');
    var bar = D.createElement('div'); bar.className = 'fx-rd'; bar.innerHTML = '<svg viewBox="0 0 1000 6" preserveAspectRatio="none"><path d="M0 3 Q 60 0 120 3 T 240 3 T 360 3 T 480 3 T 600 3 T 720 3 T 840 3 T 1000 3" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/></svg>'; D.body.appendChild(bar);
    var pth = bar.querySelector('path');
    function f() { var d = D.documentElement, p = clamp(W.scrollY / Math.max(1, d.scrollHeight - W.innerHeight), 0, 1); pth.style.strokeDashoffset = (1 - p).toFixed(4) }
    W.addEventListener('scroll', f, { passive: true }); f();
    [].slice.call(D.querySelectorAll('.art h2')).forEach(function (e) { draw(e, { scroll: true, color: '#1b1409', accent: '#6b4fd6' }) });
  }

  /* ================= magnetic buttons ================= */
  function magnet() {
    if (coarse) return;
    var cur = null, sel = '.an .ag,.an .anl>a,.an .anb,.lk a,.pg-cta a,.btn,.pr-act a,.pr-act button';
    D.addEventListener('pointermove', function (e) {
      var el = e.target.closest && e.target.closest(sel);
      if (cur && cur !== el) { cur.style.transform = ''; cur.style.transition = 'transform .5s cubic-bezier(.22,1,.36,1)'; cur = null }
      if (!el) return;
      var r = el.getBoundingClientRect(), dx = (e.clientX - (r.left + r.width / 2)) / r.width, dy = (e.clientY - (r.top + r.height / 2)) / r.height;
      el.style.transition = 'transform .12s ease-out'; el.style.transform = 'translate3d(' + (dx * 8).toFixed(1) + 'px,' + (dy * 6).toFixed(1) + 'px,0)'; cur = el;
    }, { passive: true });
  }

  ready(function () {
    magnet();
    if (rm) return;
    var hero = D.querySelector('.pg-hero,.pr-hero,.lm-hero,.ph');
    if (file === 'agent' && hero) ink(hero, [232, 196, 104]);
    if (file === 'tools' && hero) { ink(hero, [30, 22, 12]); var h1 = hero.querySelector('h1'); if (h1) draw(h1, { color: '#1b1409', accent: '#b9851f' }) }
    if (file === 'compare') { var c1 = D.querySelector('.pg-hero h1'); if (c1) draw(c1); [].slice.call(D.querySelectorAll('.pg-sh h2,.pg-sh h3')).forEach(function (e) { draw(e, { scroll: true }) }) }
    if (file === 'learn' && hero) { ink(hero, [60, 40, 140]); var l1 = hero.querySelector('h1'); if (l1) draw(l1, { color: '#1b1409', accent: '#6b4fd6' }) }
    if (file === 'pricing') { var st = D.querySelector('.pr-stage'); if (st) climber(st) }
    if (file === 'images' && hero) collage(hero);
    if (file === 'changelog') { var tl = D.querySelector('.tl'); if (tl) thread(tl) }
    if (file === 'brand') { var mn = D.querySelector('main'); if (mn && mn.querySelector('.pg-hero')) posters(mn) }
    if (/^learn-/.test(file)) article();
  });
})();
