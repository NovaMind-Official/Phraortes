/* Phraortes · flow — one visual thread through every page.
   The sections keep their own worlds (nature, calm product, cinematic motion); this layer joins them:
   · a shared colour grade over everything (warm highlights, cool shadows) so photo and UI sections feel graded together
   · full-bleed sections melt into the shared atmosphere instead of ending on a hard edge
   · a gold thread with a glowing node connects each section to the next and draws itself as you scroll */
(function () {
  'use strict';
  var W = window, D = document;
  if (W.__apflow) return; W.__apflow = 1;
  var RM = W.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)) }
  var st = D.createElement('style'); st.id = 'ap-flow-css';
  st.textContent =
    '.fl-grade{position:fixed;inset:0;z-index:149;pointer-events:none;mix-blend-mode:soft-light;opacity:.55;background:radial-gradient(120% 90% at 85% 8%,rgba(255,196,110,.5),transparent 55%),radial-gradient(110% 90% at 8% 100%,rgba(70,60,170,.55),transparent 60%)}' +
    '.fl-th{position:relative;height:clamp(74px,12vh,120px);pointer-events:none;z-index:3;display:block;margin:0 auto;width:2px}' +
    '.fl-th i{position:absolute;left:0;top:0;width:2px;height:var(--fl,0%);background:linear-gradient(#E8C468,rgba(232,196,104,.2));box-shadow:0 0 10px rgba(232,196,104,.55)}' +
    '.fl-th b{position:absolute;left:50%;top:var(--fl,0%);width:9px;height:9px;margin:-4px 0 0 -4px;border-radius:50%;background:#fff3c8;box-shadow:0 0 14px 4px rgba(232,196,104,.75);opacity:var(--fo,0)}' +
    '.fl-th::before{content:"";position:absolute;left:0;top:0;bottom:0;width:2px;background:rgba(232,196,104,.12)}' +
    '.fl-fb{-webkit-mask-image:linear-gradient(180deg,#000 calc(100% - 16vh),transparent);mask-image:linear-gradient(180deg,#000 calc(100% - 16vh),transparent)}' +
    '.fl-ft{-webkit-mask-image:linear-gradient(180deg,transparent,#000 14vh);mask-image:linear-gradient(180deg,transparent,#000 14vh)}' +
    '.fl-ft.fl-fb{-webkit-mask-image:linear-gradient(180deg,transparent,#000 14vh,#000 calc(100% - 16vh),transparent);mask-image:linear-gradient(180deg,transparent,#000 14vh,#000 calc(100% - 16vh),transparent)}' +
    '@media (prefers-reduced-motion:reduce){.fl-th i{height:100%}.fl-th b{display:none}}';
  D.head.appendChild(st);
  function init() {
    var g = D.createElement('div'); g.className = 'fl-grade'; g.setAttribute('aria-hidden', 'true'); D.body.appendChild(g);
    var main = D.querySelector('main') || D.body;
    var secs = [].slice.call(main.children).filter(function (e) { return /^(SECTION)$/.test(e.tagName) && e.offsetHeight > 120 });
    /* full-bleed photographic / pinned sections: fade into the shared atmosphere */
    secs.forEach(function (s, i) {
      var cs = getComputedStyle(s), photo = cs.backgroundImage && cs.backgroundImage !== 'none', pinned = s.classList.contains('cn') || s.classList.contains('jr') || s.classList.contains('stg') || s.classList.contains('hero-pin');
      if (!(photo || (s.classList.contains('pg-hero') && !s.classList.contains('lm-hero')))) return;
      if (s.classList.contains('cn') || pinned) return; /* pinned scenes keep their own scroll choreography */
      if (i > 0) s.classList.add('fl-ft'); s.classList.add('fl-fb');
    });
    /* threads between consecutive sections */
    var ths = [];
    secs.forEach(function (s, i) {
      if (i === 0 || i >= secs.length - 1) return; var t = D.createElement('span'); t.className = 'fl-th'; t.setAttribute('aria-hidden', 'true'); t.innerHTML = '<i></i><b></b>';
      if (s.classList.contains('cn') || s.classList.contains('jr') || s.classList.contains('stg')) return;
      s.parentNode.insertBefore(t, s); ths.push(t);
    });
    function tick() {
      var vh = W.innerHeight;
      for (var i = 0; i < ths.length; i++) { var r = ths[i].getBoundingClientRect(); if (r.bottom < -40 || r.top > vh + 40) continue; var p = clamp((vh * .78 - r.top) / (r.height + vh * .18), 0, 1); ths[i].style.setProperty('--fl', (p * 100).toFixed(1) + '%'); ths[i].style.setProperty('--fo', (p > .02 && p < .985 ? 1 : 0)) }
    }
    if (!RM) { var tk = 0; W.addEventListener('scroll', function () { if (!tk) tk = requestAnimationFrame(function () { tk = 0; tick() }) }, { passive: true }); W.addEventListener('resize', tick); tick() }
  }
  if (D.readyState !== 'loading') setTimeout(init, 600); else D.addEventListener('DOMContentLoaded', function () { setTimeout(init, 600) });
})();
