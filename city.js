/* Phraortes · the living city (city.js) — one rainy night city behind every page. Scroll flies, finger turns, phone tilts, optional sound. */
(function () {
  "use strict";
  if (window.PH_CITY) return;
  var W = window, D = document, H = D.documentElement, PI = Math.PI, APP = "https://novamind-official.github.io/";
  var page = (location.pathname.split("/").pop() || "index.html").replace(".html", "") || "index";
  var C = W.PH_CITY = { page: page };
  var T = {
    en: { kicker: "The living city", h: "Every tower<br><em>does something.</em>", sub: "Scroll to fly. Drag to look around. Tilt your phone.", sound: "Sound", tilt: "Tilt", open: "Open", skip: "Skip the tour",
      s: [["Answers", "Ask anything. It explains, searches and remembers how you like it.", "features.html"], ["Agent", "Say a word: it sets the alarm, runs your routine, opens the right tool.", "agent.html"], ["Code", "Writes it, runs it, fixes it. Long code arrives whole.", "tools.html"], ["Images", "Describe a picture and it appears, in many styles.", "images.html"], ["3D and video", "Cities, villas, games and videos, made on your phone.", APP], ["Learn", "Live graphs, circuits and molecules you can touch.", "learn.html"]] },
    fa: { kicker: "شهر زنده", h: "هر برج<br><em>کاری می‌کند.</em>", sub: "اسکرول کن تا پرواز کنی. با انگشت بچرخان. گوشی را کج کن.", sound: "صدا", tilt: "کج کردن", open: "باز کن", skip: "رد کردن تور",
      s: [["پاسخ", "هر چیزی بپرس. توضیح می‌دهد، جست‌وجو می‌کند و سلیقه‌ات را یادش می‌ماند."], ["ایجنت", "یک کلمه بگو: آلارم می‌گذارد، روتینت را اجرا می‌کند و ابزار درست را باز می‌کند."], ["کد", "می‌نویسد، اجرا می‌کند و درست می‌کند. کد بلند هم کامل می‌رسد."], ["تصویر", "تصویر را توصیف کن تا در سبک‌های مختلف ساخته شود."], ["سه‌بعدی و ویدیو", "شهر، ویلا، بازی و ویدیو، روی گوشی خودت."], ["یادگیری", "نمودار، مدار و مولکول زنده که می‌توانی لمسشان کنی."]] },
    de: { kicker: "Die lebende Stadt", h: "Jeder Turm<br><em>kann etwas.</em>", sub: "Scrollen zum Fliegen. Ziehen zum Umsehen. Handy neigen.", sound: "Ton", tilt: "Neigen", open: "Öffnen", skip: "Tour überspringen",
      s: [["Antworten", "Frag alles. Es erklärt, sucht und merkt sich, wie du es magst."], ["Agent", "Ein Wort: Wecker stellen, Routine starten, richtiges Werkzeug öffnen."], ["Code", "Schreibt, testet und repariert ihn. Langer Code kommt vollständig."], ["Bilder", "Beschreibe ein Bild und es entsteht, in vielen Stilen."], ["3D und Video", "Städte, Villen, Spiele und Videos, direkt auf dem Handy."], ["Lernen", "Lebendige Graphen, Schaltkreise und Moleküle zum Anfassen."]] },
    ru: { kicker: "Живой город", h: "Каждая башня<br><em>что-то умеет.</em>", sub: "Листайте, чтобы лететь. Тяните, чтобы осмотреться. Наклоните телефон.", sound: "Звук", tilt: "Наклон", open: "Открыть", skip: "Пропустить тур",
      s: [["Ответы", "Спросите что угодно: объяснит, найдёт и запомнит ваш стиль."], ["Агент", "Одно слово: будильник, рутина, нужный инструмент."], ["Код", "Пишет, запускает и чинит. Длинный код приходит целиком."], ["Картинки", "Опишите картину, и она появится в разных стилях."], ["3D и видео", "Города, виллы, игры и видео прямо на телефоне."], ["Учёба", "Живые графики, схемы и молекулы, которые можно трогать."]] },
    zh: { kicker: "活的城市", h: "每座高楼<br><em>都有本领。</em>", sub: "滑动飞行，拖动环顾，倾斜手机。", sound: "声音", tilt: "倾斜", open: "打开", skip: "跳过导览",
      s: [["问答", "什么都能问：解释、搜索，并记住你的习惯。"], ["智能助理", "说一句话：定闹钟、跑日程、打开合适的工具。"], ["代码", "编写、运行、修复。长代码完整送达。"], ["图片", "描述画面，即刻生成多种风格。"], ["3D 与视频", "城市、别墅、游戏和视频，手机上就能做。"], ["学习", "可触摸的实时图表、电路和分子。"]] }
  };
  function lang() { var l; try { l = localStorage.getItem("phr_lang") } catch (e) { } return T[l] ? l : "en" }
  function el(t, c, x) { var e = D.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v }
  function sm(v) { return v * v * (3 - 2 * v) }

  /* ───────── look: every page becomes glass over the city ───────── */
  var css = "html{background:#070812!important}body,body.ap,body.lux,body.ap2{background:transparent!important}" +
    "#ph-city{position:fixed;left:0;top:0;width:100vw;height:100vh;height:100lvh;z-index:-2;display:block;opacity:0;transition:opacity 1.2s}#ph-city.on{opacity:1}" +
    "#ph-veil{position:fixed;inset:0;z-index:-1;pointer-events:none;background:linear-gradient(180deg,rgba(6,7,16,.5),rgba(6,7,16,.18) 30%,rgba(6,7,16,.62));transition:background .6s}html.ph-read #ph-veil{background:linear-gradient(180deg,rgba(6,7,16,.72),rgba(6,7,16,.74))}" +
    "body.ap main>section,body.ap main>div>section{background-color:transparent!important}body.ap main section.rev,body.ap .ag-s,body.ap .spx,body.ap .mw,body.ap .bn,body.ap .vx,body.ap .cx,body.ap .hl,body.ap .pv,body.ap .cmp,body.ap .faqs,body.ap .cta,body.ap .stg,body.ap .af{background:transparent!important}" +
    ".bgfx,.ambient,.aurora,.cine-bg,.pg-bg,.lux-bg{display:none!important}" +
    ".ph-bar{position:fixed;inset-inline-end:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:90;display:flex;gap:8px}.ph-bar button{font:600 12px system-ui,sans-serif;color:#fff;background:rgba(14,14,28,.6);border:1px solid rgba(255,255,255,.16);border-radius:999px;padding:10px 13px;-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px)}.ph-bar button[aria-pressed=true]{background:#f4f1ea;color:#111}" +
    "#ph-wipe{position:fixed;inset:0;z-index:200;pointer-events:none;background:radial-gradient(circle at 50% 60%,#1c1540,#05060d 70%);opacity:0;transition:opacity .42s}#ph-wipe.on{opacity:1}" +
    "#ph-tour{position:relative;touch-action:pan-y;font-family:'Inter Tight','Vazirmatn',system-ui,sans-serif;color:#f6f3ff}#ph-tour .st{height:100vh;height:100svh;display:flex;flex-direction:column;justify-content:flex-end;padding:0 18px calc(104px + env(safe-area-inset-bottom));max-width:620px;margin:0 auto}" +
    "#ph-tour .st.first{justify-content:center;text-align:center;padding-bottom:40px}#ph-tour h1{font-size:clamp(42px,12vw,76px);line-height:1.04;margin:10px 0 16px;letter-spacing:-.02em;text-shadow:0 4px 40px rgba(0,0,0,.7)}#ph-tour h1 em{font-style:normal;background:linear-gradient(100deg,#ffd76a,#ff7ab8 55%,#7cc7ff);-webkit-background-clip:text;background-clip:text;color:transparent}" +
    "#ph-tour small{font:700 12px system-ui;letter-spacing:.2em;text-transform:uppercase;color:#ffd76a}#ph-tour p{opacity:.86;line-height:1.7;margin:0;text-shadow:0 2px 14px rgba(0,0,0,.8)}" +
    "#ph-tour .card{border-radius:24px;padding:20px;background:linear-gradient(150deg,rgba(24,22,46,.74),rgba(10,10,22,.6));border:1px solid rgba(255,255,255,.14);-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px);border-inline-start:3px solid var(--k);box-shadow:0 20px 60px rgba(0,0,0,.45);opacity:0;transform:translateY(34px);transition:opacity .6s,transform .7s cubic-bezier(.2,.8,.2,1)}#ph-tour .st.in .card{opacity:1;transform:none}" +
    "#ph-tour .card b{display:block;font-size:30px;margin:4px 0 8px}#ph-tour .card a,#ph-tour .skip{display:inline-block;margin-top:14px;font-weight:700;color:#111;background:var(--k,#f4f1ea);border-radius:999px;padding:10px 20px;text-decoration:none}#ph-tour .skip{background:rgba(255,255,255,.1);color:#fff;border:1px solid rgba(255,255,255,.2);align-self:center;margin-top:26px}" +
    "@media(prefers-reduced-motion:reduce){#ph-tour .card{opacity:1;transform:none;transition:none}#ph-wipe{display:none}}";
  var st = el("style"); st.textContent = css; D.head.appendChild(st);

  var reduced = W.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var COLORS = ["#ffd76a", "#ff6f91", "#66f0c2", "#c58bff", "#5cc8ff", "#ff9d5c"];
  /* tour stops: a tower of light each, placed on a path through the city */
  var B = 58; /* one block + one road */
  var STOPS = [[0, B], [-B, 0], [0, -B], [B, -B * 2], [B * 2, -B], [B, B]]; /* crossings, so the camera can stay over the roads */
  var PAGES = { index: [0, 0], features: [1, 1.3], agent: [2, 2.4], tools: [3, 3.6], images: [4, .7], pricing: [5, 5.1], learn: [0, 4.2], "how-it-works": [1, 3], brand: [2, .4], changelog: [3, 5.6], compare: [4, 2.2], legal: [5, 1.8], story: [0, 2.8] };
  var home = PAGES[page] || PAGES.learn;

  /* ───────── page furniture ───────── */
  var cv, wipe, tour, bar, scene, K, ready = false;
  function tourHTML() {
    var t = T[lang()], en = T.en;
    tour.innerHTML = ""; tour.dir = lang() === "fa" ? "rtl" : "ltr";
    var f = el("div", "st first in"); f.appendChild(el("small", null, t.kicker)); var h = el("h1"); h.innerHTML = t.h; f.appendChild(h); f.appendChild(el("p", null, t.sub)); var sk = el("a", "skip", t.skip); sk.href = "#ph-after"; f.appendChild(sk); tour.appendChild(f);
    t.s.forEach(function (s, i) {
      var sec = el("div", "st"), c = el("div", "card"); c.style.setProperty("--k", COLORS[i]);
      var n = el("small", null, "0" + (i + 1)); n.style.color = COLORS[i]; c.appendChild(n); c.appendChild(el("b", null, s[0])); c.appendChild(el("p", null, s[1])); var a = el("a", null, t.open); a.href = en.s[i][2]; c.appendChild(a); sec.appendChild(c); tour.appendChild(sec);
    });
    if ("IntersectionObserver" in W) { var io = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target.classList.toggle("in", e.isIntersecting) }) }, { threshold: .45 }); [].forEach.call(tour.querySelectorAll(".st"), function (s) { io.observe(s) }) } else [].forEach.call(tour.querySelectorAll(".st"), function (s) { s.classList.add("in") });
  }
  function labels() { var t = T[lang()]; if (!bar) return; bar.children[0].textContent = "♪ " + t.sound; if (bar.children[1]) bar.children[1].textContent = "⤢ " + t.tilt }

  /* ───────── sound: rain and a slow chord, synthesised ───────── */
  var ac, gain, chordT;
  function sound(on) {
    if (on && !ac) {
      ac = new (W.AudioContext || W.webkitAudioContext)(); gain = ac.createGain(); gain.gain.value = 0; gain.connect(ac.destination);
      var n = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate), d = n.getChannelData(0), last = 0; for (var i = 0; i < d.length; i++) { last = last * .55 + (Math.random() * 2 - 1) * .45; d[i] = last }
      var s = ac.createBufferSource(), hp = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = n; s.loop = true; hp.type = "highpass"; hp.frequency.value = 900; g.gain.value = .22; s.connect(hp); hp.connect(g); g.connect(gain); s.start();
      var chords = [[110, 164.8, 261.6], [87.3, 174.6, 220], [130.8, 196, 329.6], [98, 146.8, 246.9]], k = 0;
      (function chord() { if (ac.state === "running") { var t = ac.currentTime; chords[k++ % 4].forEach(function (f) { var o = ac.createOscillator(), v = ac.createGain(); o.type = "triangle"; o.frequency.value = f; v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(.06, t + 2); v.gain.linearRampToValueAtTime(0, t + 7.5); o.connect(v); v.connect(gain); o.start(t); o.stop(t + 7.6) }) } chordT = setTimeout(chord, 5800) })();
    }
    if (!ac) return; if (on) ac.resume(); gain.gain.linearRampToValueAtTime(on ? .8 : 0, ac.currentTime + .6); if (!on) setTimeout(function () { if (gain.gain.value < .05) ac.suspend() }, 800);
  }

  /* ───────── tilt and drag ───────── */
  var look = { dx: 0, dy: 0, tx: 0, ty: 0 }, base = null;
  function onTilt(e) { if (e.gamma == null) return; if (!base) base = [e.gamma, e.beta]; look.tx = clamp((e.gamma - base[0]) / 35, -1, 1); look.ty = clamp((e.beta - base[1]) / 35, -1, 1) }
  function tilt(btn) {
    var on = btn.getAttribute("aria-pressed") !== "true";
    function set(v) { btn.setAttribute("aria-pressed", v); if (v) { base = null; W.addEventListener("deviceorientation", onTilt) } else { W.removeEventListener("deviceorientation", onTilt); look.tx = look.ty = 0 } }
    if (on && W.DeviceOrientationEvent && DeviceOrientationEvent.requestPermission) DeviceOrientationEvent.requestPermission().then(function (r) { set(r === "granted") }, function () { }); else set(on);
  }
  var drag = null;
  D.addEventListener("pointerdown", function (e) { if (e.target.closest && e.target.closest("a,button,input,textarea,select,canvas:not(#ph-city),[role=dialog],nav,header,table")) return; drag = [e.clientX, e.clientY] }, { passive: true });
  D.addEventListener("pointermove", function (e) { if (!drag) return; look.dx += (e.clientX - drag[0]) * .006; look.dy = clamp(look.dy + (e.clientY - drag[1]) * .003, -.7, .7); drag = [e.clientX, e.clientY] }, { passive: true });
  ["pointerup", "pointercancel"].forEach(function (n) { D.addEventListener(n, function () { drag = null }, { passive: true }) });

  /* ───────── the city ───────── */
  function beacons(world) {
    var g = world.geo, M = K.M;
    STOPS.forEach(function (p, i) {
      var c = K.col(COLORS[i]), soft = c.map(function (v) { return v * .55 }), x = p[0], z = p[1];
      g.cyl(x, 0, z, .45, 70, soft, M.LIGHT, 8);
      for (var k = 0; k < 4; k++) ring(g, x, 9 + k * 17, z, 5 - k * .7, c, M.LIGHT);
      g.ball(x, 73, z, 2.6, 2.6, 2.6, c, M.LIGHT, 12);
    });
    /* the Phraortes spire in the park */
    var px = -29, pz = -29, gold = K.col("#ffcf66");
    g.cyl(px, 0, pz, 7, 4, K.col("#20222c"), M.PAINT, 24); g.cyl(px, 4, pz, 2.4, 80, K.col("#aab4c8"), M.GLASS, 16);
    for (var j = 0; j < 14; j++) ring(g, px, 8 + j * 5.6, pz, 4.6 + Math.sin(j * .9) * 1.8, j % 3 ? K.col("#5a6cff").map(function (v) { return v * .6 }) : gold, M.LIGHT);
    g.ball(px, 92, pz, 5, 5, 5, gold, M.LIGHT, 18);
  }
  function ring(g, x, y, z, r, c, m) { var N = 28; for (var i = 0; i < N; i++) { var a = i / N * PI * 2, b = (i + 1) / N * PI * 2, A = [x + Math.cos(a) * r, y, z + Math.sin(a) * r], Bb = [x + Math.cos(b) * r, y, z + Math.sin(b) * r]; g.quad(A, Bb, [Bb[0], y + .35, Bb[2]], [A[0], y + .35, A[2]], c, m) } }

  /* camera keyframes: [eye, at]. Street views sit on a road; between two of them the camera climbs, crosses, then descends, so it never cuts through a building. */
  var DIRS = [[0, 1], [-1, 0], [0, 1], [-1, 0], [1, 0], [0, 1]], HEIGHT = [4, 14, 34, 24, 7, 3];
  function street(i, h, d, ay) { var p = STOPS[i], v = DIRS[i]; return [[p[0] + v[0] * d + Math.abs(v[1]) * 2.2, h, p[1] + v[1] * d + Math.abs(v[0]) * 2.2], [p[0], ay, p[1]]] }
  function sky(i, a, d, h) { var p = STOPS[i]; return [[p[0] + Math.sin(a) * d, h, p[1] + Math.cos(a) * d], [p[0], 25, p[1]]] }
  var keys;
  function keyframes() {
    if (page === "index") return [[[95, 190, 250], [-29, 45, -29]]].concat(STOPS.map(function (p, i) { return street(i, HEIGHT[i], 52, HEIGHT[i] * .5 + 14) }));
    var i = home[0], a = home[1];
    return [sky(i, a, 130, 190), street(i, 30, 60, 24), street(i, 4, 46, 18), sky(i, a + 1.6, 150, 210)];
  }
  function mixV(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t] }
  function progress() {
    if (tour) return clamp((W.scrollY - tour.offsetTop) / Math.max(1, tour.offsetHeight / 7), 0, 6);
    var max = Math.max(1, H.scrollHeight - innerHeight); return clamp(W.scrollY / max, 0, 1) * (keys.length - 1);
  }
  function path(f) {
    var i = Math.min(keys.length - 2, Math.floor(f)), t = clamp(f - i, 0, 1), A = keys[i], Z = keys[i + 1], top = 200;
    var up = sm(clamp(t / .3, 0, 1)), over = sm(clamp((t - .25) / .5, 0, 1)), down = sm(clamp((t - .7) / .3, 0, 1));
    var eye = mixV(A[0], Z[0], over), hi = Math.max(top, A[0][1], Z[0][1]);
    eye[1] = t < .5 ? A[0][1] + (hi - A[0][1]) * up : hi + (Z[0][1] - hi) * down;
    return [eye, mixV(A[1], Z[1], over)];
  }
  var cur = null, raf = 0, prev = 0, t0 = performance.now(), scale = 0, slow = 0, lastScroll = 0, leaving = 0, W0 = 0, H0 = 0;
  function resize() {
    if (!scene) return; var w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return;
    var q = scale || (scale = Math.min(W.devicePixelRatio || 1, 1.6)), k = Math.min(1, Math.sqrt(1.5e6 / (w * h * q * q)));
    scene.engine.size(Math.round(w * q * k), Math.round(h * q * k)); W0 = w; H0 = h;
  }
  function frame(now) {
    raf = requestAnimationFrame(frame);
    var reading = H.classList.contains("ph-read"), min = reading && now - lastScroll > 1200 ? 1000 / 20 : 1000 / 32;
    if (now - prev < min - 2) return; var gap = now - prev; prev = now;
    var to = progress(), sec = (now - t0) / 1000;
    if (cur == null || reduced) cur = to;
    var k = reduced ? 1 : 1 - Math.pow(.04, Math.min(.2, gap / 1000));
    cur += clamp((to - cur) * k, -.12, .12); if (Math.abs(to - cur) > 2.5) cur = to - Math.sign(to - cur) * 1.5;
    var view = path(cur), arrive = reduced ? 0 : Math.pow(1 - clamp(sec / 3.5, 0, 1), 3) * 150; /* arrive from the sky */
    leaving += leaving > 0 ? gap * .25 : 0;
    look.dx *= drag ? 1 : .96; look.dy *= drag ? 1 : .96;
    var e = [view[0][0], view[0][1] + arrive + leaving, view[0][2]], a = view[1], rx = e[0] - a[0], rz = e[2] - a[2], yaw = look.dx + look.tx * .5 + (reduced ? 0 : Math.sin(sec * .13) * .05);
    var ex = a[0] + rx * Math.cos(yaw) - rz * Math.sin(yaw), ez = a[2] + rx * Math.sin(yaw) + rz * Math.cos(yaw), lift = (look.dy + look.ty * .5) * 18;
    scene.render({ eye: [ex, Math.max(1.6, e[1] + lift * .4), ez], at: [a[0], a[1] - lift, a[2]], focus: [a[0], 0, a[2]], radius: clamp(Math.hypot(rx, rz), 45, 150), fov: W0 < H0 ? 1.12 : .9 }, sec);
    /* slow phone: trade sharpness for smoothness, once or twice */
    if (sec > 3 && gap > 70 && scale > .7) { if (++slow > 25) { scale = Math.max(.7, scale - .35); slow = 0; resize() } } else if (slow > 0) slow--;
  }
  function play() { if (!raf && ready && !D.hidden) { prev = performance.now(); raf = requestAnimationFrame(frame) } }
  function pause() { cancelAnimationFrame(raf); raf = 0 }
  function start() {
    K = W.PHR_R3D;
    try {
      scene = K.Scene(cv); var world = K.cityWorld({ seed: 11 }); beacons(world); scene.load(world); scene.hour = 20.4; scene.weather = "rain";
      keys = keyframes(); ready = true; resize(); C.scene = scene; play(); setTimeout(function () { cv.classList.add("on") }, 60);
    } catch (e) { C.error = String(e); if (W.console) console.warn("city:", e) }
  }

  function boot() {
    cv = el("canvas"); cv.id = "ph-city"; cv.setAttribute("aria-hidden", "true");
    var veil = el("div"); veil.id = "ph-veil"; wipe = el("div"); wipe.id = "ph-wipe";
    D.body.insertBefore(veil, D.body.firstChild); D.body.insertBefore(cv, veil); D.body.appendChild(wipe);
    tour = D.getElementById("ph-tour"); if (tour) tourHTML();
    bar = el("div", "ph-bar"); bar.setAttribute("translate", "no");
    var b1 = el("button"); b1.type = "button"; b1.setAttribute("aria-pressed", "false"); b1.onclick = function () { var on = b1.getAttribute("aria-pressed") !== "true"; b1.setAttribute("aria-pressed", on); sound(on) }; bar.appendChild(b1);
    if (W.DeviceOrientationEvent && W.matchMedia && matchMedia("(pointer: coarse)").matches) { var b2 = el("button"); b2.type = "button"; b2.setAttribute("aria-pressed", "false"); b2.onclick = function () { tilt(b2) }; bar.appendChild(b2) }
    D.body.appendChild(bar); labels();
    new MutationObserver(function () { labels(); if (tour && tour.dir !== (lang() === "fa" ? "rtl" : "ltr") || tour && C.lang !== lang()) { C.lang = lang(); tourHTML() } }).observe(H, { attributes: true, attributeFilter: ["lang", "dir"] });
    C.lang = lang();
    function onScroll() { lastScroll = performance.now(); H.classList.toggle("ph-read", tour ? W.scrollY > tour.offsetTop + tour.offsetHeight - innerHeight * .5 : W.scrollY > innerHeight * .75) }
    W.addEventListener("scroll", onScroll, { passive: true }); onScroll();
    W.addEventListener("resize", function () { if (scene && (Math.abs(cv.clientWidth - W0) > 4 || Math.abs(cv.clientHeight - H0) > 90)) resize() });
    D.addEventListener("visibilitychange", function () { if (D.hidden) { pause(); if (ac) ac.suspend() } else { play(); var b = bar.children[0]; if (ac && b.getAttribute("aria-pressed") === "true") ac.resume() } });
    cv.addEventListener("webglcontextlost", function (e) { e.preventDefault(); pause(); ready = false; cv.classList.remove("on") });
    /* flying to another page: a short fade through the night */
    D.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest("a[href]"); if (!a || reduced || e.defaultPrevented || e.metaKey || e.ctrlKey || a.target === "_blank" || a.hasAttribute("download")) return;
      var u; try { u = new URL(a.href, location.href) } catch (x) { return } if (u.origin !== location.origin || u.pathname === location.pathname || !/\.html$|\/$/.test(u.pathname)) return;
      e.preventDefault(); wipe.classList.add("on"); leaving = 1; setTimeout(function () { location.href = a.href }, 430);
    });
    W.addEventListener("pageshow", function (e) { if (e.persisted) { wipe.classList.remove("on"); leaving = 0 } });
    if (W.PHR_R3D) start(); else { var s = D.createElement("script"); s.src = "real3d.js?v=1"; s.onload = start; D.head.appendChild(s) }
  }
  if (D.body) boot(); else D.addEventListener("DOMContentLoaded", boot);
})();
