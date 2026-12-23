#pragma once
#include "shop.h"
struct Tinker:Stage{
 float t,wake,bloom,fall,revive,gaze,lid,reach,grip,spin,wind,life;
 T head,body,lock,top,keyway;
 V root,base,plant={1.16,0,0},face;
 void poses(float sec){
    time=t=sec;
    wake=ease(.6,1.66,t);
    bloom=ease(13.92,15.76,t);
    fall=ease(11.4,14.18,t);
    revive=ease(18.05,19.28,t);
    spring=ease(18.5,22,t);
    dusk=ease(12.37,14.12,t)*(1-ease(17.9,19.6,t));
    reach=ease(4.08,5.54,t)*(1-ease(11.18,12.25,t));
    grip=ease(5.34,5.63,t)*(1-ease(11.1,11.5,t));
    wind=ease(5.8,6.2,t);spin=ease(6.35,8.1,t);
    float st=key(t,{{0,0},{1.2,.1},{2.6,1},{3.7,.98},{4,.88},{4.46,1},{5.5,1.1},{7,.89},{9.1,1.2},{11.3,1.21},{13.9,1.15},{19.25,1.22},{21,.95},{23,1.04}});
    gaze=key(t,{{0,-.09},{1.44,-.11},{2.34,.49},{3.5,.44},{4.3,.2},{5.04,-.08},{6.27,-.15},{8.65,.56},{11.4,.5},{12.8,.68},{13.8,.39},{18.5,.39},{19.9,.57},{21,.12},{22.7,.49},{24,.38}});
    root=V(-1.31+.36*st,0,.05);
    float lean=.045f*(sin(t*3)-.4f)*wake+.1f*reach+.12f*fall*(1-revive);
    float breath=.022*(1-fall+revive)*sin(t*4.6);
    body=T(root+V(.052*reach,.766+breath-.089*fall*(1-revive),0)).pan(gaze*.78f).rot(-lean);
    float tip=key(t,{{0,.26},{1.42,.2},{2.3,-.074},{3.53,.057},{4,.08},{4.75,-.19},{5.85,-.27},{6.24,-.26},{7.8,.04},{8.91,.17},{11.2,.11},{12.23,-.21},{12.31,-.24},{13.31,.59},{18.17,.61},{18.64,.38},{19.73,-.23},{20.76,-.33},{21.3,-.26},{23.6,-.126}});
    float angle=key(t,{{0,-.1},{1,.025},{2,.027},{3.23,-.18},{4.13,-.15},{5.21,-.37},{6.48,-.32},{7.5,.11},{9.2,-.137},{11.48,-.13},{12.32,.088},{13.23,-.231},{18.24,-.23},{19.17,.125},{20.26,.157},{20.9,.01},{22.05,-.176},{23.6,-.05}});
    V seat=body({0,.425,0});
    head=T(seat).pan(gaze).rot(angle).tip(tip).at({0,.41,0});
    face=head(Z*.49);
    top=head.at(Y*.568);
    lock=T(plant+V(-.41,.496,.417));
    float pull=ease(5.88,6.39,t),insert=ease(8.14,8.69,t);
    float winding=ease(8.88,9.45,t)*pi+ease(9.63,10.21,t)*pi+ease(10.34,10.94,t)*pi;
    V path=mix(top.o,lock.o,spin)+Y*(.245f*(pull-insert)+.348f*curve(spin));
    float keyangle=(1-spin)*(.165f+.33f*sin(t*2.45f)*(1-ease(3.7,4.95,t)))+winding-.314*ease(11.24,12.6,t);
    keyway=T(path).rot((1-spin)*angle-curve(spin)*.71).tip((1-spin)*tip).pan(keyangle);
    float flutter=bump(1.32,.084,t)+bump(3.68,.095,t)+bump(6.1,.112,t)+bump(8.85,.083,t)+bump(11.49,.086,t)+bump(19.5,.107,t)+bump(21.23,.11,t);
    lid=max(.025f,1-flutter);
    life=key(t,{{0,.32},{.57,.38},{1.35,1},{6.43,1},{7,.83},{10.76,.78},{11.8,.68},{12.21,.34},{12.45,.032},{12.62,.29},{12.82,.02},{12.94,.12},{13.14,0},{18.05,0},{18.31,.1},{18.49,.36},{18.58,.19},{19,1.12},{19.9,1}});
 }
 void socket(T t,float r){
   T up=t.tip(-pi/2);
   drum(up,r,.115,dark,36);drum(up.at(Z*.026),r*.875,.096,gold,36);
   ring(up.at(Z*.069),r*.73,.014,bright,32);
   drum(up.at(Z*.076).rot(pi/4),r*.41,.015,coal,4);
   for(int j=0;j<4;j++)bolt(up.at(radial(pi*.25+j*pi*.5)*(r*.573)+Z*.071),r*.086,tin,1.7*j);
 }
 void keyModel(){
   auto t=keyway;rod(t(Y*-.032),t(Y*.43),.061,gold,10);
   for(float y:{.215f,.254f,.353f})rod(t(Y*y),t(Y*(y+.022)),.079,bright,28);
   for(float s:{-1.f,1.f}){
     T a=t.at({s*.195f,.54,0}).rot(-s*.53);
     ring(a,.157,.052,gold,52,12,1.14);
     ring(a.at(Z*.049),.156,.006,bright,48,7,1.14);
     tube(t({0,.34,0}),t({s*.161f,.28,0}),t({s*.228f,.43,0}),t({s*.203f,.43,0}),.039,honey,12,10);
   }
   drum(t.at(Y*.495),.116,.134,honey);bolt(t.at({0,.495,.069}),.078,bright,.71);
   bolt(t.at({0,.495,-.069}).pan(pi),.078,bright,-.52);
 }
 void mask(){
   T a=head;
   orb(a,{.703,.548,.46},teal,64,.63);
   orb(a.at(Z*.087),{.683,.512,.418},gold,58,.64);
   orb(a.at(Z*.127),{.665,.49,.4},pine,58,.64);
   orb(a.at(Z*.211),{.623,.445,.346},teal,58,.66);
   socket(top,.18);
   for(int s:{-1,1}){
      T ear=a.at({s*.685f,-.029,0}).pan(pi*.5f*s);
      drum(ear,.225,.13,dark);drum(ear.at(Z*.056),.193,.111,honey);
      ring(ear.at(Z*.113),.159,.021,bright);
      gear(ear.at(Z*.117).rot(s*t*.11),.134,16,pine,.036);
      bolt(ear.at(Z*.143),.07,bright,t*.28);
      T eye=a.at({.277f*s,.027,.517}).pan(.147f*s);
      drum(eye,.244,.103,dark,46);
      drum(eye.at(Z*.053),.227,.075,gold,49);
      ring(eye.at(Z*.096),.204,.025,bright,48);
      ring(eye.at(Z*.115),.18,.019,bronze,48);
      orb(eye.at(Z*.106),{.175,.175,.074},glass,36);
      V look={.038f*sat(gaze*2)-.027f*bump(5.9,1.24,t),.023f*cosf(1.7*t)+.021f*bump(5.69,1.7,t),.183};
      T iris=eye.at(look);
      if(life>.01){
         orb(iris,{.085f,.107f*lid,.019f},lamp(V(1,.517,.088)*(life*4.34f)),32);
         if(lid>.5)dot(iris({-.021,.047,.014}),.018,lamp(V(6,5,3)*life),10);
      }
      dot(eye({-.072,.077,.166}),.014,ivory,9);
      for(float j:{-1.f,1.f})bolt(a.at({s*.514f,j*.268f,.461}).pan(.45*s).tip(-.31*j),.036,bright,s*.87);
      for(int k=0;k<3;k++){
        T v=a.at({s*(.294f+k*.051f),-.244f,.511f-.008f*k}).pan(.34f*s).rot(-.23);
        orb(v,{.013,.035,.014},bronze,12);
      }
   }
   for(int i=-2;i<=2;i++){
      T hole=a.at({.047f*i,-.194f-.018f*cosf(i*.9f),.537f});
      orb(hole,{.012,.039f-.008f*abs(i),.012},coal,12);
   }
 }
 void chassis(){
    T a=body;
    for(int s:{-1,1}){
      float f=sin(t*6.3f+s*pi*.5f)*bump(2.01f,.64f,t);
      T shoe=T(root+V(.246f*s,.137+.123f*max(f,0.f),.124f+s*.035f)).pan(.19f*s+.28f);
      V knee=shoe({0,.24,0});
      rod(shoe.o,knee,.084,tin);
      rod(knee,a({s*.166f,-.21,0}),.12,honey);
      dot(knee,.127f,dark);
      orb(shoe.at(-Y*.057),{.187,.078,.279},rubber,26,.58);
      orb(shoe,{.183,.135,.276},pine,30,.71);
      orb(shoe.at({0,.015,.128}),{.182,.117,.163},honey,26,.78);
      ring(shoe.at({0,.111,-.036}).tip(-pi*.5),.131,.017,bright);
    }
    orb(a,{.388,.423,.291},teal,44,.78);
    for(float u:{-.296f,-.247f,.307f})ring(a.at(Y*u).tip(pi*.5),u<-.27?.303:.351,.023,honey,34,10,.75);
    T dial=a.at({0,-.028,.279});
    drum(dial,.212,.07,dark);ring(dial.at(Z*.051),.19,.024,bright);
    gear(dial.at(Z*.058).rot(-.49*t+.46*fall*t),.155,21,honey,.043);
    bolt(dial.at(Z*.117),.069,tin,.84);
    rod(a.o,head.o,.152,dark);T neck=a.at({0,.353,0}).tip(-pi/2);
    for(int k=0;k<4;k++)ring(neck.at(Z*(k*.036f-.06f)),.301+.032*sin(k*1.07),.062,scarf,46,10,.89);
    for(int j=0;j<2;j++){
      V p=a({-.316,.336,-.079}),q=p+V(-.174f-j*.068f,-.319f-j*.07f,.043);
      tube(p,p+V(-.181,.08,.04),q+V(.058,.127,.124),q,.095-j*.017,scarf,16,12,.714);
    }
 }
 float keyangleForHand(){return pi*(ease(8.88,9.45,t)+ease(9.63,10.21,t)+ease(10.34,10.94,t));}
 void arms(){
    for(int s:{-1,1}){
      V shoulder=body({s*.37f,.153f,.028f});
      V idle=body({s*.501f,-.28f,.215f});
      V k=keyway({0,.27,0})+V(-.084f*spin,.042f*spin*cosf(keyangleForHand()),.09f-.04f*spin+.068f*spin*sinf(keyangleForHand()));
      V dst=mix(idle,k,s==1?reach:0.f);
      if(s<0)dst+=V(-.18,.135,.058)*reach+V(-.13,.153,.035)*bump(19.9,.71,t);
      float up= s>0?reach:0;
      V elbow=mix(shoulder,dst,.47f)+V(s*(.152f+.47f*up*(1-spin)),.06f*(1-up)-.12f*up+.084f*up*(1-spin),.041f+.412f*up*(1-spin));
      dot(shoulder,.149,honey,18);
      int k0=0;
      for(auto ab:{make_pair(shoulder,elbow),make_pair(elbow,dst)}){
         V a=ab.first,b=ab.second;float len=(a-b).len();T shaft=axial(a,b-a);
         rod(a,b,.064,dark,14);
         drum(shaft.at(Z*(len*.5)),.085,len*.59,k0?teal:bronze,19);
         for(int j=0;j<5;j++)drum(shaft.at(Z*(len*(.18f+.16f*j))),.092,.028,j==1||j==3?honey:bright,18);
         k0++;
      }
      dot(elbow,.113,honey,18);bolt(T(elbow+Z*.09),.069,tin,.93);
      T hand=T(dst).rot(-s*.32f*(1-up)).pan(gaze*.62f*(1-up)-.88f*up*spin).rot(.58f*up*spin*cosf(keyangleForHand()));
      orb(hand,{.116,.117,.091},pine,22,.77);
      for(float j:{-1.f,1.f}){
        V a=hand({j*.086f,0,-.024}),b=hand({j*(.122f-.044f*grip),.019,-.151});
        rod(a,b,.035,bright,12);dot(b,.046,honey);
      }
      bolt(hand.at(Z*.088),.048,bright,t*.36);
    }
 }
 void toy(){chassis();mask();keyModel();arms();}
};
