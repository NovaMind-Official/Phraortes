(function(){
var J=document.getElementById('journey');if(!J)return;
var Q=function(s){return J.querySelector(s)},QA=function(s){return [].slice.call(J.querySelectorAll(s))};
var P=QA('.jr-p'),lt=Q('.jr-lt'),sc=Q('.jr-sc'),chs=QA('.jr-ch'),rail=QA('.jr-rail i'),hint=Q('.jr-hint'),pt=Q('#jr-pt'),pk=Q('.jr-ck').children,cd=QA('.jr-cd'),cl=QA('.jr-code div'),tl=QA('.jr-tl div');
var rm=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
if(rm){J.classList.add('flat');var a=Q('#jr-ps');if(a&&pt)pt.textContent=a.textContent;return}
function k01(x){return x<0?0:x>1?1:x}
function seg(p,a,b){return k01((p-a)/(b-a))}
function ez(t){return t*t*(3-2*t)}
function eo(t){return 1-Math.pow(1-t,3)}
function eio(t){return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2}
function mx(a,b,t){return a+(b-a)*t}
var vw=0,vh=0,H=0,cur=0,tgt=0,run=false,vis=true,q=false;
function kick(){if(q)return;q=true;requestAnimationFrame(function(){q=false;frame()})}
/* chapter windows [in0,in1,out0,out1]; each text enters from its own side */
var W=[[.02,.06,.16,.2],[.3,.34,.46,.5],[.53,.58,.65,.69],[.79,.83,.87,.9],[.95,.98,2,3]],DIR=['u','l','r','l','u'];
function size(){vw=innerWidth;vh=innerHeight;H=J.offsetHeight-vh}
function pos(){var r=J.getBoundingClientRect();return k01(-r.top/H)}
function set(el,o,tx,ty,s,bl,org){
 el.style.opacity=o<=.002?0:o.toFixed(3);
 el.style.visibility=o<=.002?'hidden':'visible';
 if(o<=.002)return;
 el.style.transformOrigin=org||'50% 50%';
 el.style.transform='translate3d('+tx.toFixed(1)+'px,'+ty.toFixed(1)+'px,0) scale('+s.toFixed(4)+')';
 el.style.filter=bl>.15?'blur('+bl.toFixed(1)+'px)':'none';
}
var ptTxt='';
function typed(p){
 var src=Q('#jr-ps'),s=src?src.textContent:'',n=Math.floor(s.length*ez(seg(p,.03,.1))),v=s.slice(0,n);if(v!==ptTxt){ptTxt=v;pt.textContent=v}
 for(var i=0;i<pk.length;i++){var k=ez(seg(p,.09+i*.014,.12+i*.014));pk[i].style.opacity=k;pk[i].style.transform='translateY('+(1-k)*10+'px)'}
}
function frame(){
 run=false;cur+=(tgt-cur)*.14;if(Math.abs(tgt-cur)>.00006)run=true;else cur=tgt;
 var p=cur;
 /* 1 · city: slow tilt up, then we dive toward the tower */
 var a1=seg(p,0,.3),d1=eio(seg(p,.2,.34));
 var s1=mx(1.12,1.3,ez(seg(p,0,.22)))*Math.exp(Math.log(3.6)*d1);
 set(P[0],1-ez(seg(p,.27,.34)),0,mx(vh*.05,-vh*.02,ez(a1)),s1,d1*7,'50% 40%');
 /* 2 · between the towers: arrives from the dive, drifts, then slides LEFT under the tree */
 var in2=seg(p,.24,.33),in3=eio(seg(p,.5,.62));
 set(P[1],ez(in2)*(1-ez(seg(p,.6,.64))),-in3*vw*.22,mx(vh*.03,-vh*.03,ez(seg(p,.33,.52))),mx(1.55,1.14,eo(in2))+in3*.12,(1-eo(in2))*6);
 /* 3 · the tree: comes in from the RIGHT, settles, then we dive into the crown */
 var d3=eio(seg(p,.64,.76));
 set(P[2],ez(seg(p,.5,.54))*(1-ez(seg(p,.72,.77))),(1-in3)*vw,mx(0,-vh*.02,ez(seg(p,.62,.7))),mx(1.14,1.02,in3)*Math.exp(Math.log(4)*d3),d3*5,'50% 24%');
 /* 4 + 5 + 6 · one rising belt: canopy -> leaves -> sky, the camera keeps going UP */
 var in4=eo(seg(p,.7,.78)),b1=eio(seg(p,.82,.92)),b2=eio(seg(p,.93,.985));
 set(P[3],ez(seg(p,.7,.76))*(b1<1?1:0),0,b1*vh,mx(1.8,1.06,in4),(1-in4)*6);
 set(P[4],b1>0&&b2<1?1:0,0,(b1-1)*vh+b2*vh,1.06+Math.sin(p*20)*.004);
 set(P[5],b2>0?1:0,0,(b2-1)*vh,mx(1.1,1.04,b2)+ez(seg(p,.985,1))*.02);
 /* light that blooms when we pass through the canopy */
 lt.style.opacity=(ez(seg(p,.72,.78))*(1-ez(seg(p,.84,.9)))*.7).toFixed(3);
 /* legibility scrim follows the active chapter */
 var m=0;
 typed(p);
 for(var i=0;i<chs.length;i++){var w=W[i],a=ez(seg(p,w[0],w[1]))*(1-ez(seg(p,w[2],w[3]))),e=chs[i];m=Math.max(m,a);
  if(a<=.002){e.style.visibility='hidden';e.style.opacity=0;continue}
  e.style.visibility='visible';e.style.opacity=a.toFixed(3);
  var tin=1-eo(seg(p,w[0],w[1])),tout=ez(seg(p,w[2],w[3])),d=DIR[i],tx=e.querySelector('.jr-tx'),vz=e.querySelector('.jr-vz'),sx=d==='l'?-1:d==='r'?1:0,amp=Math.min(vw*.34,170);
  if(tx){tx.style.transform='translate3d('+(sx*(tin-tout)*amp).toFixed(1)+'px,'+(d==='u'?(tin*56-tout*30):tin*16).toFixed(1)+'px,0)';tx.style.filter=(tin>.02||tout>.02)?'blur('+((tin+tout)*6).toFixed(1)+'px)':'none'}
  if(vz){vz.style.transform='translate3d('+(-sx*(tin-tout)*amp*1.3).toFixed(1)+'px,'+(d==='u'?(tin*70-tout*40):tin*28).toFixed(1)+'px,0) scale('+(1-tin*.05).toFixed(3)+')'}
 }
 sc.style.opacity=Math.min(1,m*1.05).toFixed(3);
 cd.forEach(function(c,i){var s=ez(seg(p,.32+i*.02,.38+i*.02)),c2=seg(p,.32,.46);c.style.opacity=s;c.style.transform='translate3d(0,'+((1-s)*40+Math.sin(p*14+i)*4).toFixed(1)+'px,0) rotate('+((i-1)*(2-c2*2)).toFixed(2)+'deg)'});
 cl.forEach(function(r,i){r.style.opacity=ez(seg(p,.555+i*.01,.575+i*.01))});
 tl.forEach(function(r,i){var k=ez(seg(p,.80+i*.012,.825+i*.012));r.style.opacity=k;r.style.transform='translateX('+((1-k)*-14)+'px)'});
 var ri=p<.22?0:p<.5?1:p<.76?2:p<.93?3:4;rail.forEach(function(r,i){r.classList.toggle('on',i===ri)});
 hint.style.opacity=p<.03?1:0;
 if(run&&vis)kick()
}
function onS(){tgt=pos();kick()}
var io=window.IntersectionObserver&&new IntersectionObserver(function(es){vis=es[0].isIntersecting;if(vis)onS()},{rootMargin:'100px'});
size();cur=tgt=pos();kick();
addEventListener('scroll',onS,{passive:true});addEventListener('resize',function(){size();onS()});
if(io)io.observe(J);
})();
