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
  nodes=[].slice.call(D.querySelectorAll('.rv')).filter(function(el){return !el.closest('.jr,.stg,.h3-st,.hero-pin')}).map(function(el){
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
 if(home&&!rm){[['.h3-st','#journey'],['#journey .jr-st','#stage'],['#stage .stg-st','#rev']].forEach(function(b){var f=D.querySelector(b[0]),t=D.querySelector(b[1]);if(f&&t)bridges.push({from:f,to:t})})}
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
})();
