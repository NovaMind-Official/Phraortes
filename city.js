/* Phraortes · living worlds (city.js): a different ray-marched world for every stop and page (worlds.js). Scroll travels, finger turns, phone tilts, optional sound. */
(function () {
  "use strict";
  if (window.PH_CITY) return;
  var W = window, D = document, H = D.documentElement, PI = Math.PI, APP = "https://novamind-official.github.io/";
  var page = (location.pathname.split("/").pop() || "index.html").replace(".html", "") || "index";
  var C = W.PH_CITY = { page: page };
  var T = {
    en: { kicker: "Living worlds", h: "Every world<br><em>does something.</em>", sub: "Scroll to travel. Drag to look around. Tilt your phone.", sound: "Sound", tilt: "Tilt", open: "Open", skip: "Skip the tour",
      s: [["Answers", "Ask anything. It explains, searches and remembers how you like it.", "features.html"], ["Agent", "Say a word: it sets the alarm, runs your routine, opens the right tool.", "agent.html"], ["Code", "Writes it, runs it, fixes it. Long code arrives whole.", "tools.html"], ["Images", "Describe a picture and it appears, in many styles.", "images.html"], ["3D and video", "Cities, villas, games and videos, made on your phone.", APP], ["Learn", "Live graphs, circuits and molecules you can touch.", "learn.html"]] },
    fa: { kicker: "دنیاهای زنده", h: "هر دنیا<br><em>کاری می‌کند.</em>", sub: "اسکرول کن تا سفر کنی. با انگشت بچرخان. گوشی را کج کن.", sound: "صدا", tilt: "کج کردن", open: "باز کن", skip: "رد کردن تور",
      s: [["پاسخ", "هر چیزی بپرس. توضیح می‌دهد، جست‌وجو می‌کند و سلیقه‌ات را یادش می‌ماند."], ["ایجنت", "یک کلمه بگو: آلارم می‌گذارد، روتینت را اجرا می‌کند و ابزار درست را باز می‌کند."], ["کد", "می‌نویسد، اجرا می‌کند و درست می‌کند. کد بلند هم کامل می‌رسد."], ["تصویر", "تصویر را توصیف کن تا در سبک‌های مختلف ساخته شود."], ["سه‌بعدی و ویدیو", "شهر، ویلا، بازی و ویدیو، روی گوشی خودت."], ["یادگیری", "نمودار، مدار و مولکول زنده که می‌توانی لمسشان کنی."]] },
    de: { kicker: "Lebende Welten", h: "Jede Welt<br><em>kann etwas.</em>", sub: "Scrollen zum Reisen. Ziehen zum Umsehen. Handy neigen.", sound: "Ton", tilt: "Neigen", open: "Öffnen", skip: "Tour überspringen",
      s: [["Antworten", "Frag alles. Es erklärt, sucht und merkt sich, wie du es magst."], ["Agent", "Ein Wort: Wecker stellen, Routine starten, richtiges Werkzeug öffnen."], ["Code", "Schreibt, testet und repariert ihn. Langer Code kommt vollständig."], ["Bilder", "Beschreibe ein Bild und es entsteht, in vielen Stilen."], ["3D und Video", "Städte, Villen, Spiele und Videos, direkt auf dem Handy."], ["Lernen", "Lebendige Graphen, Schaltkreise und Moleküle zum Anfassen."]] },
    ru: { kicker: "Живые миры", h: "Каждый мир<br><em>что-то умеет.</em>", sub: "Листайте, чтобы лететь. Тяните, чтобы осмотреться. Наклоните телефон.", sound: "Звук", tilt: "Наклон", open: "Открыть", skip: "Пропустить тур",
      s: [["Ответы", "Спросите что угодно: объяснит, найдёт и запомнит ваш стиль."], ["Агент", "Одно слово: будильник, рутина, нужный инструмент."], ["Код", "Пишет, запускает и чинит. Длинный код приходит целиком."], ["Картинки", "Опишите картину, и она появится в разных стилях."], ["3D и видео", "Города, виллы, игры и видео прямо на телефоне."], ["Учёба", "Живые графики, схемы и молекулы, которые можно трогать."]] },
    zh: { kicker: "活的世界", h: "每个世界<br><em>都有本领。</em>", sub: "滑动飞行，拖动环顾，倾斜手机。", sound: "声音", tilt: "倾斜", open: "打开", skip: "跳过导览",
      s: [["问答", "什么都能问：解释、搜索，并记住你的习惯。"], ["智能助理", "说一句话：定闹钟、跑日程、打开合适的工具。"], ["代码", "编写、运行、修复。长代码完整送达。"], ["图片", "描述画面，即刻生成多种风格。"], ["3D 与视频", "城市、别墅、游戏和视频，手机上就能做。"], ["学习", "可触摸的实时图表、电路和分子。"]] }
  };
  function lang() { var l; try { l = localStorage.getItem("phr_lang") } catch (e) { } return T[l] ? l : "en" }
  function el(t, c, x) { var e = D.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v }
  function sm(v) { return v * v * (3 - 2 * v) }

  /* ───────── look: every page becomes glass over the city ───────── */
  var css = "html{background:#070812!important}body,body.ap,body.lux,body.ap2{background:transparent!important}" +
    "#ph-city{position:fixed;left:0;top:0;width:100vw;height:100vh;height:100lvh;z-index:-2;display:block;opacity:0;transition:opacity 1.2s}#ph-city.on{opacity:1}" +
    "#ph-veil{position:fixed;inset:0;z-index:-1;pointer-events:none;background:linear-gradient(180deg,rgba(6,7,16,.35),rgba(6,7,16,.08) 30%,rgba(6,7,16,.45));transition:background .6s}html.ph-read #ph-veil{background:linear-gradient(180deg,rgba(6,7,16,.76),rgba(6,7,16,.8))}" +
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
  /* inner pages open straight onto text, so their sky is dimmed a little more */
  if (page !== "index") css += "#ph-veil{background:linear-gradient(180deg,rgba(6,7,16,.6),rgba(6,7,16,.38) 45%,rgba(6,7,16,.6))}html.ph-read #ph-veil{background:linear-gradient(180deg,rgba(6,7,16,.76),rgba(6,7,16,.8))}";
  var st = el("style"); st.textContent = css; D.head.appendChild(st);

  var reduced = W.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var COLORS = ["#ffd76a", "#ff6f91", "#66f0c2", "#c58bff", "#5cc8ff", "#ff9d5c"];
  /* worlds: 0 night city · 1 sunset sea · 2 neon street · 3 circuit city · 4 snow peaks · 5 space · 6 under the sea */
  var KIND = [1, 0, 2, 3, 1, 0]; /* transition between tour stops: 0 dive, 1 light tunnel, 2 block wave, 3 speed ride */
  var PAGES = { features: [5, 3, 2], agent: [2, 0, 1], tools: [3, 2, 3], images: [4, 1, 0], pricing: [1, 4, 1], learn: [6, 5, 2], "how-it-works": [1, 2, 3], brand: [4, 5, 0], changelog: [5, 0, 1], compare: [3, 1, 2], legal: [4, 6, 0], story: [0, 1, 3], 404: [5, 6, 1] };
  var home = PAGES[page] || (page.indexOf("learn") === 0 ? [6, 4, 2] : [0, 1, 1]);

  /* ───────── page furniture ───────── */
  var cv, wipe, tour, bar, scene, ready = false;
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

  /* ───────── the worlds ───────── */
  var raf = 0, prev = 0, t0 = performance.now(), scale = 0, slow = 0, fast = 0, lastScroll = 0, leaving = 0, W0 = 0, H0 = 0, last = 0;
  var from = null, to = null, x = 1, kind = 1;
  function resize() {
    if (!scene) return; var w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return;
    var q = scale || (scale = Math.min(W.devicePixelRatio || 1, 1.4)), k = Math.min(1, Math.sqrt(1.15e6 / (w * h * q * q)));
    scene.size(Math.round(w * q * k), Math.round(h * q * k)); W0 = w; H0 = h;
  }
  /* where the page is: which station, and how far through it */
  function where() {
    if (tour) { var f = clamp((W.scrollY - tour.offsetTop) / Math.max(1, tour.offsetHeight / 7), 0, 6), i = Math.round(f); return { i: i, world: i, p: clamp(f - i + .5, 0, 1) } }
    var m = clamp(W.scrollY / Math.max(1, H.scrollHeight - innerHeight), 0, 1), second = H.scrollHeight > innerHeight * 3 && m > .5 ? 1 : 0;
    return { i: second, world: home[second], p: second ? (m - .5) * 2 : Math.min(1, m * 2) };
  }
  var idx = 0, P = [0, 0];
  function frame(now) {
    raf = requestAnimationFrame(frame);
    var reading = H.classList.contains("ph-read"), min = reading && now - lastScroll > 1200 && x >= 1 ? 1000 / 20 : 1000 / 40;
    if (now - prev < min - 2) return; var gap = now - prev; prev = now;
    var at = where(), sec = (now - t0) / 1000;
    if (to == null) { from = to = at.world; idx = at.i; x = 1; P = [at.p, at.p] }
    if (at.world !== to && x >= 1) { kind = tour ? KIND[Math.min(idx, at.i) % 6] : home[2]; from = to; to = at.world; idx = at.i; P = [P[1], at.p]; x = reduced ? 1 : 0 }
    if (x < 1) x = Math.min(1, x + Math.min(gap, 100) / (at.world !== to ? 600 : 1500));
    if (at.world === to) P[1] += (at.p - P[1]) * .15;
    look.dx *= drag ? 1 : .96; look.dy *= drag ? 1 : .96;
    var view = [look.dx + look.tx * .45, clamp(look.dy + look.ty * .3, -.5, .5)];
    leaving = leaving > 0 ? Math.min(1, leaving + gap / 400) : 0;
    try { scene.render(x < 1 ? from : to, to, x < 1 ? x : 1, kind, sec % 600, P[0], P[1], view, Math.min(1, sec / 1.4) * (1 - leaving)) }
    catch (e) { fail(e); return }
    /* keep it smooth: trade sharpness for speed on slower phones, take it back when there is room */
    if (sec > 3) {
      if (gap > min + 22) { fast = 0; if (++slow > 20 && scale > .55) { scale = Math.max(.55, scale - .2); slow = 0; resize() } }
      else { slow = Math.max(0, slow - 1); if (++fast > 240 && scale < Math.min(W.devicePixelRatio || 1, 1.4)) { scale += .15; fast = 0; resize() } }
    }
  }
  function play() { if (!raf && ready && !D.hidden) { prev = performance.now(); raf = requestAnimationFrame(frame) } }
  function pause() { cancelAnimationFrame(raf); raf = 0 }
  function fail(e) { C.error = String(e); if (W.console) console.warn("city:", e); pause(); ready = false; cv.classList.remove("on") }
  function start() {
    try {
      scene = W.PHR_WORLDS(cv); ready = true; resize(); scene.warm(where().world); C.scene = scene; play(); setTimeout(function () { cv.classList.add("on") }, 60);
      /* build the neighbouring worlds ahead of time so transitions never stall */
      var list = tour ? [1, 2, 3, 4, 5, 6] : [home[1]];
      setTimeout(function next() { if (!ready || !list.length) return; try { scene.warm(list.shift()) } catch (e) { fail(e); return } setTimeout(next, 700) }, 1800);
    } catch (e) { fail(e) }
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
      e.preventDefault(); wipe.classList.add("on"); leaving = .01; setTimeout(function () { location.href = a.href }, 430);
    });
    W.addEventListener("pageshow", function (e) { if (e.persisted) { wipe.classList.remove("on"); leaving = 0 } });
    if (W.PHR_WORLDS) start(); else { var s = D.createElement("script"); s.src = "worlds.js?v=1"; s.onload = start; D.head.appendChild(s) }
  }
  if (D.body) boot(); else D.addEventListener("DOMContentLoaded", boot);
})();
