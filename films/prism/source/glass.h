#pragma once
#include <algorithm>
#include <cmath>
#include <cstdio>
#include <vector>
#include <array>
#include <thread>
#include <mutex>
#include <condition_variable>
#include <chrono>
#include <cstdint>
#include <cstdlib>
using namespace std;
constexpr float pi=3.14159265359f,tau=2*pi;
float sq(float a){return a*a;}
float mask(float v){return clamp(v,0.f,1.f);}
float smooth(float a,float b,float t){float s=mask((t-a)/(b-a));return s*s*(3-2*s);}
float gauss(float x){return expf(-x*x);}
float hit(float a,float r,float t){return gauss((t-a)/r);}
float fract(float a){return a-floorf(a);}
template<class T>T mix(T a,T b,float s){return a+(b-a)*s;}
uint32_t hash32(uint32_t n){n^=n>>16;n*=0x7feb352du;n^=n>>15;n*=0x846ca68bu;n^=n>>16;return n;}
float rn(uint32_t n){return (hash32(n)>>8)/16777216.f;}
struct P{
 float x,y;
 constexpr P(float x=0,float y=0):x(x),y(y){}
 P operator+(P a)const{return {x+a.x,y+a.y};}
 P operator-(P a)const{return {x-a.x,y-a.y};}
 P operator*(float k)const{return {x*k,y*k};}
 float norm2()const{return x*x+y*y;}
 P perp()const{return {-y,x};}
 P rot(float a)const{float c=cosf(a),s=sinf(a);return {x*c-y*s,x*s+y*c};}
};
P ray(float a){return {cosf(a),sinf(a)};}
struct RGB{
 float r,g,b;
 constexpr RGB(float r=0,float g=0,float b=0):r(r),g(g),b(b){}
 RGB operator+(RGB v)const{return {r+v.r,g+v.g,b+v.b};}
 RGB operator-(RGB v)const{return {r-v.r,g-v.g,b-v.b};}
 RGB operator*(float k)const{return {r*k,g*k,b*k};}
 RGB operator*(RGB v)const{return {r*v.r,g*v.g,b*v.b};}
 RGB&operator+=(RGB v){return *this=*this+v;}
 float peak()const{return max(r,max(g,b));}
};
const RGB white={1,.993,.955};
struct Plate{
 int w,h;vector<RGB> pixels;
 Plate(int w,int h):w(w),h(h),pixels(w*h){}
 RGB&at(int x,int y){return pixels[y*w+x];}
 void deposit(P p,RGB e){
    float a=w*.5f+p.x*h,b=h*.5f-p.y*h;
    if(a<0||b<0||a>=w-1||b>=h-1)return;
    int x=int(a),y=int(b);a-=x;b-=y;
    auto dst=pixels.data()+y*w+x;
    *dst+=e*((1-a)*(1-b));dst[1]+=e*(a*(1-b));dst[w]+=e*((1-a)*b);dst[w+1]+=e*(a*b);
 }
 RGB get(float a,float b)const{
    a=clamp(a,0.f,w-1.001f);b=clamp(b,0.f,h-1.001f);
    int x=a,y=b;a-=x;b-=y;
    auto q=pixels.data()+y*w+x;
    return mix(mix(*q,q[1],a),mix(q[w],q[w+1],a),b);
 }
 void blur(){
    vector<RGB> tmp(w*h);
    for(int y=0;y<h;y++)for(int x=0;x<w;x++){
      tmp[x+y*w]=(at(x,y)*6+(at(max(0,x-1),y)+at(min(w-1,x+1),y))*4+at(max(0,x-2),y)+at(min(w-1,x+2),y))*.0625;
    }
    for(int y=0;y<h;y++)for(int x=0;x<w;x++){
      at(x,y)=(tmp[x+y*w]*6+(tmp[x+max(0,y-1)*w]+tmp[x+min(h-1,y+1)*w])*4+tmp[x+max(0,y-2)*w]+tmp[x+min(h-1,y+2)*w])*.0625;
    }
 }
 Plate half(){
    Plate y(w/2,h/2);
    for(int v=0;v<y.h;v++)for(int u=0;u<y.w;u++)
      y.at(u,v)=(at(u*2,v*2)+at(u*2+1,v*2)+at(u*2,v*2+1)+at(u*2+1,v*2+1))*.25;
    y.blur();return y;
 }
};
struct Band{float n;RGB c;};
struct Bench:Plate{
 float time;int frame;
 Band bands[8];
 Bench(int w,int h,int i):Plate(w,h),time(i/24.f),frame(i){
    // isolated lines at the slit
    for(int i=0;i<8;i++){
      int k=i%8;
      const float nm[]={412,441,476,495,544,579,605,663};
      const RGB dye[]={{.123,.067,.53},{.065,.299,.937},{.022,.639,.934},{.024,.638,.581},{.251,.422,.22},{.641,.39,.135},{.95,.304,.07},{1,.099,.051}};
      bands[i]={1.407f+.039f/sq(nm[k]*.001f),dye[k]*1.83f};
    }
 }
 // A field of microprisms. The ray for the reference index exits towards target.
 // The normal is fixed for every wavelength entering this facet.
 void refract(P target,P delta,float power,uint32_t seed,float split,float length=2.85f){
    Band s=bands[seed%8];
    float ior=1.540f+(s.n-1.54f)*split;
    float inv=1/sqrtf(length*length+delta.norm2());
    P xy=delta*(-inv);float nz=1.54f-length*inv;
    float k=1/sqrtf(nz*nz+xy.norm2());xy=xy*k;nz*=k;
    float d=1-ior*ior*(1-nz*nz);
    if(d<=.00001f)return;
    float m=sqrtf(d)-ior*nz;
    float oz=ior+m*nz;
    P loc=(target-delta)+xy*(m*length/oz);
    float fr=.046f+.954f*sq(sq(1-sqrtf(d)))*(1-sqrtf(d));
    deposit(loc,s.c*(power*(1-fr)));
 }
 void develop(uint8_t*out,float exposure=1);
};
