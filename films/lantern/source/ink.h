#include <cairo.h>
#include <cmath>
#include <cstdint>
#include <cstdio>
#include <cstdlib>
#include <algorithm>
#include <vector>
#include <string>
#include <array>
using namespace std;
constexpr double pi=M_PI,tau=2*M_PI;
template<class T> inline T sq(T x){return x*x;}
inline float sat(float x){return fmaxf(0,fminf(1,x));}
inline float ss(float a,float b,float x){float p=sat((x-a)/(b-a));return p*p*(3-2*p);}
inline double frac(double x){return x-floor(x);}
inline double ler(double a,double b,double t){return a+(b-a)*t;}
inline unsigned hash0(unsigned x){x^=x>>16;x*=0x7feb352du;x^=x>>15;x*=0x846ca68bu;x^=x>>16;return x;}
inline float uni(unsigned x){return float(hash0(x)>>8)/16777216.f;}
struct V{
 double x,y;
 V(double a=0,double b=0):x(a),y(b){}
 V operator+(V b)const{return {x+b.x,y+b.y};} V operator-(V b)const{return {x-b.x,y-b.y};}
 V operator*(double a)const{return {a*x,a*y};}
 V normal() const{return V(-y,x);}
 double len()const{return hypot(x,y);}
};
static V ik(V a,V b,double r1,double r2,double side){
 V d=b-a; double L=max(1e-6,d.len()),u=(L*L+r1*r1-r2*r2)/(2*L);
 return a+d*(u/L)+d.normal()*(side*sqrt(max(0.,r1*r1-u*u))/L);
}
struct Pen{
 cairo_t* c;
 void save(){cairo_save(c);} void restore(){cairo_restore(c);}
 void move(double x,double y){cairo_translate(c,x,y);}void rot(double a){cairo_rotate(c,a);}
 void scale(double a,double b){cairo_scale(c,a,b);}
 void ink(int rgb,double a=1){cairo_set_source_rgba(c,(rgb>>16&255)/255., (rgb>>8&255)/255.,(rgb&255)/255.,a);}
 void M(double x,double y){cairo_move_to(c,x,y);}void L(double x,double y){cairo_line_to(c,x,y);}
 void C(double a,double b,double d,double e,double f,double g){cairo_curve_to(c,a,b,d,e,f,g);}
 void F(int color,double alpha=1){ink(color,alpha);cairo_fill(c);}
 void S(int color,double w,double a=1){ink(color,a);cairo_set_line_width(c,w);cairo_stroke(c);}
 void oval(double x,double y,double a,double b,int color,double alpha=1,double z=0){
 save();move(x,y);rot(z);scale(a,b);cairo_arc(c,0,0,1,0,tau);restore(); F(color,alpha);}
 void line(V a,V b,double w,int col,double alpha=1){M(a.x,a.y);L(b.x,b.y);S(col,w,alpha);}
 void poly(initializer_list<V> li,int col,double alpha=1){for(V v:li)L(v.x,v.y);F(col,alpha);}
 void brush(V a,V b,double w,double m,int col){
 V d=b-a,q=d.normal()*(.5/(.01+d.len()));poly({a+q*w,b+q*m,b-q*m,a-q*w},col);
 oval(a.x,a.y,w*.5,w*.5,col);oval(b.x,b.y,m*.5,m*.5,col);
 }
 void init(){
 cairo_set_line_join(c,CAIRO_LINE_JOIN_ROUND);
 cairo_set_line_cap(c,CAIRO_LINE_CAP_ROUND);
 }
};
