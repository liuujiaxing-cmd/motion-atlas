#include "memory.h"
struct Impact{float t,x,z,power;};
const Impact marks[]={{-.7,-119,4,.6},{2.18,-89,6,.50},{3.11,-100,-6,.40},{6.42,-92,5,1},{6.53,-98,-4,.74},{10.57,104,4,1.14},{10.73,111,-4,.72},{12.17,89,5,.49},{14.28,90,0,.97},{14.37,113,-4,.57},{17.74,-5,-4,.68},{17.87,10,6,1.1}};
struct Film:Camera{
 float t;
 int frame;
 vector<C> plate;
 Film(float t):Camera(t),t(t),frame(roundf(t*FPS)),plate(W*H){}
 V screen(float x,float yy){return {(x-cx)*scale+W*.5f,y-yy*scale,0};}
 void dusk(){
   const int D=6,gw=W/D+2,gh=H/D+2;vector<C> paper(gw*gh);
   float split=ss(8.4,11.7,t)*ss(15,13.23,t);
   float onset=ss(6.5,9,t)*ss(12,10,t);
   for(int j=0;j<gh;j++)for(int i=0;i<gw;i++){
     float x=(i*D-W*.5f)/scale+cx,h=(y-j*D)/scale;
     float a=n2(x*.009f+t*.038f,h*.013f-.038f*t);
     float b=n2(x*.021f-.123f*t,h*.061f+a*1.33f);
     float f=.74f*a+.35f*b+.13f*n2(x*.03f-t*.22f,h*.087f);
     float sea=ss(-23,23,h);
     float pool=smooth((h-8)*.047f)*smooth((x+18)*.0065f);
     float mist=(.63+.79*f)*smooth((h-18-23*b)*.053f);
     float rise=ss(-6,32,h);
     float soft=smooth((x-.55*h+68-19*sin(t*.47))*.0114f)*smooth((h-98)*.008f);
     float tungsten=smooth((x+121)*.0132f)*smooth((h-85)*.0088f);
     float upper=smooth((x+.44f*h-120)*.012f);
     float gate=smooth((x+.57f*h-16*sinf(t*.32)-45)*.0136f);
     float shaft=ss(.33,.49,n2(.057f*(x+.54f*h)+.13f*t,h*.0025f));
     C c=C(3.2,6.2,10.1);
     c+=C(11,28,37)*(soft*(.74+onset*.52f+f)*(.27f+.73f*sea));
     c+=C(8,15,16)*(gate*sat((h+120)*.0037f)*(.7+a+.4*shaft));
     c+=C(40,23,9)*(tungsten*(.30f+split+.46f*f)*(.31f+.69f*sea));
     c+=C(37,43,48)*((.20f+f*.43f)*mist)+C(22,32,35)*pool;
     if(h<18)c=c*(1-.69*ss(16,-2,h));
     paper[j*gw+i]=c;
   }
   for(int j=0;j<H;j++)for(int i=0;i<W;i++){
     float m=(i%D)/(float)D,n=(j%D)/(float)D;
     C*p=&paper[(j/D)*gw+(i/D)];
     plate[j*W+i]=mix(mix(*p,p[1],m),mix(p[gw],p[gw+1],m),n);
   }
 }
 void spark(float x,float h,float radius,C color,float len=0){
   float cx0=x,cy0=h;
   int dy=int(radius*2.7f+1),dx=int(dy+len);
   float inv=1.f/radius;
   for(int j=max(0,int(cy0)-dy);j<=min(H-1,int(cy0)+dy);j++)for(int i=max(0,int(cx0)-dx);i<=min(W-1,int(cx0)+dx);i++){
    float q=sq(max(0.f,abs(i-cx0)-len)*inv)+sq((j-cy0)*inv);
    if(q<5.86f)plate[j*W+i]+=color*expf(-q);
   }
 }
 void motes(){
   for(int i=0;i<1340;i++){
    float a=rn(i+134),b=rn(i+954),depth=rn(i+2300),f=rn(i+1309);
    float h=fra(a+t*(.011f+.009f*b))*232-5;
    float x=(b-.5f)*552+13*sinf(a*30+t*.47f+4*depth)+24*depth;
    float z=.11f+.83f*powf(.5f+.5f*sinf(f*190+t*(1.24f+1.42f*depth)),5);
    z*=ss(-3,56,h)*ss(226,127,h);
    float r=(.073f+.179f*f+.86f*powf(depth,24.f))*scale;
    float w=(.27f+.58f*depth)*z*(1-.85*ss(.90,.99,depth));
    V m=screen(x,h);
    spark(m.x,m.y,r,mix(C(141,182,213),C(241,185,96),ss(-11,-130,x))*w);
   }
 }
 float fra(float v){return v-floorf(v);}
 void shedding(){
   if(t<12.8f||t>18.8f)return;
   const Trace &v=traces[149];
   float dist=t-13.08f;
   for(int i=0;i<54000;i++){
     float f=rn(i+143354),b=rn(i+84004),r=rn(i+760);
     int nx=min(v.w-1,int(f*v.w)),ny=min(v.h-1,int(b*v.h));
     auto c=v.vals[ny*v.w+nx];if(!c.glow||(rn(i+1198)<.47f&&c.rim==0))continue;
     float age=dist-.68f*f-.36f*rn(i+1274)+.14f;
     if(age<0||age>3.84f)continue;
     float x=v.ox+nx/v.k,h=v.oy-ny/v.k;
     float vel=8+36.f*r+7.f*sin(4*b);
     float z=rn(i+93149);
     float speed=age*age/(.55f+age);
     float spin=1.68f*age+3*b+9*r;
     float u=x+speed*(vel+7*sinf(spin*1.9f+4*f));
     float y0=h+speed*(14+17*z+19*cosf(spin)+8*sinf(10*f));
     float light=ss(.0,.53,age)*ss(3.49f,1.37f,age)*ss(18.3,15.2,t);
     float amp=.48f+.43f*sinf(age*(9+2*z)+14*f);
     V m=screen(u,y0);
     spark(m.x,m.y,max(.52f,(.052f+.134f*r)*scale),C(1,.59,.18)*((c.glow*.81f+50+c.rim*.34f)*amp*light));
   }
 }

