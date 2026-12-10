/* Phraortes story layer v1 · one continuous cinematic scroll for every page.
   - shared atmosphere (sky, fog banks drifting left/right, grain) behind all flat sections
   - scroll-scrubbed reveals: blocks fly in from alternating sides, then zoom through as they leave
   - "dive" bridges that hide the cuts between the pinned scenes (warp streaks + bloom + scale)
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
 +'.aps-fg{width:140vmax;height:70vmax;border-radius:50%;filter:blur(60px)}'
 +'.aps-f1{left:-60vmax;top:4%;background:radial-gradient(closest-side,rgba(232,196,104,.2),transparent)}'
 +'.aps-f2{right:-70vmax;top:36%;background:radial-gradient(closest-side,rgba(122,76,255,.2),transparent)}'
 +'.aps-f3{left:-40vmax;bottom:-30%;background:radial-gradient(closest-side,rgba(255,140,120,.16),transparent)}'
 +'.aps-vig{inset:0;background:radial-gradient(120% 90% at 50% 50%,transparent 55%,rgba(0,0,0,.5) 100%)}'
 +'.aps-grain{position:fixed;inset:0;z-index:150;pointer-events:none;opacity:.05;mix-blend-mode:overlay;background-image:url("data:image/svg+xml;utf8,<svg xmlns=\'http://www.w3.org/2000/svg\' width=\'160\' height=\'160\'><filter id=\'n\'><feTurbulence type=\'fractalNoise\' baseFrequency=\'.9\' numOctaves=\'2\' stitchTiles=\'stitch\'/></filter><rect width=\'160\' height=\'160\' filter=\'url(%23n)\'/></svg>")}'
 /* the scrubbed reveals replace the old one-shot ones */
 +'html.aps .rv{transition:none!important;will-change:transform,opacity}'
 +'html.aps .jr-rail{display:none}'
 /* dive veil */
 +'.aps-vl{position:fixed;inset:0;z-index:90;pointer-events:none;opacity:0;visibility:hidden;overflow:hidden;mix-blend-mode:screen}'
 +'.aps-vl i{position:absolute;left:50%;top:50%;width:190vmax;height:190vmax;margin:-95vmax 0 0 -95vmax;will-change:transform}'
 +'.aps-vl .st{background:repeating-conic-gradient(from 0deg at 50% 50%,transparent 0 2.4deg,rgba(255,255,255,.34) 2.7deg 3deg,transparent 3.3deg 7deg);-webkit-mask-image:radial-gradient(closest-side,transparent 18%,#000 52%,transparent 96%);mask-image:radial-gradient(closest-side,transparent 18%,#000 52%,transparent 96%)}'
 +'.aps-vl .gl{background:radial-gradient(closest-side,var(--vc,rgba(232,196,104,.8)),transparent 55%)}'
 /* rail */
 +'.aps-rail{position:fixed;right:9px;top:50%;transform:translateY(-50%);z-index:70;display:grid;gap:11px;opacity:0;transition:opacity .5s}'
 +'.aps-rail.on{opacity:1}'
 +'.aps-rail button{appearance:none;-webkit-appearance:none;border:0;padding:9px 6px;margin:-9px -6px;background:none;display:block;cursor:pointer}'
 +'.aps-rail button i{display:block;width:4px;height:4px;border-radius:50%;background:rgba(255,255,255,.34);transition:all .45s cubic-bezier(.32,.72,0,1)}'
 +'.aps-rail button.on i{height:18px;border-radius:3px;background:#E8C468;box-shadow:0 0 12px rgba(232,196,104,.8)}'
 +'@media(max-width:380px){.aps-rail{right:5px}}'
 +'@media(prefers-reduced-motion:reduce){.aps-fg{display:none}.aps-vl{display:none}}';
 var st=D.createElement('style');st.textContent=css;D.head.appendChild(st);
 /* ---------- atmosphere ---------- */
 var atm=D.createElement('div');atm.className='aps-atm';atm.setAttribute('aria-hidden','true');
 atm.innerHTML='<div class="aps-tint"></div><div class="aps-sky"></div><div class="aps-fg aps-f1"></div><div class="aps-fg aps-f2"></div><div class="aps-fg aps-f3"></div><div class="aps-vig"></div>';
 D.body.insertBefore(atm,D.body.firstChild);
 var grain=D.createElement('div');grain.className='aps-grain';grain.setAttribute('aria-hidden','true');D.body.appendChild(grain);
 var sky=atm.querySelector('.aps-sky'),f1=atm.querySelector('.aps-f1'),f2=atm.querySelector('.aps-f2'),f3=atm.querySelector('.aps-f3'),tint=atm.querySelector('.aps-tint');
 /* colour journey of the backdrop, top of the flat part -> bottom: warm black, deep night, violet, dawn */
 var KF=[[10,9,7],[9,11,26],[24,14,44],[44,22,26],[26,14,8]];
 function lerp(a,b,t){return a+(b-a)*t}
 function col(p,o){var n=KF.length-1,x=Math.max(0,Math.min(.9999,p+o))*n,i=Math.floor(x),t=x-i,a=KF[i],b=KF[i+1];return 'rgb('+Math.round(lerp(a[0],b[0],t))+','+Math.round(lerp(a[1],b[1],t))+','+Math.round(lerp(a[2],b[2],t))+')'}
 /* ---------- helpers ---------- */
 function k01(x){return x<0?0:x>1?1:x}
 function ez(t){return t*t*(3-2*t)}
 function eo(t){return 1-Math.pow(1-t,3)}
 /* ---------- scrubbed reveals ---------- */
 var nodes=[],vh=W.innerHeight,vw=W.innerWidth;
 function collect(){
  nodes=[].slice.call(D.querySelectorAll('.rv')).filter(function(el){return !el.closest('.jr,.stg,.h3-st,.hero-pin')}).map(function(el,i){
   var sec=el.closest('section'),si=sec?[].indexOf.call(D.querySelectorAll('section'),sec):0,p=el.parentElement,k=0;
   if(p){var sib=[].filter.call(p.children,function(c){return c.classList&&c.classList.contains('rv')});k=Math.max(0,sib.indexOf(el))}
   var tag=el.tagName,head=/^(H1|H2|H3|P)$/.test(tag)||el.classList.contains('ey')||el.classList.contains('ft')||el.classList.contains('sub');
   var dir=head?(si%2?1:-1):(k%2?1:-1);if(/^H[12]$/.test(tag)||el.classList.contains('ft'))dir=si%2?1:-1;
   return {el:el,dir:dir,s:'',tall:0}
  })
 }
 function reveal(){
  var amp=Math.min(vw*.16,90);
  var rects=nodes.map(function(n){return n.el.getBoundingClientRect()});
  nodes.forEach(function(n,i){
   var r=rects[i],h=r.height,mid=r.top+Math.min(h,vh*.5)*.5;
   /* enter: element top climbs from 98% to 66% of the screen; exit: bottom falls from 22% to -8% */
   var e=ez(k01((vh*.98-r.top)/(vh*.32))),x=ez(k01((vh*.22-r.bottom)/(vh*.3)));
   if(h>vh*.9)x=0;
   var s;
   if(e>=1&&x<=0){s='r'}
   else{
    var ie=1-e,tx=n.dir*amp*ie,ty=60*ie-34*x,sc=.93+.07*e+.06*x,bl=Math.min(h<420?9:0,9*ie+6*x),op=Math.min(e,1-x*.92);
    s=tx.toFixed(1)+'|'+ty.toFixed(1)+'|'+sc.toFixed(3)+'|'+bl.toFixed(1)+'|'+op.toFixed(3);
    if(s!==n.s){var st=n.el.style;st.opacity=op.toFixed(3);st.transform='translate3d('+tx.toFixed(1)+'px,'+ty.toFixed(1)+'px,0) scale('+sc.toFixed(3)+')';st.filter=bl>.4?'blur('+bl.toFixed(1)+'px)':'none'}
   }
   if(s!==n.s){if(s==='r'){var q=n.el.style;q.opacity='1';q.transform='none';q.filter='none'}n.s=s}
  })
 }
 /* ---------- dive bridges (home) ---------- */
 var veil=null,vst,vgl,bridges=[];
 if(home&&!rm){
  veil=D.createElement('div');veil.className='aps-vl';veil.setAttribute('aria-hidden','true');veil.innerHTML='<i class="gl"></i><i class="st"></i>';D.body.appendChild(veil);
  vst=veil.querySelector('.st');vgl=veil.querySelector('.gl');
  [['.h3-st','#journey','rgba(255,205,120,.85)'],['#journey .jr-st','#stage','rgba(255,150,130,.8)'],['#stage .stg-st','#rev','rgba(232,196,104,.5)']].forEach(function(b){
   var from=D.querySelector(b[0]),to=D.querySelector(b[1]);if(from&&to)bridges.push({from:from,to:to,c:b[2]})
  })
 }
 function dive(){
  if(!veil)return;var best=0,col2='',u2=0;
  bridges.forEach(function(b){
   var top=b.to.getBoundingClientRect().top,u=k01(1-top/vh),bump=Math.pow(Math.sin(Math.PI*u),1.6);
   if(u>0&&u<1){b.from.style.transform='scale('+(1+.16*ez(u)).toFixed(4)+')';b.from.style.opacity=(1-.55*ez(u)).toFixed(3)}
   else if(b.from.style.transform){b.from.style.transform='';b.from.style.opacity=''}
   if(bump>best){best=bump;col2=b.c;u2=u}
  });
  if(best>.01){
   veil.style.visibility='visible';veil.style.opacity=Math.min(1,best*1.15).toFixed(3);veil.style.setProperty('--vc',col2);
   vst.style.transform='scale('+(.5+u2*1.5).toFixed(3)+') rotate('+(u2*14).toFixed(2)+'deg)';
   vgl.style.transform='scale('+(.4+u2*1.1).toFixed(3)+')'
  }else if(veil.style.visibility!=='hidden'){veil.style.visibility='hidden';veil.style.opacity=0}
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
   f1.style.transform='translate3d('+(y*.22).toFixed(1)+'px,'+(-y*.04).toFixed(1)+'px,0)';
   f2.style.transform='translate3d('+(-y*.28).toFixed(1)+'px,'+(y*.03).toFixed(1)+'px,0)';
   f3.style.transform='translate3d('+(y*.16).toFixed(1)+'px,'+(-y*.06).toFixed(1)+'px,0)';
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
