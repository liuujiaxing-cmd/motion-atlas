#pragma once
#include "cat.h"
struct Jazz:Cat{
 void flash(V o,int n,double radius,double a,int co,double d=0,double width=1){
   for(int j=0;j<n;j++){
    double t=a+tau*(j+rn(j)*.4)/n;
    V v=o+ray(t)*(radius*(.75+.45*rn(30+j)));
    taper(v,o+ray(t)*d,width*(45+120*rn(87+j)),1,co);
   }
 }
 void vinyl(double b,double r){
    save();size(r/500);
    dot(0,0,500,K);
    for(int i=0;i<44;i++){
       double h=i*6+186;
       circle(0,0,h,i%9==2?4:1.5,(i%6==0?P:B),.19+rn(i)*.17);
    }
    circle(0,0,490,3,P,.7);circle(0,0,469,9,D);circle(0,0,461,2,GG,.6);
    for(int k=0;k<2;k++){
     go(0,0,-.35+k*pi+.046*sin(5*b));
     for(int i=0;i<50;i++){
       double h=i*5.36+194;
       arc(0,0,h,.2+rn(22+i)*.2,.66+rn(15+i)*.25,1+2*rn(i),i%5==1?P:GG,.18+.51*rn(i+19));
     }
     back();
    }
    rot(.32+b*1.46);
    for(int i=0;i<12;i++){double a=rn(63+i)*tau;arc(0,0,235+rn(i+49)*226,a,a+.23,1.5,P,.56);}
    dot(0,0,179,R);circle(0,0,165,2,K);circle(0,0,159,3,Y);
    for(int i=0;i<48;i++)line(ray(i*pi/24)*147,ray(i*pi/24)*(i%4?139:131),i%4?2:4,VV);
    digit(4,-62,-30,131,P);digit(4,68,32,130,P);line({-62,102},{62,-105},9,K);
    dot(0,0,21,K);dot(0,0,12,P);dot(3,4,8,D);back();
 }
 void start(double b){
    bg(Y);
    poly({{-4,0},{654,0},{219,900},{-3,900}},R);poly({{1281,0},{1740,0},{1630,950},{540,950}},B);
    save();path({{1010,0},{1400,0},{925,900},{570,900}});clip();dots(570,-50,875,1040,18,P,.68,-1);back();
    hatch(1504,852,518,87,-.77,12,5,K);
    for(int i=0;i<8;i++)line({1600.,16.+24*i},{1024.,408.+i*25},5,D);
    double push=smooth(3.32,4,b);
    double z=1.13+hit(b,5)*1.45+push*3.6-.09*b;
    V o=V(570+28*b,454+124*hit(b,5));
    go(o.x,o.y,-.28+.11*b,z);
    dot(-32,39,506,VV);vinyl(b,511);
    go(371+113*hit(b,4)-52*b,187+.8*b,-.8+.45*hit(b,2),.93);
    save();mv(0,27);box(-23,-60,743,99,K);back();
    box(129,-57,670,109,K);box(143,-40,713,66,Y);box(129,11,710,16,OX);
    line({161,-25},{819,-25},5,P);
    poly({{-19,-57},{173,-63},{184,67},{79,88},{-48,33}},K);
    poly({{-6,-48},{156,-51},{172,42},{63,56},{-26,18}},P);
    poly({{-19,-37},{97,-39},{124,45},{54,52},{-32,12}},B);
    poly({{-30,12},{118,29},{124,45},{54,52}},D);
    for(int i=0;i<4;i++)line({50.+i*13,-40},{57.+i*13,-3},6,K);
    dot(7,-9,19,K);dot(7,-9,13,Y);line({1,-16},{13,0},4,K);
    for(int j=0;j<2;j++){dot(134,-24+48*j,9,K);dot(132,-26+48*j,3,P);}
    line({-22,12},{-48,55},6,P);
    double fx=bump(b,.36,.13)+.64*bump(b,1,.12)+.58*bump(b,2,.1)+.8*bump(b,3,.11);
    if(fx>.05)star({-48,55},128*fx,26*fx,9,Y,.7*b,1.18);
    back();back();
    for(int i=0;i<4;i++)twinkle(1330+105*(i%2)+62*sin(i*2),151+i*134,25+49*bump(b,i+.37,.25),P,.5*i+b*.32);
    if(b>2)note(1310,761-183*(b-2),.13*b,1.35*pop(b-2),P,1);
 }
 void pad(int n,double x,double y,double strike,bool empty,bool q,double b){
    go(x,y,0,1);
    int co=n==0?Y:n==1?B:n==2?K:R;
    int text=n==0?K:P;
    int shade=n==0?OX:n==1?D:n==2?D:VV;
    line({-76,620},{0,91},46,K);line({-65,620},{8,91},11,P);
    line({-8,223},{90,608},20,K);
    if(strike>.035)star({4,0},248+94*strike,130,12,n==0?B:Y,.2+.11*n,1.08);
    go(0,29-40*strike,.08*(n%2?1:-1),1+.18*strike);
    dot(-12,21,151,K);
    dot(-5,13,147,P);
    dot(0,1,145,K);
    dot(1,0,135,empty?P:shade);
    if(empty){
       for(int i=0;i<31;i++)arc(0,0,117,i*tau/31,i*tau/31+.125,5,K);
       if(q)digit(5,0,0,153,R,-.3+sin(2*b)*.16);
    }else{
     go(0,-8-42*strike,.1*strike,1);
     if(n==3)disc(0,0,130,0);
     else{dot(0,0,130,co);arc(0,0,118,2.2,4.1,3,text,.69);arc(0,0,118,-1.2,.3,1.7,text,.74);digit(n+1,0,1,168,text,-.09);}
     back();
    }
    back();back();
 }
 void count(double b,bool encore){
    double v=b-(encore?48:4);bg(P);
    double e=encore?.667:1;
    poly({{0,0},{1650,0},{1640,112},{-15,423}},encore?Y:B);
    poly({{0,819},{1599,585},{1670,900},{-20,990}},encore?B:Y);
    save();path({{-59,64},{1099,6},{-17,357}});clip();dots(-66,0,1200,359,15,D,.91,-1);back();
    for(int i=0;i<5;i++){
      taper({-40,498.+21*i},{1720,138.+23*i},6,3,encore?R:D);
      line({-34.,801+i*18.},{1667.,496+i*18.},5,K);
    }
    double zoom=1+.036*sin(.41*v)+.15*bump(v,11,.38)+.045*hit(v);
    V cen={800,414};go(cen.x,cen.y,0,zoom);mv(cen*-1);
    double vanish=smooth(10.4,11.35,v);
    double px=encore?884+87*sin(v*2):941+220*smooth(6,10.8,v)+206*vanish;
    double py=encore?90+35*sin(v*4.7)+92*smooth(6.4,7,v):
      key(v,{{0,-488},{3.25,-320},{4.3,-95},{5.2,-109},{6.3,49},{7.1,22},{8.4,156},{9.57,144},{10.5,151},{11.41,-321},{12.33,-119},{13.85,49},{14.67,73},{15.2,118}});
    if(py>-270){
      go(px,py,encore?-.21*cos(v*2):.14*cos(v*2.8)-.23*vanish,1.21);
      size(1,-1);collar();face(b,{encore?.83*sin(v*1.64-1):key(v,{{0,-1},{4.99,-1},{5.13,-.36},{6,-.36},{6.08,.08},{7,.08},{7.1,.86},{8,.88},{8.15,-1},{9,-1},{9.15,-.5},{10,-.5},{10.12,.87},{10.7,.87},{12,-1},{14,-1},{14.16,.5}}),-.76},1-bump(v,8.59,.11)-bump(v,5.64,.12),.85,v>15?.72:0,encore?bump(v,7.33,.21):0);
      back();
    }
    V pad4={1340,455};
    double f=encore?key(v,{{0,0},{1.5,0},{2.26,.48},{2.4,.37},{2.667,1},{2.84,1},{3.43,0}}):
       key(v,{{0,0},{8.99,0},{9.85,.54},{10.13,.51},{10.46,1},{10.56,1},{11.28,0}});
    bool missing=encore?v<2+e:v>=10.5;
    for(int i=0;i<4;i++){
       double tm=i==3&&encore&&v<5?2+e:i;
       double k=v-tm;if(k>=0)k=fmod(k,4.);
       double h=(i==3&&missing)?0:hit(k,4);
       double y=607-51*i+24*sin(i*2.36)-315*h*0.02;
       if(!encore)y+=789*(1-pop(v-i*.137+.15,.95));
       if(i==3)pad4.y=y+20;
       double x=260+360*i;
       pad(i,x,y,h,i==3&&missing,(v>=15&&!encore)||(encore&&v<1.8),v);
       if(h>.08){go(x-134,y-139-67*h,.14*(i-2)*h,h);note(0,0,.2,1.31,i==0?R:K,i%2);back();}
    }
    if(f>0){
       V a=V(px-223,-113),p=mix(V(1650,-267),V(pad4.x+17,pad4.y-112),f);
       arm(a,{1691,-242},p+V(-13,-149),p,99,70,K);
       if(missing&&(!encore||v<2+e)){
         V d=p+V(-15,111);
         disc(d.x,d.y,130,.41*(1-f));
       }
       mitten(p.x,p.y,-.18,1.12,.37);
    }
    if(encore&&v>6.75){
      for(int i=0;i<19;i++){
        double t=v-6.75;
        V p=V(1318,448)+ray(-pi*.28-2.7*rn(122+i))*t*(300+698*rn(i+19))+V(0,228*t*t);
        go(p.x,p.y,7*t+i);box(-7,-20,14,40,(int[]){R,Y,K,B}[i%4]);back();
      }
    }
    back();
 }
 void thief(double b){
   double v=b-20;bg(R);
   save();path({{0,0},{1178,0},{0,656}});clip();dots(-7,-10,1200,699,17,VV,.64,-1);back();
   star({842,622},1134,385,14,Y,.88,.85);
   double j=bump(v,2.66,.18);double pull=smooth(2.52,3.99,v);
   double z=3.37+hit(v)*.58-1.13*smooth(.93,1.29,v)+.27*j-.89*pull;
   V head={799-269*pull,367-49*j-78*pull};go(head.x,head.y,.042-.142*smooth(.89,1.2,v)+.134*j+.18*pull,z);
   poly({{-85,78},{-143,372},{194,418},{94,81}},K);collar();
   double eye=key(v,{{0,-.9},{.41,-.9},{.6,.82},{1.34,.79},{1.53,.05},{2.18,.075},{2.39,.7},{3.6,.9}});
   face(v,{eye,.08+.77*smooth(1.13,1.5,v)},1-bump(v,.91,.139),v<2.46?.89:-1,smooth(2.34,2.58,v),0,K,.18*j);back();
   V ball={813+919*pull,785-235*smooth(1,1.33,v)-78*j-133*pull-240*curve(pull)};
   V hand=mix(ball+V(24,129),V(776,1150),smooth(2.36,3.5,v));
   arm({215,1080},{455,951},{718,998},hand,224,179,K);
   dot(ball.x,ball.y,158+23*j,K);disc(ball.x,ball.y,151+23*j, -.143+4.7*pull);
   mitten(hand.x,hand.y,pi+.2+.72*pull,2.44,j);
   if(v>1.35&&v<2.6)twinkle(ball.x+101,ball.y-98,67*bump(v,1.73,.27),P,-v);
   if(v>2.5)for(int k=0;k<3;k++){
     double a=pop(v-2.5-.1*k);
     V o=head+ray(-.6+k*.3)*(247*z);
     taper(o,o+ray(-.6+k*.3)*(a*114),3,a*43,P);
   }
 }
};
