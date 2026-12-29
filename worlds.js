/* Phraortes · seven cinematic worlds (worlds.js): ray-marched scenes and four transitions, WebGL2, no downloads. */
(function () {
"use strict";
var HEAD = `#version 300 es
precision highp float;precision highp int;out vec4 O;uniform vec2 uRes,uLook;uniform float uT,uP;
#define PI 3.14159265
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h22(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+1.),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*noise(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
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
float height(vec2 id){float r=h21(id);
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
  if(H>0.){vec2 r=h22(id+11.);vec3 c=vec3((id.x+.5)*C,0,(id.y+.5)*C);vec2 w=vec2(2.6+r.x*1.2,2.6+r.y*1.2);vec3 n;float best=1e9;
   vec2 h=box(ro,ird,c+vec3(0,H*.36,0),vec3(w.x,H*.36,w.y),n);if(h.x>0.&&h.x<h.y){best=h.x;N=n;tier=0.;}
   h=box(ro,ird,c+vec3(0,H*.84,0),vec3(w.x*.72,H*.14,w.y*.72),n);if(h.x>0.&&h.x<h.y&&h.x<best){best=h.x;N=n;tier=1.;}
   h=box(ro,ird,c+vec3(0,H*1.08,0),vec3(.12,H*.1,.12),n);if(h.x>0.&&h.x<h.y&&h.x<best){best=h.x;N=n;tier=2.;}
   if(best<1e8){ID=id;return best;}}
  if(side.x<side.y){t=side.x;side.x+=dt.x;id.x+=st.x;}else{t=side.y;side.y+=dt.y;id.y+=st.y;}
  if(t>420.||(ro.y+rd.y*t>65.&&rd.y>0.))break;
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
 vec3 ro,ta;float z=1.5;
#if STYLE==0
 float a=uT*.035+uP*1.2;ro=vec3(sin(a)*95.,62.-uP*18.,cos(a)*95.+uT*.8);ta=vec3(0,8,uT*.8);
#elif STYLE==1
 float fly=uT*3.2+uP*40.;ro=vec3(5.+sin(uT*.23)*.9,2.3+uP*7.,fly);ta=vec3(5.+sin(uT*.17)*2.,6.+uP*9.,fly+22.);z=1.25;
#else
 float fly=uT*5.+uP*50.;ro=vec3(sin(uT*.1)*9.,30.-uP*9.+sin(uT*.3),fly);ta=vec3(0,6,fly+45.);z=1.35;
#endif
 vec3 rd=ray(uv,ro,ta,z);float T;vec3 c=trace(ro,rd,90,T);
#if STYLE!=2
 if(rd.y<0.&&T<200.&&abs(ro.y+rd.y*T)<.05){vec3 p=ro+rd*T;float pud=smoothstep(.38,.7,fbm(p.xz*.16));vec3 nn=normalize(vec3((noise(p.xz*2.+uT*2.)-.5)*.05,1,(noise(p.xz*2.-uT*2.+7.)-.5)*.05));float T2;vec3 rr=reflect(rd,nn);vec3 rf=trace(p+vec3(0,.02,0),rr,34,T2);c+=rf*(.14+.75*pud)*(.25+.75*pow(1.-max(-rd.y,0.),4.));}
#endif
 /* flying vehicles with light trails */
 for(int i=0;i<7;i++){float k=float(i),sp=(h11(k)*14.+10.)*(mod(k,2.)<1.?1.:-1.);
  vec3 p=vec3((floor(h11(k+2.)*5.)-2.)*C+(STYLE==1?5.:0.)+(h11(k+8.)-.5)*3.,STYLE==1?7.+h11(k+4.)*11.:22.+h11(k+4.)*22.,ro.z+mod(h11(k+6.)*160.+uT*sp,160.)-20.);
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
vec3 scene(vec2 uv,vec2 q){
 vec3 ro=vec3(sin(uT*.06)*7.-16.+uP*22.,4.2+uP*9.+sin(uT*.5)*.12,uP*26.),ta=vec3(0,9.5,90);vec3 rd=ray(uv,ro,ta,1.55);
 float tw=rd.y<0.?-ro.y/rd.y:1e9;
 float t=20.,hit=-1.;for(int i=0;i<110;i++){vec3 p=ro+rd*t;float d=bridge(p);if(d<.002*t){hit=t;break;}t+=d*.9;if(t>min(tw,330.))break;}
 vec3 c;
 if(hit>0.){vec3 p=ro+rd*hit;vec2 e=vec2(.04,0);vec3 n=normalize(vec3(bridge(p+e.xyy)-bridge(p-e.xyy),bridge(p+e.yxy)-bridge(p-e.yxy),bridge(p+e.yyx)-bridge(p-e.yyx)));
  c=vec3(.045,.012,.014)+vec3(1.4,.45,.15)*max(dot(n,SUN),0.)*.5+vec3(.1,.08,.2)*max(n.y,0.)*.4+vec3(1.2,.4,.15)*pow(1.-abs(dot(n,rd)),3.)*.35;
  c=mix(c,sky(vec3(rd.x,.02,rd.z)),1.-exp(-hit*.0022));}
 else if(tw<900.){vec3 p=ro+rd*tw;float e=max(.06,tw*.0025),amp=.62/(1.+tw*.006);float h=waves(p.xz);vec3 n=normalize(vec3((h-waves(p.xz+vec2(e,0)))*amp/e,1.,(h-waves(p.xz+vec2(0,e)))*amp/e));
  vec3 rr=reflect(rd,n);rr.y=abs(rr.y);float fr=.03+.97*pow(1.-max(dot(n,-rd),0.),5.);c=mix(vec3(.008,.03,.055)+vec3(.02,.09,.09)*h*.25,sky(rr),fr);
  float tr=20.;for(int i=0;i<40;i++){vec3 rp=p+rr*tr;float d=bridge(rp);if(d<.004*tr){c=mix(c,vec3(.04,.012,.02),.75);break;}tr+=d;if(tr>240.)break;}
  c+=vec3(2.8,1.3,.45)*pow(max(dot(rr,SUN),0.),260.)*1.6;c=mix(c,sky(vec3(rd.x,.01,rd.z)),1.-exp(-tw*.0021));}
 else c=sky(rd);
 /* far skyline on the horizon */
 float az=atan(rd.x,rd.z),col=floor(az*140.),hh=(.008+.05*pow(h11(col),3.))*smoothstep(.1,.32,abs(az))*smoothstep(1.3,.7,abs(az));
 if(hit<0.&&rd.y>0.&&rd.y<hh){vec3 b=mix(vec3(.07,.03,.09),sky(vec3(rd.x,.01,rd.z)),.35);b+=vec3(1.6,.95,.45)*step(.86,h21(vec2(floor(az*560.),floor(rd.y*420.))))*.8;c=b;}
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
vec3 scene(vec2 uv,vec2 q){
 float z=uT*1.8+uP*55.;vec3 ro=vec3(-sin(z*.012)*24.,9.+uP*16.,z),ta=vec3(-sin((z+60.)*.012)*24.,13.+uP*4.,z+60.);
 vec3 rd=ray(uv,ro,ta,1.45);float T;vec3 c=land(ro,rd,150,T);float wl=0.;
 if(rd.y<0.){float tw=(wl-ro.y)/rd.y;if(tw<T&&tw<420.){vec3 p=ro+rd*tw;vec3 n=normalize(vec3((noise(p.xz*.6+uT*.4)-.5)*.035,1,(noise(p.xz*.6-uT*.3+4.)-.5)*.05));vec3 rr=reflect(rd,n);rr.y=abs(rr.y);float T2;vec3 rf=land(p,rr,70,T2);
   c=mix(vec3(.004,.02,.03),rf,.25+.7*pow(1.-max(-rd.y,0.),4.));c=mix(c,sky(normalize(vec3(rd.x,.03,rd.z)))*.8,1.-exp(-tw*tw*.000016));}}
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
vec3 scene(vec2 uv,vec2 q){
 float a=-.5+uT*.025+uP*1.5;vec3 ro=vec3(sin(a)*(46.-uP*14.),7.-uP*5.,cos(a)*(46.-uP*14.)),ta=vec3(0,-1,0);vec3 rd=ray(uv,ro,ta,1.6);
 vec3 c=sky(rd);vec3 P=vec3(0);float R=10.;vec3 N=normalize(vec3(.22,1,.12));
 float tp=sph(ro,rd,P,R);
 if(tp>0.){vec3 p=ro+rd*tp,n=normalize(p);float lat=dot(n,N),sw=f3(n*3.+vec3(uT*.02,0,0));float b=f3(vec3(lat*9.+sw*2.2,sw,1.));
  vec3 alb=mix(vec3(.28,.12,.07),vec3(.85,.62,.38),smoothstep(.3,.72,b));alb=mix(alb,vec3(.95,.88,.74),smoothstep(.55,.8,f3(vec3(lat*22.+sw*3.,2.,0.))));
  float spot=smoothstep(.2,.05,length((n-normalize(vec3(.3,-.25,.9)))*vec3(1,2,1)));alb=mix(alb,vec3(.6,.18,.08),spot);
  float l=max(dot(n,SUN),0.);float tr=-dot(p,N)/dot(SUN,N),sh=1.;if(tr>0.)sh=1.-ringD(length(p+SUN*tr))*.75;
  c=alb*(l*sh*1.7+.012)+vec3(.3,.45,.8)*pow(1.-max(dot(n,-rd),0.),3.)*(l+.08)*.9;}
 c+=vec3(.35,.45,.9)*pow(max(0.,1.-abs(length(cross(rd,P-ro))-R*1.02)/(R*.12)),3.)*.25*step(dot(rd,SUN),.9);
 float tr=-dot(ro,N)/dot(rd,N);if(tr>0.&&(tp<0.||tr<tp)){vec3 p=ro+rd*tr;float r=length(p),dn=ringD(r);if(dn>0.){float sh=sph(p,SUN,P,R)>0.?.12:1.;vec3 rc=mix(vec3(.55,.4,.3),vec3(.95,.86,.7),noise(vec2(r*4.1,3.)));rc*=sh*(.8+.5*pow(max(dot(rd,SUN),0.),8.));rc+=step(.985,h21(floor(p.xz*9.)))*sh*.8;c=mix(c,rc,dn*.92);}}
 vec3 mp=vec3(cos(uT*.07+2.)*29.,5.,sin(uT*.07+2.)*29.);float tm=sph(ro,rd,mp,2.4);
 if(tm>0.&&(tp<0.||tm<tp)){vec3 n=normalize(ro+rd*tm-mp);float cr=f3(n*7.);c=vec3(.22,.21,.22)*(.5+cr)*(max(dot(n,SUN),0.)*1.8+.02);}
 /* a ship with an engine trail */
 vec3 sp=vec3(mod(uT*3.,70.)-35.,9.-mod(uT*3.,70.)*.06,19.);for(int j=0;j<10;j++){float k=float(j);c+=(j==0?vec3(2.):vec3(.25,.6,1.6)*(1.-k/10.))*glow(ro,rd,sp-vec3(k*.55,-k*.033,0),tp>0.?tp:1e3,9.)*.6;}
 return c;}`;

/* ── under the sea ── */
var DEEP = `
vec3 water(vec3 d){return mix(vec3(.0006,.006,.018),vec3(.004,.085,.15),pow(clamp(d.y*.5+.55,0.,1.),2.2));}
float caus(vec2 p){float c=0.;vec2 i=p;for(int n=0;n<4;n++){float t=uT*.45*(1.-(.3/float(n+1)));i=p+vec2(cos(t-i.x)+sin(t+i.y),sin(t-i.y)+cos(t+i.x));c+=1./length(vec2(p.x/(sin(i.x+t)/.5),p.y/(cos(i.y+t)/.5)));}c/=4.;return clamp(pow(abs(1.17-pow(c,1.4)),8.),0.,1.);}
float floorh(vec2 p){return -7.+fbm(p*.09)*3.+pow(noise(p*.23),4.)*6.+pow(noise(p*.7),2.)*.9+noise(p*2.1)*.22;}
vec3 scene(vec2 uv,vec2 q){
 float z=uT*1.1+uP*20.;vec3 ro=vec3(sin(uT*.11)*3.,.5-uP*2.+sin(uT*.4)*.3,z),ta=vec3(sin(uT*.07)*4.,.6,z+14.);vec3 rd=ray(uv,ro,ta,1.35);
 vec3 c=water(rd);float t=.5,T=1e3;for(int i=0;i<110;i++){vec3 p=ro+rd*t;float h=p.y-floorh(p.xz);if(h<.003*t){T=t;break;}t+=max(.08,h*.5);if(t>60.)break;}
 if(T<60.){vec3 p=ro+rd*T;vec2 e=vec2(.08,0);vec3 n=normalize(vec3(floorh(p.xz-e.xy)-floorh(p.xz+e.xy),.16,floorh(p.xz-e.yx)-floorh(p.xz+e.yx)));
  float k=noise(p.xz*.55),reef=smoothstep(-5.,-2.5,p.y);vec3 alb=mix(vec3(.3,.26,.17),mix(vec3(.3,.07,.07),mix(vec3(.3,.17,.05),vec3(.14,.07,.2),smoothstep(.45,.65,noise(p.xz*.8+4.))),smoothstep(.4,.6,noise(p.xz*1.1))),reef*smoothstep(.3,.7,noise(p.xz*.5+9.)));
  alb=mix(alb,vec3(.09,.085,.07),smoothstep(.35,.75,noise(p.xz*.9+p.y)));alb*=.25+1.1*noise(p.xz*5.+p.y*4.)*noise(p.xz*13.-p.y*9.)+.3*noise(p.xz*2.);c=alb*(.1+.6*pow(max(n.y,0.),2.)+caus(p.xz*.55)*2.6*max(n.y,0.))*vec3(.4,.8,1.);
  c+=vec3(.1,1.,.8)*step(.965,h21(floor(p.xz*5.)))*reef*(.5+.5*sin(uT*2.+k*30.));c=mix(c,water(rd),1.-exp(-T*.058));}
 if(rd.y>0.){float ts=(9.-ro.y)/rd.y;if(ts<T){vec3 p=ro+rd*ts;c=mix(c,vec3(.04,.22,.3)*(.3+caus(p.xz*.2)*2.2),exp(-ts*.075)*smoothstep(.1,.6,rd.y));}}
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
precision highp float;out vec4 O;uniform sampler2D A,B;uniform vec2 uRes;uniform float uX,uT,uK,uIn;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
vec3 S(sampler2D s,vec2 q){return texture(s,clamp(q,0.,1.),0.).rgb;}
void main(){vec2 q=gl_FragCoord.xy/uRes,p=q-.5;float x=uX*uX*(3.-2.*uX),e=sin(uX*3.14159);vec3 c;float m=x;vec2 qa=q,qb=q;
 if(uX<=0.){c=S(A,q);}
 else if(uK<.5){ /* dive through a window */
  vec2 s=vec2(.055,.04)+x*x*1.25;vec2 d=abs(p)-s;float r=length(max(d,0.))+min(max(d.x,d.y),0.);float zoom=1.+x*x*2.6;
  vec3 a=S(A,p/zoom+.5),b=S(B,p/(.55+.45*x)+.5);float in_=smoothstep(.004,-.004,r);c=mix(a,b,in_);c+=vec3(1.,.8,.45)*exp(-abs(r)*90.)*e*2.;
  float cross_=smoothstep(.006,.0,min(abs(p.x),abs(p.y)))*in_*(1.-smoothstep(.2,.45,uX));c=mix(c,vec3(.02),cross_);}
 else if(uK<1.5){ /* tunnel of light */
  float r=length(p*vec2(uRes.x/uRes.y,1.)),a=atan(p.y,p.x);vec3 sa=vec3(0),sb=vec3(0);for(int i=0;i<10;i++){float k=float(i)/10.;sa+=S(A,.5+p*(1.-k*e*.55));sb+=S(B,.5+p*(1.-k*e*.55));}
  c=mix(sa,sb,smoothstep(.4,.6,uX))/10.;float id=floor(a*46.),st=fract(h(vec2(id,1.))+uT*1.7-.35/(r+.04));
  vec3 col=.5+.5*cos(vec3(0,2.1,4.2)+h(vec2(id,2.))*3.+4.);c=mix(c,c*.35,e*.6);c+=col*smoothstep(.75,1.,st)*smoothstep(.04,.5,r)*step(.45,h(vec2(id,3.)))*e*2.2;c+=vec3(1.,.95,.9)*exp(-r*17.)*pow(e,3.)*.9;}
 else if(uK<2.5){ /* the world reshapes: a wave of blocks */
  vec2 asp=vec2(uRes.x/uRes.y,1.),g=floor(p*asp*16.),cc=(g+.5)/16./asp;float d=length(cc*asp)+h(g)*.18;float lv=clamp((x*1.55-d)/.3,0.,1.);
  vec2 off=cc*sin(lv*3.14159)*.35;qa=q+off;qb=q-off*.6;vec2 f=fract(p*asp*16.)-.5;float edge=smoothstep(.38,.5,max(abs(f.x),abs(f.y)));
  c=mix(S(A,qa),S(B,qb),step(.5,lv));c+=(.5+.5*cos(vec3(0,2,4)+d*9.+uT))*sin(lv*3.14159)*(edge*1.3+.12);}
 else{ /* ride: a whip pan at speed */
  float sm=e*.22;vec3 s=vec3(0);for(int i=0;i<14;i++){float k=float(i)/13.-.5;vec2 u=q+vec2(k*sm+x,sin(x*3.14159)*.04*k);s+=u.x<1.?S(A,u):S(B,u-vec2(1,0));}c=s/14.;
  float l=floor(q.y*90.);c+=vec3(.6,.8,1.)*step(.9,h(vec2(l,1.)))*smoothstep(.7,1.,fract(q.x*.7+uT*3.+h(vec2(l,2.))))*e;}
 /* lens: bloom, colour fringe, vignette, grain */
 vec3 bl=vec3(0);for(int i=0;i<16;i++){float an=float(i)*2.39996,rr=.008+float(i)*.0028;vec2 o=vec2(cos(an),sin(an)*uRes.x/uRes.y)*rr;vec3 s=uX<.5?textureLod(A,q+o,2.5).rgb:textureLod(B,q+o,2.5).rgb;bl+=max(s-.62,0.);}
 c+=bl*.11;if(uX<=0.){c.r=mix(c.r,S(A,q+p*.004).r,.7);c.b=mix(c.b,S(A,q-p*.004).b,.7);}
 c*=1.-dot(p,p)*.55;c+=(h(q*uRes+fract(uT))-.5)*.025;O=vec4(c*uIn,1.);}`;

function Worlds(cv) {
  var gl = cv.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "high-performance" }); if (!gl) throw new Error("no webgl2");
  var progs = [], fbo = [], W = 0, H = 0, self = {};
  var VS = "#version 300 es\nvoid main(){gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0,1);}";
  function make(fs) {
    var p = gl.createProgram();[[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, fs]].forEach(function (s) { var sh = gl.createShader(s[0]); gl.shaderSource(sh, s[1]); gl.compileShader(sh); gl.attachShader(p, sh); p["s" + s[0]] = sh });
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error("shader: " + (gl.getShaderInfoLog(p["s" + gl.FRAGMENT_SHADER]) || gl.getProgramInfoLog(p)));
    var u = {}; p.u = function (n) { return n in u ? u[n] : (u[n] = gl.getUniformLocation(p, n)) }; return p;
  }
  function prog(i) { return progs[i] || (progs[i] = make(HEAD.replace("\n", "\n" + SRC[i][0]) + SRC[i][1] + "\n" + MAIN)) }
  var comp = make(COMP);
  self.size = function (w, h) {
    if (w === W && h === H) return; W = cv.width = w; H = cv.height = h;
    fbo.forEach(function (f) { gl.deleteTexture(f.t); gl.deleteFramebuffer(f.f) });
    fbo = [0, 1].map(function () { var t = gl.createTexture(), f = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.generateMipmap(gl.TEXTURE_2D);
      gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t: t, f: f } });
  };
  function draw(i, slot, t, p, look) {
    var pr = prog(i); gl.bindFramebuffer(gl.FRAMEBUFFER, fbo[slot].f); gl.viewport(0, 0, W, H); gl.useProgram(pr);
    gl.uniform2f(pr.u("uRes"), W, H); gl.uniform2f(pr.u("uLook"), look[0], look[1]); gl.uniform1f(pr.u("uT"), t); gl.uniform1f(pr.u("uP"), p); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindTexture(gl.TEXTURE_2D, fbo[slot].t); gl.generateMipmap(gl.TEXTURE_2D);
  }
  /* a: world, b: next world, x: 0..1 transition, kind: which transition */
  self.render = function (a, b, x, kind, t, pa, pb, look, fade) {
    gl.activeTexture(gl.TEXTURE0);
    if (x < 1) draw(a, 0, t, pa, look); if (x > 0) draw(b, 1, t, pb, look);
    if (x >= 1) { a = b; }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gl.useProgram(comp);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, fbo[x >= 1 ? 1 : 0].t); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, fbo[x > 0 ? 1 : 0].t);
    gl.uniform1i(comp.u("A"), 0); gl.uniform1i(comp.u("B"), 1); gl.uniform2f(comp.u("uRes"), W, H); gl.uniform1f(comp.u("uX"), x >= 1 ? 0 : x); gl.uniform1f(comp.u("uK"), kind); gl.uniform1f(comp.u("uT"), t); gl.uniform1f(comp.u("uIn"), fade == null ? 1 : fade);
    gl.drawArrays(gl.TRIANGLES, 0, 3); gl.activeTexture(gl.TEXTURE0);
  };
  self.warm = function (i) { if (i >= 0 && i < SRC.length) prog(i) };
  self.count = SRC.length;
  return self;
}
window.PHR_WORLDS = Worlds;
})();
