(function(){
var J=document.getElementById('journey');if(!J)return;
var st=J.querySelector('.jr-st'),sky=J.querySelector('.jr-sky'),far=J.querySelector('.jr-far'),near=J.querySelector('.jr-near'),cv=J.querySelector('.jr-cn'),cx=cv.getContext('2d'),
chs=[].slice.call(J.querySelectorAll('.jr-ch')),sc=J.querySelector('.jr-sc'),rail=[].slice.call(J.querySelectorAll('.jr-rail i')),hint=J.querySelector('.jr-hint'),
pt=J.querySelector('#jr-pt'),pk=J.querySelector('.jr-ck').children,cd=[].slice.call(J.querySelectorAll('.jr-cd')),cl=[].slice.call(J.querySelectorAll('.jr-code div')),tl=[].slice.call(J.querySelectorAll('.jr-tl div'));
var rm=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
if(rm){J.classList.add('flat');var a=J.querySelector('#jr-ps'),b=J.querySelector('#jr-pt');if(a&&b)b.textContent=a.textContent;return}
function cl01(x){return x<0?0:x>1?1:x}
function seg(p,a,b){return cl01((p-a)/(b-a))}
function ez(t){return t*t*(3-2*t)}
function eo(t){return 1-Math.pow(1-t,3)}
var vw=0,vh=0,dpr=1,skyH=0,top0=0,H=0,cur=0,tgt=0,run=false,vis=true,sw=0,nW=0,nH=0,fW=0,fH=0;
/* chapter windows [in0,in1,out0,out1] */
var W=[[.02,.07,.17,.21],[.23,.28,.37,.41],[.43,.48,.6,.64],[.66,.71,.8,.84],[.88,.93,2,3]];
/* the agent's plan: a gold constellation (normalised to the phone-shaped stage) */
var NP=[[.22,.30],[.50,.20],[.76,.33],[.62,.5],[.34,.58],[.5,.72]];
function size(){
 vw=innerWidth;vh=innerHeight;dpr=Math.min(devicePixelRatio||1,2);
 H=J.offsetHeight-vh;
 sw=Math.max(vw,vh*3.2*.4667);skyH=sw*3000/1400;sky.style.width=sw+'px';
 nW=Math.max(vw*1.32,vh*1.0*1.25);nH=nW*1760/2200;near.style.width=nW+'px';
 fW=nW;fH=fW*800/2200;far.style.width=fW+'px';
 cv.width=vw*dpr;cv.height=vh*dpr;
}
function pos(){var r=J.getBoundingClientRect();return cl01(-r.top/H)}
/* sprite glow */
var gs=(function(){var c=document.createElement('canvas');c.width=c.height=64;var g=c.getContext('2d'),q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'rgba(255,236,190,1)');q.addColorStop(.25,'rgba(232,196,104,.5)');q.addColorStop(1,'rgba(232,196,104,0)');g.fillStyle=q;g.fillRect(0,0,64,64);return c})();
function draw(p,t){
 cx.setTransform(dpr,0,0,dpr,0,0);cx.clearRect(0,0,vw,vh);
 var fade=1-ez(seg(p,.46,.62));if(fade<=.01)return;
 var bw=Math.min(vw,520),ox=(vw-bw)/2,bh=vh*.86,oy=vh*.06;
 var lift=-ez(seg(p,.2,.6))*vh*.55;           /* constellation drifts up as we descend */
 var q=seg(p,.03,.2)*5;                         /* path progress, in segments */
 var P=NP.map(function(n){return[ox+n[0]*bw,oy+n[1]*bh+lift]});
 cx.globalAlpha=fade;cx.lineCap='round';cx.globalCompositeOperation='lighter';
 for(var k=0;k<5;k++){var f=cl01(q-k);if(f<=0)break;var a=P[k],b=P[k+1],x=a[0]+(b[0]-a[0])*f,y=a[1]+(b[1]-a[1])*f;
  cx.strokeStyle='rgba(232,196,104,.22)';cx.lineWidth=9;cx.beginPath();cx.moveTo(a[0],a[1]);cx.lineTo(x,y);cx.stroke();
  cx.strokeStyle='rgba(255,226,160,.95)';cx.lineWidth=1.8;cx.stroke();
  var pu=(t*.0004+k*.3)%1;if(f>=1){cx.drawImage(gs,a[0]+(b[0]-a[0])*pu-9,a[1]+(b[1]-a[1])*pu-9,18,18)}}
 for(var i=0;i<6;i++){var on=cl01(q-i+.6);if(on<=0)continue;var s=34+Math.sin(t*.003+i)*4;cx.globalAlpha=fade*on;cx.drawImage(gs,P[i][0]-s,P[i][1]-s,s*2,s*2);cx.fillStyle='#fff';cx.beginPath();cx.arc(P[i][0],P[i][1],3.2,0,6.3);cx.fill()}
 cx.globalAlpha=1;cx.globalCompositeOperation='source-over';
}
var ptTxt='',ptEl=pt;
function typed(p){
 var src=J.querySelector('#jr-ps'),s=src?src.textContent:'',n=Math.floor(s.length*ez(seg(p,.035,.12)));
 var v=s.slice(0,n);if(v!==ptTxt){ptTxt=v;ptEl.textContent=v}
 for(var i=0;i<pk.length;i++){var k=ez(seg(p,.12+i*.018,.15+i*.018));pk[i].style.opacity=k;pk[i].style.transform='translateY('+(1-k)*10+'px)'}
}
function frame(t){
 run=false;
 cur+=(tgt-cur)*.14;if(Math.abs(tgt-cur)>.00008)run=true;else cur=tgt;
 var p=cur;
 /* sky */
 var travel=skyH-vh,sy=-travel*ez(seg(p,0,.86));
 sky.style.transform='translate3d(-50%,'+sy.toFixed(1)+'px,0)';
 /* city rises from below */
 var rise=ez(seg(p,.44,.8)),hz=vh*(vw>=860?.72:.7);
 var nTop=hz-nH*(1000/1760),ny=(1-rise)*(nH*.9);
 near.style.top=nTop.toFixed(1)+'px';near.style.transform='translate3d(calc(-50% + '+((.5-p)*vw*.18).toFixed(1)+'px),'+ny.toFixed(1)+'px,0)';
 var fy=(1-ez(seg(p,.4,.78)))*vh*.8;
 far.style.top=(hz+10-fH).toFixed(1)+'px';far.style.transform='translate3d(calc(-50% + '+((.5-p)*vw*.08).toFixed(1)+'px),'+fy.toFixed(1)+'px,0)';
 sc.style.opacity=(ez(seg(p,.5,.8))*.92).toFixed(3);
 draw(p,t);typed(p);
 /* chapters */
 var act=-1;
 for(var i=0;i<chs.length;i++){var w=W[i],a=ez(seg(p,w[0],w[1]))*(1-ez(seg(p,w[2],w[3]))),e=chs[i];
  if(a<=.002){e.style.visibility='hidden';e.style.opacity=0;continue}
  e.style.visibility='visible';e.style.opacity=a.toFixed(3);act=i;
  var tin=1-eo(seg(p,w[0],w[1])),tout=ez(seg(p,w[2],w[3])),tx=e.querySelector('.jr-tx');
  if(tx){tx.style.transform='translate3d(0,'+((tin*46-tout*30).toFixed(1))+'px,0)';tx.style.filter=(tin>.02||tout>.02)?'blur('+((tin+tout)*6).toFixed(1)+'px)':'none'}
  var vz=e.querySelector('.jr-vz');if(vz){vz.style.transform='translate3d(0,'+((tin*70-tout*50).toFixed(1))+'px,0) scale('+(1-tin*.06).toFixed(3)+')'}
 }
 /* ch2 cards drift apart */
 var c2=seg(p,.25,.4);cd.forEach(function(c,i){var d=(i-1)*(1-c2)*44,s=ez(seg(p,.25+i*.02,.31+i*.02));c.style.opacity=s;c.style.transform='translate3d(0,'+((1-s)*40+d*.0+Math.sin(p*14+i)*4).toFixed(1)+'px,0) rotate('+((i-1)*(2-c2*2)).toFixed(2)+'deg)'});
 cl.forEach(function(r,i){r.style.opacity=ez(seg(p,.455+i*.012,.475+i*.012))});
 tl.forEach(function(r,i){var k=ez(seg(p,.69+i*.025,.72+i*.025));r.style.opacity=k;r.style.transform='translateX('+((1-k)*-14)+'px)'});
 var ri=p<.22?0:p<.42?1:p<.65?2:p<.85?3:4;rail.forEach(function(r,i){r.classList.toggle('on',i===ri)});
 hint.style.opacity=p<.03?1:0;
 if(run&&vis)req();
}
function req(){if(!run||!0){}run=true;requestAnimationFrame(frame)}
function onS(){tgt=pos();if(!run){run=true;requestAnimationFrame(frame)}}
var io=window.IntersectionObserver&&new IntersectionObserver(function(es){vis=es[0].isIntersecting;if(vis)onS()},{rootMargin:'100px'});
size();cur=tgt=pos();requestAnimationFrame(frame);
addEventListener('scroll',onS,{passive:true});
addEventListener('resize',function(){size();onS()});
if(io)io.observe(J);
})();
