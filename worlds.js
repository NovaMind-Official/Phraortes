/* Phraortes · seven cinematic worlds (worlds.js): ray-marched scenes and four transitions, WebGL2, no downloads. */
(function () {
"use strict";
var HEAD = `#version 300 es
precision highp float;precision highp int;out vec4 O;uniform vec2 uRes,uLook;uniform float uT,uP,uJ;
#define PI 3.14159265
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h22(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+1.),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*noise(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
float sg(float a,float b,float x){return smoothstep(a,b,x);}
vec3 orb(vec3 c,float a,float r,float h){return c+vec3(sin(a)*r,h,cos(a)*r);}
/* uJ>0 leaving: climb away. uJ<0 arriving: glide down from above. */
void journey(inout vec3 ro,inout vec3 ta,float K){if(uJ==0.)return;float e=uJ*uJ;vec3 f=ta-ro;f.y=0.;f=normalize(f+1e-4);if(uJ>0.){ro+=vec3(0,K,0)*e+f*e*K*.4;ta+=vec3(0,K*1.7,0)*e+f*e*K*.4;}else{ro+=vec3(0,K,0)*e-f*e*K*.7;}}
float mt(){return uP<.34?uP/.34*.56:uP<.66?.56:.56+(uP-.66)/.34*.44;}
float fw_(){return sg(.33,.43,uP)*(1.-sg(.58,.67,uP));}
void feature(inout vec3 ro,inout vec3 ta,vec3 o,float r,float h,float a0){float w=fw_();if(w<=0.)return;vec3 d=ro-o;float a=atan(d.x,d.z)+sg(.36,.64,uP)*6.28318;ro=o+vec3(0,mix(d.y,h,w),0)+vec3(sin(a),0,cos(a))*mix(length(d.xz),r,w);ta=mix(ta,o,w);}
float sdB(vec3 p,vec3 b){vec3 d=abs(p)-b;return length(max(d,0.))+min(max(d.x,max(d.y,d.z)),0.);}
float sdS(vec3 p,vec3 a,vec3 b,float r){vec3 pa=p-a,ba=b-a;return length(pa-ba*clamp(dot(pa,ba)/dot(ba,ba),0.,1.))-r;}
vec2 bound(vec3 ro,vec3 rd,vec3 c,float r){vec3 o=ro-c;float b=dot(o,rd),h=b*b-dot(o,o)+r*r;if(h<0.)return vec2(1,-1);h=sqrt(h);return vec2(-b-h,-b+h);}
vec3 ray(vec2 uv,vec3 ro,vec3 ta,float z){vec3 f=normalize(ta-ro);float y=atan(f.x,f.z)-uLook.x,p=clamp(asin(f.y)-uLook.y,-1.45,1.45);f=vec3(sin(y)*cos(p),sin(p),cos(y)*cos(p));vec3 r=normalize(cross(vec3(0,1,0),f)),u=cross(f,r);return normalize(uv.x*r+uv.y*u+z*f);}
float glow(vec3 ro,vec3 rd,vec3 p,float far,float k){vec3 v=p-ro;float t=dot(v,rd);if(t<0.||t>far)return 0.;float d=length(v-rd*t);return exp(-d*k)+.25*exp(-d*k*.22);}
float stars(vec3 d,float s){vec2 u=vec2(atan(d.x,d.z),asin(clamp(d.y,-1.,1.)))*s,i=floor(u),f=fract(u)-.5;vec2 r=h22(i);float m=step(.9,h21(i+7.));return m*smoothstep(.12,0.,length(f-(r-.5)*.7))*(.6+.4*sin(uT*2.+r.x*40.));}
float rainfx(vec2 q){float s=0.;for(int i=0;i<3;i++){float k=float(i);vec2 u=q*vec2(150.+k*80.,6.+k*3.);u.x+=u.y*.6;u.y+=uT*(14.+k*5.);vec2 c=floor(u);float r=h21(c+k*13.);s+=step(.93,r)*smoothstep(.5,.0,abs(fract(u.x)-.5))*smoothstep(0.,.4,fract(u.y))*smoothstep(1.,.6,fract(u.y))*(.5-.12*k);}return s;}
vec3 film(vec3 c){c*=1.05;c=clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.);return pow(c,vec3(1./2.2));}
`;
var MAIN = `void main(){vec2 q=gl_FragCoord.xy/uRes,uv=(gl_FragCoord.xy*2.-uRes)/min(uRes.x,uRes.y);O=vec4(film(scene(uv,q)),1.);}`;

/* ── city, shared by three worlds: STYLE 0 aerial night, 1 neon street, 2 circuit megacity ── */
var CITY = `
const float C=10.;
float hero(vec2 id){
#if STYLE==1
 return 0.;
#else
 return step(length(id-vec2(1.)),.1);
#endif
}
float height(vec2 id){float r=h21(id);
 if(hero(id)>.5)return 80.;
#if STYLE==1
 if(abs(id.x)<.5)return 0.; return 9.+r*r*34.;
#elif STYLE==2
 return .6+pow(r,3.)*16.+step(.96,h21(id+3.))*14.;
#else
 return 3.+pow(r,2.6)*30.+step(.95,h21(id+3.))*18.;
#endif
}
vec2 box(vec3 ro,vec3 ird,vec3 c,vec3 b,out vec3 n){vec3 t0=(c-b-ro)*ird,t1=(c+b-ro)*ird,a=min(t0,t1),d=max(t0,t1);float tn=max(max(a.x,a.y),a.z),tf=min(min(d.x,d.y),d.z);n=step(a.yzx,a)*step(a.zxy,a)*-sign(ird);return vec2(tn,tf);}
float march(vec3 ro,vec3 rd,int steps,out vec3 N,out vec2 ID,out float tier){
 vec3 ird=1./(rd+sign(rd)*1e-5+1e-6);vec2 id=floor(ro.xz/C),st=sign(rd.xz),dt=abs(C*ird.xz),side=((id+max(st,0.))*C-ro.xz)*ird.xz;float t=0.;
 for(int i=0;i<steps;i++){
  float H=height(id);
  if(H>0.){vec2 r=h22(id+11.);vec3 c=vec3((id.x+.5)*C,0,(id.y+.5)*C);vec2 w=mix(vec2(2.6+r.x*1.2,2.6+r.y*1.2),vec2(4.4),hero(id));vec3 n;float best=1e9;
   vec2 h=box(ro,ird,c+vec3(0,H*.36,0),vec3(w.x,H*.36,w.y),n);if(h.x>0.&&h.x<h.y){best=h.x;N=n;tier=0.;}
   h=box(ro,ird,c+vec3(0,H*.84,0),vec3(w.x*.72,H*.14,w.y*.72),n);if(h.x>0.&&h.x<h.y&&h.x<best){best=h.x;N=n;tier=1.;}
   h=box(ro,ird,c+vec3(0,H*1.08,0),vec3(.12,H*.1,.12),n);if(h.x>0.&&h.x<h.y&&h.x<best){best=h.x;N=n;tier=2.;}
   if(best<1e8){ID=id;return best;}}
  if(side.x<side.y){t=side.x;side.x+=dt.x;id.x+=st.x;}else{t=side.y;side.y+=dt.y;id.y+=st.y;}
  if(t>420.||(ro.y+rd.y*t>96.&&rd.y>0.))break;
 }
 return -1.;
}
vec3 sky(vec3 d){
#if STYLE==2
 vec3 c=mix(vec3(.0,.05,.07),vec3(.0,.004,.012),clamp(d.y*2.,0.,1.));c+=vec3(.0,.25,.2)*exp(-abs(d.y)*14.);
 float g=step(.985,fract(atan(d.x,d.z)*30.))*step(0.,d.y);c+=vec3(0,.3,.25)*g*step(.7,fract(d.y*3.-uT*.4+h11(floor(atan(d.x,d.z)*30.))))*.5;return c;
#else
 vec3 c=mix(vec3(.09,.035,.12),vec3(.004,.007,.022),clamp(d.y*2.2,0.,1.));c+=vec3(.5,.14,.16)*exp(-abs(d.y)*10.)*.5;
 float cl=fbm(d.xz/(abs(d.y)+.12)*1.4+uT*.015);c=mix(c,vec3(.12,.07,.13),smoothstep(.45,.85,cl)*.7);
 c+=stars(d,60.)*(1.-cl);vec3 m=normalize(vec3(.35,.32,.88));float md=dot(d,m);c+=vec3(1.,.95,.85)*smoothstep(.9993,.9996,md)*1.6+vec3(.3,.3,.45)*pow(max(md,0.),90.)*.5;return c;
#endif
}
vec3 neon(float k){k=fract(k);return k<.25?vec3(1,.12,.45):k<.5?vec3(.05,.85,1):k<.75?vec3(1,.62,.1):vec3(.55,.2,1);}
vec3 shade(vec3 p,vec3 rd,vec3 n,vec2 id,float tier,float t){
 float H=height(id),r=h21(id+5.);
 if(tier>1.5)return vec3(.05)+vec3(2.,.1,.1)*step(H*1.15,p.y)*step(.5,fract(uT*.7+r));
 vec3 base=mix(vec3(.012,.016,.026),vec3(.03,.022,.024),r);
 if(abs(n.y)>.5){vec2 g=fract(p.xz*.7);return base*1.6+.012*step(.8,h21(floor(p.xz*.7)))+neon(r)*.25*step(.9,h21(id+9.))*step(.92,max(g.x,g.y));}
 vec2 u=vec2(abs(n.x)>.5?p.z:p.x,p.y);
#if STYLE==2
 vec3 c=vec3(.004,.02,.022);vec2 g=abs(fract(u*vec2(.9,.55))-.5);float line=smoothstep(.46,.5,max(g.x,g.y));
 float pulse=smoothstep(.85,1.,fract(u.y*.09-uT*(.25+r*.5)+h11(floor(u.x*.9))));
 c+=vec3(0,.5,.38)*line*.22+vec3(.1,1.,.75)*pulse*step(.55,h11(floor(u.x*.9)+r))*1.4;
 c+=vec3(.2,1.,.8)*smoothstep(.16,0.,abs(p.y-H*(tier>.5?.98:.72)))*1.8;
#else
 vec2 cell=vec2(1.05,1.25),w=floor(u/cell),f=fract(u/cell);float lit=h21(w+id*17.),px=t*2.2/min(uRes.x,uRes.y);
 float m=step(.16,f.x)*step(f.x,.84)*step(.2,f.y)*step(f.y,.8);m=mix(m,.41,smoothstep(.25,.8,px));
 vec3 wc=lit>.86?vec3(1.,.72,.38):lit>.74?vec3(.55,.75,1.):lit>.71?vec3(1.,.9,.75):vec3(0);
 wc*=.55+.45*smoothstep(.2,.8,f.y);if(h21(w.yx+id)>.6)wc*=.45;
 vec3 glass=sky(reflect(rd,n))*.55;
 vec3 c=base+(glass*m*(.3+pow(1.-abs(dot(rd,n)),3.)))+wc*m*1.15;
 c*=.75+.25*smoothstep(0.,6.,p.y);c+=base*.8*step(f.y,.12);
 /* neon signs and roof bands */
 float s=h21(id*3.1+n.xz*7.);
 if(s>.7&&tier<.5){float cx=(floor(u.x/C)+.5)*C,half_=.55+h11(s*9.)*.5,y0=H*.18,y1=min(H*.62,y0+9.);
  float in_=step(abs(u.x-cx-(h11(s)-.5)*3.),half_)*step(y0,p.y)*step(p.y,y1);
  float pat=.55+.45*step(.35,h21(floor(vec2(u.x*3.,p.y*2.2))+s))*(.8+.2*sin(uT*6.+s*50.));c=mix(c,neon(s*7.)*pat*1.7,in_);}
 c+=neon(r*3.)*smoothstep(.2,.0,abs(p.y-H*(tier>.5?.97:.71)))*step(.6,r)*1.3;
 c+=neon(h11(id.y))*.09*exp(-p.y*.45);
#endif
 if(hero(id)>.5){
#if STYLE==2
  vec3 hc=vec3(.2,1.,.8);
#else
  vec3 hc=vec3(1.,.55,.2);
#endif
  float cx=abs(u.x-15.),up=.5+.5*smoothstep(.8,1.,fract(p.y*.04-uT*.35));
  c+=hc*(smoothstep(.22,.05,abs(cx-(tier>.5?1.6:2.4)))*up*2.+smoothstep(.45,.1,abs(p.y-H*.71))*2.+smoothstep(.45,.1,abs(p.y-H*.975))*2.5);}
 return c;
}
vec3 fogcol(){
#if STYLE==2
 return vec3(0,.035,.04);
#else
 return vec3(.05,.022,.07);
#endif
}
vec3 trace(vec3 ro,vec3 rd,int steps,out float T){
 vec3 n;vec2 id;float tier;float tb=march(ro,rd,steps,n,id,tier),tg=rd.y<0.?-ro.y/rd.y:1e9;vec3 c;
 if(tb>0.&&tb<tg){T=tb;c=shade(ro+rd*tb,rd,n,id,tier,tb);}
 else if(tg<420.){T=tg;vec3 p=ro+rd*tg;vec2 g=p.xz-floor(p.xz/C+.5)*C;float roadX=step(abs(g.x),1.8),roadZ=step(abs(g.y),1.8);
  c=vec3(.012,.012,.016)+.008*noise(p.xz*3.);
#if STYLE==2
  vec2 gg=abs(fract(p.xz*.5)-.5);c=vec3(.002,.012,.014)+vec3(0,.35,.28)*smoothstep(.47,.5,max(gg.x,gg.y))*.35;
  float a=roadX*step(abs(g.x),.12)*smoothstep(.8,1.,fract(p.z*.06-uT*.9+h11(floor(p.x/C+.5))))+roadZ*step(abs(g.y),.12)*smoothstep(.8,1.,fract(p.x*.06+uT*.7+h11(floor(p.z/C+.5))));c+=vec3(.3,1.,.8)*a*2.;
#else
  c+=vec3(.55,.42,.16)*(roadX*step(abs(g.x),.07)*step(.5,fract(p.z*.35))+roadZ*step(abs(g.y),.07)*step(.5,fract(p.x*.35)));
  /* traffic: moving head and tail lights */
  float lane=floor(p.x/C+.5),m=fract(p.z*.035+(g.x>0.?-1.:1.)*uT*.22+h11(lane+g.x));c+=(g.x>0.?vec3(1.6,1.45,1.2):vec3(1.7,.1,.05))*roadX*smoothstep(.22,0.,abs(abs(g.x)-.8))*smoothstep(.06,0.,abs(m-.5));
  float lz=floor(p.z/C+.5),m2=fract(p.x*.035+(g.y>0.?1.:-1.)*uT*.18+h11(lz+9.));c+=(g.y>0.?vec3(1.7,.1,.05):vec3(1.6,1.45,1.2))*roadZ*smoothstep(.22,0.,abs(abs(g.y)-.8))*smoothstep(.06,0.,abs(m2-.5));
  c+=vec3(.5,.28,.1)*.16*exp(-length(vec2(abs(g.x)-2.1,mod(p.z,7.)-3.5))*1.1);
#endif
 }else{T=1e3;return sky(rd);}
 float f=1.-exp(-T*T*.000022);return mix(c,fogcol(),f);
}
vec3 scene(vec2 uv,vec2 q){
 vec3 ro,ta;float z=1.5,p=mt();
#if STYLE==0
 /* a full turn above the city, then down into an avenue and along it */
 float a=3.14159+sg(0.,.62,p)*6.28318+sin(uT*.05)*.12,R=mix(104.,50.,sg(0.,.55,p));
 ro=orb(vec3(15,0,15),a,R,mix(96.,62.,sg(.1,.55,p)));ta=vec3(15,30,15);
 float m=sg(.6,.78,p),go=sg(.74,1.,p);vec3 st=vec3(0,mix(68.,4.5,sg(.7,.86,p)),-62.+go*110.+sin(uT*.3));
 ro=mix(ro,st,m);ta=mix(ta,st+vec3(0,mix(-30.,3.,sg(.74,.9,p)),40),m);feature(ro,ta,vec3(15,66,15),27.,9.,.8);journey(ro,ta,150.);
#elif STYLE==1
 /* glide down into the boulevard, look all the way round, then climb between the towers */
 float fly=8.+sg(0.,.35,p)*55.+sg(.68,1.,p)*40.+uT*.7;ro=vec3(5.+sin(uT*.23)*.6,mix(34.,2.4,sg(0.,.3,p))+sg(.72,1.,p)*44.,fly);
 float turn=sg(.34,.7,p)*6.28318,up=sg(.72,.86,p)*(1.-sg(.9,1.,p));ta=ro+vec3(sin(turn)*20.,mix(-8.,3.,sg(0.,.3,p))+up*9.-sg(.9,1.,p)*9.,cos(turn)*20.);z=1.2;
 vec3 HG=vec3(5.,15.,fly+17.);{float w=fw_();if(w>0.){float k=sg(.34,.66,uP)*6.28318;vec3 o=vec3(5.+sin(k)*3.6,15.+sin(k*.5)*7.-3.,HG.z-15.+sin(k*.5)*4.);ro=mix(ro,o,w);ta=mix(ta,HG,w);}}journey(ro,ta,90.);
#else
 /* circle the chip city, then skim its data roads */
 float a=sg(0.,.6,p)*6.28318+3.14159+uT*.015;ro=orb(vec3(15,0,15),a,mix(100.,46.,sg(0.,.55,p)),mix(56.,36.,sg(.15,.55,p)));ta=vec3(15,26,15);
 float m=sg(.6,.8,p);vec3 st=vec3(0,mix(40.,2.6,sg(.68,.86,p)),-55.+sg(.66,1.,p)*150.+uT*.8);ro=mix(ro,st,m);ta=mix(ta,st+vec3(0,mix(-20.,1.5,sg(.75,.9,p)),30),m);z=1.3;feature(ro,ta,vec3(15,62,15),25.,12.,2.);journey(ro,ta,120.);
#endif
 vec3 rd=ray(uv,ro,ta,z);float T;vec3 c=trace(ro,rd,90,T);
#if STYLE!=2
 if(rd.y<0.&&T<200.&&abs(ro.y+rd.y*T)<.05){vec3 p=ro+rd*T;float pud=smoothstep(.38,.7,fbm(p.xz*.16));vec3 nn=normalize(vec3((noise(p.xz*2.+uT*2.)-.5)*.05,1,(noise(p.xz*2.-uT*2.+7.)-.5)*.05));float T2;vec3 rr=reflect(rd,nn);vec3 rf=trace(p+vec3(0,.02,0),rr,34,T2);c+=rf*(.14+.75*pud)*(.25+.75*pow(1.-max(-rd.y,0.),4.));}
#endif
#if STYLE==1
 /* a hologram over the boulevard: a turning globe, two rings and koi made of light; strings of lanterns */
 {float a=uT*.4;for(int i=0;i<44;i++){float k=float(i),y=1.-2.*(k+.5)/44.,r=sqrt(1.-y*y),an=k*2.39996+a;c+=vec3(.1,.8,1.)*glow(ro,rd,HG+vec3(cos(an)*r,y,sin(an)*r)*2.5,T,14.)*.5;}
  for(int i=0;i<32;i++){float an=float(i)*.19635+a*1.6;c+=vec3(1.,.25,.7)*glow(ro,rd,HG+vec3(cos(an)*3.9,sin(an)*1.2,sin(an)*3.9),T,16.)*.5;c+=vec3(1.,.7,.15)*glow(ro,rd,HG+vec3(cos(-an)*3.4,cos(an)*3.4,sin(an)*.8),T,16.)*.35;}
  for(int f=0;f<2;f++){float an=uT*.7+float(f)*3.14159;for(int j=0;j<9;j++){float k=float(j),b=an-k*.085;c+=mix(vec3(1.,.45,.1),vec3(1.,.95,.85),step(.5,fract(k*.37)))*glow(ro,rd,HG+vec3(cos(b)*4.6,sin(b*2.)*1.5+sin(uT*6.-k)*.12,sin(b)*4.6),T,9.+k*2.2)*(1.-k/10.)*.55;}}
  float z0_=floor(ro.z/9.)*9.;for(int i=0;i<7;i++){float zz=z0_+float(i)*9.;for(int j=0;j<7;j++){float x=float(j)/6.,sag=sin(x*3.14159);vec3 l=vec3(.6+x*8.8,8.4-sag*1.3+sin(uT*1.5+zz+x*7.)*.07,zz+4.);c+=vec3(1.6,.35,.12)*glow(ro,rd,l,T,11.)*.42;}}}
#else
 /* an airship with a lit screen, holo rings around the tall tower, sweeping searchlights */
 {float a=uT*.09;vec3 A=vec3(15.+sin(a)*24.,60.,15.+cos(a)*24.),f=vec3(cos(a),0,-sin(a));vec3 o=ro-A,sd=cross(f,vec3(0,1,0));vec3 lo_=vec3(dot(o,f)/7.,o.y/2.4,dot(o,sd)/2.4),ld=vec3(dot(rd,f)/7.,rd.y/2.4,dot(rd,sd)/2.4);
  float A_=dot(ld,ld),B=dot(lo_,ld),h=B*B-A_*(dot(lo_,lo_)-1.);if(h>0.){float t=(-B-sqrt(h))/A_;if(t>0.&&t<T){vec3 n=lo_+ld*t;vec3 col=vec3(.05,.045,.07)+vec3(.16,.11,.2)*max(n.y,0.);float scr=step(abs(n.y),.34)*step(abs(n.x),.66);col=mix(col,neon(floor(n.x*3.-uT*.6)*.27)*(.35+.9*step(.35,h21(floor(vec2(n.x*22.-uT*5.,n.y*12.))))),scr);col+=vec3(.6,.35,.8)*smoothstep(.04,0.,abs(abs(n.y)-.42))*.8;c=col;}}
  c+=vec3(1.5,.1,.1)*glow(ro,rd,A-f*7.4,T+1.,3.)*step(.5,fract(uT))*.7;}
 for(int r=0;r<2;r++){float y=r==0?50.:72.+sin(uT*.8)*1.2,R=r==0?10.:7.;for(int i=0;i<40;i++){float an=float(i)*.15708+uT*(r==0?.5:-.7);c+=(r==0?vec3(.1,.85,1.):vec3(1.,.3,.75))*glow(ro,rd,vec3(15.+cos(an)*R,y,15.+sin(an)*R),T,6.)*(.25+.45*step(.5,fract(float(i)*.25)));}}
 for(int i=0;i<3;i++){float k=float(i),a=uT*.25+k*2.1;vec3 b=vec3(k<1.?-45.:k<2.?65.:5.,0,k<1.?35.:k<2.?-20.:85.),d=normalize(vec3(sin(a)*.45,1,cos(a*.8)*.45));vec3 w=ro-b;float bb=dot(rd,d),den=1.-bb*bb+1e-4,s=clamp((dot(d,w)-bb*dot(rd,w))/den,0.,140.),t=max(dot(b+d*s-ro,rd),0.);if(t<T){float dist=length(ro+rd*t-b-d*s);c+=vec3(.35,.4,.7)*exp(-dist*dist/(1.+s*.05))*.2*exp(-s*.012);}}
#endif
 /* flying vehicles with light trails */
 for(int i=0;i<7;i++){float k=float(i),sp=(h11(k)*14.+10.)*(mod(k,2.)<1.?1.:-1.);
  vec3 p=vec3((floor(h11(k+2.)*5.)-2.)*C+(STYLE==1?5.:0.)+(h11(k+8.)-.5)*3.,STYLE==1?7.+h11(k+4.)*11.:22.+h11(k+4.)*22.,ro.z+mod(h11(k+6.)*160.+uT*sp,160.)-60.);
  vec3 col=sp>0.?vec3(1.,.25,.2):vec3(.7,.85,1.);
  for(int j=0;j<4;j++){c+=col*glow(ro,rd,p-vec3(0,0,sign(sp)*float(j)*.9),T,7.)*(1.-float(j)*.23)*.55;}}
#if STYLE!=2
 c+=vec3(.35,.45,.65)*rainfx(q*vec2(uRes.x/uRes.y,1.))*.22;
#endif
 return c;
}`;

/* ── sunset sea with a suspension bridge and a far skyline ── */
var SEA = `
const vec3 SUN=normalize(vec3(-.12,.085,1.));
vec3 sky(vec3 d){float y=max(d.y,0.),s=max(dot(d,SUN),0.);vec3 c=mix(vec3(1.1,.42,.16),vec3(.33,.12,.3),smoothstep(0.,.16,y));c=mix(c,vec3(.025,.05,.16),smoothstep(.12,.6,y));
 float cl=fbm(vec2(d.x/(y+.09)*.9+uT*.008,d.z/(y+.09)*2.2));float m=smoothstep(.48,.85,cl)*smoothstep(.015,.07,y)*smoothstep(.55,.2,y);
 c=mix(c,mix(vec3(.16,.05,.13),vec3(1.7,.62,.22),pow(s,4.)*.9+.12),m);c+=vec3(2.2,.95,.35)*pow(s,22.)*.55+vec3(6.,3.6,1.6)*smoothstep(.99935,.99965,s)*(1.-m*.8);
 c+=stars(d,70.)*smoothstep(.3,.7,y)*.6;return c;}
float waves(vec2 p){float h=0.,a=.55,f=.22;mat2 r=mat2(.8,.6,-.6,.8);for(int i=0;i<6;i++){vec2 q=p*f+uT*vec2(.5,.8)*sqrt(f)*1.3;float n=noise(q+noise(q*.5));h+=a*(1.-abs(n*2.-1.));p=r*p;a*=.5;f*=1.9;}return h;}
float sdBox(vec3 p,vec3 b){vec3 d=abs(p)-b;return length(max(d,0.))+min(max(d.x,max(d.y,d.z)),0.);}
float bridge(vec3 p){p.z-=90.;float d=sdBox(p-vec3(0,7,0),vec3(400,.35,1.8));
 float x=abs(p.x);vec3 t=vec3(x-38.,p.y-13.,abs(p.z)-1.7);d=min(d,sdBox(t,vec3(.7,15,.35)));d=min(d,sdBox(vec3(x-38.,p.y-27.,p.z),vec3(.7,.5,1.9)));d=min(d,sdBox(vec3(x-38.,p.y-19.,p.z),vec3(.55,.35,1.9)));
 float cy=x<38.?9.+19.*(x/38.)*(x/38.):max(7.5,28.-(x-38.)*.62);vec3 cb=vec3(p.x,p.y-cy,abs(p.z)-1.7);d=min(d,(length(cb.yz)-.13)*.6);
 if(p.y>7.&&p.y<cy){float mx=mod(p.x,3.)-1.5;d=min(d,length(vec2(mx,abs(p.z)-1.7))-.045);}return d;}
const vec3 LH=vec3(-27,0,58);
float isle(vec3 p){vec3 o=p-LH;float d=(length(o*vec3(1,2.6,1))-9.)/2.6;if(d<2.){d+=(noise(o.xz*.7)+noise(o.xy*1.6)*.5-.7)*.9;}return d*.7;}
float tower(vec3 p){vec3 o=p-LH;float r=length(o.xz),y=o.y;float d=max(r-mix(2.3,1.35,clamp((y-2.)/13.,0.,1.)),abs(y-8.5)-6.5);d=min(d,max(r-2.1,abs(y-15.2)-.2));d=min(d,max(r-1.15,abs(y-16.4)-1.));d=min(d,max(length(o-vec3(0,17.3,0))-1.4,17.3-y));d=min(d,sdS(o,vec3(0,18.4,0),vec3(0,20.,0),.09));d=min(d,sdB(o-vec3(4.2,3.,0),vec3(1.9,1.2,1.4)));d=min(d,sdB(o-vec3(4.2,4.5,0),vec3(2.1,.3,1.6)));return d*.9;}
vec3 boatpos(float k){float a=uT*(.025+k*.008)+k*2.2;return vec3(k<1.?-9.:k<2.?22.:-46.,0,k<1.?52.:k<2.?64.:96.)+vec3(sin(a)*6.,0,cos(a)*9.);}
float boats(vec3 p){float d=1e3;for(int i=0;i<3;i++){vec3 o=p-boatpos(float(i));float bd=length(o-vec3(0,3,0))-5.5;if(bd>.5){d=min(d,bd);continue;}o.y-=sin(uT*1.3+float(i))*.15;
  float hull=max((length(o/vec3(1.1,1.,3.4))-1.)*1.,o.y-.75);d=min(d,hull);d=min(d,sdS(o,vec3(0,.5,0),vec3(0,7.2,0),.09));
  float sail=max(abs(o.x-.12*sin(o.y*.7))-.05,max(max(1.3-o.y,(o.y-7.)*.45+o.z),-o.z-.05));d=min(d,sail*.8);float jib=max(abs(o.x)-.05,max(max(1.3-o.y,(o.y-6.)*.45-o.z),o.z-.02));d=min(d,jib*.8);}return d;}
float city_(vec3 p){return min(bridge(p),min(min(isle(p),tower(p)),boats(p)));}
vec3 albedo(vec3 p){if(boats(p)<.08){vec3 o=p;return p.y<1.? vec3(.09,.035,.02):vec3(.75,.62,.52);}
 if(tower(p)<.1){vec3 o=p-LH;if(o.x>2.3&&o.y<6.)return o.y>4.2?vec3(.25,.05,.03):vec3(.5,.42,.35);if(o.y>15.||o.y<2.6)return vec3(.05,.03,.03);return mod(o.y,4.4)<2.2?vec3(.75,.68,.6):vec3(.45,.05,.03);}
 if(isle(p)<.15)return mix(vec3(.05,.03,.028),vec3(.14,.09,.06),noise(p.xz*1.3))+vec3(.0,.03,.0)*smoothstep(1.6,2.8,p.y);return vec3(-1);}
vec3 scene(vec2 uv,vec2 q){
 float p=mt();vec3 C=vec3(0,0,90);
 /* a full circle round the bridge, a low run over the water, under the deck, then look back up */
 float a=3.14159+.18+sg(0.,.55,p)*6.28318;vec3 ro=orb(C,a,mix(96.,62.,sg(0.,.5,p)),mix(6.,19.,sg(.08,.3,p))-sg(.38,.55,p)*11.),ta=vec3(0,mix(10.,13.,sg(.1,.4,p)),90);
 float m=sg(.56,.68,p),go=sg(.62,.92,p);vec3 lo=vec3(sin(uT*.4)*.4-3.+go*8.,2.6,34.+go*104.);
 ro=mix(ro,lo,m);ta=mix(ta,lo+vec3(0,6.+sin(go*3.14159)*5.,26.),m);
 float bk=sg(.9,1.,p);ta=mix(ta,vec3(18,16,90),bk);ro.y+=bk*5.+sin(uT*.5)*.12;feature(ro,ta,LH+vec3(0,10,0),25.,4.,1.2);journey(ro,ta,110.);
vec3 rd=ray(uv,ro,ta,1.55);
 float tw=rd.y<0.?-ro.y/rd.y:1e9;
 float t=.3,hit=-1.;for(int i=0;i<150;i++){vec3 p=ro+rd*t;float d=city_(p);if(d<.0015*t){hit=t;break;}t+=d*.9;if(t>min(tw,360.))break;}
 vec3 c;
 if(hit>0.){vec3 p=ro+rd*hit;vec2 e=vec2(.04,0);vec3 n=normalize(vec3(city_(p+e.xyy)-city_(p-e.xyy),city_(p+e.yxy)-city_(p-e.yxy),city_(p+e.yyx)-city_(p-e.yyx)));
  c=vec3(.045,.012,.014)+vec3(1.4,.45,.15)*max(dot(n,SUN),0.)*.5+vec3(.1,.08,.2)*max(n.y,0.)*.4+vec3(1.2,.4,.15)*pow(1.-abs(dot(n,rd)),3.)*.35;
  vec3 al=albedo(p);if(al.x>=0.){c=al*(vec3(2.4,1.1,.55)*max(dot(n,SUN),0.)+vec3(.22,.2,.42)*(.55+.45*n.y))+vec3(1.1,.4,.18)*pow(1.-abs(dot(n,rd)),4.)*.22;
   vec3 o=p-LH;if(o.x>2.3&&o.y>2.4&&o.y<4.&&tower(p)<.1)c+=vec3(2.,1.2,.45)*step(.6,fract(o.z*1.1))*step(.5,fract(o.x*.9));if(abs(o.y-16.4)<.9&&length(o.xz)<1.3)c=vec3(3.5,2.6,1.2)*(.6+.4*step(.15,fract(atan(o.z,o.x)*2.)));}
  c=mix(c,sky(vec3(rd.x,.02,rd.z)),1.-exp(-hit*.0022));}
 else if(tw<900.){vec3 p=ro+rd*tw;float e=max(.06,tw*.0025),amp=.62/(1.+tw*.006);float h=waves(p.xz);vec3 n=normalize(vec3((h-waves(p.xz+vec2(e,0)))*amp/e,1.,(h-waves(p.xz+vec2(0,e)))*amp/e));
  vec3 rr=reflect(rd,n);rr.y=abs(rr.y);float fr=.03+.97*pow(1.-max(dot(n,-rd),0.),5.);c=mix(vec3(.008,.03,.055)+vec3(.02,.09,.09)*h*.25,sky(rr),fr);
  float tr=20.;for(int i=0;i<40;i++){vec3 rp=p+rr*tr;float d=city_(rp);if(d<.004*tr){c=mix(c,vec3(.04,.012,.02),.75);break;}tr+=d;if(tr>240.)break;}
  c+=vec3(2.8,1.3,.45)*pow(max(dot(rr,SUN),0.),260.)*1.6;c=mix(c,sky(vec3(rd.x,.01,rd.z)),1.-exp(-tw*.0021));}
 else c=sky(rd);
 /* far skyline on the horizon */
 float az=atan(rd.x,rd.z),col=floor(az*140.),hh=(.008+.05*pow(h11(col),3.))*smoothstep(.1,.32,abs(az))*smoothstep(1.3,.7,abs(az));
 if(hit<0.&&rd.y>0.&&rd.y<hh){vec3 b=mix(vec3(.07,.03,.09),sky(vec3(rd.x,.01,rd.z)),.35);b+=vec3(1.6,.95,.45)*step(.86,h21(vec2(floor(az*560.),floor(rd.y*420.))))*.8;c=b;}
 /* sweeping lighthouse beam */
 {vec3 L=LH+vec3(0,16.4,0);float lim=hit>0.?hit+1.:400.,a=uT*.9;vec3 bd=vec3(sin(a),-.03,cos(a));for(int i=1;i<16;i++){float k=float(i)*2.3;c+=vec3(1.,.8,.45)*glow(ro,rd,L+bd*k,lim,2.6/(1.+k*.1))*.07/(1.+k*.07);c+=vec3(.6,.65,1.)*glow(ro,rd,L-bd*k,lim,2.6/(1.+k*.1))*.045/(1.+k*.07);}c+=vec3(2.,1.4,.6)*glow(ro,rd,L,lim+1.5,1.6)*.35;}
 /* lamps along the deck */
 for(int i=-7;i<=7;i++){vec3 l=vec3(float(i)*11.,8.1,88.2);c+=vec3(1.8,1.,.4)*glow(ro,rd,l,hit>0.?hit+2.:400.,3.6)*.45;}
 /* gulls */
 for(int i=0;i<5;i++){float k=float(i);vec2 g=vec2(mod(h11(k)*3.+uT*(.03+h11(k+1.)*.03),3.)-1.5,.35+h11(k+2.)*.3+sin(uT+k)*.03)-uv;float w=abs(g.y+abs(g.x)*(.5+.4*sin(uT*7.+k*2.)));c*=1.-smoothstep(.006,.002,w)*step(abs(g.x),.028);}
 return c;}`;

/* ── dawn snow mountains, lake and aurora ── */
var PEAKS = `
const vec3 SUN=normalize(vec3(.62,.24,.55));
float terr(vec2 p,int oct){vec2 q=p*.018;float a=1.,s=0.;vec2 d=vec2(0);mat2 m=mat2(.8,-.6,.6,.8);
 for(int i=0;i<9;i++){if(i>=oct)break;vec2 i_=floor(q),f=fract(q),u=f*f*f*(f*(f*6.-15.)+10.),du=30.*f*f*(f*(f-2.)+1.);float A=h21(i_),B=h21(i_+vec2(1,0)),C_=h21(i_+vec2(0,1)),D=h21(i_+1.);
  float n=A+(B-A)*u.x+(C_-A)*u.y+(A-B-C_+D)*u.x*u.y;d+=du*(vec2(B-A,C_-A)+(A-B-C_+D)*u.yx);s+=a*n/(1.+dot(d,d));a*=.5;q=m*q*2.;}
 float valley=smoothstep(8.,75.,abs(p.x+sin(p.y*.012)*24.));return s*34.*valley-4.;}
vec3 sky(vec3 d){float y=max(d.y,0.),s=max(dot(d,SUN),0.);vec3 c=mix(vec3(.55,.3,.34),vec3(.015,.035,.11),smoothstep(0.,.42,y));c+=vec3(1.4,.6,.3)*pow(s,7.)*.6+vec3(5.,3.,1.8)*smoothstep(.9992,.9996,s);
 c+=stars(d,75.)*smoothstep(.12,.45,y);
 if(d.y>.04){vec3 au=vec3(0);for(int i=0;i<22;i++){float h=1.+float(i)*.055;vec2 p=d.xz/d.y*h*.55;float n=noise(vec2(p.x*1.1+noise(p*.7+uT*.04)*2.4,p.y*.35+uT*.02));float band=pow(1.-abs(n*2.-1.),9.);au+=mix(vec3(.1,1.,.5),vec3(.6,.2,1.),float(i)/22.)*band*exp(-float(i)*.09);}c+=au*.085*smoothstep(.04,.22,d.y)*exp(-d.y*1.4);}
 return c;}
vec3 land(vec3 ro,vec3 rd,int steps,out float T){
 float t=1.,lt=1.,lh=0.;T=-1.;for(int i=0;i<160;i++){if(i>=steps)break;vec3 p=ro+rd*t;float h=p.y-terr(p.xz,5);if(h<.002*t){T=t-(t-lt)*h/(h-lh);break;}lt=t;lh=h;t+=max(.4,h*.45);if(t>420.||(p.y>62.&&rd.y>0.))break;}
 if(T<0.){T=1e3;return sky(rd);}
 vec3 p=ro+rd*T;float e=max(.08,T*.0016);vec3 n=normalize(vec3(terr(p.xz-vec2(e,0),9)-terr(p.xz+vec2(e,0),9),2.*e,terr(p.xz-vec2(0,e),9)-terr(p.xz+vec2(0,e),9)));
 float sh=1.,st=1.5;for(int i=0;i<34;i++){vec3 s=p+SUN*st;float h=s.y-terr(s.xz,4);sh=min(sh,7.*h/st);if(sh<0.||s.y>50.)break;st+=max(1.,h*.6);}sh=clamp(sh,0.,1.);
 float snow=smoothstep(.55,.82,n.y+noise(p.xz*.35)*.28-.1)*smoothstep(-2.,6.,p.y+fbm(p.xz*.08)*7.-3.);
 vec3 rock=mix(vec3(.028,.022,.022),vec3(.09,.062,.05),fbm(vec2(p.x*.09,p.y*.55)));vec3 alb=mix(rock,vec3(.72,.76,.85),snow);
 alb=mix(alb,vec3(.012,.03,.02),smoothstep(5.,0.,p.y)*smoothstep(.62,.8,n.y)*step(.52,noise(p.xz*1.3)));
 vec3 c=alb*(vec3(2.6,1.25,.8)*max(dot(n,SUN),0.)*sh+vec3(.1,.17,.34)*(.55+.45*n.y)+vec3(.03,.12,.08)*max(-n.z,0.));
 return mix(c,sky(normalize(vec3(rd.x,.03,rd.z)))*.8,1.-exp(-T*T*.000016));}
const vec3 IS=vec3(-12.,0,70.);
float pine(vec3 o,float h){float y=o.y;float r=length(o.xz);float t=clamp(y/h,0.,1.);float w=(1.-t)*h*.27*(.7+.3*fract(-t*5.))+.02;return max(r-w,abs(y-h*.55)-h*.45)*.55;}
float isl(vec3 p){vec3 o=p-IS;float g=(length(o*vec3(1,4.,1))-6.5)/4.;return min(g+(noise(o.xz*1.2)-.5)*.25,1e3);}
float house(vec3 o){float d=sdB(o-vec3(0,1.9,0),vec3(1.5,.8,1.1));float roof=max(dot(vec2(abs(o.z),o.y-3.9),vec2(.66,.75)),max(abs(o.x)-1.75,2.6-o.y));d=min(d,roof);d=min(d,sdB(o-vec3(.8,3.7,.4),vec3(.18,.6,.18)));d=min(d,sdB(o-vec3(0,1.15,2.1),vec3(.6,.08,1.3)));return d;}
float woods(vec3 p){vec3 o=p-IS;float d=1e3;for(int i=0;i<9;i++){float k=float(i),a=k*.72+2.2,r=2.6+h11(k+60.)*2.2;d=min(d,pine(o-vec3(sin(a)*r,.7,cos(a)*r),2.2+h11(k+61.)*2.6));}return d;}
float island(vec3 p){return min(min(isl(p),house(p-IS)),woods(p));}
void village(vec3 ro,vec3 rd,inout vec3 c,inout float T){vec2 b=bound(ro,rd,IS+vec3(0,1.5,0),7.6);if(b.y<0.||b.x>T)return;float t=max(b.x,.1);
 for(int i=0;i<90;i++){vec3 p=ro+rd*t;if(p.y<-.05)return;float d=island(p);if(d<.002*t){vec2 e=vec2(.03,0);vec3 n=normalize(vec3(island(p+e.xyy)-island(p-e.xyy),island(p+e.yxy)-island(p-e.yxy),island(p+e.yyx)-island(p-e.yyx)));vec3 o=p-IS,al;
   if(house(o)<.05){al=o.y>2.65?mix(vec3(.75,.78,.86),vec3(.1,.04,.03),step(n.y,.3)):vec3(.13,.06,.03)*(.7+.5*step(.15,fract(o.y*4.)));}else if(woods(p)<.05)al=mix(vec3(.01,.04,.025),vec3(.6,.66,.74),smoothstep(.55,.9,n.y+noise(p.xz*5.)*.3));else al=mix(vec3(.05,.035,.03),vec3(.68,.72,.82),smoothstep(.45,.75,n.y));
   c=al*(vec3(2.4,1.2,.75)*max(dot(n,SUN),0.)+vec3(.13,.21,.4)*(.6+.4*n.y));
   vec3 F=IS+vec3(2.3,1.3,2.6);vec3 lv=F-p;c+=al*vec3(3.,1.2,.3)*max(dot(n,normalize(lv)),0.)/(1.+dot(lv,lv)*.35)*(1.2+.3*sin(uT*9.));
   if(house(o)<.05&&o.y<2.55){float wx=abs(o.x)-.75,wz=abs(o.z)-.45;if((abs(o.z)>1.07&&abs(wx)<.34&&abs(o.y-2.)<.32)||(abs(o.x)>1.47&&abs(wz)<.28&&abs(o.y-2.)<.32))c=vec3(3.2,1.7,.55)*(.8+.2*step(.04,abs(o.y-2.)));}
   T=t;return;}t+=d*.85;if(t>b.y)return;}}
void campfire(vec3 ro,vec3 rd,inout vec3 c,float T){vec3 F=IS+vec3(2.3,1.15,2.6);c+=vec3(2.2,.8,.15)*glow(ro,rd,F,T+.6,5.)*(.8+.2*sin(uT*11.));
 for(int i=0;i<12;i++){float k=float(i),h=fract(uT*.45+h11(k));c+=vec3(2.,.9,.2)*glow(ro,rd,F+vec3(sin(k*9.+uT)*.35*h,h*3.,cos(k*7.+uT)*.35*h),T+.6,28.)*(1.-h)*.6;}
 for(int i=0;i<10;i++){float h=fract(uT*.1+float(i)*.1);c=mix(c,vec3(.45,.36,.42),glow(ro,rd,IS+vec3(.8+h*h*3.,4.4+h*4.,.4),T,2.4/(.4+h*1.6))*.22*(1.-h));}}
vec3 scene(vec2 uv,vec2 q){
 float p=mt(),z0=70.;vec3 C=vec3(-sin(z0*.012)*24.,4,z0);
 /* circle the valley from above, then drop to the lake and fly its length */
 float a=3.14159+sg(0.,.6,p)*6.28318+sin(uT*.04)*.1;float oz=z0+cos(a)*mix(82.,46.,sg(0.,.5,p));vec3 ro=vec3(-sin(oz*.012)*24.+sin(a)*13.,mix(30.,17.,sg(.1,.5,p)),oz),ta=C+vec3(0,5,0);
 float m=sg(.58,.74,p),z=z0-34.+sg(.66,1.,p)*190.+uT*.8;vec3 lo=vec3(-sin(z*.012)*24.,mix(16.,2.6,sg(.64,.8,p))+sg(.93,1.,p)*14.,z);
 ro=mix(ro,lo,m);ta=mix(ta,vec3(-sin((z+50.)*.012)*24.,9,z+50.),m);ro.y=max(ro.y,terr(ro.xz,5)+mix(9.,5.,m));feature(ro,ta,IS+vec3(0,2.4,0),12.,4.6,.2);journey(ro,ta,75.);
 vec3 rd=ray(uv,ro,ta,1.45);float T;vec3 c=land(ro,rd,150,T);float wl=0.;
 if(rd.y<0.){float tw=(wl-ro.y)/rd.y;if(tw<T&&tw<420.){vec3 p=ro+rd*tw;vec3 n=normalize(vec3((noise(p.xz*.6+uT*.4)-.5)*.035,1,(noise(p.xz*.6-uT*.3+4.)-.5)*.05));vec3 rr=reflect(rd,n);rr.y=abs(rr.y);float T2;vec3 rf=land(p,rr,70,T2);village(p,rr,rf,T2);
   c=mix(vec3(.004,.02,.03),rf,.25+.7*pow(1.-max(-rd.y,0.),4.));c=mix(c,sky(normalize(vec3(rd.x,.03,rd.z)))*.8,1.-exp(-tw*tw*.000016));}}
 float Tv=min(T,rd.y<0.?(wl-ro.y)/rd.y:1e3);village(ro,rd,c,Tv);campfire(ro,rd,c,Tv);
 /* drifting snow */
 for(int i=0;i<3;i++){float k=float(i);vec2 u=q*vec2(uRes.x/uRes.y,1.)*(14.+k*11.)+vec2(sin(uT*.4+k)+uT*.25,uT*(.9+k*.4));vec2 g=floor(u),f=fract(u)-.5;c+=vec3(.5,.55,.65)*step(.9,h21(g+k*5.))*smoothstep(.1+k*.01,0.,length(f-(h22(g)-.5)*.6))*.5;}
 return c;}`;

/* ── ringed planet, moon, asteroids ── */
var SPACE = `
const vec3 SUN=normalize(vec3(-.75,.3,-.35));
float sph(vec3 ro,vec3 rd,vec3 c,float r){vec3 o=ro-c;float b=dot(o,rd),h=b*b-dot(o,o)+r*r;return h<0.?-1.:-b-sqrt(h);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 u=i.xy+vec2(37,17)*i.z;return mix(mix(mix(h21(u),h21(u+vec2(1,0)),f.x),mix(h21(u+vec2(0,1)),h21(u+1.),f.x),f.y),mix(mix(h21(u+vec2(37,17)),h21(u+vec2(38,17)),f.x),mix(h21(u+vec2(37,18)),h21(u+vec2(38,18)),f.x),f.y),f.z);}
float f3(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n3(p);p*=2.03;a*=.5;}return s;}
vec3 sky(vec3 d){vec3 c=vec3(.002,.003,.008);float n=f3(d*2.6+3.),m=f3(d*5.+n*2.);c+=vec3(.2,.04,.28)*pow(n,3.)*1.4+vec3(.02,.16,.3)*pow(m,4.)*1.8;
 c+=(stars(d,55.)*1.4+stars(d,120.)*.7+stars(d.zxy,200.)*.4)*vec3(.95,.97,1.);float s=max(dot(d,SUN),0.);c+=vec3(3.,2.2,1.5)*pow(s,900.)*3.+vec3(.5,.3,.2)*pow(s,12.)*.25;return c;}
float ringD(float r){if(r<13.||r>23.)return 0.;return smoothstep(13.,13.6,r)*smoothstep(23.,21.5,r)*(.25+.75*noise(vec2(r*2.3,.5)))*(1.-.8*smoothstep(.35,0.,abs(r-18.2)));}
const vec3 ST=vec3(-27,9,25);
float station(vec3 p,out int m){vec3 o=p-ST;float a=uT*.25;mat2 R=mat2(cos(a),sin(a),-sin(a),cos(a));vec3 r=o;r.xz=R*r.xz;
 float ring=length(vec2(length(r.xz)-3.2,r.y))-.42;m=0;float d=ring;float hub=max(length(r.xz)-.75,abs(r.y)-1.7);hub=min(hub,length(r-vec3(0,1.9,0))-.6);if(hub<d){d=hub;m=1;}
 float sp=min(sdB(r,vec3(3.1,.09,.09)),sdB(r,vec3(.09,.09,3.1)));if(sp<d){d=sp;m=1;}float mast=sdS(o,vec3(0,-3.4,0),vec3(0,3.4,0),.12);if(mast<d){d=mast;m=1;}
 vec3 s=o;s.y=abs(s.y)-3.;float pan=sdB(vec3(abs(s.x)-2.7,s.y,s.z),vec3(2.,.04,.9));if(pan<d){d=pan;m=2;}float arm=sdB(s,vec3(.9,.07,.07));if(arm<d){d=arm;m=1;}return d;}
void dock(vec3 ro,vec3 rd,inout vec3 c,float lim){vec2 b=bound(ro,rd,ST,6.4);if(b.y<0.||b.x>lim)return;float t=max(b.x,.05);int m;
 for(int i=0;i<90;i++){vec3 p=ro+rd*t;float d=station(p,m);if(d<.0015*t){int k;vec2 e=vec2(.01,0);vec3 n=normalize(vec3(station(p+e.xyy,k)-station(p-e.xyy,k),station(p+e.yxy,k)-station(p-e.yxy,k),station(p+e.yyx,k)-station(p-e.yyx,k)));vec3 o=p-ST;float a=atan(o.z,o.x)+uT*.25;
   vec3 al=m==2?vec3(.02,.05,.16):m==1?vec3(.32,.33,.36):vec3(.55,.55,.58)*(.85+.15*step(.08,fract(a*5.)));if(m==2)al+=vec3(.12,.16,.3)*step(.9,max(fract(o.x*2.6),fract(o.z*2.6)));
   vec3 h=normalize(SUN-rd);c=al*(max(dot(n,SUN),0.)*2.+vec3(.06,.07,.14)+vec3(.35,.2,.1)*max(-n.x,0.)*.4)+vec3(1.,.9,.8)*pow(max(dot(n,h),0.),40.)*(m==2?1.2:.5);
   if(m==0&&abs(o.y)<.13&&length(o.xz)>3.45)c+=vec3(2.2,1.5,.6)*step(.45,fract(a*14.))*step(.3,h11(floor(a*14.)));return;}t+=d*.9;if(t>b.y)return;}}
vec3 scene(vec2 uv,vec2 q){
 float p=mt();vec3 N0=normalize(vec3(.22,1,.12));
 /* all the way round the planet, then down to skim the rings, then out toward the moon */
 float a=-.5+sg(0.,.56,p)*6.28318+uT*.012;vec3 ro=orb(vec3(0),a,mix(58.,34.,sg(0.,.5,p)),mix(14.,3.,sg(.1,.4,p))+sin(sg(.2,.56,p)*3.14159)*14.),ta=vec3(0,-1,0);
 float m=sg(.57,.72,p),b=a+sg(.66,.88,p)*1.9;vec3 sk=vec3(sin(b)*19.,0,cos(b)*19.);sk.y=-dot(N0.xz,sk.xz)/N0.y;
 vec3 ahead=vec3(sin(b+.75)*16.,0,cos(b+.75)*16.);ahead.y=-dot(N0.xz,ahead.xz)/N0.y;
 ro=mix(ro,sk+N0*1.5,m);ta=mix(ta,ahead,m);
 float o=sg(.88,1.,p);vec3 mp0=vec3(cos(uT*.07+2.)*29.,5.,sin(uT*.07+2.)*29.);ro=mix(ro,mp0+normalize(mp0)*9.+vec3(0,2,0),o);ta=mix(ta,mp0*.6,o);
 feature(ro,ta,ST,11.,3.2,2.4);if(uJ!=0.){float e=uJ*uJ;ro*=1.+e*2.4;ro.y+=e*30.;}
 vec3 rd=ray(uv,ro,ta,1.6);
 vec3 c=sky(rd);vec3 P=vec3(0);float R=10.;vec3 N=normalize(vec3(.22,1,.12));
 float tp=sph(ro,rd,P,R);
 if(tp>0.){vec3 p=ro+rd*tp,n=normalize(p);float lat=dot(n,N),sw=f3(n*3.+vec3(uT*.02,0,0));float b=f3(vec3(lat*9.+sw*2.2,sw,1.));
  vec3 alb=mix(vec3(.28,.12,.07),vec3(.85,.62,.38),smoothstep(.3,.72,b));alb=mix(alb,vec3(.95,.88,.74),smoothstep(.55,.8,f3(vec3(lat*22.+sw*3.,2.,0.))));
  float spot=smoothstep(.2,.05,length((n-normalize(vec3(.3,-.25,.9)))*vec3(1,2,1)));alb=mix(alb,vec3(.6,.18,.08),spot);
  float l=max(dot(n,SUN),0.);float tr=-dot(p,N)/dot(SUN,N),sh=1.;if(tr>0.)sh=1.-ringD(length(p+SUN*tr))*.75;
  c=alb*(l*sh*1.7+.012)+vec3(.3,.45,.8)*pow(1.-max(dot(n,-rd),0.),3.)*(l+.08)*.9;}
 c+=vec3(.35,.45,.9)*pow(max(0.,1.-abs(length(cross(rd,P-ro))-R*1.02)/(R*.12)),3.)*.25*step(dot(rd,SUN),.9);
 float tr=-dot(ro,N)/dot(rd,N);if(tr>0.&&(tp<0.||tr<tp)){vec3 p=ro+rd*tr;float r=length(p),dn=ringD(r);if(dn>0.){float sh=sph(p,SUN,P,R)>0.?.12:1.;vec3 rc=mix(vec3(.55,.4,.3),vec3(.95,.86,.7),noise(vec2(r*4.1,3.)));rc*=sh*(.8+.5*pow(max(dot(rd,SUN),0.),8.));rc+=step(.985,h21(floor(p.xz*9.)))*smoothstep(.4,.05,length(fract(p.xz*9.)-.5))*sh*1.2;c=mix(c,rc,dn*.92);}}
 vec3 mp=vec3(cos(uT*.07+2.)*29.,5.,sin(uT*.07+2.)*29.);float tm=sph(ro,rd,mp,2.4);
 if(tm>0.&&(tp<0.||tm<tp)){vec3 n=normalize(ro+rd*tm-mp);float cr=f3(n*7.);c=vec3(.22,.21,.22)*(.5+cr)*(max(dot(n,SUN),0.)*1.8+.02);}
 dock(ro,rd,c,tp>0.?tp:1e3);for(int i=0;i<4;i++){float k=float(i);vec3 bp=ST+vec3(sin(k*1.571)*5.,i<2?3.:-3.,cos(k*1.571)*.9);c+=(i<2?vec3(1.6,.15,.1):vec3(.1,1.4,.4))*glow(ro,rd,bp,tp>0.?tp:1e3,11.)*step(.5,fract(uT*.8+k*.25))*.7;}
 /* a ship with an engine trail */
 vec3 sp=vec3(mod(uT*3.,70.)-35.,9.-mod(uT*3.,70.)*.06,19.);for(int j=0;j<10;j++){float k=float(j);c+=(j==0?vec3(2.):vec3(.25,.6,1.6)*(1.-k/10.))*glow(ro,rd,sp-vec3(k*.55,-k*.033,0),tp>0.?tp:1e3,9.)*.6;}
 return c;}`;

/* ── under the sea ── */
var DEEP = `
vec3 water(vec3 d){return mix(vec3(.0006,.006,.018),vec3(.004,.085,.15),pow(clamp(d.y*.5+.55,0.,1.),2.2));}
float caus(vec2 p){float c=0.;vec2 i=p;for(int n=0;n<4;n++){float t=uT*.45*(1.-(.3/float(n+1)));i=p+vec2(cos(t-i.x)+sin(t+i.y),sin(t-i.y)+cos(t+i.x));c+=1./length(vec2(p.x/(sin(i.x+t)/.5),p.y/(cos(i.y+t)/.5)));}c/=4.;return clamp(pow(abs(1.17-pow(c,1.4)),8.),0.,1.);}
float floorh(vec2 p){return -7.+fbm(p*.09)*3.+pow(noise(p*.23),4.)*4.2+pow(noise(p*.7),2.)*.9+noise(p*2.1)*.22;}
const vec3 WK=vec3(.5,-4.4,34.);
vec3 wl_(vec3 p){vec3 o=p-WK;o.xy=mat2(.955,.296,-.296,.955)*o.xy;o.yz=mat2(.99,-.12,.12,.99)*o.yz;return o;}
float wreck(vec3 p){vec3 o=wl_(p);float taper=1.-.55*pow(clamp(abs(o.z)/6.,0.,1.),3.);vec3 e=vec3(o.x/taper,o.y,o.z);float h=(length(e/vec3(2.1,1.9,6.2))-1.)*1.7;float shell=max(max(h,-(h+.22)),o.y-.35-.5*pow(abs(o.z)/6.,2.));
 float hole=length(o-vec3(1.9,-.1,.8))-1.5+(noise(o.yz*3.)-.5)*.5;shell=max(shell,-hole);float rib=max(max(abs(h+.16)-.12,abs(mod(o.z,1.2)-.6)-.09),o.y-1.1);
 float d=min(shell,rib);d=min(d,max(h,abs(o.y+.25)-.07));d=min(d,sdS(o,vec3(0,0,-1.6),vec3(.3,5.6,-1.9),.17));d=min(d,sdS(o,vec3(0,0,2.4),vec3(-.5,3.2,2.7),.14));d=min(d,sdS(o,vec3(-1.6,4.1,-1.8),vec3(2.,4.,-1.8),.09));d=min(d,sdS(o,vec3(0,.3,5.4),vec3(0,1.7,8.),.11));d=min(d,sdB(o-vec3(0,.35,-4.6),vec3(1.1,.7,.9)));return d*.8;}
float coral(vec3 p){vec2 id=floor(p.xz/2.6),f=p.xz-(id+.5)*2.6;vec2 r=h22(id+3.);if(h21(id+19.)<.45||length((id+.5)*2.6-WK.xz)<4.2)return 1.2;f-=(r-.5)*1.1;float y=p.y-floorh((id+.5)*2.6+(r-.5)*1.1)+.25;vec3 o=vec3(f.x,y,f.y);
 float d=sdS(o,vec3(0),vec3(0,.7,0),.13);for(int i=0;i<5;i++){float k=float(i),a=k*1.257+r.x*6.;vec3 m=vec3(sin(a)*.34,.75+.35*h11(k+r.y*9.),cos(a)*.34);d=min(d,sdS(o,vec3(0,.35,0),m,.08));d=min(d,sdS(o,m,m+vec3(sin(a)*.12,.45+r.y*.3,cos(a)*.12),.06));}return d;}
void sunken(vec3 ro,vec3 rd,inout vec3 c,inout float T){float t=.3,lim=min(T,34.);
 for(int i=0;i<96;i++){vec3 p=ro+rd*t;float dw=length(p-WK)-8.6;dw=dw>.3?dw:wreck(p);float dc=p.y>-.8?p.y+1.:coral(p);float d=min(dw,dc);
  if(d<.0025*t){vec2 e=vec2(.02,0);bool w=dw<dc;vec3 n=w?normalize(vec3(wreck(p+e.xyy)-wreck(p-e.xyy),wreck(p+e.yxy)-wreck(p-e.yxy),wreck(p+e.yyx)-wreck(p-e.yyx))):normalize(vec3(coral(p+e.xyy)-coral(p-e.xyy),coral(p+e.yxy)-coral(p-e.yxy),coral(p+e.yyx)-coral(p-e.yyx)));
   vec3 al;if(w){vec3 o=wl_(p);al=vec3(.2,.11,.055)*(.55+.5*step(.12,fract(o.y*3.2+noise(o.zx)*.3)))*(.6+.8*noise(o.zy*4.));al=mix(al,vec3(.07,.2,.12),smoothstep(.55,.8,noise(o.xz*1.7+o.y)));}
   else{float h=h21(floor(p.xz/2.6)+7.);al=h<.33?vec3(.75,.12,.14):h<.66?vec3(.85,.4,.05):vec3(.42,.12,.6);al*=.7+.6*noise(p.xy*14.+p.z*9.);}
   c=al*(.16+.6*max(n.y,0.)+caus(p.xz*.55)*2.*max(n.y,0.))*vec3(.55,.9,1.)+al*pow(1.-abs(dot(n,rd)),3.)*.5;
   if(w){vec3 o=wl_(p);if(o.z<-3.6&&o.y>.15&&abs(o.x)>1.07&&abs(fract(o.z*1.6)-.5)<.22&&abs(o.y-.55)<.17)c=vec3(1.6,1.1,.35)*(.7+.3*sin(uT*2.+o.z*5.));}
   c=mix(c,water(rd),1.-exp(-t*.052));T=t;return;}
  t+=max(d*.85,.012*t*.5);if(t>lim)break;}}
void hoard(vec3 ro,vec3 rd,inout vec3 c,float T){vec3 H=WK+vec3(2.6,-.5,.8);c+=vec3(1.4,.9,.2)*glow(ro,rd,H,T+.8,2.6)*.35;for(int i=0;i<14;i++){float k=float(i),h=fract(uT*.18+h11(k));c+=vec3(1.5,1.1,.35)*glow(ro,rd,H+vec3(sin(k*5.+uT*.7)*(.3+h),h*3.4-.3,cos(k*3.+uT*.6)*(.3+h)),T+.4,24.)*(1.-h)*.5;}}
vec3 scene(vec2 uv,vec2 q){
 float p=mt(),z=26.;vec3 C=vec3(0,-1,z+9.);
 /* circle the reef, sink to the sea floor, then rise toward the light */
 float oa=3.14159+sg(0.,.56,p)*6.28318+sin(uT*.08)*.15;vec3 ro=orb(C,oa,mix(13.,8.5,sg(0.,.5,p)),mix(3.6,2.,sg(.1,.5,p))),ta=C;
 float m=sg(.58,.72,p),go=sg(.64,.86,p);vec3 lo=vec3(sin(go*5.)*2.,-2.6,z-4.+go*22.);
 ro=mix(ro,lo,m);ta=mix(ta,lo+vec3(sin(go*5.+1.)*4.,.2,9.),m);
 float u=sg(.86,1.,p);ro.y+=u*7.;ta=mix(ta,ro+vec3(.5,7,6),u);
 feature(ro,ta,WK+vec3(0,.6,0),10.,3.8,.5);
 vec2 fw=normalize(ta.xz-ro.xz+1e-4);float fl=-9.;for(int k=0;k<4;k++)fl=max(fl,floorh(ro.xz+fw*(float(k)*2.))-(k==3?.6:0.));
 ro.y=max(mix(ro.y,max(ro.y,-1.2),m),fl+1.9)+sin(uT*.4)*.2;if(uJ<0.)ro.y+=uJ*uJ*6.;if(uJ>0.){ro.y+=uJ*uJ*6.;ta.y+=uJ*uJ*22.;}ro.y=min(ro.y,8.4);
 vec3 rd=ray(uv,ro,ta,1.35);
 vec3 c=water(rd);float t=.5,T=1e3;for(int i=0;i<110;i++){vec3 p=ro+rd*t;float h=p.y-floorh(p.xz);if(h<.003*t){T=t;break;}t+=max(.08,h*.5);if(t>60.)break;}
 if(T<60.){vec3 p=ro+rd*T;vec2 e=vec2(.08,0);vec3 n=normalize(vec3(floorh(p.xz-e.xy)-floorh(p.xz+e.xy),.16,floorh(p.xz-e.yx)-floorh(p.xz+e.yx)));
  float k=noise(p.xz*.55),reef=smoothstep(-5.,-2.5,p.y);vec3 alb=mix(vec3(.3,.26,.17),mix(vec3(.3,.07,.07),mix(vec3(.3,.17,.05),vec3(.14,.07,.2),smoothstep(.45,.65,noise(p.xz*.8+4.))),smoothstep(.4,.6,noise(p.xz*1.1))),reef*smoothstep(.3,.7,noise(p.xz*.5+9.)));
  alb=mix(alb,vec3(.09,.085,.07),smoothstep(.35,.75,noise(p.xz*.9+p.y)));alb*=.25+1.1*noise(p.xz*5.+p.y*4.)*noise(p.xz*13.-p.y*9.)+.3*noise(p.xz*2.);c=alb*(.1+.6*pow(max(n.y,0.),2.)+caus(p.xz*.55)*2.6*max(n.y,0.))*vec3(.4,.8,1.);
  vec2 gd=p.xz*5.;c+=vec3(.1,1.,.8)*step(.965,h21(floor(gd)))*smoothstep(.45,.1,length(fract(gd)-.5))*.7*reef*(.5+.5*sin(uT*2.+k*30.));c=mix(c,water(rd),1.-exp(-T*.058));}
 if(rd.y>0.){float ts=(9.-ro.y)/rd.y;if(ts<T){vec3 p=ro+rd*ts;c=mix(c,vec3(.04,.22,.3)*(.3+caus(p.xz*.2)*2.2),exp(-ts*.075)*smoothstep(.1,.6,rd.y));}}
 sunken(ro,rd,c,T);hoard(ro,rd,c,T);
 /* light shafts */
 float a=atan(rd.x+.15,rd.y+.3);c+=vec3(.08,.3,.34)*pow(noise(vec2(a*9.+uT*.14,uT*.1))*noise(vec2(a*23.-uT*.2,2.)),1.6)*smoothstep(-.25,.7,rd.y)*.55;
 /* kelp forest swaying in the current */
 float lr=length(rd.xz);for(int i=0;i<26;i++){float k=float(i);vec2 kp=vec2((h11(k+40.)-.5)*22.,floor((z+h11(k+41.)*34.-h11(k+42.)*34.)/34.+.5)*34.+h11(k+42.)*34.);kp.x+=sign(kp.x+.01)*1.6;
  float tk=dot(kp-ro.xz,rd.xz)/(lr*lr);if(tk<.4||tk>min(T,38.))continue;vec3 p=ro+rd*tk;float base=-6.,top=-1.5+h11(k+43.)*7.;if(p.y<base-1.5||p.y>top)continue;
  float hh=(p.y-base)/(top-base),sw=sin(uT*.9+p.y*.6+k)*.55*hh;vec2 side=vec2(rd.z,-rd.x)/lr;float d=dot(p.xz-kp-vec2(sw,0),side);
  float w=(.07+.2*pow(abs(sin(p.y*3.1+k*2.)),2.))*(1.-hh*hh*.7);float a_=smoothstep(w,w*.6,abs(d));
  vec3 kc=mix(vec3(.004,.03,.018),vec3(.05,.2,.07),hh*h11(k+44.)+.15*smoothstep(0.,w,d));kc=mix(kc,water(rd),1.-exp(-tk*.07));c=mix(c,kc,a_);}
 /* a school of small fish */
 for(int i=0;i<34;i++){float k=float(i);vec3 fp=vec3(mod(uT*1.3+h11(k)*5.,30.)-15.,1.5+sin(k*7.)*1.3+sin(uT*2.+k)*.15,floor((z+9.)/30.)*30.+14.+cos(k*3.)*2.5);
  vec3 v=fp-ro;float tf=dot(v,rd);if(tf<6.||tf>T)continue;vec3 o=ro+rd*tf-fp;vec3 rt=normalize(cross(vec3(0,1,0),rd));vec2 l=vec2(dot(o,rt),o.y);
  float body=length(l*vec2(1.,2.6))-.2,tail=max(abs(l.x+.24)-.07,abs(l.y)-(-l.x-.17)*.9);c=mix(c,mix(vec3(.55,.75,.8),vec3(1.,.55,.15),step(.8,h11(k+2.)))*exp(-tf*.05),smoothstep(.025,0.,min(body,tail)));}
 /* jellyfish */
 for(int i=0;i<6;i++){float k=float(i),pu=sin(uT*1.6+k*2.);vec3 jp=vec3((h11(k)-.5)*13.,mod(h11(k+1.)*9.+uT*.28+pu*.14,9.)-3.5,floor((z+6.+h11(k+2.)*26.-h11(k+3.)*26.)/26.)*26.+h11(k+3.)*26.);
  vec3 v=jp-ro;float tj=dot(v,rd);if(tj<0.||tj>T)continue;vec3 o=ro+rd*tj-jp;vec3 rt=normalize(cross(vec3(0,1,0),rd)),up=cross(rd,rt);vec2 l=vec2(dot(o,rt),dot(o,up));
  float s=.75+h11(k+4.)*.5;l/=s;vec3 col=mix(vec3(1.,.25,.75),vec3(.25,.75,1.),h11(k+5.));
  float bell=length(vec2(l.x/(1.+pu*.12),(l.y)*1.45));float m=smoothstep(.62,.55,bell)*step(-.08,l.y);c+=col*(m*(.18+.9*smoothstep(.3,.6,bell))+exp(-length(l)*2.4)*.22)*exp(-tj*.05);
  for(int j=-3;j<=3;j++){float x=float(j)*.14+sin(l.y*4.-uT*2.4+float(j))*.09*clamp(-l.y,0.,1.);c+=col*smoothstep(.028,0.,abs(l.x-x))*step(l.y,-.05)*smoothstep(-2.1,-.1,l.y)*.45*exp(-tj*.05);}}
 /* bubbles and plankton */
 for(int i=0;i<3;i++){float k=float(i);vec2 u=q*vec2(uRes.x/uRes.y,1.)*(9.+k*9.)+vec2(sin(uT*.3+k)*.5,-uT*(.35+k*.18));vec2 g=floor(u),f=fract(u)-.5-(h22(g)-.5)*.5;float r=.05+.07*h21(g+2.);if(h21(g+k*3.)>.88){float d=length(f);c+=vec3(.4,.8,.9)*(smoothstep(.02,0.,abs(d-r))*.35+smoothstep(.02,0.,length(f-vec2(-r,r)*.4))*.6);}}
 return c;}`;

var SRC = [["#define STYLE 0\n", CITY], ["", SEA], ["#define STYLE 1\n", CITY], ["#define STYLE 2\n", CITY], ["", PEAKS], ["", SPACE], ["", DEEP]];
var COMP = `#version 300 es
precision highp float;out vec4 O;uniform sampler2D A,B;uniform vec2 uRes;uniform float uX,uT,uIn;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){vec2 q=gl_FragCoord.xy/uRes,p=q-.5;vec3 c;
 if(uX<=0.){c=textureLod(A,q,0.).rgb;c.r=mix(c.r,textureLod(A,q+p*.004,0.).r,.7);c.b=mix(c.b,textureLod(A,q-p*.004,0.).b,.7);}
 else{ /* backdrop while the picture is in pieces: solid at both ends, a dim haze in between */
  vec3 a=textureLod(A,q,6.*smoothstep(0.,.3,uX)).rgb,b=textureLod(B,q,6.*smoothstep(1.,.7,uX)).rgb;
  c=mix(a,b,smoothstep(.35,.65,uX))*mix(1.,.5,smoothstep(0.,.2,uX)*smoothstep(1.,.8,uX));}
 vec3 bl=vec3(0);if(uX<=0.){for(int i=0;i<16;i++){float an=float(i)*2.39996,rr=.008+float(i)*.0028;bl+=max(textureLod(A,q+vec2(cos(an),sin(an)*uRes.x/uRes.y)*rr,2.5).rgb-.62,0.);}}
 c+=bl*.11;c*=1.-dot(p,p)*.55;c+=(h(q*uRes+fract(uT))-.5)*.025;O=vec4(c*uIn,1.);}`;
/* every grain of the old world lifts, swirls toward the viewer and settles as the new one */
var PV = `#version 300 es
uniform sampler2D A,B;uniform vec2 uRes,uGrid;uniform float uX,uT;out vec4 vC;out float vE;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){int nx=int(uGrid.x);vec2 id=vec2(gl_VertexID%nx,gl_VertexID/nx),q=(id+.5)/uGrid;
 float r=h(id),r2=h(id+17.),d=clamp(.55*(1.-q.y)+.25*length(q-.5)+.2*r,0.,1.);
 float l=clamp((uX*1.55-d*.55),0.,1.);l=l*l*(3.-2.*l);float e=sin(l*3.14159);
  vE=clamp(e*2.5,0.,1.);vec2 asp=vec2(uRes.x/uRes.y,1.),p=(q-.5)*asp;
 float ang=e*(2.2+r2*2.)*(.35+exp(-length(p)*2.))+e*sin(p.y*5.+uT)*.4;p=mat2(cos(ang),sin(ang),-sin(ang),cos(ang))*p;
 p+=vec2(sin(r*40.+uT*1.3+q.y*9.),cos(r2*40.+uT+q.x*9.))*e*(.04+r2*.16);p.y+=e*e*.14;
 float z=1.-e*(r*r*.52);p/=z;
 vec3 ca=textureLod(A,q,1.).rgb,cb=textureLod(B,q,1.).rgb,c=mix(ca,cb,smoothstep(.38,.62,l));
 c+=c*e*.9+(.5+.5*cos(vec3(0,2.1,4.2)+r*2.+d*5.))*e*e*step(.86,r2)*.9;
 float size=uRes.x/uGrid.x;gl_PointSize=size*mix(1.45,.7+r*.55,min(e*3.,1.))/z;
 vC=vec4(c,smoothstep(0.,.07,uX)*smoothstep(1.,.93,uX)*(1.-.2*e));
 gl_Position=vec4(p/asp*2.,0,1);}`;
var PF = `#version 300 es
precision highp float;in vec4 vC;in float vE;out vec4 O;uniform float uX,uIn;
void main(){float round_=smoothstep(.0,.18,uX)*smoothstep(1.,.82,uX),d=length(gl_PointCoord-.5);float a=mix(1.,smoothstep(.5,.12,d),round_*vE);if(a*vC.a<.02)discard;O=vec4(vC.rgb*uIn,vC.a*a);}`;
function Worlds(cv) {
  var gl = cv.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "high-performance" }); if (!gl) throw new Error("no webgl2");
  var progs = [], fbo = [], W = 0, H = 0, self = {};
  var VS = "#version 300 es\nvoid main(){gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0,1);}";
  function make(fs, vs) {
    var p = gl.createProgram();[[gl.VERTEX_SHADER, vs || VS], [gl.FRAGMENT_SHADER, fs]].forEach(function (s) { var sh = gl.createShader(s[0]); gl.shaderSource(sh, s[1]); gl.compileShader(sh); gl.attachShader(p, sh); p["s" + s[0]] = sh });
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error("shader: " + (gl.getShaderInfoLog(p["s" + gl.FRAGMENT_SHADER]) || gl.getProgramInfoLog(p)));
    var u = {}; p.u = function (n) { return n in u ? u[n] : (u[n] = gl.getUniformLocation(p, n)) }; return p;
  }
  function prog(i) { return progs[i] || (progs[i] = make(HEAD.replace("\n", "\n" + SRC[i][0]) + SRC[i][1] + "\n" + MAIN)) }
  var comp = make(COMP), dust = make(PF, PV);
  self.size = function (w, h) {
    if (w === W && h === H) return; W = cv.width = w; H = cv.height = h;
    fbo.forEach(function (f) { gl.deleteTexture(f.t); gl.deleteFramebuffer(f.f) });
    fbo = [0, 1].map(function () { var t = gl.createTexture(), f = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.generateMipmap(gl.TEXTURE_2D);
      gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t: t, f: f } });
  };
  function draw(i, slot, t, p, j, look) {
    var pr = prog(i); gl.bindFramebuffer(gl.FRAMEBUFFER, fbo[slot].f); gl.viewport(0, 0, W, H); gl.useProgram(pr);
    gl.uniform2f(pr.u("uRes"), W, H); gl.uniform2f(pr.u("uLook"), look[0], look[1]); gl.uniform1f(pr.u("uT"), t); gl.uniform1f(pr.u("uP"), p); gl.uniform1f(pr.u("uJ"), j); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindTexture(gl.TEXTURE_2D, fbo[slot].t); gl.generateMipmap(gl.TEXTURE_2D);
  }
  /* A: {w:world,p:progress inside it,j:journey}, B: the next world or null, x: 0..1 of the particle change */
  self.render = function (A, B, x, t, look, fade) {
    var mixx = B && x > 0 && x < 1, one = !B || x <= 0 ? A : x >= 1 ? B : null, k = fade == null ? 1 : fade;
    gl.activeTexture(gl.TEXTURE0); gl.disable(gl.BLEND);
    if (one) draw(one.w, 0, t, one.p, one.j, look); else { draw(A.w, 0, t, A.p, A.j, look); draw(B.w, 1, t, B.p, B.j, look) }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, fbo[0].t); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, fbo[mixx ? 1 : 0].t);
    gl.useProgram(comp); gl.uniform1i(comp.u("A"), 0); gl.uniform1i(comp.u("B"), 1); gl.uniform2f(comp.u("uRes"), W, H); gl.uniform1f(comp.u("uX"), mixx ? x : 0); gl.uniform1f(comp.u("uT"), t); gl.uniform1f(comp.u("uIn"), k); gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (mixx) {
      var nx = Math.min(200, Math.ceil(W / 4)), ny = Math.ceil(nx * H / W);
      gl.useProgram(dust); gl.uniform1i(dust.u("A"), 0); gl.uniform1i(dust.u("B"), 1); gl.uniform2f(dust.u("uRes"), W, H); gl.uniform2f(dust.u("uGrid"), nx, ny); gl.uniform1f(dust.u("uX"), x); gl.uniform1f(dust.u("uT"), t); gl.uniform1f(dust.u("uIn"), k);
      gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.drawArrays(gl.POINTS, 0, nx * ny); gl.disable(gl.BLEND);
    }
    gl.activeTexture(gl.TEXTURE0);
  };
  self.warm = function (i) { if (i >= 0 && i < SRC.length) prog(i) };
  self.count = SRC.length;
  return self;
}
window.PHR_WORLDS = Worlds;
})();
