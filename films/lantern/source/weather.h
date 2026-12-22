#include "stage.h"
#include <memory>
#include <thread>
#include <mutex>
#include <condition_variable>
#include <atomic>
#include <chrono>
float noisegrid[512][512];
inline float mix(float a,float b,float t){return a+(b-a)*t;}
inline float noise(float x,float y){
  int a=floorf(x),b=floorf(y);float u=x-a,v=y-b;u*=u*(3-2*u);v*=v*(3-2*v);
  float *r=noisegrid[b&511],*s=noisegrid[(b+1)&511];
  return mix(mix(r[a&511],r[(a+1)&511],u),mix(s[a&511],s[(a+1)&511],u),v);
}
inline float clouds(float x,float y,int n){
 float h=0,a=.63;
 for(int i=0;i<n;i++){
   h+=a*noise(x,y);float xx=1.744f*x+1.13f*y+27.f;
   y=1.744f*y-1.13f*x+12.f;x=xx;a*=.531f;
 }
 return h;
}
inline float bell(float x){return expf(-x*x);}
inline float fastbell(float x){float a=1.f/(1+.25f*x*x);return a*a*a*a;}
inline float hashxy(int x,int y){return uni((unsigned)x*42343+(unsigned)y*34733)-.5;}
struct Texture{
 int w,h;vector<float> pixel;
 void load(string name){
   FILE*f=fopen(name.c_str(),"rb");if(!f){perror("source");exit(1);}
   fseek(f,0,SEEK_END);long n=ftell(f);rewind(f);
   if(n!=960L*1925*3 && n!=2809L*5633*3){
     fprintf(stderr,"Expected a 2809x5633 or 960x1925 RGB24 source.\n");
     fclose(f);exit(1);
   }
   w=(n==960L*1925*3?960:2809);h=n/(3*w);
   vector<unsigned char> a(n);fread(a.data(),1,n,f);fclose(f);
   pixel.resize(w*h);
   for(int i=0;i<w*h;i++)pixel[i]=a[i*3]*.31f+a[i*3+1]*.56f+a[i*3+2]*.13f;
   fprintf(stderr,"scan %d x %d\n",w,h);
 }
 float sample(float x,float y) const {
   x=clamp(x*(w/960.f)-.5f,0.f,w-1.01f);y=clamp(y*(h/1925.f)-.5f,0.f,h-1.01f);
   int ix=int(x),iy=int(y);const auto *q=&pixel[iy*w+ix];
   return mix(mix(q[0],q[1],x-ix),mix(q[w],q[w+1],x-ix),y-iy);
 }
 float tap(float x,float y,float d=.19)const{
   if(w==960)return sample(x,y);
   return .20f*(sample(x-d,y-d)+sample(x+d,y+d)+sample(x-d,y+d)+sample(x+d,y-d)+sample(x,y));
 }
};
struct SX{
 float stone,low,high,cliff,ground,mountain,grain,dry;
 float nearInk,nearMask,front,back,ravine,earth,waterfall,rubble,sea,reed,arch,road;
};
int W,H;float Z;vector<SX> plate;
struct Film{
 Texture a;
 float side(float x,float y,float& alpha){

    bool left=x<470;
    float u=left?x*1.036f+2:(x-283.f);
    float v=left?y+106.f:y+139.f;
    float d=a.tap(u,v),m=0;
    auto outline=[](float x,initializer_list<V> line){
      auto it=line.begin();V a=*it;
      for(++it;it!=line.end();++it){
        V b=*it;
        if(x<b.x)return (float)(a.y+(b.y-a.y)*sat((x-a.x)/(b.x-a.x)));
        a=b;
      }return (float)a.y;
    };
    float noise0=clouds(x*.077f,y*.068f,4);
    if(left){
      float h=v-outline(u,{{0,1322},{29,1334},{52,1345},{104,1369},{121,1365},{135,1380},{152,1377},{164,1395},{181,1404},{201,1402},{238,1410},{260,1435},{267,1449},{264,1466},{287,1484},{320,1512},{339,1564},{380,1606}});
      float edge=u-outline(v,{{1410,249},{1464,266},{1487,294},{1510,332},{1552,350},{1617,370},{1664,363},{1695,344},{1702,293},{1723,272},{1742,217},{1753,157},{1755,127},{1749+20,0}});
      float k=min(h,-edge+5.5f*noise0);
      m=ss(-13,-6,k)*max(ss(102,69,d),ss(3,10,k+1.9*noise0));
      m*=ss(1790,1720,v);
    }else{
      float h=v-outline(u,{{386,1370},{434,1300},{446,1268},{461,1223},{477,1195},{492,1234},{517,1207},{540,1240},{590,1260},{622,1220},{654,1260},{695,1223}});
      float edge=u-outline(v,{{1198,466},{1236,448},{1272,448},{1305,432},{1349,416},{1378,405},{1421,410},{1464,398},{1488,406},{1516,433},{1556,443},{1610,431},{1658,453},{1680,521},{1706,840}});
      float k=min(h,edge),base=ss(1390,1490,v);
      m=ss(-31+27*base,-15+14*base,k)*ss(-15+12*base,-5+6*base,edge)*max(ss(90-7*ss(510,670,u),55-5*base,d),ss(8,29,k+4*noise0)*ss(1254,1298,v));
      m*=ss(1738,1665,v);
    }
    alpha=m;
    return d;
 }
 void prepare(int width){
  W=width;H=(int)round(width*16./9.);Z=W/960.f;
  for(int i=0;i<512;i++)for(int j=0;j<512;j++)noisegrid[i][j]=2*hashxy(i,j);
  a.load("source.raw");plate.resize(W*H);
  for(int j=0;j<H;j++)for(int i=0;i<W;i++){
    float x=(i+.5f)/Z,y=(j+.5f)/Z;
    auto &r=plate[j*W+i];
    float n=clouds(x*.013f,y*.015f,6);
    float b=clouds(x*.073f,y*.095f,4);
    float nx=5+x*.99f,ny=6+y*.959f;
    float val=a.tap(nx,ny);
    float glow=0;
    for(int k=0;k<8;k++){float angle=k*2.39996f,radius=2.8f+k*1.21f;glow+=a.sample(nx+radius*cosf(angle),ny+radius*sinf(angle));}
    glow/=8;
    r.low=glow;r.high=val-glow;
    // Highest warp threads stay luminous in even the deepest shadows
    r.grain=hashxy(i+32,j)*3.7f+hashxy(i,0)*1.11f+hashxy(12,j)*1.52f+1.08f*b;
    r.dry=clouds(x*.0045f,y*.006f,7);
    float sky=ss(580,40,y)*ss(70,93,glow);
    float v=(val-33)*1.43f+r.high*.18f+sky*48;
    r.cliff=clamp(v,0.f,212.f);
    r.mountain=ss(1240,904,y+69*n);
    r.stone=n;
    r.waterfall=0;
    if(nx>755&&nx<852&&ny>611&&ny<1238){
      float xl=791.f+1.8f*sinf(ny*.012f);
      float k=ss(660,780,ny)*ss(1209,1093,ny)*fastbell((nx-xl)/17.f);
      r.waterfall=k*ss(72,122,val);
    }
    float dust=a.tap(x*.91+30,730+y*.485f);
    r.nearInk=side(x,y,r.nearMask);
    r.front=ss(1494,1580,y);
    r.back=0;
    // The steep foot of the bluff is kept behind the procession until the path turns.
    float foot=ground(x); r.road=foot;
    r.reed=ss(237,225,x+n*9)+ss(714,726,x+n*7);
    float below=y-foot;
    r.earth=ss(-4,2,below+b*3)*ss(160,244,abs(x-479)+33*n);
    float z=abs(x-479.f);
    float zn=min(1.f,z/211.f);
    float vault=1342.f+127.f*(1.f-sqrtf(max(0.f,1.f-zn*zn)))+n*2.1f+b*1.8f;
    r.arch=ss(-1.0f,.15f,below+b*2.f+1.1f*n)*max(ss(-.5,1.5,vault-y),ss(206,217,z+2*n+4*b))*ss(280,250,z-13*n);
    r.rubble=0;
    if(r.arch>0){
       float ds=sqrtf(sq((x-479)/211.f)+sq((y-1469)/127.f))-1;
       float th=atan2f((x-479)/211.f,(1469-y)/127.f+.00001f);
       float d=19+9*n+12*b+.34*(dust-120)+.54*r.high;
       if(y<1469){
         float edge=ds*130+1.4*b;
         if(edge<15){
           d+=10+8*noise(floor(th*10.5f)+20,7);
           d-=ss(1.35,.2,abs(edge-14))*19;
           d-=ss(.048,.01,abs(frac(th*10.5+b*.02)-.5))*16;
           if(edge<3.5)d-=15;
         }
       }
       float course=below+1.65*b+1.1*n;
       if(course<7){
         d+=9+noise(floor(x/21.7f),16)*11+7*b;
         if(course<2)d+=31;
         if(frac(x/21.7+b*.032)<.075)d-=24;
       }else if(course<9)d-=17;
       r.rubble=d;
    }
    float edge=1652-51*sinf(.008*x+4.7f)-6*n+19*b;
    float rr=a.tap(x, y+188.f);
    float q=y+142.f;
    rr=a.tap(x,q);
    float start=1593.f-30*sinf((x-340.f)*.012f)+clouds(x*.066f,y*.05f,4)*19;
    r.ravine=ss(1539,1614,y)*ss(190,86,rr);r.sea=rr;
    if(q>1680&&x>188)r.ravine=max(r.ravine,ss(1561,1609,y)*ss(118,98,rr)*ss(180,217,x));
    r.ravine=max(r.ravine,ss(start+80,start+130,y)*ss(186,220,x));
    r.ravine*=ss(1090,823,x);
    r.ground=clouds(x*.025f,y*.14f,4);
    if(y>1400){
      float l=a.tap(408+(x-485)*.86,1617+(y-1520)*.6);
      r.back=ss(1410,1510,y)*ss(1590,1510,y)*ss(139,68,l);
    }
  }
 }
};