 void splash(){
   for(auto &p:marks){
     float dt=t-p.t;
     if(dt<0||dt>1.57)continue;
     for(int i=0;i<int(179*p.power);i++){
       float u=dt-.12f*rn(i+184);
       if(u<=0)continue;
       float f=rn(i+616),theta=rn(i+17)*tau;
       float r=4+u*(15+37*rn(i+118))*p.power;
       float x=p.x+r*cosf(theta),z=p.z+r*sinf(theta);
       float h=u*(40+93*f*f)*p.power-109*u*u;
       if(h<=0)continue;
       V s=screen(x,h-.128f*z);
       float strength=rn(i+297);
       spark(s.x,s.y,(.07+.21*strength)*scale,mix(C(85,165,181),ivory,strength)*(.43f+.55f*strength));
     }
   }
 }
 void fog(){
   float lit=ss(6.27,8.2,t)*ss(11.1,9.5,t)+ss(13.9,16.1,t)*ss(19.4,17.3,t);
   for(int n=0;n<2;n++){
    int D=n?18:6,gw=(W+D-1)/D,gh=(H+D-1)/D;
    vector<C> low(gw*gh),low0(gw*gh);
    for(int j=0;j<H;j++)for(int i=0;i<W;i++){
      auto c=plate[j*W+i];float val=sat((c.x+c.y+c.z-166)*.0024f);
      low0[(j/D)*gw+i/D]+=c*val;
    }
    for(int j=0;j<gh;j++)for(int i=0;i<gw;i++){
       C sum;float z=0;
       for(int k=-6;k<=6;k++){
        float c=expf(k*k*(-.117f));sum+=low0[j*gw+clamp(i+k,0,gw-1)]*c;z+=c;}
       low[j*gw+i]=sum/(D*D*z);
    }
    for(int j=0;j<gh;j++)for(int i=0;i<gw;i++){
       C sum;float z=0;
       for(int k=-6;k<=6;k++){
        float c=expf(k*k*(-.117f));sum+=low[clamp(j+k,0,gh-1)*gw+i]*c;z+=c;}
       low0[j*gw+i]=sum*((n?.29f:.21f)*(1+lit*.41)/z);
    }
    for(int j=0;j<H;j++)for(int i=0;i<W;i++){
       float u=clamp(float(i)/D-.5f,0.f,gw-1.01f),v=clamp(float(j)/D-.5f,0.f,gh-1.01f);
       C*p=&low0[int(v)*gw+int(u)];
       plate[j*W+i]+=mix(mix(p[0],p[1],frac(u)),mix(p[gw],p[gw+1],frac(u)),frac(v));
    }
   }
 }
 void body(){
   Layer l;apply(l);Crane bird(l,t);bird.draw();
   for(int j=2;j<H-2;j++)for(int i=2;i<W-2;i++){
     int k=j*W+i;
     auto p=l.px[k];if(!p.a)continue;
     float depth=l.depth[k];
     float ao=0,rim=0;
     for(int d:{1,-1,W,-W}){
       auto diff=l.depth[k+d*2]-depth;
       rim+=ss(-3,-14,diff);
       ao+=ss(.7,6,diff);
     }
     C x=decode(p),edge=mix(C(255,188,104),C(143,209,241),ss(.26f,.84f,i/(float)W));
     float dark=sat(1-p.g/138.f);
     x=x*(1.08f-.088f*ao)+edge*((.156f+.125f*dark)*rim);
     if(p.r>p.g*2.8f&&p.r>60)x=C(255,36,15)+x*.12f;
     plate[k]=x;
   }
 }
 void water(){
   for(int j=int(y-9*scale);j<H;j++){
    float dy=(j-y)/scale;
    float sw=ss(-8.7f,4,dy);
    float z=dy/.128f;
    float sh=n2(dy*2.f,t*1.67f);
    for(int i=0;i<W;i++){
      float x=(i-.5f*W)/scale+cx;
      float dis=0,lum=0;
      for(auto &p:marks){
       float age=t-p.t;
       if(age<0||age>4.3f||abs(x-p.x)>171)continue;
       float rr=sqrtf(sq(x-p.x)+sq(z-p.z))+.03f;
       float u=rr-(powf(age,.73f)*47)*(.8+.23f*p.power);
       if(u>13||u< -68)continue;
       float a=smooth((u+9)*.082f)*ss(4.3f,1.1f,age)*p.power*ss(.0,.17,age);
       float phi=u*.60f-u*u*.008f;
       dis+=sinf(phi)*a;
       lum+=(powf(sat(cosf(phi)),5)*151-13)*a*(.61f+.4f*x/213.f);
      }
      float ripple=n2(x*.061f+sh*1.7f+t*.69f,dy*1.43f-t*1.19f);
      float fine=n2(x*.17f+.13f*t,dy*2.84f+2*sinf(ripple*3));
      float broad=n2(.031*x+.67f*t,dy*.47f-.87f*t);
      float shine=sat((ripple+.72f*fine+.26f*broad-.17f)*3.6f);
      float rx=(x-cx+sw*(2.78f*ripple+.71f*fine+1.58f*broad+3.1*dis))*scale+.5f*W;
      float ry=y-scale*(dy*1.2f+max(0.f,dy)*(.44f*broad+.25f*ripple)+dis*6+1.42f*fine);
      rx=clamp(rx,1.f,W-2.f);ry=clamp(ry,0.f,y-2.3f);
      int k=j*W+i;
      C base=plate[k];
      C rr=plate[(int)ry*W+int(rx)];
      float w=(.78f+.17*sinf(dy*4.f+t)+.20f*sh)*ss(76,1,dy);
      float s=ss(-.12f,3.39f,dy);
      C c=base+rr*V(.69,.75,.78)*(w*s);
      c+=mix(C(1,.66,.33),C(.57,.86,1),ss(-116,17,x))*(lum+shine*(7.f+15*smooth(x/101))*(.42f+.58f*s));
      c+=C(24,32,37)*((.5f+ripple+.7f*fine)*sw*smooth(x*.008f));
      plate[k]=c;
    }
   }
 }
 void output(vector<uint8_t>&v){
   float shutter=1-ss(20.46,21.92,t);
   for(int j=0;j<H;j++)for(int i=0;i<W;i++){
     int n=j*W+i;
     C c=plate[n];
     float vignette=1-.38f*sq((i-W*.5f)/(W*.54f))-.17f*sq((j-H*.5f)/(H*.58f));
     float grain=hash2(i+frame*17431,j+frame*13)*5.91f+hash2(i,j)*2.12f;
     auto channel=[&](float x){
       x=x*vignette;
       if(x>173)x=173+82*(1-expf(-(x-173)/82.f));
       return byte0((x+grain)*shutter);
     };
     v[n*3]=channel(c.x);v[n*3+1]=channel(c.y);v[n*3+2]=channel(c.z);
   }
 }
 void expose(vector<uint8_t>&v){dusk();motes();remember(plate,*this,t);shedding();body();water();splash();fog();output(v);}
};
