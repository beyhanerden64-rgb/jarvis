'use strict';
/* SATÜRN 53 — ARKA PLAN SAHNELERİ (özgün GLSL; dış dosya/ağ yok). Yalnız bir sahne seçilince yüklenir (açılışı yavaşlatmaz).
 * Her sahne: vec3 sahne(vec2 p) — p merkezli, kısa kenar = ±1. Hazır: T zaman, S ses/düşünme düzeyi 0–1, M imleç, R çözünürlük. */
window.jarvisSahneler = (() => {
  const ORTAK = `precision highp float;uniform vec2 R;uniform vec2 M;uniform float T;uniform float S;uniform float K;uniform float PICK;uniform vec4 BANDS;
#define TAU 6.2831853
float h1(float n){return fract(sin(n)*43758.5453);}
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec2 h22(vec2 p){float n=h2(p);return vec2(n,h2(p+n+7.1));}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*ns(p);p=rot(.6)*p*2.03+3.1;a*=.5;}return s;}
float seg(vec2 p,vec2 a,vec2 b){vec2 q=p-a,d=b-a;return length(q-d*clamp(dot(q,d)/max(dot(d,d),1e-5),0.,1.));}
vec3 pal(float t,vec3 a,vec3 b){return .5+.5*cos(TAU*(t+a)+b);}
vec3 yildiz(vec2 p,float o){vec3 c=vec3(0);for(int i=0;i<3;i++){float k=float(i);vec2 q=p*(7.+k*6.)*o+k*17.;vec2 g=floor(q),f=fract(q)-.5;vec2 r=h22(g);float b=step(.72,r.x);float d=length(f-(r-.5)*.7);float w=.6+.4*sin(T*(1.+r.y*3.)+r.x*40.);c+=b*w*(.0035/(d*d+.0012))*mix(vec3(.6,.8,1.),vec3(1.,.85,.65),r.y)*.35;}return c;}
`;
  const SON = `
void main(){vec2 p=(gl_FragCoord.xy*2.-R)/min(R.x,R.y);vec3 c=max(sahne(p),0.);if(PICK>.5){
 float lum=dot(c,vec3(.26,.56,.18)),v=max(c.r,max(c.g,c.b));
 vec3 tint= .54+.46*cos(vec3(0.,-2.0944,2.0944)+TAU*(PICK-1.)/8.+.34*min(v,1.));
 if(PICK>8.5)tint=PICK>9.5?mix(vec3(.12,1.,.93),vec3(1.,.13,.72),smoothstep(0.,1.,v)):vec3(.74,.87,1.);
 c=mix(c,mix(tint,vec3(1.),smoothstep(.63,2.45,v)*.84)*(.55*lum+.77*v),.91);
}
c=c/(1.+c*.35);c=pow(c,vec3(.92));vec2 u=gl_FragCoord.xy/R-.5;c*=1.-dot(u,u)*.9;c+=(h2(gl_FragCoord.xy+fract(T))-.5)*.012;gl_FragColor=vec4(c*K,1.);}`;
  const L = [
    { id: 'karadelik', ad: 'Kara Delik', soz: 'kara delik|olay ufku', kod: `
vec3 sahne(vec2 p){p*=rot(.28);vec3 ro=vec3(0.,.62,-4.6);vec3 rd=normalize(vec3(p*.62,1.35));rd.yz*=rot(.135);float a=T*.05+M.x*.25;ro.xz*=rot(a);rd.xz*=rot(a);vec3 c=vec3(0);vec3 q=ro;float al=1.;float mn=9.;
for(int i=0;i<70;i++){float r=length(q);mn=min(mn,r);if(r<.5){al=0.;break;}if(r>9.)break;float dt=.05+.075*r;vec3 ac=-q*(.72/(r*r*r*r+.05));rd=normalize(rd+ac*dt);vec3 n=q+rd*dt;if(q.y*n.y<0.){vec3 x=mix(q,n,q.y/(q.y-n.y));float d=length(x.xz);if(d>.85&&d<3.1){float an=atan(x.z,x.x);float sw=an+3.2/sqrt(d)-T*1.1/pow(d,1.5);float n1=fbm(vec2(cos(sw),sin(sw))*2.2*d+d*3.);float n2=ns(vec2(d*16.,sw*2.));float e=smoothstep(.85,1.05,d)*smoothstep(3.1,1.5,d);float dop=1.+.65*sin(an+a);vec3 k=mix(vec3(1.,.36,.08),vec3(1.,.9,.72),smoothstep(2.4,.95,d));float w=e*(.35+1.3*n1)*(.6+.6*n2);c+=al*k*w*dop*(1.35+S);al*=1.-clamp(w*.75,0.,.9);}}q=n;}
c+=al*yildiz(rd.xy*1.7+rd.z,1.)*smoothstep(.5,.9,mn);c+=vec3(1.,.72,.42)*.02/(abs(mn-.75)+.05)*al;return c;}` },
    { id: 'kuzey', ad: 'Kuzey Işıkları', soz: 'kuzey isiklari|aurora|kutup isiklari', kod: `
vec3 sahne(vec2 p){vec3 c=mix(vec3(.005,.012,.035),vec3(.01,.05,.09),smoothstep(1.2,-1.,p.y));c+=yildiz(p,1.)*.8;float y=p.y+.15;
for(int i=0;i<6;i++){float k=float(i);float x=p.x*(1.-.07*k);float b=-.25+.13*k+.2*sin(x*1.3+T*.13+k*1.7)+.13*sin(x*2.9-T*.2+k*2.3)+.1*(fbm(vec2(x*1.4+k*5.,T*.08))-.5);float h=y-b;float r=.45+.75*pow(ns(vec2(x*15.+k*9.+T*.35,T*.25)),2.)+.3*ns(vec2(x*46.,T*.6+k));float g=smoothstep(-.2,.07,h)*exp(-max(h,0.)*(2.3+k*.22));vec3 k1=mix(vec3(.1,1.,.55),vec3(.12,.75,1.),k/6.),k2=vec3(.75,.2,1.);c+=mix(k1,k2,smoothstep(.12,.85,h))*g*r*(.36+.25*S);}
float d=-.62+.2*fbm(vec2(p.x*1.9+4.,1.))+.07*fbm(vec2(p.x*7.,3.));float dg=smoothstep(.006,-.006,p.y-d);vec3 su=vec3(.004,.012,.02);su+=vec3(.05,.35,.24)*.35*smoothstep(-1.4,-.62,p.y)*(.5+.5*ns(vec2(p.x*3.,p.y*36.+T*.5)));c=mix(c,su,dg);return c;}` },
    { id: 'bulutsu', ad: 'Bulutsu', soz: 'bulutsu|nebula', kod: `
vec3 sahne(vec2 p){p+=M*.05;vec2 q=p*.95+vec2(T*.012,T*.007);vec2 a=vec2(fbm(q+T*.02),fbm(q+5.2));vec2 b=vec2(fbm(q+2.8*a+vec2(1.7,9.2)+T*.015),fbm(q+2.8*a+vec2(8.3,2.8)));float f=fbm(q+2.6*b);vec3 c=mix(vec3(.02,.01,.06),vec3(.12,.05,.34),f*1.5);c=mix(c,vec3(.95,.18,.5),clamp(dot(b,b)*.72-.18,0.,1.)*.8);c=mix(c,vec3(.1,.62,.95),smoothstep(.42,.9,a.y)*.75);c+=vec3(1.,.62,.3)*pow(max(f-.42,0.),2.)*4.5;c*=.35+f*1.5;float d=smoothstep(.38,.68,fbm(q*2.3+b*1.5+11.));c*=1.-.65*d;c+=yildiz(p+M*.03,1.)*(1.2-d);vec2 s=p-vec2(.35,.28);float g=.012/(dot(s,s)+.004);c+=vec3(.75,.88,1.)*g*(.4+.3*S);c+=vec3(.6,.8,1.)*(.0012/(abs(s.x)+.004)*exp(-abs(s.y)*5.)+.0012/(abs(s.y)+.004)*exp(-abs(s.x)*5.));return c;}` },
    { id: 'isikhizi', ad: 'Işık Hızı', soz: 'isik hizi|hiper uzay|yildiz gecidi|warp', kod: `
vec3 sahne(vec2 p){p-=M*.12;float r=length(p)+1e-3,a=atan(p.y,p.x);vec3 c=vec3(.01,.02,.07)/(.35+r*r*2.5);for(int i=0;i<4;i++){float k=float(i),n=70.+k*46.;float u=(a/TAU+.5)*n;float id=floor(u),fu=fract(u)-.5;float h=h1(id*1.37+k*91.7);float z=fract(h*7.3-T*(.16+.28*h1(id+k*13.))*(1.+S*.8));float d=.06/(z+.035);float len=.05+.5*(1.-z);float w=smoothstep(.5,.05,abs(fu))*step(.35,h);float o=smoothstep(d-len*d*.55,d,r)*smoothstep(d+.03,d,r);vec3 k1=mix(vec3(.35,.65,1.),vec3(1.,.9,1.),h1(id*3.1));k1=mix(k1,vec3(.7,.35,1.),step(.82,h1(id*5.7+k)));c+=k1*w*o*(1.-z)*1.5;}float t=fbm(vec2(a*2.+T*.15,1.4/r+T*1.1));c+=vec3(.12,.25,.75)*pow(t,2.6)*smoothstep(.05,.9,r)*.9;c+=vec3(.75,.88,1.)*.028/(r*r+.02);return c;}` },
    { id: 'neonsehir', ad: 'Neon Şehir', soz: 'neon sehir|siber sehir|siberpunk|cyberpunk|gelecek sehri', kod: `
vec3 sahne(vec2 p){float hz=-.38;vec2 o=p;float su=step(p.y,hz);if(su>.5){p.y=2.*hz-p.y;p.x+=.022*sin(o.y*70.+T*1.6)*(hz-o.y)*3.;}
vec3 c=mix(vec3(.5,.06,.38),vec3(.015,.012,.07),smoothstep(hz,.75,p.y));c+=vec3(.05,.35,.5)*exp(-pow((p.y-hz)*3.2,2.))*.7;vec2 m=p-vec2(.42,.52);float ay=length(m);c+=vec3(1.,.45,.7)*(smoothstep(.215,.205,ay)*(.55+.35*fbm(m*7.))+.018/(ay*ay+.05));
for(int i=0;i<5;i++){float k=float(i);float s=5.5-k*.75;float x=p.x*s+k*37.3+T*.014*(k+1.)+M.x*.08*k;float id=floor(x),f=fract(x);float h=(.2+.62*h1(id*1.71+k*7.))*(1.05-k*.13);float an=step(.62,h1(id*9.1+k))*step(abs(f-.5),.018)*.16;float gv=step(.06,f)*step(f,.94);float ust=hz+h;float b=step(p.y,ust)*gv+step(p.y,ust+an)*step(.001,an);b=min(b,1.);vec3 bc=mix(vec3(.13,.05,.2),vec3(.012,.012,.035),k/4.);vec2 w=vec2(f*8.,(p.y-hz)*(26.+k*7.));vec2 wi=floor(w),wf=fract(w);float on=step(.62,h2(wi+id*13.+k*3.+floor(T*.12+h1(id))));float wn=on*step(.22,wf.x)*step(wf.x,.8)*step(.25,wf.y)*step(wf.y,.75);vec3 wc=mix(vec3(1.,.72,.32),vec3(.2,.9,1.),step(.55,h1(id*3.3+k)));wc=mix(wc,vec3(1.,.2,.7),step(.86,h1(id*4.7)));bc+=wc*wn*(.25+.2*k)*step(p.y,ust-.015);bc+=wc*exp(-abs(p.y-ust)*85.)*.9*gv;float ta=step(.75,h1(id*6.3+k*2.));bc+=wc*ta*smoothstep(.09,.0,abs(f-.5))*step(hz+h*.35,p.y)*step(p.y,hz+h*.85)*(.55+.45*sin(T*3.+id))*.8;c=mix(c,bc,b);c+=vec3(.55,.08,.4)*.035*(1.-k/5.);}
for(int i=0;i<3;i++){float k=float(i);float y=.12+.17*k;float x=fract(p.x*.25+T*(.05+.02*k)*(mod(k,2.)*2.-1.)+k*.37)-.5;c+=mix(vec3(1.,.3,.2),vec3(.5,.95,1.),mod(k,2.))*.00055/(x*x*9.+pow(p.y-y,2.)+.00035);}
if(su>.5)c=c*vec3(.42,.5,.62)*(1.-smoothstep(0.,.9,hz-o.y)*.55);vec2 yg=o*rot(.09)*vec2(42.,2.6);yg.y+=T*7.;float yh=h2(vec2(floor(yg.x),floor(yg.y)));c+=vec3(.6,.75,1.)*step(.955,yh)*smoothstep(.5,.0,abs(fract(yg.x)-.5))*.12;return c*(1.+.3*S);}` },
    { id: 'retro', ad: 'Neon Gün Batımı', soz: 'retro|neon gun batimi|synthwave|neon izgara', kod: `
vec3 sahne(vec2 p){float hz=-.12;vec3 c;if(p.y>hz){float y=p.y-hz;c=mix(vec3(.95,.2,.45),vec3(.05,.01,.16),smoothstep(0.,.95,y));c+=yildiz(p,1.)*smoothstep(.25,.9,y);vec2 s=p-vec2(0.,.26);float d=length(s);float st=smoothstep(.0,.02,abs(fract((s.y-T*.02)*9.)-.5)-.5*clamp(.28-s.y*.95,0.,.85));st=mix(1.,st,step(s.y,.12));vec3 sc=mix(vec3(1.,.12,.55),vec3(1.,.86,.25),smoothstep(-.42,.42,s.y));c=mix(c,sc*1.25,smoothstep(.43,.425,d)*st);c+=vec3(1.,.3,.5)*.055/(d*d+.09);
float m=.0;for(int i=0;i<2;i++){float k=float(i);float e=.05+.23*pow(fbm(vec2(p.x*(2.1+k)+k*7.+20.,k)),1.6)*(1.+.8*smoothstep(.25,1.1,abs(p.x)));float g=smoothstep(.004,-.004,y-e);vec3 mc=mix(vec3(.16,.03,.26),vec3(.05,.01,.12),k);mc+=vec3(.2,.9,1.)*exp(-abs(y-e)*130.)*.75;c=mix(c,mc,g);}}
else{float y=hz-p.y;float z=.22/(y+.012);vec2 g=vec2(p.x*z*2.3+M.x*.2,z*1.6+T*(.55+.5*S));vec2 f=abs(fract(g)-.5);vec2 w=vec2(.02,.03)*(1.+z*.75);float l=max(smoothstep(.5-w.x,.5,f.x),smoothstep(.5-w.y,.5,f.y));vec3 a=vec3(.05,.01,.13);c=a+mix(vec3(1.,.15,.75),vec3(.2,.85,1.),smoothstep(0.,.9,y))*l*exp(-z*.13)*1.15;c+=vec3(1.,.35,.5)*exp(-y*13.)*.65;c+=vec3(1.,.5,.35)*exp(-p.x*p.x*9.)*exp(-y*2.4)*.32;}return c;}` },
    { id: 'halkali', ad: 'Halkalı Dev', soz: 'halkali dev|halkali gezegen|saturn|dev gezegen', kod: `
vec3 sahne(vec2 p){vec3 c=yildiz(p+M*.03,1.)+vec3(.05,.03,.1)*fbm(p*1.4+3.);p-=vec2(.12,.1);p*=rot(-.36)*1.;p-=M*.03;vec3 li=normalize(vec3(-.75,.42,.55));float rg=.56;float d=length(p);float tl=.27;vec2 q=vec2(p.x,p.y/tl);float rr=length(q);float on=step(p.y,0.);float gv=step(d,rg);
vec3 g=vec3(0);if(d<rg){vec3 n=vec3(p,sqrt(rg*rg-d*d))/rg;float la=n.y*.96+n.z*.27;float dg=fbm(vec2(la*3.+T*.01,atan(n.x,n.z)*2.4+T*.05))*.11;float b=sin((la+dg)*21.)*.5+.5;float b2=ns(vec2((la+dg)*17.,2.));g=mix(vec3(.72,.5,.3),vec3(1.,.87,.64),b*.6+b2*.4);g=mix(g,vec3(.58,.35,.24),smoothstep(.62,.95,b2)*.55);float f=max(dot(n,li),0.);g*=.03+1.2*f;float gl=abs(n.y*rg-.02-p.x*.05);g*=1.-.55*smoothstep(.06,.02,gl)*step(0.,p.y+.12);g+=vec3(.5,.7,1.)*pow(1.-n.z,3.)*.5*(f+.1);}
float e=smoothstep(.74,.76,rr)*smoothstep(1.42,1.39,rr);float bt=.35+.65*ns(vec2(rr*48.,1.));bt*=.6+.4*ns(vec2(rr*130.,5.));bt*=1.-.92*smoothstep(1.13,1.145,rr)*smoothstep(1.2,1.185,rr);float an=atan(q.y,q.x);float ta=.85+.25*step(.6,h2(vec2(floor(rr*90.),floor((an+T*.12/rr)*60.))));vec3 hc=mix(vec3(.95,.8,.58),vec3(.62,.68,.82),smoothstep(.8,1.4,rr))*bt*ta*1.05;float gs=smoothstep(0.,.1,abs(dot(p,vec2(li.y,-li.x)))-rg*.72);float ar=step(0.,dot(p,-li.xy));hc*=mix(1.,.08+.92*gs,ar*step(0.,p.y));
c=mix(c,g,gv);float gor=e*max(on,1.-gv);c=mix(c,hc,gor*.88);c+=vec3(.9,.65,.4)*.012/(abs(d-rg)+.05)*(1.-gv)*(.5+S);vec2 ay=p-vec2(-1.05*cos(T*.06),.33*sin(T*.06)+.42);float ad=length(ay);if(ad<.055){vec3 n=vec3(ay,sqrt(.003025-ad*ad))/.055;c=vec3(.75,.78,.85)*max(dot(n,li),.02)*(.7+.4*ns(ay*90.));}return c;}` },
    { id: 'dna', ad: 'DNA Sarmalı', soz: 'dna|dna sarmali|genom', kod: `
vec3 sahne(vec2 p){vec3 c=vec3(.004,.014,.035)+vec3(.0,.05,.09)*exp(-p.x*p.x*2.);for(int i=0;i<3;i++){float k=float(i);vec2 g=p*(5.+k*4.)+vec2(k*7.,-T*(.12+.06*k));vec2 id=floor(g),f=fract(g)-.5;vec2 r=h22(id);c+=vec3(.15,.6,.8)*.0016/(dot(f-(r-.5)*.8,f-(r-.5)*.8)+.004)*step(.7,r.x)*.5;}
for(int s=0;s<3;s++){float ks=float(s);float bx=ks<.5?0.:(ks<1.5?-1.05:1.05);float sc=ks<.5?1.:.52;float al=ks<.5?1.:.26;vec2 q=(p-vec2(bx,0.))*rot(.17-.1*ks);q/=sc;float fr=3.1;float ph=q.y*fr+T*(.65+.8*S)+ks*2.;float A=.38;float x1=A*sin(ph),x2=-x1;float z=cos(ph);float hy=(q.y*fr+T*0.)*1.9;float cy=(floor(q.y*5.2)+.5)/5.2;float ph2=cy*fr+T*(.65+.8*S)+ks*2.;float xa=A*sin(ph2),za=cos(ph2);float ry=abs(q.y-cy);float in1=step(abs(q.x),abs(xa));vec3 k1=mix(vec3(.1,.9,1.),vec3(1.,.3,.65),step(0.,q.x*sign(xa)));k1=mix(k1,vec3(.55,.4,1.),step(.5,h1(cy*77.)));c+=al*k1*in1*(.0011/(ry*ry+.00042))*.42*(.55+.45*abs(xa)/A);
float w=1./sqrt(1.+pow(A*fr*cos(ph),2.));float d1=abs(q.x-x1)*w,d2=abs(q.x-x2)*w;float b1=.55+.45*z,b2=.55-.45*z;c+=al*vec3(.1,.8,1.)*(.0034/(d1*d1+.0011))*b1*.5;c+=al*vec3(1.,.25,.6)*(.0034/(d2*d2+.0011))*b2*.5;float n1=length(vec2(q.x-xa,q.y-cy)),n2=length(vec2(q.x+xa,q.y-cy));c+=al*vec3(.75,1.,1.)*smoothstep(.042,.02,n1)*(.55+.45*za);c+=al*vec3(1.,.8,.92)*smoothstep(.042,.02,n2)*(.55-.45*za);}return c;}` },
    { id: 'noral', ad: 'Nöral Ağ', soz: 'noral ag|sinir agi|yapay zeka agi|beyin agi', kod: `
vec2 np(vec2 i){vec2 h=h22(i);return i+.5+.38*sin(T*(.25+h*.5)+h*TAU);}
vec3 sahne(vec2 p){vec3 c=mix(vec3(.004,.012,.04),vec3(.02,.01,.06),fbm(p+T*.02));for(int l=0;l<3;l++){float k=float(l);float z=fract(k/3.+T*.012);float s=mix(6.5,2.2,z);float fd=smoothstep(0.,.25,z)*smoothstep(1.,.72,z);vec2 q=(p+M*.08*z)*rot(k*1.3+T*.01)*s+k*23.;vec2 i=floor(q);vec2 a0=np(i);float m=0.,n=0.;vec3 pk=vec3(0);
for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=i+vec2(float(x),float(y));vec2 b=np(g);float d=length(q-b);float hb=h2(g+3.3);n+=(.010/(d*d+.004))*smoothstep(1.,.25,d)*(.5+.5*sin(T*1.5+hb*30.));float L=length(a0-b);if(L>.01){float e=seg(q,a0,b);float v=smoothstep(1.5,.45,L);float ln=smoothstep(.035,.0,e)*v;m+=ln*.42;float t=fract(T*(.22+.5*S)+h2(g+i)*5.);float pd=length(q-mix(a0,b,t));pk+=mix(vec3(.2,1.,.9),vec3(1.,.4,.9),h2(g+i+9.))*v*smoothstep(.9,.2,pd)*.0055/(pd*pd+.0016);}}
vec2 r1=np(i+vec2(1,0)),r2=np(i+vec2(0,1)),r3=np(i-vec2(1,0)),r4=np(i-vec2(0,1));m+=.42*(smoothstep(.035,0.,seg(q,r1,r2))*smoothstep(1.5,.45,length(r1-r2))+smoothstep(.035,0.,seg(q,r2,r3))*smoothstep(1.5,.45,length(r2-r3))+smoothstep(.035,0.,seg(q,r3,r4))*smoothstep(1.5,.45,length(r3-r4))+smoothstep(.035,0.,seg(q,r4,r1))*smoothstep(1.5,.45,length(r4-r1)));
vec3 kr=mix(vec3(.15,.55,1.),vec3(.55,.3,1.),k/2.);c+=fd*(kr*m+mix(vec3(.4,.9,1.),kr,.4)*n*.55+pk*.7);}return c;}` },
    { id: 'petek', ad: 'Hologram Petek', soz: 'petek|hologram petek|altigen|hexagon', kod: `
vec4 hx(vec2 p){vec2 r=vec2(1.,1.7320508),h=r*.5;vec2 a=mod(p,r)-h,b=mod(p-h,r)-h;vec2 g=dot(a,a)<dot(b,b)?a:b;return vec4(g,p-g);}
float hd(vec2 p){p=abs(p);return max(dot(p,vec2(.5,.8660254)),p.x);}
vec3 sahne(vec2 p){p+=M*.05;vec2 q=p;float pr=1.+.28*p.y;q/=pr;vec4 h=hx(q*5.2+vec2(T*.05,0.));float d=hd(h.xy);float r=h2(floor(h.zw*3.1)+.5);float l=length(h.zw/5.2);float w=sin(l*6.-T*1.7)*.5+.5;float w2=pow(max(sin(l*2.6-T*.9+r*.6),0.),7.);float ac=smoothstep(.62,1.,sin(T*(.35+r*.7)+r*60.));vec3 k=mix(vec3(.05,.65,1.),vec3(.2,1.,.75),r);k=mix(k,vec3(1.,.5,.15),step(.93,r));vec3 c=vec3(.004,.014,.028);c+=k*smoothstep(.45,.5,d)*(.14+.6*w2+.5*ac+.14*w);c+=k*exp(-abs(d-.42)*46.)*(.08+.55*ac);c+=k*(.5-d)*(.05+.34*w2+.38*ac);c+=k*.0028/(pow(abs(d-.46),2.)+.004)*w2*.35;float ic=hd(h.xy*rot(T*.4*(r-.5)*4.));c+=k*smoothstep(.012,.0,abs(ic-.2))*ac*.9;float n=step(.5,h2(floor(h.xy*22.)+floor(h.zw*3.)+floor(T*3.)));c+=k*n*step(ic,.15)*ac*.28;c+=vec3(.1,.5,.8)*.03/(dot(p,p)+.12)*(1.+2.*S);return c;}` },
    { id: 'reaktor', ad: 'Enerji Reaktörü', soz: 'reaktor|enerji reaktoru|enerji cekirdegi|hud', kod: `
vec3 sahne(vec2 p){p+=M*.03;float r=length(p),a=atan(p.y,p.x);vec3 c=vec3(.004,.012,.024)+vec3(.0,.05,.08)*exp(-r*1.6);
for(int i=0;i<9;i++){float k=float(i);float rr=.24+k*.115;float sp=(mod(k,2.)*2.-1.)*(.35-.025*k)*(1.+S);float an=a+T*sp;float n=floor(3.+k*2.6);float s=fract(an/TAU*n);float h=h1(floor(an/TAU*n)+k*17.);float kal=.010+.018*step(.55,h1(k*3.7));float o=smoothstep(kal,kal*.45,abs(r-rr));float sg=step(.12,s)*step(s,.55+.4*h);vec3 kc=mix(vec3(.1,.8,1.),vec3(1.,.62,.18),step(.8,h1(k*7.1+1.)));c+=kc*o*sg*(.35+.55*h);c+=kc*.0006/(pow(r-rr,2.)+.0009)*.35*sg;float tk=smoothstep(.012,.004,abs(r-rr-.045))*step(.8,fract(an/TAU*(60.+k*24.)));c+=kc*tk*.4;}
float ne=0.;for(int i=0;i<5;i++){float k=float(i);float an=a*1.+k*TAU/5.+T*.3;float y=sin(an*1.+fbm(vec2(r*7.-T*2.5,k*4.))*3.2);ne+=.0022/(abs(y)*r+.006)*smoothstep(.27,.05,r);}c+=vec3(.45,.9,1.)*ne*(.8+1.6*S);float cr=.105+.012*sin(T*2.)+.03*S;c+=vec3(.6,.95,1.)*(smoothstep(cr,cr*.4,r)*1.2+.012/(r*r+.012));float sw=mod(a-T*.8,TAU);c+=vec3(.1,.75,1.)*exp(-sw*2.4)*.14*step(.24,r)*step(r,1.3);vec2 g=abs(fract(p*7.)-.5);c+=vec3(.05,.35,.5)*smoothstep(.48,.5,max(g.x,g.y))*.13*smoothstep(.3,1.3,r);return c;}` },
    { id: 'zamantuneli', ad: 'Zaman Tüneli', soz: 'zaman tuneli|solucan deligi|tunel', kod: `
vec3 sahne(vec2 p){p+=.16*vec2(sin(T*.31),cos(T*.23))-M*.1;float r=pow(pow(abs(p.x),5.)+pow(abs(p.y),5.),.2)+1e-3;r=mix(r,length(p)+1e-3,.72);float a=atan(p.y,p.x)/TAU;float z=.42/r;float v=T*(.55+.8*S);vec2 u=vec2((a+z*.055+T*.012)*18.,z*3.1+v*1.6);vec2 id=vec2(mod(floor(u.x),18.),floor(u.y)),f=fract(u);float h=h2(id+.5);float kn=max(smoothstep(.42,.5,abs(f.x-.5)),smoothstep(.42,.5,abs(f.y-.5)));vec3 kc=pal(id.y*.035+.55,vec3(.0,.18,.38),vec3(0.));kc=mix(kc,vec3(.15,.75,1.),.45);float fg=exp(-z*.24);vec3 c=vec3(.008,.01,.03);c+=kc*kn*.5*fg;c+=kc*step(.78,h)*(1.-kn)*(.35+.4*sin(T*2.4+h*50.))*fg;float dv=step(.5,h)*step(h,.62)*step(.3,f.y)*step(f.y,.36);c+=vec3(1.,.8,.5)*dv*fg;float hk=pow(max(1.-abs(fract(z*.62+v*.32)-.5)*2.,0.),26.);c+=mix(vec3(1.,.35,.75),kc,.4)*hk*1.35*fg;c+=vec3(.6,.82,1.)*.016/(r*r+.008);c*=smoothstep(0.,.12,r)+.9;return c;}` },
    { id: 'dijitalyagmur', ad: 'Dijital Yağmur', soz: 'dijital yagmur|kod yagmuru|matris|matrix', kod: `
float gly(vec2 f,float s){vec2 g=floor(f*vec2(4.,5.));if(f.x<0.||f.y<0.||f.x>1.||f.y>1.)return 0.;float o=step(.44,h2(vec2(g.x>1.5?3.-g.x:g.x,g.y)+s*7.7));vec2 k=abs(fract(f*vec2(4.,5.))-.5);return o*smoothstep(.5,.36,max(k.x,k.y));}
vec3 sahne(vec2 p){vec3 c=vec3(.0,.012,.012)+vec3(0.,.03,.03)*fbm(p*2.+T*.05);for(int l=0;l<3;l++){float k=float(l);float s=11.+k*7.;vec2 q=(p+M*.05/(k+1.))*s;q.y*=.78;float col=floor(q.x);float h=h1(col*1.7+k*31.);float sp=(2.2+5.*h)*(1.-.18*k)*(1.+.6*S);float len=9.+16.*h1(col*3.1+k);float y=q.y+T*sp+h*90.;float bas=mod(y,len+7.);vec2 cl=vec2(col,floor(q.y));float hy=mod(cl.y+floor(T*sp+h*90.),len+7.);float ku=fract(T*sp+h*90.);float t=1.-hy/len;t=max(t,0.);float iz=step(hy,len)*pow(max(0.,1.-hy/len),1.5);vec2 f=vec2((fract(q.x)-.12)/.76,(fract(q.y)-.08)/.84);float g=gly(f,floor(h2(cl)*90.+floor(T*(1.+5.*h2(cl+3.)))));float bs=step(hy,.99);vec3 kc=mix(vec3(.05,.95,.62),vec3(.1,.7,1.),step(.7,h1(col*5.3+k)));float pr=1./(1.+k*.75);c+=g*(kc*iz+vec3(.8,1.,.95)*bs)*pr*1.15;c+=kc*iz*.035*pr;}return c;}` },
    { id: 'derinokyanus', ad: 'Derin Okyanus', soz: 'derin okyanus|okyanus|deniz alti|biyoluminesans', kod: `
vec3 sahne(vec2 p){vec3 c=mix(vec3(.0,.008,.03),vec3(.01,.2,.3),smoothstep(-1.1,1.3,p.y));float is=0.;for(int i=0;i<4;i++){float k=float(i);float a=(p.x-.25+.1*k)/(2.1-p.y);is+=pow(ns(vec2(a*(9.+k*5.)+T*.07*(k-1.5),T*.12+k*5.)),3.);}c+=vec3(.12,.6,.7)*is*.42*smoothstep(-.7,1.2,p.y);
for(int i=0;i<6;i++){float k=float(i);float h=h1(k*7.3+2.);vec2 q=p-vec2(1.35*sin(T*.035*(1.+h)+k*2.1),mod(T*.035*(.6+h)+h*2.6+k*.41,2.8)-1.4);float sc=.11+.12*h;q/=sc;q*=rot(.25*sin(T*.3+k));float pu=1.+.13*sin(T*1.7+k*2.);float r=length(q*vec2(1./pu,1.25*pu));vec3 kc=mix(vec3(.2,.85,1.),vec3(1.,.35,.85),step(.5,h1(k*3.9)));kc=mix(kc,vec3(.5,.45,1.),step(.75,h1(k*8.3)));float up=smoothstep(-.12,.04,q.y);float kb=smoothstep(1.,.9,r)*up;c+=kc*kb*(.1+.75*pow(min(r,1.),4.))*.85;c+=kc*kb*exp(-dot(q-vec2(0.,.25),q-vec2(0.,.25))*7.)*.8;c+=kc*.03/(r*r+.25);for(int j=0;j<5;j++){float m=float(j)-2.;float xx=m*.3*pu+.16*sin(q.y*2.6+T*1.5+m*1.3+k)*(-q.y);float al=step(q.y,.02)*smoothstep(-3.1,-.1,q.y);c+=kc*al*.0045/(pow(q.x-xx,2.)+.0042)*.3;}}
for(int i=0;i<3;i++){float k=float(i);vec2 g=p*(4.+k*4.)+vec2(sin(T*.1+k)*.6,-T*(.09+.05*k));vec2 id=floor(g),f=fract(g)-.5;vec2 r=h22(id+k*9.);float d=length(f-(r-.5)*.7);c+=vec3(.3,.95,.9)*step(.66,r.y)*(.0011/(d*d+.0016))*(.4+.6*sin(T*(.8+r.x*2.)+r.x*20.))*.6;}float kd=-.98+.16*fbm(vec2(p.x*1.8,2.));c=mix(c,vec3(.0,.012,.02)+vec3(.0,.1,.1)*exp(-abs(p.y-kd)*16.)*.5,smoothstep(.01,-.02,p.y-kd));return c*(1.+.4*S);}` },
    { id: 'kristal', ad: 'Kristal Evren', soz: 'kristal|kristal evren|kaleydoskop|fraktal', kod: `
vec3 sahne(vec2 p){p*=.92;p*=rot(T*.025);float a=atan(p.y,p.x),r=length(p);float n=TAU/8.;a=abs(mod(a,n)-n*.5);vec2 q=vec2(cos(a),sin(a))*r;vec3 c=vec3(0);vec2 z=q*1.05-vec2(.12*sin(T*.07),0.);float s=1.;for(int i=0;i<7;i++){float k=float(i);z=abs(z)-vec2(.36+.05*sin(T*.09),.19+.05*cos(T*.11));z*=rot(.62+.12*sin(T*.05));z*=1.32;s*=1.32;float d=abs(z.x)/s;float e=abs(z.y)/s;vec3 kc=pal(k*.09+r*.28-T*.025,vec3(.55,.68,.82),vec3(0.));c+=kc*(.0042/(d+.0016)+.0022/(e+.0016))*exp(-k*.05)*(.65+.35*sin(T*.5+k*1.3));c+=kc*.05*exp(-length(z)*1.6);}c=pow(c*(1.15+.5*S),vec3(1.12));c+=vec3(.35,.5,1.)*.012/(r*r+.03);c*=smoothstep(2.4,.3,r)*.7+.3;c+=vec3(.02,.012,.06);return c;}` },
    { id: 'gunes', ad: 'Güneş Fırtınası', soz: 'gunes|gunes firtinasi|yildiz yuzeyi', kod: `
vec3 sahne(vec2 p){vec2 q=p-vec2(-.42,-.62);float r=length(q),a=atan(q.y,q.x);float R0=.98;vec3 c=yildiz(p,1.)*smoothstep(R0,R0+.5,r);if(r<R0){vec3 n=vec3(q,sqrt(R0*R0-r*r))/R0;vec2 u=vec2(atan(n.x,n.z),asin(clamp(n.y,-1.,1.)))*2.6;u.x+=T*.02;vec2 w=vec2(fbm(u*2.+T*.05),fbm(u*2.+7.-T*.04));float f=fbm(u*3.2+w*2.3);float g=1.-abs(2.*ns(u*13.+w*4.+T*.15)-1.);float sp=smoothstep(.32,.2,fbm(u*1.5+20.));float e=f*.95+g*.23;c=mix(vec3(.45,.04,.0),vec3(1.,.38,.04),smoothstep(.2,.62,e));c=mix(c,vec3(1.,.86,.45),smoothstep(.58,.95,e));c*=1.-.75*sp;c*=.5+.65*n.z;c+=vec3(1.,.45,.1)*pow(1.-n.z,2.6)*1.2;}
else{float d=r-R0;float al=fbm(vec2(a*5.,d*3.5-T*.16))*.7+fbm(vec2(a*13.+3.,d*6.-T*.3))*.3;c+=vec3(1.,.42,.1)*(.075/(d+.075))*(.45+.9*al);c+=vec3(1.,.6,.25)*exp(-d*22.)*.8;c+=vec3(1.,.4,.12)*pow(al,3.)*exp(-d*2.2)*1.6;}
for(int i=0;i<3;i++){float k=float(i);float ak=.55+k*.42;vec2 o=vec2(cos(ak),sin(ak))*R0;vec2 m=(q-o)*rot(ak-1.5708);float R1=.11+.045*k+.012*sin(T*.4+k);float d=abs(length(m*vec2(1.,.72))-R1+.012*(fbm(vec2(atan(m.y,m.x)*3.+T*.4,k))-.5));c+=vec3(1.,.5,.16)*(.0022/(d*d*9.+.0018))*step(R0-.03,r)*(.34+.4*S);}return c;}` },
    { id: 'kuantum', ad: 'Kuantum Alanı', soz: 'kuantum|kuantum alani|parcacik denizi', kod: `
vec3 sahne(vec2 p){vec3 c=mix(vec3(.01,.008,.04),vec3(.002,.02,.05),p.y*.5+.5);float hz=.32;float bt=0.;for(int i=0;i<26;i++){float k=float(i);float z=1.+k*.32;float w=k/26.;float x=p.x*z*1.15+M.x*.3;float yy=.34*sin(x*.9+T*.5+k*.21)+.2*sin(x*2.1-T*.65+k*.33)+.14*sin(k*.5-T*.8);yy*=1.+.7*S;float sy=hz-(1.25-yy*.75)/z*1.02;float gx=x*5.5;float ix=floor(gx)+.5;float px=(ix/5.5-M.x*.3)/(z*1.15);float x2=ix/5.5;float y2=.34*sin(x2*.9+T*.5+k*.21)+.2*sin(x2*2.1-T*.65+k*.33)+.14*sin(k*.5-T*.8);y2*=1.+.7*S;float s2=hz-(1.25-y2*.75)/z*1.02;float d=length(p-vec2(px,s2));float bo=.013/z+.0022;vec3 kc=mix(vec3(.1,.95,1.),vec3(.95,.25,1.),clamp(.5+y2*1.3,0.,1.));float f=1.-w*.72;c+=kc*(smoothstep(bo,bo*.25,d)*1.3+.00009/(d*d+.00007)*.4)*f;c+=kc*smoothstep(.0045,.0,abs(p.y-sy))*.13*f;}
c+=yildiz(p,1.)*smoothstep(.2,.8,p.y)*.8;c+=vec3(.35,.25,.95)*exp(-pow((p.y-hz+.1)*5.,2.))*.22;vec2 o=p-vec2(0.,.62);float r=length(o);for(int i=0;i<3;i++){float k=float(i);vec2 e=o*rot(k*1.0472+T*.12);float d=abs(length(e*vec2(1.,2.9))-.27);c+=vec3(.3,.8,1.)*.0011/(d*d*5.+.0009)*.22;float t=T*(1.1+.2*k)+k*2.;vec2 el=vec2(cos(t),sin(t)/2.9)*.27;c+=vec3(1.,.95,.8)*.0006/(dot(e-el,e-el)+.0004);}c+=vec3(1.,.6,.9)*.003/(r*r+.003)*.7;return c;}` },
    { id: 'tutulma', ad: 'Mavi Tutulma', soz: 'mavi tutulma|tutulma', kod: `
vec3 sahne(vec2 p){
 vec2 q=p-M*.045-vec2(.09*sin(T*.08),.04); float r=length(q),a=atan(q.y,q.x),d=r-.58;
 vec2 dir=q/max(r,.0001); float x=fbm(dir*6.+vec2(T*.1)+d*4.),y=ns(dir*31.-T*.2);
 vec3 b=vec3(.065,.34,1.),c=vec3(.003,.008,.03)+yildiz(p,1.3)*.53+vec3(.05,.054,.16)*fbm(p*2.+.02*T);
 float e=exp(-abs(d)*(7.+10.*x)); c+=b*(e*(.6+1.3*x+.4*y)+exp(-abs(d)*2.8)*.19);
 c=mix(vec3(.007,.012,.041)+b*.065*pow(min(r/.58,1.),6.),c,smoothstep(-.002,.002,d));
 c+=vec3(.36,.86,1.)*.0016/(d*d*46.+.0009);
 vec2 l=vec2(cos(T*.14),sin(T*.14))*.58;vec2 h=q-l;
 c+=vec3(.65,.9,1.)*(.012/(dot(h,h)+.002)+exp(-abs(h.y)*270.-abs(h.x)*2.6)*.84)*(1.+S);
 return c;}` },
    { id: 'krom', ad: 'Sıvı Krom', soz: 'sivi krom|krom|akiskan metal', kod: `
vec3 sahne(vec2 p){
 vec2 v=p*.92+M*.08;v*=rot(.42);
 for(int i=1;i<=5;i++){float j=float(i);v+=.43/j*vec2(sin(j*v.y*2.+T*.29+j),cos(j*v.x*1.8-T*.18));}
 float a=sin(v.x*2.6-v.y*1.7+sin(2.8*v.y-T*.18)),b=abs(a);
 vec3 c=mix(vec3(.014,.029,.08),vec3(.24,.12,.4),.45+.45*cos(v.y*6.));
 c+=vec3(.52,.76,1.)*(.9*exp(-b*8.)+.45*pow(b,9.));
 c+=vec3(.92,.95,1.)*exp(-abs(a-.18)*46.)+vec3(.01,.55,.88)*exp(-abs(a+.1)*16.);
 c+=vec3(1.,.27,.08)*.74*exp(-abs(a-.58)*38.);
 return c*(.65+.35*cos(3.3*v.x+v.y+T*.2)+.13*S);}` },
    { id: 'atlas', ad: 'Kızıl Atlas', soz: 'kizil atlas|kizil harita|topografya', kod: `
vec3 sahne(vec2 p){
 vec2 v=(p+.04*M)*rot(.23);float z=fbm(v*1.45+vec2(T*.055,0.))+.12*sin(2.9*v.x+T*.23+v.y*1.4);
 float h=z*19.;float dist=abs(fract(h)-.5),major=abs(fract((h-.5)/5.+.5)-.5);
 float scan=abs(fract(z-T*.043)-.5);
 vec3 c=vec3(.048,.005,.019)+vec3(.21,.016,.03)*z;
 c+=vec3(1.,.065,.094)*(.4*exp(-dist*32.)+.8*exp(-major*110.)+.09*exp(-dist*5.));
 c+=vec3(1.,.46,.13)*exp(-scan*43.)*(.21+exp(-dist*9.)*2.)*(1.+S);
 vec2 g=abs(fract(v*4.)-.5);c+=vec3(1.,.48,.22)*(.04*exp(-min(g.x,g.y)*75.)+.59*exp(-min(g.x,g.y)*150.)*step(max(g.x,g.y),.06));
 return c;}` },
    { id: 'lif', ad: 'Foton İpeği', soz: 'foton ipegi|foton|isik lifleri', kod: `
vec3 sahne(vec2 p){
 p*=rot(-.21);vec3 c=vec3(.024,.01,.055);float x=p.x+M.x*.14;
 for(int i=0;i<27;i++){
 float k=float(i)/26.,w=k-.5;
 float y=.36*sin(2.1*x+T*.31+3.*w)+w*(.72+.32*cos(x*2.-T*.3))+.16*cos(3.3*x-T*.17+5.*w)+M.y*.05;
 float d=abs(p.y-y),a=.5+.5*sin(2.*x-1.4*T+6.*k);
 vec3 col=mix(vec3(.04,.76,1.),vec3(.68,.095,1.),smoothstep(.04,.65,k));
 col=mix(col,vec3(1.,.37,.12),smoothstep(.64,.98,k));
 c+=col*(.56*exp(-d*210.)+.034*exp(-d*17.))*(.44+.76*a+.27*S);
 }
 return c+.3*yildiz(p,1.4);}` },
    { id: 'cekirdek', ad: 'Plazma Simidi', soz: 'plazma simidi|plazma|manyetik halka', kod: `
vec3 sahne(vec2 p){
 vec3 c=vec3(.002,.023,.039)+.35*yildiz(p,1.);
 vec2 q=(p-M*.055)*rot(.44+.1*sin(T*.22));q.y*=1.22;
 float a=atan(q.y,q.x),r=length(q),d=r-.58;
 c+=vec3(.0,.34,.26)*exp(-abs(d)*4.);
 for(int j=0;j<9;j++){float k=float(j)*TAU/9.;
 float phi=5.*a+T*.5+k+.5*sin(3.*a-.25*T);
 float b=d-.163*cos(phi),v=.5+.5*sin(phi);
 float pulse=pow(.5+.5*cos(a*3.-T*.85+k),7.);
 c+=mix(vec3(.015,.36,.68),vec3(.08,1.,.69),v)*(.2+.85*v)*(.03/(abs(b)*12.+.026)+.12*exp(-abs(b)*30.))*(.65+.74*pulse+.32*S);
 }
 c+=vec3(.12,.8,.78)*.09*exp(-4.*r);
 return c;}` },
    { id: 'devre', ad: 'Altın Devre', soz: 'altin devre|altin cip|devre karti', kod: `
vec3 sahne(vec2 p){
 vec2 q=abs((p+M*.035)*rot(.785398));q=vec2(max(q.x,q.y),min(q.x,q.y));
 float tile=floor(q.y*21.),off=h1(tile+22.),x=q.x,y=abs(fract(q.y*21.)-.5)/21.;
 float st=.345+floor(off*4.)*.021;
 float l=step(st,x)*step(q.y+.016,x);
 float sig=abs(fract(x*.75-T*(.15+.19*off)+off*9.)-.5);
 vec3 gold=vec3(1.,.52,.08),c=vec3(.034,.014,.009)+gold*.065*ns(p*11.);
 c+=l*gold*(.011/(y*31.+.052)+exp(-y*365.)*(.16+2.3*exp(-sig*24.)));
 c+=gold*.62*exp(-abs(length(vec2(x-st,y))-.009)*390.);
 float f=abs(fract(x*36.)-.5);c+=gold*step(.25,x)*step(x,.35)*exp(-f*19.);
 c+=gold*exp(-abs(x-.238)*170.)*.83;
 if(x<.225){vec2 v=fract(p*46.)-.5;float a=h2(floor(p*46.));c+=gold*step(max(abs(v.x),abs(v.y)),.37)*(.3+.29*cos(a*12.+T*.9)+S*.31);}
 return c+gold*.017/(dot(p,p)+.05);}` },
    { id: 'gecit', ad: 'Mor Geçit', soz: 'mor gecit|prizma gecidi|neon koridor', kod: `
vec3 sahne(vec2 p){
 vec2 q=p-.1*M; float a=atan(q.y,q.x),r=length(q);float n=TAU/6.;
 float z=1./(.035+r*cos(mod(a+.5*n,n)-n*.5)); float m=z*.87+T*.28;
 float d=abs(fract(m)-.5),edge=abs(fract(a/n)-.5);
 float k=floor(m);
 vec3 tint=mix(vec3(.24,.1,1.),vec3(1.,.06,.54),.5+.5*cos(k*.88));
 vec3 c=vec3(.028,.012,.072)+tint*(.18*exp(-d*8.)+1.43*exp(-d*87.)+.46*exp(-edge*86.));
 c+=vec3(.15,.62,1.)*exp(-abs(edge-.05)*150.)*step(.25,h1(k));
 c*=smoothstep(.06,.52,r);
 return c+vec3(.51,.21,1.)*.013/(r*r+.012)*(1.+S);}` },
    { id: 'vadi', ad: 'Zümrüt Vadi', soz: 'zumrut vadi|zumrut|sayisal vadi', kod: `
vec3 sahne(vec2 p){
 vec2 q=p+.055*M;float x=q.x;float h=.02;
 vec3 c=mix(vec3(.002,.022,.052),vec3(.07,.58,.48),exp(-abs(q.y-h)*2.5))+.33*yildiz(p,1.25);
 vec2 moon=q-vec2(.28,.29);float r=length(moon);
 c+=vec3(.41,1.,.7)*(.55*exp(-r*6.)+(1.-smoothstep(.209,.213,r))*.87);
 c+=vec3(.37,.82,.44)*exp(-abs(r-.251)*380.)*.39;
 for(int i=0;i<7;i++){float j=float(i);float u=x*(1.05+j*.16)+T*(.014+j*.004)+27.*j;
 float y=.14-j*.132+.51*(fbm(vec2(u,4.+j))-.5)+.07*sin(3.*x+j);
 float b=q.y-y;
 vec3 terrain=mix(vec3(.031,.29,.229),vec3(.003,.016,.044),j/6.);
 c=mix(terrain*(.52+.48*exp(min(b,0.)*13.)),c,smoothstep(-.008,.002,b));
 c+=vec3(.08,.91,.61)*(.44+.3*S)*exp(-abs(b)*230.);
 }
 return c;}` },
    { id: 'pusula', ad: 'Yıldız Pusulası', soz: 'yildiz pusulasi|pusula|yorunge saati', kod: `
vec3 sahne(vec2 p){
 vec2 q=p-.055*M; float r=length(q),a=atan(q.y,q.x);
 vec3 c=vec3(.03,.011,.043)+yildiz(p,1.22)*.78;
 vec3 gold=vec3(1.,.57,.34);
 for(int i=0;i<6;i++){float j=float(i);float rad=.23+j*.119;
 float b=a+T*(.048+j*.01)*cos(j*3.14)+j*1.1;
 float d=abs(r-rad);
 float ticks=abs(fract(b/TAU*(36.+j*12.))-.5);
 c+=gold*(.46*exp(-d*295.)+exp(-ticks*23.)*step(d,.018)*.56);
 c+=gold*exp(-abs(d-.031)*420.)*.56*smoothstep(.76,.82,sin(b*3.));
 vec2 m=q-rad*vec2(cos(-b+a),sin(-b+a));c+=mix(gold,vec3(.71,.84,1.),j/5.)*.0013/(dot(m,m)+.00048);
 }
 vec2 k=abs(q*rot(-T*.15));float iris=abs(r-.125);
 c+=gold*(.01/(r*r+.018)+exp(-iris*160.)+.28*exp(-min(k.x,k.y)*250.-r*2.))*(1.+S);
 return c;}` },
    { id: 'dalga', ad: 'Kutupsal Dalga', soz: 'kutupsal dalga|ses halkalari|spektrum', kod: `
vec3 sahne(vec2 p){
 vec2 q=p-M*.05; float r=length(q),a=atan(q.y,q.x);
 vec3 c=vec3(.017,.018,.049); float an=floor(a/TAU*160.)+.5;
 float u=an/160.*TAU,w=.5+.25*sin(u*7.-T*.48)+.16*cos(u*13.+T*.69)+.09*sin(u*29.+T*.9);
 float e=abs(fract(a/TAU*160.)-.5);
 float l=.32+.29*w+.125*S, d=abs(r-l);
 vec3 col=.5+.48*cos(u+vec3(.1,2.1,4.2)+T*.17);
 c+=col*(.18*exp(-d*5.)+exp(-d*165.)+step(e,.26)*step(d,.038+.215*w*w)*(.29+.55*w)*(.5+.5*smoothstep(.15,.26,abs(fract(r*55.)-.5))));
 c+=col*(exp(-abs(r-.24)*300.)+.42*exp(-abs(r-.88)*260.));
 c+=vec3(.15,.18,.64)*exp(-r*4.)+.33*yildiz(p,1.2);
 return c;}` },
    {id:'yuzuk',ad:'Kehribar Satürn',soz:'kehribar saturn|kehribar gezegen',kod:`
vec3 sahne(vec2 p){
 vec2 uv=rot(.32+.045*sin(T*.17))*(p+M*.055);
 vec3 ro=vec3(uv,3.),rd=vec3(0.,0.,-1.);
 vec3 light=normalize(vec3(-.9,.62,.28));
 vec3 pole=normalize(vec3(0.,1.,.31+.09*cos(.16*T)));
 float R0=.46, d=dot(uv,uv), a=R0*R0-d, dist=length(uv);
 vec3 c=vec3(.007,.016,.043)+.31*yildiz(p,1.)+vec3(.24,.11,.04)*exp(-abs(dist-R0)*16.);
 float z=sqrt(max(0.,a));
 if(a>=0.){
  vec3 pos=vec3(uv,z),n=pos/R0;
  float lat=dot(n,pole);
  float arc=atan(n.x,n.z)+T*.085;
  float flow=lat*33.+.19*sin(arc*7.+lat*20.)+.06*sin(arc*37.+lat*54.);
  vec3 albedo=mix(vec3(.48,.215,.12),vec3(1.45,.98,.53),.58+.22*sin(flow)+.08*sin(flow*4.)+.08*sin(flow*13.));
  float shade=max(0.,dot(light,n));
  float u=-dot(pos,pole)/dot(light,pole);float sh=length(pos+light*u);
  if(u>0.&&sh>.59&&sh<1.04)shade*=.55;
  c=albedo*(.045+shade)+vec3(.38,.47,.75)*pow(1.-n.z,3.)*(.15+shade);
 }
 vec3 q=ro-rd*dot(ro,pole)/dot(rd,pole);
 float r=length(q);
 if(r>.58&&r<1.07&&(a<0.||q.z>z)){
  float sig=smoothstep(.58,.62,r)*(1.-smoothstep(.99,1.07,r));
  sig*=1.-.96*exp(-pow(abs(r-.858)*110.,2.));
  float f=.5+.18*sin(179.*r)+.13*sin(441.*r)+.11*sin(51.*r);
  float t=max(0.,-dot(q,light));float shadow=smoothstep(.43,.47,length(q+light*t));
  float ang=atan(q.z,q.x)-T*(.33/pow(r,1.5));
  vec3 gold=mix(vec3(1.48,.85,.38),vec3(.65,.92,1.22),smoothstep(.79,.96,r));
  c=mix(c,gold*f*(.18+.92*shadow+.72*S+.15*cos(ang*3.+r*14.)),sig*.93);
 }
 vec2 moon=vec2(1.14*cos(.32*T),.37*sin(.32*T));
 c+=vec3(.72,.86,1.)*.00052/(.00031+dot(uv-moon,uv-moon));
 return c;
}`},
    {id:'akinti',ad:'Prizma Akıntısı',soz:'prizma akintisi|neon akinti',kod:`
vec3 sahne(vec2 p){
 vec2 uv=rot(.45)*(p+.04*M);
 vec3 c=vec3(.008,.01,.04);
 for(int i=0;i<13;i++){
  float j=float(i),shift=j*.18+T*.26;
  float h=uv.y+.44*sin(uv.x*1.75+shift)+.17*cos(uv.x*3.1-shift*1.8)+(j-6.)*.032;
  vec3 ink=.56+.44*cos(vec3(.1,2.3,4.4)+j*.17+uv.x*1.33+T*.18);
  c+=ink*(.0037/(abs(h)+.005)+.042*exp(-10.*abs(h)))*(.9+S*.8);
 }
 return c+.15*yildiz(p,1.5);
}`},
    {id:'dugum',ad:'Veri Küresi',soz:'veri kuresi|islem kuresi',kod:`
vec3 sahne(vec2 p){
 vec2 uv=p+M*.05;float r=length(uv);
 vec3 c=vec3(.008,.026,.046)+.14*yildiz(p,1.1);
 c+=vec3(.04,.4,.48)*exp(-24.*abs(r-.67));
 if(r<.67){
  vec3 n=vec3(uv,sqrt(max(0.,.67*.67-r*r)))/.67;
  n.yz=rot(-.29)*n.yz;n.xz=rot(.23*T)*n.xz;
  vec2 q=vec2(atan(n.z,n.x)*12./TAU,asin(clamp(n.y,-1.,1.))*6./TAU)*3.;
  vec2 f=fract(q)-.5;
  float k=h2(floor(q)),d=length(f);
  float pulse=pow(.5+.5*sin(k*11.+T*2.5),6.);
  vec3 col=mix(vec3(.04,.43,.59),vec3(.94,.65,.16),pulse);
  c+=col*(.004/(.004+abs(f.x))+.004/(.004+abs(f.y))+.03/(.009+d*d)*(.12+pulse+S));
 }
 return c;
}`},
    {id:'spektral',ad:'Ses Tacı',soz:'ses taci|ses spektrumu',kod:`
vec3 sahne(vec2 p){
 float a=atan(p.y,p.x),r=length(p);
 float band=abs(a)*4./3.141593;
 float b=band<1.?BANDS.x:band<2.?BANDS.y:band<3.?BANDS.z:BANDS.w;
 float v=.46+.04*cos(a*5.+T*.75)+.055*sin(a*3.-T*.5)+.16*b+.12*S;
 vec3 ink=.56+.44*cos(vec3(.3,2.4,4.5)+a+T*.27);
 float line=abs(r-v);float bar=abs(fract(120.*a/TAU)-.5);
 return vec3(.012,.01,.031)+.21*yildiz(p,1.2)+ink*(.012/(.009+line)+step(bar,.23)*step(line,.055+.12*b)*(.27+b));
}`}
  ];
  // 57.3 · Birbirinden farklı altı uzay dönüşümü; aynı karakter ızgarası.
  const kodKatmani=`
float rakam(vec2 uv,float seed){
 vec2 a=uv*vec2(5.,7.);vec2 h=floor(a),v=abs(fract(a)-.5);
 float ink=step(.54,h2(h+seed));
 return ink*step(h.x,3.)*step(h.y,5.)*(1.-smoothstep(.32,.5,max(v.x,v.y)));
}
vec3 akis(vec2 q,float k,vec3 tinta){
 float col=floor(q.x),n=h1(8.33*col+13.7*k);
 float d=T*(2.8+4.6*n)+45.*h1(15.*col+k);
 vec2 id=floor(q);float a=mod(id.y+d,23.);
 float t=exp(-.20*a)*(1.-smoothstep(14.,22.,a));
 float r=rakam(fract(q),floor(113.*h2(id+k)+T*(.28+n)));
 float head=exp(-a*a*.57);
 return (tinta*(.085+r*1.84)+head*r*vec3(1.8,2.,1.9))*t*(.45+.9*n);
}
vec3 sahne(vec2 p){
 vec2 u=p+.045*M;
 float r=max(.015,length(u)),a=atan(u.y,u.x+.00001);
 vec3 c=vec3(.003,.011,.022);
`;
  const set=[
   ['matrisyesil','Zümrüt Şifre','zumrut sifre|yesil matris',`
    c+=vec3(.004,.045,.022)*exp(-r*r);
    c+=akis(u*vec2(33.,22.)+vec2(.25*sin(T*.2),0.),2.,vec3(.0,.36,.28));
    c+=akis((p+M*.018)*vec2(16.,11.),4.,vec3(.06,1.,.44));
    c+=vec3(.02,.14,.08)*exp(-45.*abs(u.y-.82*sin(T*.23))); `],
   ['matrismavi','Sıfır Geçidi','sifir gecidi|mavi matris',`
    float z=1.1/(r+.04)+T*.27;
    vec2 q=vec2(a*9.55+2.*sin(.15*T),-z*4.);
    c+=akis(q,6.,vec3(.05,.76,1.))*smoothstep(.08,.36,r);
    c+=vec3(.02,.42,.88)*(.02/(.028+abs(fract(z)-.5))+.044/r);
    c+=vec3(.06,.34,.5)*pow(abs(cos(a*15.)),44.)*.42;`],
   ['matrisviole','İyon Ufku','iyon ufku|mor matris',`
    float z=1./(.06+abs(u.y+.1));vec2 q=vec2(u.x*z*6.,-z*3.);
    c+=akis(q,3.,mix(vec3(.95,.14,.63),vec3(.33,.34,1.),step(0.,u.y+.1)))*(1.-smoothstep(5.,13.,z));
    c+=vec3(.21,.035,.51)*z*.22;
    c+=vec3(.88,.41,1.)*.003/(.008+abs(u.y+.1));`],
   ['matrisaltin','Kehribar Yörünge','kehribar yorunge|altin matris',`
    float d=r+.035*cos(a*4.+T*.4);
    vec2 q=vec2(d*20.,a*9.55+T*.32);
    c+=akis(q,5.,vec3(1.,.53,.09))*smoothstep(.18,.49,r);
    c+=vec3(1.,.49,.08)*(.011/(.015+abs(d-.52-.02*S))+.008/(.012+abs(d-.71)));
    c+=yildiz(p,.8)*.34;`],
   ['matrisbuz','Buz Kristali','buz kristali|buz matrisi',`
    float b=abs(mod(a+T*.04,TAU/6.)-TAU/12.);
    vec2 q=r*vec2(cos(b),sin(b));
    c+=akis(q*vec2(20.,16.),7.,vec3(.31,.95,.94));
    c+=vec3(.14,.45,.76)*.015/(.04+abs(q.y-.22*sin(4.*q.x+T*.33)));
    c+=vec3(.06,.11,.26)*exp(-r*r);`],
   ['matriskizil','Kızıl Ağ','kizil ag|kizil matris',`
    vec2 q=rot(.63)*u;q.y+=.12*sin(q.x*3.+T*.4);
    c+=akis(q*vec2(20.,14.),3.,vec3(.94,.09,.2));
    c+=akis(vec2(-q.y,q.x)*vec2(15.,11.),7.,vec3(.18,.24,.69));
    c+=vec3(.48,.035,.09)*.014/(.04+abs(q.y-.22*cos(T*.4)));`]
  ];
  for(const [id,ad,soz,body] of set)L.push({id,ad,soz,matrix:true,kod:kodKatmani+body+
   'return c*(.82+.22*S+.14*BANDS.y)*(.55+.45*smoothstep(.12,.96,r));}'});
  return { liste: L, kaynak: s => ORTAK + s.kod + SON };
})();
