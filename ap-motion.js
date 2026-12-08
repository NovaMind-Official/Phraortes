/* Light fluid-motion layer shared by every page: reading-progress line + soft blur-in reveals. */
(function(){
 if(window.__apm)return;window.__apm=1;
 if(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches)return;
 var s=document.createElement('style');
 s.textContent='.apm-bar{position:fixed;left:0;top:0;height:2px;width:100%;z-index:200;transform-origin:0 50%;transform:scaleX(0);background:linear-gradient(90deg,#E8C468,#ffb878);box-shadow:0 0 12px rgba(232,196,104,.7);pointer-events:none}'
 +'.rv{filter:blur(8px);transition:filter .9s cubic-bezier(.32,.72,0,1),opacity .9s cubic-bezier(.32,.72,0,1),transform .9s cubic-bezier(.32,.72,0,1)}.rv.in{filter:none}'
 +'a.ag,.lk a,button.anb{transition:transform .25s cubic-bezier(.32,.72,0,1)}a.ag:active,.lk a:active{transform:scale(.96)}';
 document.head.appendChild(s);
 var b=document.createElement('div');b.className='apm-bar';b.setAttribute('aria-hidden','true');document.body.appendChild(b);
 var t=0;function u(){t=0;var h=document.documentElement,m=h.scrollHeight-innerHeight;b.style.transform='scaleX('+(m>0?Math.min(1,scrollY/m):0)+')'}
 addEventListener('scroll',function(){if(!t)t=requestAnimationFrame(u)},{passive:true});u();
})();
