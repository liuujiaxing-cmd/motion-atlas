#pragma once
#include <cairo.h>
#include <cmath>
#include <algorithm>
#include <array>
#include <cstdint>
#include <cstdio>
#include <cstdlib>
#include <vector>
#include <thread>
#include <mutex>
#include <condition_variable>
#include <chrono>
using namespace std;
constexpr double pi=M_PI, tau=pi*2;
double sat(double x){return clamp(x,0.,1.);}
double smooth(double a,double b,double t){double u=sat((t-a)/(b-a));return u*u*(3-2*u);}
template<class T>T mix(T a,T b,double s){return a+(b-a)*s;}
double frac(double t){return t-floor(t);}
double gauss(double v){return exp(-v*v);}
double bump(double t,double center,double d){return gauss((t-center)/d);}
double curve(double x){return 4*x*(1-x);}
double hit(double t,double k=6){return t<0?0:exp(-k*t);}
double pop(double t,double d=.6){if(t<0)return 0;return 1-exp(-6*t/d)*cos(8*t/d);}
double key(double t,initializer_list<pair<double,double>> pts){
 auto p=pts.begin();double a=p->first,v=p->second;
 for(++p;p!=pts.end();++p){if(t<=p->first)return mix(v,p->second,smooth(a,p->first,t));a=p->first;v=p->second;}return v;
}
uint32_t h32(uint32_t n){n^=n>>16;n*=0x7feb352du;n^=n>>15;n*=0x846ca68bu;n^=n>>16;return n;}
double rn(int i){return (h32(i)>>8)/16777216.;}
struct V{
 double x,y;V(double x=0,double y=0):x(x),y(y){}
 V operator+(V a)const{return {x+a.x,y+a.y};}
 V operator-(V a)const{return {x-a.x,y-a.y};}
 V operator*(double s)const{return {x*s,y*s};}
 double length()const{return hypot(x,y);}
 V unit()const{return *this*(1/(length()+1e-9));} V perp()const{return {-y,x};}
 V rotate(double z)const{return {cos(z)*x-sin(z)*y,sin(z)*x+cos(z)*y};}
};
V ray(double q){return V(cos(q),sin(q));}
V bez(V a,V b,V c,V d,double t){double u=1-t;return a*(u*u*u)+b*(3*t*u*u)+c*(3*u*t*t)+d*(t*t*t);}
constexpr int K=0x131921,P=0xffefcb,R=0xf13d24,Y=0xffb414,B=0x087f92,D=0x00485d,VV=0x682b2d,OX=0xcc4b26,GG=0x91c1ae;
int W,H;double scale;
struct Ink{
 cairo_t* c;
 void save(){cairo_save(c);}void back(){cairo_restore(c);}
 void mv(double x,double y){cairo_translate(c,x,y);}void mv(V p){mv(p.x,p.y);}
 void rot(double a){cairo_rotate(c,a);}void size(double x,double y){cairo_scale(c,x,y);}void size(double s){size(s,s);}
 void go(double x,double y,double r=0,double z=1){save();mv(x,y);rot(r);size(max(.0001,z));}
 void color(int co,double a=1){cairo_set_source_rgba(c,(co>>16&255)/255.,(co>>8&255)/255.,(co&255)/255.,a);}
 void fill(int co,double a=1){color(co,a);cairo_fill(c);}
 void stroke(int co,double w,double alpha=1){color(co,alpha);cairo_set_line_width(c,w);cairo_stroke(c);}
 void M(double x,double y){cairo_move_to(c,x,y);}void L(double x,double y){cairo_line_to(c,x,y);}
 void M(V p){M(p.x,p.y);}void L(V p){L(p.x,p.y);}
 void C(double a,double b,double d,double e,double f,double g){cairo_curve_to(c,a,b,d,e,f,g);}
 void C(V a,V b,V d){C(a.x,a.y,b.x,b.y,d.x,d.y);}
 void z(){cairo_close_path(c);}void clip(){cairo_clip(c);}
 void cap(bool round=true){cairo_set_line_cap(c,round?CAIRO_LINE_CAP_ROUND:CAIRO_LINE_CAP_BUTT);}
 void path(initializer_list<V> pts){auto i=pts.begin();M(*i++);while(i!=pts.end())L(*i++);z();}
 void poly(initializer_list<V> pts,int co,double a=1){path(pts);fill(co,a);}
 void line(V a,V b,double w,int co,double alpha=1){M(a);L(b);stroke(co,w,alpha);}
 void taper(V a,V b,double wa,double wb,int co){V n=(b-a).unit().perp()*.5;poly({a+n*wa,b+n*wb,b-n*wb,a-n*wa},co);}
 void box(double x,double y,double w,double h,int co,double a=1){cairo_rectangle(c,x,y,w,h);fill(co,a);}
 void bg(int col){color(col);cairo_paint(c);}
 void ellipse(double x,double y,double w,double h,double r=0){
   go(x,y,r);size(max(.0001,w),max(.0001,h));cairo_new_sub_path(c);cairo_arc(c,0,0,1,0,tau);back();
 }
 void oval(double x,double y,double w,double h,int co,double r=0,double a=1){ellipse(x,y,w,h,r);fill(co,a);}
 void dot(double x,double y,double r,int co,double alpha=1){oval(x,y,r,r,co,0,alpha);}
 void circle(double x,double y,double r,double w,int co,double a=1){ellipse(x,y,r,r);stroke(co,w,a);}
 void arc(double x,double y,double r,double lo,double hi,double w,int co,double a=1){cairo_new_sub_path(c);cairo_arc(c,x,y,r,lo,hi);stroke(co,w,a);}
 void hatch(double x,double y,double w,double h,double ang,double space,double width,int co,double a=1){
   go(x,y,ang);for(double j=-h;j<h;j+=space){M(-w,j);L(w,j);}stroke(co,width,a);back();}
 void dots(double x,double y,double w,double h,double d,int co,double alpha=1,double taper=0){
    int j=0;for(double v=y;v<y+h;v+=d*.86,j++){
      double r=d*(.28+.19*taper*((v-y)*2/h-1));
      for(double u=x+.5*d*(j%2);u<x+w;u+=d){
         cairo_new_sub_path(c);cairo_arc(c,u,v,r,0,tau);
      }
      fill(co,alpha);
    }
 }
 void star(V p,double len,double inner,int n,int co,double phi=0,double jitter=0){
  for(int i=0;i<2*n;i++){V v=p+ray(i*pi/n+phi)*((i%2?inner:len)*(1+jitter*(rn(892+i)-.5)));if(i==0)M(v);else L(v);}
  z();fill(co);
 }
 void twinkle(double x,double y,double s,int co,double r=.0){
   go(x,y,r,s);M(0,-1.2);C(.07,-.25,.1,-.16,.92,0);C(.13,.13,.07,.19,0,1.21);C(-.09,.16,-.14,.12,-.92,0);C(-.14,-.1,-.07,-.22,0,-1.2);fill(co);back();
 }
 void digit(int n,double x,double y,double h,int co,double r=0){
   go(x,y,r,h/200);
   if(n==1) poly({{-63,-64},{2,-102},{41,-100},{35,99},{-24,102},{-19,-31},{-61,-10}},co);
   if(n==2){
     M(-73,-33);C(-75,-121,69,-129,71,-51);C(74,-4,37,16,-5,51);L(70,43);L(65,101);L(-72,98);L(-72,54);C(-38,23,14,-24,13,-43);C(14,-70,-22,-65,-22,-29);fill(co);
   }
   if(n==3){M(-69,-98);L(63,-101);L(64,-62);L(22,-14);C(101,-4,87,98,4,103);C(-43,106,-72,79,-76,41);L(-21,32);C(-15,74,28,58,20,28);C(17,14,-3,14,-26,17);L(-33,-11);L(6,-52);L(-67,-46);fill(co);}
   if(n==4){
     M(2,-101);L(51,-99);L(46,10);L(76,7);L(77,53);L(44,55);L(43,98);L(-9,101);L(-8,58);L(-83,58);L(-81,12);z();
     M(-4,-32);L(-37,13);L(-6,12);z();
     cairo_set_fill_rule(c,CAIRO_FILL_RULE_EVEN_ODD);fill(co);cairo_set_fill_rule(c,CAIRO_FILL_RULE_WINDING);}
   if(n==5){M(-66,-26);C(-79,-126,80,-124,65,-43);C(56,1,10,-3,13,36);L(-31,38);C(-44,-21,22,-22,15,-51);C(12,-70,-23,-58,-17,-31);fill(co);oval(-8,79,28,25,co,-.16);}
   back();
 }
 void disc(double x,double y,double rad,double spin=0,int col=R,int print=P,bool number=true){
    go(x,y,spin,rad*.01);dot(0,0,100,col);if(number)digit(4,0,0,134,print,-.055);
    arc(0,0,89,-1.3,-.36,1.82,print,.75);arc(0,0,89,2.08,3.63,2.5,print,.7);back();
 }
};
