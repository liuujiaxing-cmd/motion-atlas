#pragma once
#include "print.h"
struct Cat:Ink{
 void eye(int s,double open,V look,double surprise){
   go(s*84,-12,-s*(.23-surprise*.23));
   double ry=(61+surprise*24)*max(.01,open);
   if(open>.055){
     save();
     M(-75,2);C(-39,-ry*1.51,38,-ry*1.18,74,-5);C(47,ry*1.23,-31,ry*1.56,-75,2);z();clip();
     bg(Y);oval(-3,9,66,ry,Y);
     M(-74,3);C(-30,-ry*1.59,30,-ry*1.2,76,-5);C(27,-ry*.9,-26,-ry*1.19,-74,3);fill(OX,.49);
     double dx=look.x*(37-9*surprise),dy=look.y*21;
     oval(dx,dy,14+16*surprise,60+surprise*12,K,.035);
     oval(dx-5,dy-19,5+surprise*2,9+surprise*2,P,.17);
     back();
   }else{M(-65,1);C(-12,29,33,20,75,-9);C(45,10,0,49,-65,1);fill(Y);}
   go(0,-68-28*surprise,s*.08);size(s,1);
   M(-43,3);C(-17,-25,34,-26,53,-8);C(20,-16,-7,-11,-43,3);fill(P);
   back();back();
 }
 void face(double t,V gaze,double eyes=1,double joy=.7,double surprise=0,double wink=0,int whisk=K,double twitch=0){
    double tip=sin(t*2)*.043+twitch;
    for(int s:{-1,1}){
      save();size(s,1);go(123,-66,s*tip);
      poly({{-100,-18},{79,-161},{81,-58},{65,-42},{81,-49},{70,93}},K);
      poly({{5,-30},{64,-126},{51,-6},{34,-37},{41,-18}},R);
      poly({{38,-65},{64,-125},{51,-6},{45,-55}},VV);back();back();
    }
    M(0,157);C(-100,146,-193,89,-234,18);L(-195,29);L(-217,-5);L(-191,3);
    C(-193,-157,184,-168,194,-14);L(219,-24);L(200,11);L(236,-3);C(194,76,136,127,0,157);fill(K);
    for(int s:{-1,1}){
      eye(s,eyes*(s==1?1-wink:1),gaze,surprise);
      save();size(s,1);
      for(int i=-1;i<=1;i++){
        go(86,56+10*i, .016*sin(t*5+i*2)+i*(.213+surprise*.062)+.08*twitch);
        double j=i*9-.7;
        M(0,0);C(99,-8+j,187,-15+j,257-abs(i)*29,-3+j);C(156,-8+j,57,2,0,4);fill(whisk);
        M(0,0);C(45,-3+j*.3,94,-10+j*.82,116,-8+j);L(111,-3+j);C(66,-3+j*.45,26,4,0,4);fill(P);
        back();
      }
      for(int k=0;k<3;k++)dot(53+14*(k%2),48+9*k,2.9,Y);
      back();
    }
    poly({{-24,26},{25,24},{-1,48}},R);taper({-12,31},{10,29},3,.3,P);
    if(joy<0)oval(0,83,8-13*joy,13-16*joy,P);
    else{
      M(-81,75);C(-26,97+joy*23,52,90+joy*5,96,55-11*joy);C(48,100+60*joy,-29,116+42*joy,-81,75);fill(P);
      if(joy>.4){taper({-33,90},{-26,127},4,1,K);taper({22,85},{20,136},4,1,K);taper({61,70},{51,116},4,1,K);}
      M(-78,73);L(-61,91);L(-51,82);fill(P);
    }
 }
 void collar(){
   poly({{-121,108},{103,122},{96,153},{-111,150}},Y);
   dot(22,158,25,K);dot(22,157,20,Y);line({6,160},{40,157},3,K);dot(23,164,4,K);dot(16,147,3,P);
 }
 void mitten(double x,double y,double angle,double sc=1,double spread=0){
   go(x,y,angle,sc);oval(0,-5,54,49,K);
   for(int j=-1;j<=1;j++){
     go(j*(32+spread*8),j==0?26:16,-j*(.26+spread*.25));
     oval(0,0,23,35,K);
     M(-7,29);C(-13,21,-8,13,-4,9);C(-6,18,-4,26,-7,29);fill(P);
     back();
   }
   back();
 }
 void arm(V a,V b,V c,V d,double w,double w2,int col){
   // ribbon through articulated poses
   const int N=36;V other[N+1];
   for(int i=0;i<=N;i++){
    double u=double(i)/N;V p=bez(a,b,c,d,u);
    V v=(bez(a,b,c,d,u+.001)-bez(a,b,c,d,u-.001)).unit().perp()*(mix(w,w2,u)*.5);
    if(i==0)M(p+v);else L(p+v);other[i]=p-v;
   }for(int i=N;i>=0;i--)L(other[i]);z();fill(col);
 }
 void note(double x,double y,double r,double sc,int co,int type=0){
   go(x,y,r,sc);oval(-10,17,20,13,co,-.39);line({6,17},{6,-54},7,co);
   if(type==1){poly({{3,-54},{59,-68},{58,-52},{3,-36}},co);line({55,-62},{55,2},7,co);oval(39,3,20,13,co,-.39);}
   else{M(3,-55);C(18,-51,45,-29,24,-6);C(27,-32,10,-30,4,-37);fill(co);}
   back();
 }
 void stride(double t,double lift,double reach,double glance=0,int edge=K){
   double ang=t*tau;
   double run=1-lift;
   double flex=sin(ang)*run;
   double tall=cos(ang*2)*run;
   V hip={-121-35*lift-19*flex,-3+15*flex-18*lift};
   V shoulder={101+18*lift,-21+15*tall};
   V base=hip+V(-14,-10);
   double flap=sin(ang*.5);
   V u=base+V(-170,-194+122*flex-40*flap);
   V v=u+V(-140,-20-90*flap+46*flex);
   V tip=v+V(-50,36+54*flap+58*lift);
   arm(base,base+V(-128,0),u+V(80,10),u,51,39,K);
   arm(u,u+V(-104,-19),v+V(3,-78),tip,39,22,K);dot(tip.x,tip.y,11,K);
   V end;
   for(int k=0;k<4;k++){
     bool front=k%2,far=k<2; double s=far?-1:1;
     V root=front?shoulder:hip;
     double q=frac(t+far*.5+(front?.12:.49));
     double shift=q<.37?1-2*q/.37:-cos(pi*(q-.37)/.63);
     double bend=q<.37?0:sin(pi*(q-.37)/.63);
     V paw=root+V(139*shift+(front?25:-21),151-bend*79-root.y-14*tall);
     V air=front?V(303+103*reach-s*38, -27-95*reach+s*54):V(-306+s*43,19+s*58);
     paw=mix(paw,air,lift);
     V knee=mix(root,paw,.55)+V((front?-1:1)*(53+22*bend)*(1-.87*lift),-17*lift);
     int co=far?D:K;
     arm(root,root+V(front?-4:16,34*(1-lift)),knee,paw,front?49:74,25,co);
     double pr=-.12+lift*(front?-.32:.01)+.64*bend*(1-lift);
     oval(paw.x+14,paw.y,33,16,co,pr);
     if(!far) for(int j=0;j<2;j++){V p=paw+V(29+j*8,0).rotate(pr);taper(p+V(-3,-5),p+V(3,8),3,1,P);}
     if(k==1){
       M(hip+V(1,-63));C(hip+V(70,-85),shoulder+V(-76,-34+35*flex),shoulder+V(37,-74));
       C(shoulder+V(84,3),shoulder+V(46,34),shoulder+V(18,48));
       C(shoulder+V(-64,87),hip+V(80,-1),hip+V(-1,58));C(hip+V(-96,64),hip+V(-96,-65),hip+V(1,-63));fill(K);
       arm({89,-22},{132,-25},{168,-64},{177+19*lift,-124+12*tall},83,98,K);
       go(181+12*lift,-104+12*tall,.68,.478);collar();back();
     }
   }
   go(181+19*lift,-129+12*tall,-.13+.09*flex+.16*lift,.59);
   face(t,{.99-.33*glance,-.18+glance},1,.4-lift*.6,reach*.75,0,edge);back();
 }
};
