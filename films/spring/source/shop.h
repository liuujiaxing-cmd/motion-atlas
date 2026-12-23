#pragma once
#include <algorithm>
#include <array>
#include <vector>
#include <cmath>
#include <cstdio>
#include <stdint.h>
#include <cstdlib>
#include <thread>
#include <atomic>
#include <chrono>
using namespace std;
constexpr float pi=3.14159265f, turn=pi*2;
float sat(float a){return min(max(0.f,a),1.f);}
template <typename T>T mix(T a,T b,float f){return a+(b-a)*f;}
float sq(float a){return a*a;}
float fifth(float x){return sq(sq(x))*x;}
float fract(float a){return a-floorf(a);}
float ease(float a,float b,float t){float s=sat((t-a)/(b-a));return s*s*(3-2*s);}
float bump(float a,float b,float t){return expf(-sq((t-a)/b));}
float curve(float x){return 4*x*(1-x);}
float key(float t,initializer_list<pair<float,float>> seq){
 auto p=seq.begin();float a=p->first,v=p->second;
 for(++p;p!=seq.end();++p){if(t<=p->first)return mix(v,p->second,ease(a,p->first,t));a=p->first;v=p->second;}return v;
}
uint32_t hash32(uint32_t n){n^=n>>16;n*=0x7feb352du;n^=n>>15;n*=0x846ca68bu;n^=n>>16;return n;}
float rn(uint32_t n){return (hash32(n)>>8)/16777216.f;}
float noise(float x,float y){
 int i=floorf(x),j=floorf(y);float f=x-i,g=y-j; i+=60271*j;
 f=f*f*(3-2*f);g=g*g*(3-2*g);
 return mix(mix(rn(i),rn(i+1),f),mix(rn(i+60271),rn(i+60272),f),g);
}
struct V {
 float x,y,z;
 constexpr V(float x=0,float y=0,float z=0):x(x),y(y),z(z){}
 V operator*(V b)const{return {x*b.x,y*b.y,z*b.z};}
 V operator*(float f)const{return {x*f,y*f,z*f};}
 V operator/(float a)const{return *this*(1/a);}
 V operator+(V b)const{return {x+b.x,y+b.y,z+b.z};}
 V operator-(V b)const{return {x-b.x,y-b.y,z-b.z};}
 V operator-()const{return {-x,-y,-z};}
 V& operator+=(V b){return *this=*this+b;}
 float dot(V b)const{return x*b.x+y*b.y+z*b.z;}
 V cross(V b)const{return {y*b.z-z*b.y,z*b.x-x*b.z,x*b.y-y*b.x};}
 float len()const{return sqrtf(dot(*this));}
 V unit()const{return *this*(1.f/sqrtf(dot(*this)+1e-18f));}
 float maxc()const{return max(max(x,y),z);}
};
constexpr V X(1),Y(0,1),Z(0,0,1),white(1,1,1);
V radial(float a){return {cosf(a),sinf(a),0};}
V bx(V a,V b,V c,V d,float t){
 float u=1-t;return a*(u*u*u)+b*(3*t*u*u)+c*(3*u*t*t)+d*(t*t*t);
}
struct T{
 V o,x,y,z;
 T(V o={},V x=X,V y=Y,V z=Z):o(o),x(x),y(y),z(z){}
 V dir(V v)const{return x*v.x+y*v.y+z*v.z;}
 V operator()(V v)const{return o+dir(v);}
 T at(V v)const{return {(*this)(v),x,y,z};}
 T rot(float a)const{float c=cosf(a),s=sinf(a);return {o,x*c+y*s,y*c-x*s,z};}
 T pan(float a)const{float c=cosf(a),s=sinf(a);return {o,x*c-z*s,y,x*s+z*c};}
 T tip(float a)const{float c=cosf(a),s=sinf(a);return {o,x,y*c+z*s,z*c-y*s};}
 T scl(float f)const{return {o,x*f,y*f,z*f};}
};
T axial(V base,V n,V up=Y){n=n.unit();V x=(fabs(n.dot(up))>.97?Z:up).cross(n).unit();return {base,x,n.cross(x),n};}
enum Finish{PLAIN, PAINT, METAL, GLASS, WOOD, FABRIC, MILK, LAMP, ROCK};
struct Mat{
 V col;float metal,rough;int kind;
 Mat(V col={.02,.013,.01},float m=.1,float r=.6,int k=PLAIN):col(col),metal(m),rough(r),kind(k){}
};
Mat lamp(V a){return {a,0,.1,LAMP};}
const Mat gold({.88,.495,.135},.89,.235,METAL),honey({.54,.243,.038},.94,.34,METAL),bright({.98,.75,.41},.87,.175,METAL),
bronze({.39,.134,.044},.83,.37,METAL),dark({.062,.046,.037},.81,.35,METAL),tin({.285,.306,.297},.84,.325,METAL),
teal({.034,.32,.315},.31,.26,PAINT),pine({.011,.113,.123},.4,.32,PAINT),jade({.057,.315,.197},.43,.32,METAL),
rubber({.028,.021,.014},.1,.55),coal({.007,.012,.014},.22,.4),glass({.004,.007,.008},.4,.07,GLASS),
ivory({.974,.74,.428},.19,.27,PAINT), scarf({.64,.046,.013},.025,.78,FABRIC),
bark({.34,.13,.043},.05,.53,WOOD), table({.215,.077,.027},.1,.48,WOOD),stone({.091,.04,.011},.02,.95,ROCK);
struct Vertex{V p,n;float u,v;};
struct Mesh{Mat m;int a,b,id;};
struct Particle{V p,col;float r,shine;};
struct Stage{
 vector<Vertex> verts;vector<Mesh> meshes;vector<Particle> flakes;
 V eye,at,focus,sun=V(-.52,.87,-.46).unit(),lan,flower,dust;
 float field=5,focalBlur=.16,exposure=1,roll=0,light=0,dusk=0,spring=0,sparkle=0,time=0;
 void look(V camera,V target,float span,float aperture,V focal,float tilt=0){
   eye=camera;at=target;field=span;focalBlur=aperture;focus=focal;roll=tilt;
 }
 template<class F>void patch(Mat m,int a,int b,F f,bool wrap=false,bool face=false){
   int offset=verts.size();meshes.push_back({m,a,b,offset});
   int stride=a+1;
   for(int j=0;j<=b;j++)for(int i=0;i<=a;i++){
     float u=i*1.f/a,v=j*1.f/b;verts.push_back({f(u,v),V(),u,v});
   }
   Vertex *g=verts.data()+offset;
   for(int j=0;j<=b;j++)for(int i=0;i<=a;i++){
      int k=j*stride+i,l=j? k-stride:k,r=j<b?k+stride:k;
      V dx=g[i<a?k+1:(wrap?k-a+1:k)].p-g[i?k-1:(wrap?k+a-1:k)].p;
      V dy=g[r].p-g[l].p;
      g[k].n=dx.cross(dy).unit();
   }
 }
 void orb(T t,V radii,Mat m,int n=24,float e=1){
    int b=max(6,n/2);
    patch(m,n,b,[&](float u,float v){
      float a=u*turn,k=(v-.5f)*3.1398f;
      auto sp=[e](float q){return e==1?q:copysignf(powf(fabs(q),e),q);};
      return t(V(sp(cosf(a))*sp(cosf(k)),sp(sinf(k)),sp(sinf(a))*sp(cosf(k)))*radii);
    },true);
 }
 void dot(V p,float r,Mat m,int n=12){orb(T(p),white*r,m,n);}
 void rect(T t,V h,Mat m){
   for(int i:{-1,1}){
     patch(m,1,1,[&](float u,float v){return t(V(2*u-1,2*v-1,i)*h);});
     patch(m,1,1,[&](float u,float v){return t(V(2*u-1,i,2*v-1)*h);});
     patch(m,1,1,[&](float u,float v){return t(V(i,2*u-1,2*v-1)*h);});
   }
 }
 void drum(T t,float r,float len,Mat m,int n=28,float base=-1){
   // Local Z axis, centred
   if(base<=0)base=r;
   float w=min(.022f,min(r*.115f,len*.28f));
   patch(m,n,5,[&](float u,float v){
     int j=int(v*5+.3);float a=u*turn;
     float h=(v<.5?-.5:.5)*len+(j==2?w:j==3?-w:0);
     float rad=(j==0||j==5)?.00007f:((j<3?base:r)-((j==1||j==4)?w:0));
     return t(radial(a)*rad+Z*h);
   },true);
 }
 void rod(V a,V b,float r,Mat m,int n=14,float base=-1){
    drum(axial((a+b)*.5,b-a),r,(a-b).len(),m,n,base);
 }
 void ring(T t,float r,float w,Mat m,int n=36,int k=9,float e=1){
    patch(m,n,k,[&](float u,float v){
      float a=u*turn,b=v*turn;
      V p=radial(a)*(r+w*cosf(b));p.y*=e;p.z=w*sinf(b);return t(p);
    },true);
 }
 void tube(V a,V b,V c,V d,float w,Mat m,int seg=16,int n=9,float taper=1){
   V mid=(d-a).unit();V up=(fabs(mid.dot(Z))>.93?Y:Z);
   patch(m,n,seg,[&](float u,float v){
      V p=bx(a,b,c,d,v);T t=axial(p,bx(a,b,c,d,v+.001)-bx(a,b,c,d,v-.001),up);
      return t(radial(turn*u)*(w*mix(1.f,taper,v)));
   },true);
 }
 void bolt(T t,float r,Mat m=gold,float ang=0){
    drum(t,r,r*.46,m,14);t=t.rot(ang);
    rect(t.at(Z*(r*.24)),{r*.85f,r*.112f,r*.032f},dark);
 }
 void gear(T t,float r,int count,Mat m=gold,float width=.066){
    drum(t,r*.895,width,m,3*count);
    for(int i=0;i<count;i++){
       rect(t.rot(turn*i/count).at(X*r*.897),{r*.107f,r*1.51f/count,width*.48f},m);
    }
    ring(t.at(Z*(width*.49)),r*.79,r*.029,bright,count*2,6);
    for(int i=0;i<6;i++){
      float a=turn*i/6;T v=t.at(radial(a)*(.56*r)+Z*(width*.504));
      drum(v,.15*r,.006,dark,10);
    }
    drum(t,r*.285,width*1.45,honey,24);bolt(t.at(Z*(width*.72)),r*.169,bright);
 }
};
