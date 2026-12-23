#pragma once
#include "garden.h"
struct Set:Garden{
 void workshop(){
   for(int j=-9;j<=5;j++)rect(T(V(0,-.061f,j*.844f)),{12,.06,.419},j%3?table:bark);
   for(int j=-3;j<=3;j++){
     for(float x:{-3.54f,3.54f})bolt(T(V(x,.002,j*.844f+.28f)).tip(-pi/2),.06,bronze,j);
   }
   for(int j=0;j<17;j++){
      float a=rn(92+j),z=mix(-2.18f,2.37f,a);
      float x=(j%2?1:-1)*(2.51f+.79f*rn(13*j+212));
      if(j%5==1)x*=.56;
      if(x>-.2&&x<2&&z>-1.21&&z<1)z-=1.99;
      T d=T(V(x,.016,z)).tip(-pi/2).rot(4*rn(j));
      if(j%3==0)gear(d,.17f+.33f*rn(j+81),20,j%2?bronze:honey,.056);
      else {bolt(d,.055,tin,j);ring(d.at({.11,.11,0}),.083,.015,bright,16,6);}
   }
   for(int i=0;i<9;i++){
     float x=3.77*cos(i*2.39),z=-3.6+.651f*sin(i*2.39),r=.161+.21*rn(i+62);
     float h=.532+rn(i+51)*1.7;
     T a=T(V(x,.01,z)).tip(-pi/2);
     drum(a.at(Z*(h*.5)),r,h,i%2?bark:dark);
     for(float j:{0.f,.97f})drum(a.at(Z*(h*j)),r*1.17,.062,gold);
     for(int j=0;j<16;j++)ring(a.at(Z*(.071f+j*h*.054)),r,.027,i%2?bronze:pine,16,6);
     drum(a.at(Z*h),r*.481,.33f,bronze);
   }
   // high shop window and cabinets
   rect(T(V(0,2.44,-6.3)),{17,7,.31},Mat({.029,.047,.042},.1,.85));
   for(int i=0;i<22;i++){
     int k=i%11;T d=T(V(-6.f+1.22f*k,.38f+(i/11)*1.12f,-5.79f));
     rect(d,{.59,.54,.31},bark);
     rect(d.at(Z*.337),{.22,.096,.021},honey);
     bolt(d.at(Z*.39),.069,gold);
   }
   for(int i=0;i<4;i++)for(int j=0;j<3;j++){
     V o=V(-8.22f+1.31f*i,2.59f+1.72f*j,-5.84);
     rect(T(o),{.592,.802,.085},lamp(mix(V(1,.736,.45),V(.143,.32,.579),dusk)*((1-.36*dusk)*(.55+rn(i+j*91)*1.2+.68*spring))));
   }
   // hanging string of tiny workshop bulbs
   for(int i=0;i<32;i++){
      float x=-7.18f+14.3f*rn(i+785);
      float y=.596f+rn(i*3+763)*4.8f;
      float z=-4.5f-.42f*rn(i+309);
      flakes.push_back({{x,y,z},(i%4?V(5.66,2.61,.67):V(.7,1.514,1.72))*(1-.49*dusk),.034f+.078f*rn(36+i),.039f});
   }
   for(int i=0;i<272;i++){
      float x=-4+8*rn(72+i),z=-3.57+5.54*rn(635+i);
      float y=5.1*rn(321+13*i);
      V o={x+.23f*sin(i+t*.61f),y+.213f*cos(i+t*.67f),z+.45f*sin(i+t*.53f)};
      float f=.38f+.54f*sinf(i+t*1.35f);
      flakes.push_back({o,V(1.7,1.23,.565)*(f*f),.002f+.006f*rn(i+69),.052});
   }
   for(int i=0;i<22;i++){
      float s=i%2?-1:1;
      V o={s*(2.24f+1.17f*rn(i*17+3)),0,-.69f+2.91f*rn(i+66)};
      leaf(T(o).pan(pi*.54f*i).rot(.54+.53*rn(i+12)),.43+.62*rn(i+34),.18,i%4?pine:jade,.25,10);
   }
 }
 void shoot(){
   V crank=keyway(Y*.494);float a=0;
   if(t<2.0){
     a=ease(.16f,1.94f,t);
     V aim=mix(crank,face,a);
     look({-2.6f+2.31f*a,3.52f-.96f*a,4.55f},aim+V(.036,.055,-.026),1.76f+.684f*a,.146f,aim,.096f-.108f*a);
   }else if(t<4.25){
     a=ease(1.97,4.37,t);
     look({2.12f-.93f*a,2.11f+.26f*a,7.29f},{-.018,1.462,0},6.53f-.55f*a,.171f,mix(face,daisy.o,.52f));
   }else if(t<6.58){
     a=ease(4.25,6.59,t);
     V aim=mix(face,crank,.422f+.45f*a);
     look({1.52f-1.3f*a,2.66f+.6f*a,4.51f},aim+V(.084f,.069f,0),3.47f-.584f*a,.155f,mix(face,crank,sat(a+.21f)),-.059f);
   }else if(t<8.666){
     a=ease(6.4,8.7,t);
     V aim=mix(V(-.414f,2.28f,.17f),V(.4f,1.15f,.23f),a);
     look({.11f-1.33f*a,2.253f+1.15f*a,6.64f},aim,4.34f-.6f*a,.16,crank,.044f*sin(3*a));
   }else if(t<11.333){
     a=ease(8.58,11.4,t);
     V aim=lock.o+V(.139f,.253f,-.02f);
     look({1.475f+1.26f*a,2.563f+.89f*a,3.39f},aim,2.17f+.512f*a,.103f,lock.o+Y*.252,-.075f+.125f*a);
   }else if(t<13.833){
     a=ease(11.4f,13.73f,t);
     look({1.96f-.776f*a,1.334f+.98f*a,4.61f},mix(V(-.704,1.516,.298),V(-.766,1.375,.33),a),2.72f-.32f*a,.132f,face,.055f*a);
   }else if(t<16){
     a=ease(13.79f,16,t);
     V aim=daisy.o+V(-.023,.022+.143f*a,.031);
     look({-1.72f+1.66f*a,2.97f+.426f*a,5.441f},aim,2.623f+1.55f*a,.19f,lan,-.05f+.012f*a);
   }else if(t<18.5f){
     a=ease(16.12f,18.31f,t);
     V aim=mix(V(.111f,2.451f,0),top.o+Y*.095f,a);
     look({.23f-1.06f*a,2.32f+1.46f*a,6.25f},aim,5.13f-3.27f*a,.17f,seed,.015);
   }else if(t<20.833f){
     a=ease(18.83,20.88,t);
     V aim=V(-.842,1.53,.24)+V(.107f,.569f,0)*a;
     look({.24f-1.26f*a,1.896f+.75f*a,4.55f},aim,2.52f+.966f*a,.155f,mix(face,top.o,ease(19.49,20.55,t)));
   }else{
     a=ease(20.71,24.41,t);
     look({.751f-1.584f*a,1.888f+.76f*a,7.1f},{.03,1.525,0},6.18f+.782f*a,.163f,mix(face,daisy.o,.54f));
   }
 }
 void set(float s){
   poses(s);toy();garden();workshop();shoot();
 }
};
