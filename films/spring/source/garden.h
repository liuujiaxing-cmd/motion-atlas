#pragma once
#include "tinker.h"
struct Garden:Tinker{
 V seed;
 T daisy;
 void foundation(){
    V a=plant;
    T p=T(a).tip(-pi/2);
    drum(p.at(Z*.089),.721,.167,dark,74,.783);
    drum(p.at(Z*.206),.672,.271,pine,72,.723);
    for(float y:{.112f,.147f,.321f,.363f})ring(p.at(Z*y),.71f-y*.081,.024,y>.25?gold:honey,68);
    for(int i=0;i<51;i++){
       T d=T(a).pan(turn*i/51).at({0,.235,.707});
       rect(d,{i%3?.006f:.011f,i%3?.032f:.058f,.007},gold);
    }
    drum(p.at(Z*.376),.688,.053,honey,72);
    drum(p.at(Z*.405),.637,.024,dark,60);
    float drive=(ease(8.88,9.45,t)+ease(9.63,10.21,t)+ease(10.34,10.94,t))*1.408f+.321f*max(0.f,t-11.06f);T cog=p.at(Z*.452);gear(cog.at({.102,.052,0}).rot(drive),.346,32,gold);
    gear(cog.at({-.324,.161,0}).rot(-1.778f*drive),.123,12,tin);
    gear(cog.at({.415,-.318,0}).rot(-2.f*drive),.177,16,gold);
    gear(cog.at({-.147,-.391,0}).rot(-1.778f*drive),.188,18,bronze);
    drum(lock.tip(-pi/2).at(-Z*.035),.209,.092,bronze,36);
    socket(lock,.204);
    for(int j=0;j<8;j++){
       float a=turn*j/8;
       T b=p.at(radial(a)*.63+Z*.412f);bolt(b,.029,bright,j);
    }
 }
 void leaf(T t,float l,float w,Mat m,float fold=.23,int n=18){
    auto form=[&](float u,float v){
       float fat=powf(max(.00001f,sinf(pi*u)),.69f);
       float d=v*2-1;
       return t({l*u,fat*w*d,l*(fold*sinf(u*4.51f)-u*.074f)+w*fat*(d*d*.29f+.05f*sinf(u*47+abs(d)*13))});
    };
    patch(m,n,8,form);
    tube(form(.01,.5),form(.22,.5)+t.z*(l*.15f),form(.56,.5)+t.z*l*.22f,form(.99,.5),l*.021,bright,12,6,.13);
    if(l>.45)for(int i=1;i<5;i++){
       for(float s:{-.46f,.46f})rod(form(i*.13,.5),form(i*.13+.185,.5+s),.004,honey,6);
    }
 }
 void petals(T s,float open,float force,bool big){
    float z=force;
    Mat enamel({.851f,.267f+.651f*open,.068f+.805f*open},.14,.35,MILK);
    Mat fire({.978f,.251f+.301f*open,.032f+.25f*open},.19,.38,MILK);
    Mat blush({.911f,.093f+.304f*open,.029f+.116f*open},.32,.366,MILK);
    // curled petals stamped from thin sheet
    for(int row=0;row<(big?3:2);row++){
      int n=row==0?13:row==1?11:8;
      for(int i=0;i<n;i++){
        float a=(i+.39f*row)*turn/n;
        float q=ease(.015f*row+.044f*rn(i+113),.78f+.084f*row,open);
        float wave=.068f*sin(t*4.2+2*a)*q+.044f*rn(i*403+6);
        T r=s.rot(a+.053f*sin(a+t));
        float length=(.82f-row*.13f)*(.93+.113*rn(i+211*row))*(.68+.32*open);
        float wide=(.206-.019f*row)*(.88+.11*rn(i+14))*(.72+.28*open);
        float fold=mix(1.25f-.06f*row,-.112f+.275f*row,q)+wave-.19f*force;
        auto form=[&](float u,float v){
           float d=v*2-1;float root=.151f-.015f*row;
           float width=wide*powf(max(.00001f,sinf(pi*u)),.548f)*(.72f+.48f*u);
           float h=fold+.75f*(1-q)*(u-.444f);
           float len=length*u;
           float ridge=.047f*cosf(8*d+u*1.84f)+.029f*cosf(19*d-2*u);
           return r({root+len*cosf(h),d*width+u*u*.038f,(row-1)*.084f+len*sinf(h)+width*(.56f*d*d+ridge-.34f)+q*u*u*.116f*sin(2*a+row)});
        };
        Mat col=row==0?enamel:row==1?fire:blush;
        if(!big&&row==0)col=Mat({1,.56,.096},.22,.4,MILK);
        if(i%3==1)col.col=col.col*V(.97,.904,.76);
        if(row==0){float u=ease(.06,.35,open);col.col=mix(bronze.col,col.col,u);col.metal=mix(.8f,.16f,u);if(u<.15)col.kind=METAL;}
        patch(col,big?19:10,big?13:6,form);
        if(big){
          for(float d:{.026f,.974f,.5f}){
            V p=form(.012,d);
            for(int l=1;l<=9;l++){
               V v=form(l*.109,d);
               rod(p,v,d==.5?.0037:.0048,d==.5?gold:honey,5);p=v;
            }
          }
          dot(form(.86,.5),.014f,bright,8);
        }
      }
    }
    orb(s,{.244,.244,.122},honey,24);
    T centre=s.at(Z*.111).rot(t*.167f+.71f*force);
    gear(centre,.208,24,bright,.062);
    for(int i=0;i<31;i++){
      float a=i*2.4f,r=.216f*sqrtf((i+1)/31.f);
      V b=centre(radial(a)*r),p=centre(radial(a)*(r*(1.4f+.06f*sin(t*3+i)))+Z*(.21f-.5f*r+.03f*sin(i+t*2)));
      rod(b,p,.009,bronze,6);dot(p,.026,(i%4==0&&open>.82)?lamp(V(2.8,1.1,.14)):gold,9);
    }
    orb(centre.at(Z*.126),{.108,.108,.076},lamp(V(1,.451,.04)*(.08f+open*6.3f)),22);
 }
 void tall(){
   float q=ease(12.84,14.82,t);
   float bounce=bump(14.71,.299,t);
   V a=plant+V(.087,.476,-.079);
   V b=plant+V(.08,.98,-.088);
   V c=plant+V(.46f-.37f*q,2.32f-.39f*q,-.13);
   V d=plant+V(-.017f+.082f*q+.076f*sin(t*1.48f),1.598f+.658f*q+.1f*bounce,.02f);
   auto stem=[&](float s){return bx(a,b,c,d,s);};
   tube(a,b,c,d,.058,honey,31,14,.78f);
   for(int i=0;i<16;i++){
     float u=(i+.5f)/16;T s=axial(stem(u),stem(u+.01)-stem(u-.01));
     ring(s,.062,.011,bright,14,6);if(i==0)drum(s,.102,.132,bronze);
   }
   for(int i=0;i<4;i++){
     float u=.16f+.148f*i,s=i%2?-1.f:1.f;
     T j=T(stem(u)).pan((s<0?pi:0)+.74f*sin(3.84f*i)).rot(-.272f+.86f*q+.16f*i).tip(.45f*s);
     leaf(j,.71-.034*i,.174,jade,.19);
   }
   daisy=T(d).pan(-.92+.55*q+.137f*sin(t*1.72f)).tip(1.03f-1.41f*q-.29f*bounce+.11f*sin(t*1.9f));
   for(int i=0;i<7;i++)leaf(daisy.rot(i*turn/7).pan(.69f*q),.42,.131,bronze,.105f,11);
   petals(daisy,bloom,bump(15.24,.38,t),true);
   lan=daisy(Z*.313);light=bloom*.32f;
 }
 void drift(){
   float t0=15.64f,u=ease(t0,18.18,t);
   V end=top.o+top.y*.104f;
   V p=mix(lan,end,u);
   seed=p+V(.31f*sin(2*pi*u),.581f*curve(u)+.147f*sin(turn*2*u),.45f*curve(u));
   dust=seed;
   sparkle=ease(t0,t0+.50f,t)*(1-ease(18.19,18.77,t))*.201f;
   if(sparkle>.0005){
      float k=min(1.f,sparkle*11);
      T a=T(seed).rot(.41f*sin(t*4.89f)).scl(k);
      orb(a,{.044,.078,.044},lamp(V(7.72,2.611,.072)),16);
      for(int i=0;i<17;i++){
         float j=turn*i/17;
         V b=a({cosf(j)*.123f,.19f+.029f*rn(i),sinf(j)*.12f});
         rod(seed,b,.0029*k,bright,5);dot(b,.008*k,lamp(V(2.2,1.39,.46)),7);
      }
      flakes.push_back({seed,V(2.44,1.43,.4),.061f*k,.02});
      for(int i=0;i<31;i++){
          float f=fract(t*1.7f+i*.413f);
          V o=seed+V(.23f*f+.079f*sin(i*8.29f),.11f*cos(1.16*i),-.09f*rn(i*4))*curve(u);
          flakes.push_back({o,V(5.4,2.632,.48),.0115f*(1-f)*k,0});
      }
   }
   for(int i=0;i<108;i++){
      float j=i*2.399f,r=rn(59*i+9);
      float f=sat((t-15.006f-.91f*r)/3.16f);
      if(f<=0||f>=1)continue;
      V o=lan+V((-.9f+2.09f*sin(j))*f,(r-.39f)*2.34f*f+.54f*curve(f),2*cos(j)*f);
      flakes.push_back({o,V(2.92,1.59,.239)*curve(f),.007f+.015f*rn(i*11+9),.027f});
   }
 }
 void little(T root, float scale,float start){
    float h=ease(start,start+1.43,t);
    if(h<.01)return;
    float b=bump(start+1.33,.28,t);
    T p=root.scl(scale);
    V a=p.o,d=p({.22f*sin(t*3.06f)*h,1.14f*h+.13f*b,.054});
    tube(a,p({.06f*h,.32f*h,.09}),p({-.245f*h,.61f*h,0}),d,.065*scale,jade,11,8,.66);
    leaf(T(bx(a,p({.06f*h,.32f*h,.09}),p({-.245f*h,.61f*h,0}),d,.38f),p.x,p.y,p.z).rot(.32).tip(.27).scl(h),.74,.17,jade,.14,10);
    leaf(T(bx(a,p({.06f*h,.32f*h,.09}),p({-.245f*h,.61f*h,0}),d,.61f),p.x,p.y,p.z).pan(pi).rot(.5f).scl(h),.62,.193,teal,.19,10);
    T flower=p;flower.o=d;
    petals(flower.tip(-.42f+.55f*(1-h)).scl(.79f*h),ease(start+.455f,start+1.49f,t),b,false);
 }
 void garden(){
    foundation();tall();drift();
    little(top.at(Y*.077),.38,19.26);
    for(int i=0;i<12;i++){
      float a=i*2.41f,r=2.61f+rn(56*i);
      V o={r*cosf(a),.001f,-1.65f+1.099f*sinf(a)};
      little(T(o).pan(-.2f*o.x),.46+.615*rn(4+i*9),19.63f+2.22f*rn(i+411));
    }
 }
};
