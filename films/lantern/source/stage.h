#include "actors.h"
constexpr double WD=960,HT=5120./3., mid=479;
double ground(double x){
 double z=abs(x-mid);
 return 1318+0.00069*sq(min(z,258.))+max(z-258.,0.)*.255;
}
double bodyX(double t){return 855-37.2*t-3.2*sin(1.224*t)-.42*sin(2.7*t)+12*ss(8,12,t);}
struct Walk: Actors{
 void procession(double time){
   t=time;
   const double h=.496,k=.477,x=bodyX(t),mx=x+68.+sin(.92*t+.58)*2.15;
   auto slope=[](double x){return (ground(x+3)-ground(x-3))/6.;};
   save();move(mx,ground(mx));scale(-k,-k);
   beast((1070-mx)/(88*k),1,slope(mx),.48+.48*sin(1.7*t));restore();
   save();move(x,ground(x));scale(-h,-h);
   double u=(920.-x)/(74*h);man(u,1,slope(x));restore();
   V bit=returnBit;cairo_device_to_user(c,&bit.x,&bit.y);
   double hx=x+9.1,hy=ground(x)-24-.73*sin(tau*2*u-.92);
   double sag=3.45+1.35*sin(.92*t+.58)+.34*sin(t*7);
   M(hx,hy);C(.68*hx+.32*bit.x,.68*hy+.32*bit.y+sag,.3*hx+.7*bit.x,.3*hy+.7*bit.y+sag,bit.x,bit.y);S(0x211d20,1.03);
   cairo_device_to_user(c,&wick.x,&wick.y);
 }
 void flight(double time){
   // crows pushed up from the saddle by the mule's bell
   for(int i=0;i<5;i++){
     const double u=(time-9.71-.32*i-.13*sin(7.41*i))*.114;
     if(u<=0||u>1)continue;
     double a=sat(u*2.7),b=uni(11+i),r=uni(190+i);
     double x=138+940*(u-.043*sin(6.28*u))+i*8+20*sin(5*u+7*b)*a;
     double y=1262-415*sin(1.62*u)-80*sin(3*pi*u+.6)*a-145*u-(i*19+45*r)*a;
     double wave=sin((26+6*b)*time+19*b+3.45*sin(time*4+r))*(.32+.68*ss(-.15,.76,cos(4.1*time+r*3)))+.14;
     double scale=ler(1.1,.42,u)*(.8+r*.54);
     save();move(x,y);this->scale(scale,scale);rot(-.37+.55*sin(u*9+b));
     double near=-wave*6.4, far=-wave*5.4-1.95;
     int c1=0x212932; double fade=ss(.0,.08,u)*ss(1.,.81,u)*(.98-.6*u);
     M(-1,0);C(-2,far*.75-1,-2,far*.71-1,-6,far);C(-1,far*.76+.4,0,far*.62+1,1,0);F(c1,fade*.86);
     M(-4,.5);C(-2,0,1,-1.8,2,-.9);L(3.7,-.52);C(1,0,0,1.8,-4,.5);F(c1,fade);
     M(-1.5,.3);C(-1,near*.47-1,0,near*.87-1,7,near);C(3,near*.86+.6,3,.8,0,.65);F(c1,fade);
     restore();
   }
 }
};
