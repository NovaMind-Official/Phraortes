/* Phraortes story layer v2 · calm, cinematic scroll for every page.
   - shared atmosphere (sky, tint, grain) behind all flat sections
   - scroll-scrubbed reveals: every block has its own motion: mask rise, flip, skew, zoom, tilt, wipe; headings drift with the scroll
   - soft push between pinned scenes (scale + fade, no glow)
   - one chapter rail for the home page. Reduced motion: static. */
(function(){
 if(window.__aps)return;window.__aps=1;
 var W=window,D=document,rm=W.matchMedia&&W.matchMedia('(prefers-reduced-motion:reduce)').matches;
 var file=(location.pathname.split('/').pop()||'index.html').toLowerCase().replace(/\.html$/,'');
 var home=file==='index'||file==='';
 var H=D.documentElement;H.classList.add('aps');
 var css=''
 +'html.aps body{background:transparent!important}html.aps{background:#070605}'
 +'.aps-atm{position:fixed;inset:0;z-index:-1;pointer-events:none;overflow:hidden;background:#070605}'
 +'.aps-atm>*{position:absolute;pointer-events:none;will-change:transform,opacity}'
 +'.aps-sky{inset:-10% -20% auto -20%;height:80%;background:url(jr-sky.webp) 50% 30%/cover no-repeat;opacity:.22;-webkit-mask-image:linear-gradient(180deg,#000 10%,transparent 92%);mask-image:linear-gradient(180deg,#000 10%,transparent 92%)}'
 +'.aps-tint{inset:0;background:linear-gradient(180deg,var(--a1,#0a0907) 0%,var(--a2,#0a0907) 55%,var(--a3,#070605) 100%);opacity:.9}'
 +'.aps-vig{inset:0;background:radial-gradient(120% 90% at 50% 50%,transparent 55%,rgba(0,0,0,.5) 100%)}'
 +'.aps-grain{position:fixed;inset:0;z-index:150;pointer-events:none;opacity:.05;mix-blend-mode:overlay;background-image:url("data:image/svg+xml;utf8,<svg xmlns=\'http://www.w3.org/2000/svg\' width=\'160\' height=\'160\'><filter id=\'n\'><feTurbulence type=\'fractalNoise\' baseFrequency=\'.9\' numOctaves=\'2\' stitchTiles=\'stitch\'/></filter><rect width=\'160\' height=\'160\' filter=\'url(%23n)\'/></svg>")}'
 /* the scrubbed reveals replace the old one-shot ones */
 +'html.aps .rv{transition:none!important;will-change:transform,opacity}'
 +'html.aps .jr-rail{display:none}'
 /* rail */
 +'.aps-rail{position:fixed;right:9px;top:50%;transform:translateY(-50%);z-index:70;display:grid;gap:11px;opacity:0;transition:opacity .5s}'
 +'.aps-rail.on{opacity:1}'
 +'.aps-rail button{appearance:none;-webkit-appearance:none;border:0;padding:9px 6px;margin:-9px -6px;background:none;display:block;cursor:pointer}'
 +'.aps-rail button i{display:block;width:4px;height:4px;border-radius:50%;background:rgba(255,255,255,.34);transition:all .45s cubic-bezier(.32,.72,0,1)}'
 +'.aps-rail button.on i{height:18px;border-radius:3px;background:#E8C468;box-shadow:0 0 12px rgba(232,196,104,.8)}'
 +'@media(max-width:380px){.aps-rail{right:5px}}'
 +'';
 var st=D.createElement('style');st.textContent=css;D.head.appendChild(st);
 /* ---------- atmosphere ---------- */
 var atm=D.createElement('div');atm.className='aps-atm';atm.setAttribute('aria-hidden','true');
 atm.innerHTML='<div class="aps-tint"></div><div class="aps-sky"></div><div class="aps-vig"></div>';
 D.body.insertBefore(atm,D.body.firstChild);
 var grain=D.createElement('div');grain.className='aps-grain';grain.setAttribute('aria-hidden','true');D.body.appendChild(grain);
 var sky=atm.querySelector('.aps-sky'),tint=atm.querySelector('.aps-tint');
 /* colour journey of the backdrop, top of the flat part -> bottom: warm black, deep night, violet, dawn */
 var KF=[[10,9,7],[9,11,26],[24,14,44],[44,22,26],[26,14,8]];
 function lerp(a,b,t){return a+(b-a)*t}
 function col(p,o){var n=KF.length-1,x=Math.max(0,Math.min(.9999,p+o))*n,i=Math.floor(x),t=x-i,a=KF[i],b=KF[i+1];return 'rgb('+Math.round(lerp(a[0],b[0],t))+','+Math.round(lerp(a[1],b[1],t))+','+Math.round(lerp(a[2],b[2],t))+')'}
 /* ---------- helpers ---------- */
 function k01(x){return x<0?0:x>1?1:x}
 function ez(t){return t*t*(3-2*t)}
 function eo(t){return 1-Math.pow(1-t,3)}
 /* ---------- scrubbed reveals: every kind of block gets its own motion ---------- */
 var nodes=[],vh=W.innerHeight,vw=W.innerWidth,RTL=(H.getAttribute('dir')||D.body.getAttribute('dir')||'')==='rtl';
 var HEAD=['mask','flip','skew','zoom'],CARD=['tilt','rise','rotate','zoom'];
 function collect(){
  RTL=getComputedStyle(H).direction==='rtl';
  var secs=[].slice.call(D.querySelectorAll('section'));
  nodes=[].slice.call(D.querySelectorAll('.rv')).filter(function(el){return !el.closest('.jr,.stg,.h3-st,.cn,.hero-pin')}).map(function(el){
   var sec=el.closest('section'),si=sec?secs.indexOf(sec):0,p=el.parentElement,k=0;
   if(p){var sib=[].filter.call(p.children,function(c){return c.classList&&c.classList.contains('rv')});k=Math.max(0,sib.indexOf(el))}
   var tag=el.tagName,cl=el.classList,kind,dir=k%2?1:-1;
   if(/^H[12]$/.test(tag)||cl.contains('ft')){kind=HEAD[si%4];dir=si%2?1:-1}
   else if(cl.contains('ey')){kind='track';dir=si%2?1:-1}
   else if(tag==='P'||cl.contains('sub')){kind='wipe'}
   else if(/^(IMG|VIDEO|FIGURE|PICTURE|CANVAS|SVG)$/.test(tag)){kind='zoom'}
   else kind=CARD[(k+si)%4];
   return {el:el,dir:dir,kind:kind,s:'',par:/^(H1|H2)$/.test(tag)||cl.contains('ft')||kind==='zoom'}
  })
 }
 var P='perspective(900px) ';
 function pose(kind,ie,dir){
  /* ie: 1 -> hidden, 0 -> settled. returns transform string, blur, clip-path */
  var d=dir*(RTL?-1:1),a=Math.min(vw*.16,90),T='',bl=0,cp='';
  switch(kind){
   case 'mask':T='translate3d(0,'+(46*ie)+'px,0)';cp='inset(0 0 '+(100*ie)+'% 0)';break;
   case 'flip':T=P+'rotateX('+(-72*ie)+'deg) translate3d(0,'+(30*ie)+'px,0)';bl=5*ie;break;
   case 'skew':T='translate3d('+(d*a*1.4*ie)+'px,0,0) skewX('+(-d*14*ie)+'deg)';cp='inset(0 '+(d<0?0:100*ie)+'% 0 '+(d<0?100*ie:0)+'%)';break;
   case 'zoom':T='scale('+(1.18-.18*(1-ie))+')';bl=9*ie;break;
   case 'track':T='translate3d('+(d*34*ie)+'px,0,0)';cp='inset(0 '+(d<0?0:100*ie)+'% 0 '+(d<0?100*ie:0)+'%)';break;
   case 'wipe':T='translate3d(0,'+(22*ie)+'px,0)';cp='inset(0 '+(RTL?0:100*ie)+'% 0 '+(RTL?100*ie:0)+'%)';break;
   case 'tilt':T=P+'translate3d('+(d*a*.5*ie)+'px,'+(40*ie)+'px,0) rotateY('+(d*-26*ie)+'deg)';bl=3*ie;break;
   case 'rotate':T='translate3d('+(d*a*.6*ie)+'px,'+(56*ie)+'px,0) rotate('+(d*5*ie)+'deg) scale('+(.92+.08*(1-ie))+')';break;
   default:T='translate3d(0,'+(64*ie)+'px,0) scale('+(.94+.06*(1-ie))+')';bl=4*ie
  }
  return [T,bl,cp]
 }
 function reveal(){
  var rects=nodes.map(function(n){return n.el.getBoundingClientRect()});
  nodes.forEach(function(n,i){
   var r=rects[i],h=r.height;
   var e=ez(k01((vh*.97-r.top)/(vh*.30))),x=h>vh*.9?0:ez(k01((vh*.2-r.bottom)/(vh*.28)));
   var ie=1-e,par=0;
   if(n.par&&e>=1){par=((r.top+Math.min(h,vh*.5)*.5)-vh*.5)*-.045;par=Math.max(-16,Math.min(16,par))}
   var key=ie.toFixed(3)+'|'+x.toFixed(3)+'|'+par.toFixed(1);
   if(key===n.s)return;n.s=key;
   var st=n.el.style;
   if(ie<=0&&x<=0&&!par){st.opacity='';st.transform='';st.filter='';st.clipPath='';return}
   var p=pose(n.kind,ie,n.dir),T=p[0],bl=p[1],cp=p[2];
   if(x>0){T+=' translate3d(0,'+(-30*x)+'px,0) scale('+(1+.035*x)+')';bl+=5*x}
   if(par)T+=' translate3d(0,'+par.toFixed(1)+'px,0)';
   st.opacity=Math.min(e,1-x*.9).toFixed(3);st.transform=T;
   st.filter=bl>.4?'blur('+bl.toFixed(1)+'px)':'';
   st.clipPath=ie>0.001?cp:''
  })
 }
 var bridges=[];
 if(home&&!rm){[['.cn-st','#journey'],['#journey .jr-st','#stage'],['#stage .stg-st','#rev']].forEach(function(b){var f=D.querySelector(b[0]),t=D.querySelector(b[1]);if(f&&t)bridges.push({from:f,to:t})})}
 function dive(){
  bridges.forEach(function(b){
   var top=b.to.getBoundingClientRect().top,u=k01(1-top/vh);
   if(u>0&&u<1){b.from.style.transform='scale('+(1+.07*ez(u)).toFixed(4)+')';b.from.style.opacity=(1-.6*ez(u)).toFixed(3)}
   else if(b.from.style.transform){b.from.style.transform='';b.from.style.opacity=''}
  })
 }
 /* ---------- rail (home) ---------- */
 var rail=null,rs=[],rb=[];
 if(home){
  var ids=[['overview','Welcome'],['journey','Journey'],['stage','Live'],['agent','Agent'],['everything','Everything'],['voice','Voice'],['coach','Coach'],['privacy','Privacy'],['plans','Plans'],['cta','Start']];
  rail=D.createElement('nav');rail.className='aps-rail';rail.setAttribute('aria-label','Chapters');
  ids.forEach(function(x){var s=D.getElementById(x[0])||D.querySelector('.'+x[0]);if(!s)return;var b=D.createElement('button');b.type='button';b.setAttribute('aria-label',x[1]);b.innerHTML='<i></i>';b.onclick=function(){s.scrollIntoView({behavior:'smooth',block:'start'})};rail.appendChild(b);rs.push(s);rb.push(b)});
  D.body.appendChild(rail)
 }
 var rev=D.getElementById('rev'),flatTop=0,flatH=1;
 function measure(){
  vh=W.innerHeight;vw=W.innerWidth;
  var y=W.scrollY||0,t=rev?rev.getBoundingClientRect().top+y:0;
  flatTop=t;flatH=Math.max(1,H.scrollHeight-t-vh)
 }
 var tick=0,last=-1;
 function frame(){
  tick=0;var y=W.scrollY||0;
  var p=k01((y-flatTop+vh)/(flatH+vh));
  tint.style.setProperty('--a1',col(p,0));tint.style.setProperty('--a2',col(p,.22));tint.style.setProperty('--a3',col(p,.4));
  if(!rm){
   var d=y/Math.max(1,H.scrollHeight);
   sky.style.transform='translate3d('+(-d*vw*.35).toFixed(1)+'px,'+(-y*.05).toFixed(1)+'px,0) scale(1.15)';
   reveal();dive()
  }
  if(rail){
   var mid=vh*.5,ai=0;rs.forEach(function(s,i){var r=s.getBoundingClientRect();if(r.top<=mid)ai=i});
   rb.forEach(function(b,i){b.classList.toggle('on',i===ai)});
   rail.classList.toggle('on',y>vh*.6)
  }
 }
 function req(){if(!tick)tick=requestAnimationFrame(frame)}
 function boot(){collect();measure();frame()}
 W.addEventListener('scroll',req,{passive:true});
 W.addEventListener('resize',function(){measure();req()});
 W.addEventListener('load',function(){measure();req()});
 if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',boot);else boot();
 setTimeout(function(){collect();measure();req()},1200);
 /* ---------- navbar v3: sliding pill, shrinking capsule, staggered mega menus, entrance, card tilt ---------- */
 var nc=D.createElement('style');nc.textContent=[
 '.an-in{transition:max-width .6s cubic-bezier(.32,.72,0,1),height .5s cubic-bezier(.32,.72,0,1),transform .55s cubic-bezier(.32,.72,0,1),background .4s,box-shadow .5s!important}',
 '.an.sc:not(.mo) .an-in{max-width:900px!important;height:46px!important;box-shadow:0 14px 40px -12px rgba(0,0,0,.7),inset 0 1px 0 rgba(255,255,255,.12)}',
 '@keyframes apsDrop{from{opacity:0;transform:translateY(-34px) scale(.94);filter:blur(8px)}to{opacity:1;transform:none;filter:none}}',
 '@keyframes apsIn{from{opacity:0;transform:translateY(-8px);filter:blur(4px)}to{opacity:1;transform:none;filter:none}}',
 '.an-in{animation:apsDrop .9s cubic-bezier(.22,1,.36,1) both}',
 '.an .anl>*,.an .an-lg,.an .ag,.an .ab{animation:apsIn .7s cubic-bezier(.22,1,.36,1) both}',
 '.an .ab{animation-delay:.15s}.an .anl>*:nth-child(1){animation-delay:.22s}.an .anl>*:nth-child(2){animation-delay:.28s}.an .anl>*:nth-child(3){animation-delay:.34s}.an .anl>*:nth-child(4){animation-delay:.4s}.an .anl>*:nth-child(5){animation-delay:.46s}.an .anl>*:nth-child(6){animation-delay:.52s}.an .anl>*:nth-child(n+7){animation-delay:.58s}.an .an-lg{animation-delay:.6s}.an .ag{animation-delay:.68s}',
 '.anl{position:relative}',
 '.an-pill{position:absolute;top:50%;left:0;height:34px;margin-top:-17px;border-radius:99px;background:linear-gradient(180deg,rgba(255,255,255,.16),rgba(255,255,255,.06));box-shadow:inset 0 1px 0 rgba(255,255,255,.18),0 6px 18px -6px rgba(0,0,0,.6);opacity:0;pointer-events:none;transition:transform .45s cubic-bezier(.34,1.45,.5,1),width .45s cubic-bezier(.34,1.45,.5,1),opacity .25s;z-index:0}',
 '.an-pill.on{opacity:1}.anl>a,.anl>button{position:relative;z-index:1}',
 '.anl a:hover,.anb:hover,.anb[aria-expanded=true]{background:none!important}',
 '.anl a.cur::after{content:"";position:absolute;left:50%;bottom:3px;width:4px;height:4px;margin-left:-2px;border-radius:50%;background:#E8C468;box-shadow:0 0 8px rgba(232,196,104,.9)}',
 '.ag{position:relative;overflow:hidden}',
 '.ag::after{content:"";position:absolute;top:0;bottom:0;left:-60%;width:40%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.55),transparent);transform:skewX(-18deg);animation:apsShine 5.5s ease-in-out 2s infinite}',
 '@keyframes apsShine{0%,70%{left:-60%}100%{left:130%}}',
 /* mega menus: columns rise in one after another */
 '.mega .mc{opacity:0;transform:translateY(16px) scale(.97);filter:blur(6px);transition:opacity .5s ease,transform .6s cubic-bezier(.22,1,.36,1),filter .5s ease}',
 '.mega.on .mc{opacity:1;transform:none;filter:none}',
 '.mega.on .mc:nth-child(2){transition-delay:.06s}.mega.on .mc:nth-child(3){transition-delay:.12s}.mega.on .mc:nth-child(4){transition-delay:.18s}.mega.on .mc:nth-child(n+5){transition-delay:.24s}',
 '.mega .mc a{transition:transform .4s cubic-bezier(.22,1,.36,1),color .2s!important}.mega .mc a:hover{transform:translateX(6px)}',
 'html[dir=rtl] .mega .mc a:hover{transform:translateX(-6px)}',
 /* cards: pointer tilt with a moving highlight (mouse only) */
 '.aps-t{transition:transform .35s cubic-bezier(.22,1,.36,1),border-color .3s,box-shadow .4s}',
 '.aps-t.hot{transform:perspective(900px) rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg)) translateY(-3px);box-shadow:0 26px 50px -24px rgba(0,0,0,.8);transition:transform .08s linear,border-color .3s,box-shadow .4s;border-color:rgba(232,196,104,.35)!important}',
 '.aps-t::before{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;opacity:0;transition:opacity .3s;background:radial-gradient(260px circle at var(--mx,50%) var(--my,50%),rgba(232,196,104,.13),transparent 60%)}',
 '.aps-t.hot::before{opacity:1}',
 '@media(prefers-reduced-motion:reduce){.an-in,.an .anl>*,.an .an-lg,.an .ag,.an .ab,.ag::after{animation:none!important}}'
 ].join('\n');D.head.appendChild(nc);
 (function(){
  var anl=D.querySelector('.an .anl');if(!anl)return;
  var pill=D.createElement('i');pill.className='an-pill';anl.insertBefore(pill,anl.firstChild);
  function to(a){pill.style.width=a.offsetWidth+'px';pill.style.transform='translateX('+a.offsetLeft+'px)';pill.classList.add('on')}
  function rest(){var c=anl.querySelector('a.cur');if(c){pill.style.opacity='.55';to(c)}else{pill.classList.remove('on')}pill.style.opacity=''}
  [].forEach.call(anl.children,function(a){if(a===pill)return;
   a.addEventListener('mouseenter',function(){to(a)});a.addEventListener('focus',function(){to(a)})});
  anl.addEventListener('mouseleave',rest);
  W.addEventListener('load',function(){setTimeout(function(){var c=anl.querySelector('a.cur');if(c)to(c)},900)});
  /* cards */
  if(rm||!W.matchMedia('(hover:hover)').matches)return;
  var sel='.pg-card,.spx-c,.mw-n a,.hc,.cmp-c,.pr-c';
  D.addEventListener('pointermove',function(e){
   var c=e.target.closest&&e.target.closest(sel);
   [].forEach.call(D.querySelectorAll('.aps-t.hot'),function(x){if(x!==c)x.classList.remove('hot')});
   if(!c||e.pointerType!=='mouse')return;
   if(!c.classList.contains('aps-t')){c.classList.add('aps-t');if(getComputedStyle(c).position==='static')c.style.position='relative'}
   var r=c.getBoundingClientRect(),px=(e.clientX-r.left)/r.width,py=(e.clientY-r.top)/r.height;
   c.style.setProperty('--ry',((px-.5)*9).toFixed(2)+'deg');c.style.setProperty('--rx',((.5-py)*7).toFixed(2)+'deg');
   c.style.setProperty('--mx',(px*100).toFixed(1)+'%');c.style.setProperty('--my',(py*100).toFixed(1)+'%');c.classList.add('hot')
  },{passive:true});
  D.addEventListener('pointerleave',function(){[].forEach.call(D.querySelectorAll('.aps-t.hot'),function(x){x.classList.remove('hot')})});
 })();
 /* ---------- language layout safety (RTL + long words) ---------- */
 var lc=D.createElement('style');lc.textContent=[
 '.afg>div{min-width:0}.afg a,.afg p,.pg-card,.spx-c,.mc a,.amenu a,.hc{overflow-wrap:anywhere;word-break:normal}',
 'h1,h2,h3,.sub,p{overflow-wrap:break-word;hyphens:auto}',
 'html[dir=rtl] .aps-rail{right:auto;left:9px}',
 'html[dir=rtl] q,html[dir=rtl] code,html[dir=rtl] .say{unicode-bidi:plaintext}',
 '[data-lt]{unicode-bidi:plaintext;text-align:right}',
 'html[dir=rtl] .mw-v{direction:rtl}html[dir=rtl] .mw-p figcaption{text-align:right}',
 'html[dir=rtl] .mw-3d,html[dir=rtl] .mw-ph{direction:ltr}'
 ].join('\n');D.head.appendChild(lc);
 function bidiFix(){
  var rtl=H.dir==='rtl';
  [].forEach.call(D.querySelectorAll('[data-lt]'),function(e){if(!rtl)e.removeAttribute('data-lt')});
  if(!rtl)return;
  [].forEach.call(D.querySelectorAll('p,h1,h2,h3,h4,li,q,small,b,span,figcaption,a,button'),function(e){
   if(e.children.length>3||e.hasAttribute('data-lt'))return;
   var t=e.textContent||'';
   if(t.length>2&&/[A-Za-z]{3}/.test(t)&&!/[؀-ۿ]/.test(t)&&!e.closest('[translate=no]'))e.setAttribute('data-lt','')
  })
 }
 if(W.MutationObserver){var bt=0,mo=new MutationObserver(function(){clearTimeout(bt);bt=setTimeout(bidiFix,350)});mo.observe(H,{attributes:true,attributeFilter:['dir','lang']});mo.observe(D.body,{childList:true,subtree:true,characterData:true})}
 setTimeout(bidiFix,1500);
 /* ---------- page transitions: split-curtain wipe between pages ---------- */
 (function(){
  if(rm)return;
  var pc=D.createElement('style');pc.textContent=[
  '.aps-pt{position:fixed;inset:0;z-index:100000;pointer-events:none;visibility:hidden}',
  '.aps-pt i{position:absolute;top:0;bottom:0;width:50.5%;background:#090503;transition:transform .62s cubic-bezier(.76,0,.24,1)}',
  '.aps-pt i:first-child{left:0;transform:translateX(-101%)}.aps-pt i:nth-child(2){right:0;transform:translateX(101%)}',
  '.aps-pt b{position:absolute;left:50%;top:0;bottom:0;width:2px;margin-left:-1px;background:linear-gradient(transparent,#E8C468,transparent);opacity:0;transform:scaleY(0);transition:transform .6s cubic-bezier(.76,0,.24,1),opacity .3s}',
  '.aps-pt.on{visibility:visible;pointer-events:auto}.aps-pt.on i:first-child,.aps-pt.on i:nth-child(2){transform:none}.aps-pt.on b{opacity:1;transform:scaleY(1)}',
  '.aps-pt.cov i{transition:none}.aps-pt.cov{visibility:visible}.aps-pt.cov i:first-child,.aps-pt.cov i:nth-child(2){transform:none}.aps-pt.cov b{opacity:1;transform:scaleY(1);transition:none}'
  ].join('\n');D.head.appendChild(pc);
  pc.textContent+='\n'+[
  '.aps-pt s{position:absolute;left:-6%;width:112%;background:#090503;transform:translateX(0);opacity:0;display:none}',
  '.aps-pt s::before,.aps-pt s::after{content:"";position:absolute;inset:0;mix-blend-mode:screen}.aps-pt s::before{background:#ff2d6f;transform:translateX(-14px)}.aps-pt s::after{background:#22e1ff;transform:translateX(14px)}',
  '.aps-pt u{position:absolute;inset:0;background:#E8C468;display:none;clip-path:circle(0 at var(--x,50%) var(--y,50%));transition:clip-path .6s cubic-bezier(.7,0,.2,1)}',
  '.aps-pt.mg s{display:block;transition:none}.aps-pt.mg i,.aps-pt.mg b{display:none}.aps-pt.mg.on s,.aps-pt.mg.cov s{opacity:1;animation:apsg .5s steps(1,end) forwards}',
  '.aps-pt.mg.out s{opacity:1;animation:apsgo .5s steps(1,end) forwards}',
  '@keyframes apsg{0%{opacity:0}20%{opacity:1;transform:translateX(-4%)}40%{transform:translateX(5%)}60%{transform:translateX(-2%)}100%{opacity:1;transform:none}}',
  '@keyframes apsgo{0%{opacity:1;transform:none}30%{transform:translateX(6%)}60%{opacity:.5;transform:translateX(-5%)}100%{opacity:0;transform:translateX(3%)}}',
  '.aps-pt.mi i,.aps-pt.mi b{display:none}.aps-pt.mi u{display:block}.aps-pt.mi.on,.aps-pt.mi.cov{visibility:visible}.aps-pt.mi.on u,.aps-pt.mi.cov u{clip-path:circle(150% at var(--x,50%) var(--y,50%))}.aps-pt.mi.cov u{transition:none}.aps-pt.mi.out u{clip-path:circle(0 at var(--x,50%) var(--y,50%))}'
  ].join('\n');
  var pt=D.createElement('div');pt.className='aps-pt';pt.setAttribute('aria-hidden','true');
  var bands='';for(var q=0,y=0;q<9;q++){var hh=6+Math.round(Math.random()*16);bands+='<s style="top:'+y+'%;height:'+(hh+1)+'%;animation-delay:'+(q%3*40)+'ms"></s>';y+=hh;if(y>100)break}
  pt.innerHTML='<i></i><i></i><b></b><u></u>'+bands;D.body.appendChild(pt);
  function modeFor(p){var h=0;for(var i=0;i<p.length;i++)h=(h*31+p.charCodeAt(i))|0;return ['mc','mg','mi'][Math.abs(h)%3]}
  var info=null;try{info=JSON.parse(sessionStorage.getItem('aps_pt')||'null');sessionStorage.removeItem('aps_pt')}catch(e){}
  if(info&&info.m){pt.className='aps-pt '+info.m;pt.style.setProperty('--x',info.x+'%');pt.style.setProperty('--y',info.y+'%');pt.classList.add('cov');
   requestAnimationFrame(function(){requestAnimationFrame(function(){
    if(info.m==='mc'){pt.classList.remove('cov');pt.classList.add('on');pt.offsetWidth;pt.classList.remove('on')}
    else{pt.classList.remove('cov');pt.classList.add('out');pt.offsetWidth;setTimeout(function(){pt.className='aps-pt'},650)}
   })})}
  W.addEventListener('pageshow',function(e){if(e.persisted){pt.className='aps-pt'}});
  D.addEventListener('click',function(e){
   if(e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
   var a=e.target.closest&&e.target.closest('a[href]');if(!a||a.target&&a.target!=='_self'||a.hasAttribute('download'))return;
   var u;try{u=new URL(a.href,location.href)}catch(x){return}
   if(u.origin!==location.origin||!/\.html$|\/$/.test(u.pathname))return;
   if(u.pathname===location.pathname&&u.search===location.search)return;
   e.preventDefault();var m=modeFor(u.pathname),x=Math.round(e.clientX/W.innerWidth*100)||50,y=Math.round(e.clientY/W.innerHeight*100)||50;
   pt.className='aps-pt '+m;pt.style.setProperty('--x',x+'%');pt.style.setProperty('--y',y+'%');pt.offsetWidth;pt.classList.add('on');
   try{sessionStorage.setItem('aps_pt',JSON.stringify({m:m,x:x,y:y}))}catch(x2){}
   setTimeout(function(){location.href=u.href},m==='mc'?640:560)
  });
 })();
})();
