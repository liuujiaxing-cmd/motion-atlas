#pragma once
#include <array>
#include <cmath>
#include <algorithm>
#include <cstdio>
#include <cstdlib>
#include <cstdint>
#include <vector>
#include <string>
#include <initializer_list>
#include <thread>
#include <mutex>
#include <condition_variable>
#include <chrono>
using namespace std;
const float pi=M_PI,tau=2*pi;
inline float sat(float x){return min(1.f,max(0.f,x));}
inline float ss(float a,float b,float t){float x=sat((t-a)/(b-a));return x*x*(3-2*x);}
template<class T>inline T mix(T a,T b,float t){return a+(b-a)*t;}
inline float sq(float x){return x*x;}
inline float smooth(float x){float r=1/(1+.25f*x*x);return sq(sq(r));}
inline float gauss(float x){return expf(-x*x);}
inline float frac(float x){return x-floorf(x);}
inline uint32_t hash0(uint32_t n){ n=(n^(n>>16u))*0x7feb352du;n=(n^(n>>15u))*0x846ca68bu;return n^(n>>16u);}
inline float rn(uint32_t i){return (hash0(i)>>8)*5.96046448e-8f;}
inline float hash2(int x,int y){return rn(x*14373u+y*15707u)-.5f;}
inline float n2(float x,float y){
 int i=floor(x),j=floor(y);float u=ss(0,1,x-i),v=ss(0,1,y-j);
 return mix(mix(hash2(i,j),hash2(i+1,j),u),mix(hash2(i,j+1),hash2(i+1,j+1),u),v);
}
struct V{
 float x,y,z;
 V(float x=0,float y=0,float z=0):x(x),y(y),z(z){}
 V operator+(V a)const{return V(x+a.x,y+a.y,z+a.z);}
 V operator-(V a)const{return V(x-a.x,y-a.y,z-a.z);}
 V operator-()const{return V(-x,-y,-z);}
 V operator*(float a)const{return V(x*a,y*a,z*a);}
 V operator/(float a)const{return *this*(1/a);}
 V operator*(V a)const{return V(x*a.x,y*a.y,z*a.z);}
 V& operator+=(V a){*this=*this+a;return *this;}
 float dot(V b)const{return x*b.x+y*b.y+z*b.z;}
 V cross(V a)const{return {y*a.z-z*a.y,z*a.x-x*a.z,x*a.y-y*a.x};}
 float len()const{return sqrtf(dot(*this));}
 V unit()const{return *this*(1.f/(len()+.000001f));}
 V yaw(float a)const{float s=sinf(a),c=cosf(a);return V(c*x-s*z,y,c*z+s*x);}
 V pitch(float a)const{float s=sinf(a),c=cosf(a);return V(c*x-s*y,c*y+s*x,z);}
 V roll(float a)const{float s=sinf(a),c=cosf(a);return V(x,c*y-s*z,s*y+c*z);}
};
using C=V;
const V X(1,0,0),Y(0,1,0),Z(0,0,1),silver(214,222,225),ivory(241,231,205),dark(17,23,30),warm(255,188,101);
inline V curve(V a,V b,V c,V d,float u){float v=1-u;return a*(v*v*v)+b*(3*v*v*u)+c*(3*v*u*u)+d*(u*u*u);}
using Keys=initializer_list<pair<float,float>>;
inline float step(float t,Keys keys){
 auto p=keys.begin();float a=p->first,x=p->second;for(++p;p!=keys.end();++p){
 if(t<=p->first)return mix(x,p->second,ss(a,p->first,t));a=p->first;x=p->second;}return x;
}
int W,H;float sc;
struct Vert{V p; C c;float s=0,t=0;};
struct Pxl{uint8_t r,g,b,a;};
uint8_t byte0(float x){return clamp(x+.5f,0.f,255.f);}
Pxl encode(V a){return {byte0(a.x),byte0(a.y),byte0(a.z),255};}
inline C decode(Pxl c){return C(c.r,c.g,c.b);}
float ground;
struct Layer{
 vector<Pxl> px;
 vector<float> depth;
 float focal=0,zscale=sc,gnd=ground;
 Layer():px(W*H),depth(W*H,-9999){}
 V project(V v)const{
   return {W*.5f+zscale*(v.x-focal),gnd-zscale*(v.y-.128f*v.z),v.z+.128f*v.y};
 }
 Vert pt(V v,C color,float s=0,float t=0)const{return {project(v),color,s,t};}
 void tri(const Vert&A,const Vert&B,const Vert&D,int fib=0){
  V a=A.p,b=B.p,d=D.p;
  int xa=max(0,(int)ceilf(min({a.x,b.x,d.x}))),xb=min(W-1,(int)floorf(max({a.x,b.x,d.x})));
  int ya=max(0,(int)ceilf(min({a.y,b.y,d.y}))),yb=min(H-1,(int)floorf(max({a.y,b.y,d.y})));
  if(xa>xb||ya>yb)return;
  V f=b-a,g=d-a;float det=f.x*g.y-f.y*g.x;if(abs(det)<.00001f)return;
  float du=g.y/det,dv=-f.y/det,eu=-g.x/det,ev=f.x/det;
  for(int y=ya;y<=yb;y++){
    int idx=y*W+xa;float u=(xa-a.x)*du+(y-a.y)*eu,v=(xa-a.x)*dv+(y-a.y)*ev;
    for(int x=xa;x<=xb;x++,u+=du,v+=dv,idx++){
      float w=1-u-v;if(min({u,v,w})<-.00015f)continue;
      float z=a.z+f.z*u+g.z*v;if(z<depth[idx])continue;
      C c=A.c*w+B.c*u+D.c*v;
      if(fib){
        float t=A.t*w+B.t*u+D.t*v,r=A.s*w+B.s*u+D.s*v,j=abs(r);
        float q=t*72-j*(6-3*t)+fib*.12f;
        float fl=rn(int(floor(q*1.38f))+fib*122);
        if(j>.905f&&fl<.14f&&t>.28f)continue;
        float sh=.91+.072f*fl+.052f*cosf(q*4);
        c=c*sh+V(18,17,14)*smooth(r*22)+V(29,23,15)*ss(.86,.99,j);
      }
      depth[idx]=z;px[idx]=encode(c);
    }
  }
 }
 void quad(Vert a,Vert b,Vert c,Vert d,int fib=0){tri(a,b,c,fib);tri(c,d,a,fib);}
 void line(V a,V b,float wa,float wb,C ca,C cb){
   V d=b-a;V q=V(-d.y+.128*d.z,d.x,0).unit();
   quad(pt(a+q*wa,ca),pt(a-q*wa,ca),pt(b-q*wb,cb),pt(b+q*wb,cb));
 }
 C lit(V base,V n,V p,float spec=1){
   float z=n.dot(V(0,.128f,.992f));if(z<0){n=-n;z=-z;}
   float edge=sq(1-sat(z));
   float glow=sat(n.dot(V(-.66,.62,-.42)));
   float up=sat(n.y*.5+.5);
   float key=.26+.15*up+.50*sat(n.dot(V(-.58,.73,.36)))+.22*sat(n.dot(V(.81,.15,.45)));
   return base*V(.90f*key+.13*glow,key,1.05*key-.04*glow)+V(94,135,165)*(edge*.82f*spec)+V(143,92,43)*((glow*glow*.91+.4*glow*edge)*spec);
 }
 void orb(V center,V a,V b,V c,V color,int n=22,float shine=1){
  Vert prev[81];V ax=a/(a.dot(a)+.0001),ay=b/(b.dot(b)+.0001),az=c/(c.dot(c)+.0001);
  for(int i=0;i<=n/2;i++){
   float e=pi*(float(i)/(n/2)-.5f),l=cosf(e),y=sinf(e);
   Vert tmp,last;
   for(int j=0;j<=n;j++){
    float di=tau*j/n,x=cosf(di)*l,z=sinf(di)*l;
    V p=center+a*x+b*y+c*z,nn=(ax*x+ay*y+az*z).unit();
    Vert h=pt(p,lit(color,nn,p,shine));
    if(j&&i)quad(tmp,prev[j],h,last);
    tmp=prev[j];prev[j]=h;last=h;
   }
  }
 }
 void bead(V p,float r,C col,int n=10,float sh=.7f){orb(p,X*r,Y*r,Z*r,col,n,sh);}
 void rod(V a,V b,float r,float t,C color,int n=10,float shine=.52){
   V z=(b-a).unit(),x=z.cross(abs(z.z)<.95?Z:X).unit(),y=z.cross(x);Vert u,v;
   for(int i=0;i<=n;i++){float f=tau*i/n;V dr=x*cosf(f)+y*sinf(f);C co=lit(color,dr,a,shine);Vert s=pt(a+dr*r,co),k=pt(b+dr*t,co);
     if(i)quad(u,v,k,s);u=s;v=k;
   }
 }
};
