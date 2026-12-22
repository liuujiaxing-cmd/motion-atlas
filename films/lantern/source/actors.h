#include "ink.h"
// A narrow strip of a longer path. Y is up in actor space.
constexpr int black=0x141821, soot=0x242329, red=0x723821;
struct Actors:Pen{
 double t,walk,pace; // clock, distance in coat lengths, speed
 V wick; double light=1;
 void paper(double bright,double sw){
   // hand-bound oiled paper; split bamboo hoops
   M(0,0); L(-5,-7); L(5,-7);L(0,0);S(0x643317,1.45);
   oval(0,-17,10.2,11.4,0xd35817);oval(.3,-17,8.8,10.7,0xff9b29);
   oval(.25,-17,7.2,10,0xffd153);oval(.4,-17.7,5.6,8,0xfff3b1,bright);
   oval(.5,-18,4,6,0xfffeed,.9);
   for(int i=-1;i<=1;i+=2){
     M(i*3,-7);C(i*7,-11,i*7,-23,i*3,-27);S(0xd87419,.8,.52);
   }
   line({-5,-7},{5,-7},2.9,0x692611);line({-4,-27},{4,-27},2.8,0x8b3a13);
   M(0,-28);C(0,-33,-3+sw,-32,-1+sw,-39);S(0xd44014,1.9);
   M(0,-30);L(-4+sw,-38);S(0xa3280d,1.4);
   wick={0,-17.5};cairo_user_to_device(c,&wick.x,&wick.y);
 }
 void man(double cycle,double speed,double slope){
   double p=tau*cycle, b=speed*sin(2*p-.92)*1.58-.6*speed*cos(2*p)+.4*sin(3*t);
   double rise=cos(p)*speed;
   for(int foot=0;foot<=1;foot++){
     double f=frac(cycle+.5*foot),s=ss(.60,1,f),lift=sin(pi*sat((f-.6)/.4));
     double x=(.30-f+s)*74;
     double h=8.0*lift*(1.2-s*.5)*speed+slope*x;
     V a={-1+2.*foot,44+b},z={x-1,h+5},k=ik(a,z,22,21,1.);
     int cloth=foot?0x26242a:0x131721;
     brush(a,k,13,10,cloth);brush(k,z,8.5,5.8,cloth);
     if(foot){
       V m=z+(k-z)*.76;
       brush(m,z,7.,5.0,0x494038);line(m,m+(z-m)*.7,1.7,0x695546);
       for(int i=1;i<5;i++)line(z+(m-z)*(.15*i)+V(-2,0),z+(m-z)*(.15*i)+V(2.5,-1),1.2,0x26232a);
     }
     save();move(z.x,z.y);rot(.15*(s*2-1)*lift-.48*sin(tau*sat((f-.51)/.49))*speed+slope);
     M(-3,1);L(2,1);C(5,-1,8,-3,12,-2);L(11,-5);L(-4,-5);F(black);
     restore();
   }
   save();move(0,b);rot(-.072*rise*.15+.008*sin(t*4));
   double wind=sin(4*t)+.7*sin(7*t+.6),flap=-2*wind-3*rise;
   // pleats and hem, wet red-brown traveling coat
   M(-7,78);C(-9,57,-14,45,-21+flap,31);L(-12+flap,32);L(-9+flap,30);
   C(1,29,10+flap*.25,29,17+rise*4,35);L(8,57);L(14,75);F(0x40282a);
   M(2,64);L(9,67);L(9,49);L(17+rise*4,35);L(5,33);L(3,45);L(1,32);L(-10+flap,31);F(0x78382a);
   M(7,50);L(14+rise*4,35);L(10+rise*4,36);F(0xbb6432);
   M(-6,55);L(-7+flap,35);L(-3+flap,41);F(0xa36343,.52);
   // rear hand holds the bridle
   brush({-3,70},{-12,56},15,14,soot);brush({-12,56},{-18,48},13,9,soot);
   oval(-19,47,3,3.8,0x50352a);
   // basket and a straw rain cape
   poly({{-11,76},{-24,76},{-20,52},{-5,52}},black);
   oval(-16,76,11,4.8,0x252020);line({-24,69},{-10,71},2,0x5c4c3b);
   M(8,83);C(-7,82,-14,72,-19,63);L(-26+wind,51);L(-15,55);L(-13,52);L(8,62);L(15,78);F(0x342e2b);
   for(int i=0;i<18;i++){
     double f=uni(i+7201);
     M(1+9*f,81);C(-14+21*f,76,-12+21*f,67,-26+wind+34*f,49+12*f+6*uni(i+73));S(i%2?0x221f21:0x97724b,1.2,.57);
   }
   // throat and profile
   oval(9,84,7.8,8.6,0x282124);
   poly({{10,88},{16,88},{17,85},{19,82},{17,82},{16,77},{11,78}},0xc06c39);
   poly({{13,79},{16,79},{14,73},{11,77}},0x351e1e);
   M(4,84);L(14,75);L(11,71);L(1,79);F(0xa84722);
   // woven bamboo hat, thin glints on the brim
   save();move(9,89);rot(-.14+.035*sin(p*2+.7)+.022*cos(t*3));
   M(-21,0);C(-14,2,-6,7,-2,11);L(2,11);C(7,7,17,2,22,0);C(17,-1,1,-3,-21,0);F(0x1c1a1d);
   poly({{-19,.5},{0,10},{20,.6},{7,1}},0x604632);
   for(int j=-3;j<=4;j++)line({j*.62,8},{4.2*j,.7},.87,j%2?0x211f21:0x886045,.72);
   line({6,0},{21,0},1.5,0xf39849);
   restore();
   // carrying pole
   double ax=24+1.4*rise,ay=64+1.25*sin(2*p+.45)*speed;
   double drop=.84*sin(p-.32)*speed+.43*sin(4*t);
   V a={7,72},elbow={11,57},hand={ax,ay},hook={ax+26.,ay+12.+drop*2.};
   brush(a,elbow,13,13,0x452727);brush(elbow,hand,13,8,0x8a4228);
   line({11,65},{23,67},2.5,0xc6622d);
   line({15,59},hook,1.97,0x322321);line({30,ay+3.},hook,1.,0xffab50);
   oval(ax,ay,3.6,3.3,0xe18a44);
   save();move(hook.x,hook.y);rot(-.1+.14*speed*sin(p-.8)+.041*sin(t*4+.4));
   paper(.9+.09*sin(t*13),-3+2*wind);
   restore();restore();
 }
 void beast(double cycle,double speed,double slope,double chew){
   double p=tau*cycle,hop=sin(2*p-1.1)*1.35*speed+.35*sin(t*3),nod=cos(p*2-.45)*speed;
   // Footfall order: left hind, left fore, right hind, right fore
   auto leg=[&](int near,int fore){
     const double f=frac(cycle-.5*near-.25*fore),s=ss(.62,1,f),lift=sin(pi*sat((f-.62)/.38));
     double x=(fore?27:-28)+(.31-f+s)*88;
     double h=10*lift*(1.22-.4*s)*speed+slope*x;
     V root=V(fore?27:-30,(fore?48:50)+hop),toe=V(x,h+5);
     int c1=near?0x282125:0x16171e;
     if(fore){
       V k=ik(root,toe,21.5,24.4,1);
       brush(root,k,10,5,c1);brush(k,toe,5,3.6,c1);
       brush(root+(k-root)*.24,root+(k-root)*.78,9,5.5,c1);
       if(near)line(root+V(4,0),k+V(2,0),1.1,0x695044);
     }else{
       V k=V(-23+8*sin(p+pi*near),35.+hop+lift*4);
       V l=ik(k,toe,18,20,-1.);
       brush(root,k,19,11,c1);brush(k,l,11,4.85,c1);brush(l,toe,4.5,3.8,c1);
       if(near)oval(root.x+1,root.y,8,10,0x3f3230);
     }
     poly({{x-2,h+6},{x+1.4,h+6},{x+5,h+.3},{x-2.6,h+.1}},0x131720);
   };
   leg(0,0);leg(0,1);
   save();move(0,hop);
   double tail=4*sin(p)+7*sin(1.27*t)+17*pow(.5+.5*sin(t*3),12.);
   M(-34,57);C(-50,53,-39-tail*.7,31,-52-tail,20);C(-36-tail*.6,22,-45,43,-31,53);F(black);
   M(-34,56);C(-49,57,-41-tail*.7,31,-54-tail,24);S(0x342c29,2.4);
   M(-40,52);C(-38,67,-23,67,-12,64);C(7,59,25,66,36,61);C(46,54,33,35,25,34);C(7,28,-8,30,-18,39);L(-34,37);C(-37,40,-41,43,-40,52);F(soot);
   oval(-28,52,11,10.5,0x3b3131);
   restore();
   leg(1,0);leg(1,1);
   save();move(0,hop);
   move(27,52);rot(-.115+.085*nod-.11*chew);
   M(-3,-5);L(-4,10);C(6,17,13,25,22,27);L(26,19);C(20,9,14,-7,4,-11);F(0x272226);
   M(1,7);C(10,9,12,19,23,21);L(16,8);L(7,-5);F(0x483636);
   for(int i=0;i<9;i++)line({i*2.4,11+1.6*i},{i*2.4-3,14.+1.8*i},2.1,0x181820);
   move(22,22);rot(.17*nod-.13*chew);
   M(-6,5);C(4,11,7,3,9,0);L(18,-18);L(16,-23);L(9,-23);C(5,-15,-12,-9,-6,5);F(0x302629);
   M(13,-12);L(18,-18);L(16,-23);L(9,-23);L(7,-17);F(0x77604a);
   for(int i=0;i<2;i++){save();rot(.65-i*.79+.14*sin(t*3+i)+.38*pow(.5+.5*cos(7*t+i),10));
     M(-3,4);C(-6,12,-4,18,-1,22);C(2,17,3,9,0,2);F(0x231f23);restore();}
   oval(5,-4,1.35,1.1,0xf6b961,.86);
   line({-3,6},{7,-17},2,0x943624);line({6,-17},{15,-13},2,0xb75125);
   line({0,6},{6,-1},1.15,0xc88245);
   line({11,-19},{16,-19},1.5,black);
   V bit(11,-17);cairo_user_to_device(c,&bit.x,&bit.y);
   restore();
   save();move(0,hop);rot(.031*sin(p+.6));
   // loaded pannier, ropes, bedroll
   M(-25,48);L(-22,67);C(0,60,11,71,18,68);L(24,41);L(-23,37);F(0x5c2925);
   M(-21,43);L(20,46);S(0xab5738,2,.7);
   M(-22,58);C(-33,67,-22,79,-20,82);L(11,83);C(20,82,21,67,18,61);F(0x191b22);
   oval(-4,77,20,7.5,0x4d3c32);oval(0,83,13,3.8,0x282426);
   line({-8,85},{-8,72},2.4,0x856645);line({6,85},{6,72},2,0x92704c);
   for(int i=0;i<2;i++){
     save();move(-12+18*i,56);rot((i-.7)*-.09);
     poly({{-9,-11},{-10,13},{-7,15},{7,14},{10,11},{9,-11}},0x171a21);
     poly({{-8,-9},{-9,12},{8,13},{8,-8}},i?0x5a4233:0x41332c);
     line({-9,10},{8,11},2.1,0x796045);line({-9,6},{8,5},2.2,0x2a2323);
     line({-6,14},{6,-9},1.6,0x917252);line({6,14},{-6,-9},1.4,0x301e1a);
     restore();
   }
   restore();returnBit=bit;
 }
 V returnBit;
};
