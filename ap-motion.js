/* Phraortes site motion v2 · cinematic scenes for every inner page.
   - a photographic hero that pushes in, drifts and dissolves as you scroll
   - a closing photo band before the final call to action
   - directional reveals: left, right and up, chosen by layout
   - reading-progress line. Home keeps its own journey; reduced-motion gets static scenes. */
(function(){
 if(window.__apm)return;window.__apm=1;
 var W=window,D=document,rm=W.matchMedia&&W.matchMedia('(prefers-reduced-motion:reduce)').matches;
 var file=(location.pathname.split('/').pop()||'index.html').toLowerCase().replace(/\.html$/,'');
 var SC={agent:['sc-agent','50% 58%',.94],tools:['sc-tools','50% 52%',.9],features:['sc-features','50% 50%',.92],images:['sc-images','50% 42%',.94],'how-it-works':['sc-path','50% 62%',.84],pricing:['sc-path','50% 70%',.6],compare:['sc-path','50% 48%',.8],learn:['sc-learn','50% 46%',.78]}[file];
 var hero=SC&&D.querySelector('.pg-hero,.pr-hero,.lm-hero,main>section.ph');
 var cta=SC&&D.querySelector('.pg-cta,.pr-cta,main>section.cta');
 var css='.apm-bar{position:fixed;left:0;top:0;height:2px;width:100%;z-index:200;transform-origin:0 50%;transform:scaleX(0);background:linear-gradient(90deg,#E8C468,#ffb878);box-shadow:0 0 12px rgba(232,196,104,.7);pointer-events:none}'
 +'a.ag,.lk a,button.anb{transition:transform .25s cubic-bezier(.32,.72,0,1)}a.ag:active,.lk a:active{transform:scale(.96)}'
 +'.rv{filter:blur(8px);transition:filter .9s cubic-bezier(.32,.72,0,1),opacity .9s cubic-bezier(.32,.72,0,1),transform 1.05s cubic-bezier(.32,.72,0,1)}.rv.in{filter:none}'
 +'.rv:not(.in){transform:translate3d(var(--rx,0px),var(--ry,34px),0)}'
 +'.apsc-h{position:relative;overflow:hidden;isolation:isolate;display:flex;flex-direction:column;justify-content:center;min-height:calc(var(--hh,.9)*100vh);min-height:calc(var(--hh,.9)*100svh);max-height:1000px}'
 +'.apsc-h>.apsc-c{position:relative;width:100%;will-change:transform,opacity}'
 +'.apsc-h>.apsc{position:absolute;inset:0;z-index:-1;overflow:hidden;background:#05040f}'
 +'.apsc img{position:absolute;left:0;top:-9%;width:100%;height:118%;object-fit:cover;max-width:none;opacity:0;transform:scale(1.2);transition:opacity 1.6s cubic-bezier(.32,.72,0,1),transform 2.6s cubic-bezier(.16,.8,.2,1);will-change:transform}'
 +'.apsc.on img{opacity:1;transform:scale(1.1)}'
 +'.apsc.sc img{transition:opacity 1.2s}'
 +'.apsc::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(4,3,12,.62) 0%,rgba(4,3,12,.3) 34%,rgba(4,3,12,.62) 74%,#000 100%),radial-gradient(100% 80% at 50% 46%,transparent 34%,rgba(3,2,10,.6) 100%)}'
 +'.apsc::before{content:"";position:absolute;inset:0;z-index:1;opacity:.07;mix-blend-mode:overlay;pointer-events:none;background-image:url("data:image/svg+xml;utf8,<svg xmlns=\'http://www.w3.org/2000/svg\' width=\'160\' height=\'160\'><filter id=\'n\'><feTurbulence type=\'fractalNoise\' baseFrequency=\'.9\' numOctaves=\'2\' stitchTiles=\'stitch\'/></filter><rect width=\'160\' height=\'160\' filter=\'url(%23n)\'/></svg>")}'
 +'.apsc-h .blob{opacity:.22!important}.apsc-h::before{display:none!important}'
 +'.apsc-e{position:relative;overflow:hidden;isolation:isolate}'
 +'.apsc-e>.apsc{position:absolute;inset:0;z-index:-1;overflow:hidden;background:#000}'
 +'.apsc-e>.apsc img{top:-14%;height:128%;transform:scale(1.06) scaleX(-1);opacity:1;transition:none}'
 +'.apsc-e>.apsc::after{background:linear-gradient(180deg,#000 0%,rgba(4,3,12,.55) 30%,rgba(4,3,12,.5) 70%,rgba(4,3,12,.86) 100%),radial-gradient(90% 70% at 50% 50%,transparent 30%,rgba(3,2,10,.5) 100%)}'
 +'.apsc-e{padding-top:clamp(120px,22vh,240px)!important;padding-bottom:clamp(120px,22vh,240px)!important}'
 +'@media(max-width:860px){.apsc-h{max-height:none}}';
 var st=D.createElement('style');st.textContent=css;D.head.appendChild(st);
 /* progress line */
 var bar=D.createElement('div');bar.className='apm-bar';bar.setAttribute('aria-hidden','true');D.body.appendChild(bar);
 /* ---- scenes ---- */
 var hs=null,es=null;
 function scene(host,cls,eager){
  var s=D.createElement('div');s.className='apsc';s.setAttribute('aria-hidden','true');
  var i=new Image();i.alt='';i.decoding='async';if(!eager)i.loading='lazy';i.style.objectPosition=SC[1];i.src=SC[0]+'.webp';
  s.appendChild(i);host.classList.add(cls);return {box:s,img:i}
 }
 if(hero){
  hero.style.setProperty('--hh',SC[2]);
  var w=D.createElement('div');w.className='apsc-c';
  while(hero.firstChild)w.appendChild(hero.firstChild);
  hs=scene(hero,'apsc-h',true);hero.appendChild(w);hero.insertBefore(hs.box,w);
  if(rm)hs.box.classList.add('sc');
  var on=function(){hs.box.classList.add('on')};if(hs.img.complete)requestAnimationFrame(on);else{hs.img.onload=on;hs.img.onerror=on}
  hs.c=w;
 }
 if(cta){
  es=scene(cta,'apsc-e',false);cta.insertBefore(es.box,cta.firstChild);
 }
 /* ---- directional reveals ---- */
 if(!rm){
  var amp=Math.min(W.innerWidth*.12,72);
  var nodes=[].slice.call(D.querySelectorAll('.rv'));
  function dirOf(el){
   var p=el.parentElement,k=0;
   if(p){var sib=[].filter.call(p.children,function(c){return c.classList&&c.classList.contains('rv')||c.querySelector&&c.querySelector('.rv')});k=sib.indexOf(el);if(k<0)k=0}
   if(p&&(p.classList.contains('pg-split')||p.classList.contains('grid'))){return [k%2?1:-1,0]}
   if(el.closest&&el.closest('.pg-step,.tr,.lm-step')){return [(nodes.indexOf(el)%2)?1:-1,0]}
   if(el.classList.contains('pg-card')||el.classList.contains('bt')||el.classList.contains('hc')||el.classList.contains('spx-c')||el.classList.contains('cx-c')){var m=k%3;return [m===0?-1:m===2?1:0,m===1?1:0]}
   if(/^(H1|H2|H3)$/.test(el.tagName)||el.classList.contains('ey')||el.classList.contains('kick')){return [0,0]}
   return [0,0]
  }
  nodes.forEach(function(el){
   if(el.classList.contains('in'))return;
   var d=dirOf(el);
   if(d[0])el.style.setProperty('--rx',(d[0]*amp)+'px');
   el.style.setProperty('--ry',(d[0]?18:34)+'px');
  });
 }
 /* ---- scroll engine ---- */
 var tick=0,vh=0;
 function k01(x){return x<0?0:x>1?1:x}
 function frame(){
  tick=0;vh=W.innerHeight;
  var h=D.documentElement,m=h.scrollHeight-vh;bar.style.transform='scaleX('+(m>0?Math.min(1,W.scrollY/m):0)+')';
  if(rm)return;
  if(hs){
   var r=hero.getBoundingClientRect();
   if(r.bottom>-50&&r.top<vh){
    var p=k01(-r.top/Math.max(1,r.height));
    hs.img.style.transform='translate3d(0,'+(p*r.height*.16).toFixed(1)+'px,0) scale('+(1.1+p*.12).toFixed(4)+')';
    hs.c.style.transform='translate3d(0,'+(-p*70).toFixed(1)+'px,0)';
    hs.c.style.opacity=(1-k01((p-.12)/.55)).toFixed(3);
   }
  }
  if(es){
   var r2=cta.getBoundingClientRect();
   if(r2.bottom>-50&&r2.top<vh*1.2){
    var q=k01((vh-r2.top)/(vh+r2.height));
    es.img.style.transform='translate3d(0,'+((.5-q)*r2.height*.22).toFixed(1)+'px,0) scale(1.06) scaleX(-1)';
   }
  }
 }
 function req(){if(!tick)tick=requestAnimationFrame(frame)}
 W.addEventListener('scroll',req,{passive:true});W.addEventListener('resize',req);frame();
})();
