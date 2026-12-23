#pragma once
#include "crystal.h"
struct Sequence:Studio{
 using Studio::Studio;
 float exposure=1;
 void flare(P o,float intensity,RGB hue,float s=.22f){
   if(intensity<.00005f)return;
   int radius=s*h;
   for(int y=max(0,int(h*(.5f-o.y))-radius);y<min(h,int(h*(.5f-o.y))+radius+1);y++){
     float v=(y+.5f)/h-.5f+o.y;
     for(int x=0;x<w;x++){
       float u=(x+.5f-w*.5f)/h-o.x;
       float r2=u*u+v*v;
       float a=mask(1-r2/(s*s));
       float core=7*soft(874*v)*soft(13*u)+1.36f*soft(1194*u)*soft(47*v);
       at(x,y)+=hue*(intensity*(core+sq(a)*(.0031f*sq(s/.27f)/(r2+.000046f))));
     }
   }
 }
 void motes(float t,float amount){
   for(int i=0;i<4300;i++){
      float a=rn(7*i+64),phase=rn(i+6321)*tau;
      float x=rn(37*i+418)*2.94f-1.47f+.08f*sin(t*.53f+phase);
      float y=rn(502+i)*1.22f-.66f+.11f*a*sin(.43f*t+phase);
      float k=pow4(a)*(.001f+.21f*strip(sinf(phase+1.03f*t),.237f))*amount;
      deposit({x,y},mix(ice,peach,.5f+x*.38f)*k);
   }
 }
 void slit(float reach,float intensity,float split,float wav,float t){
    if(intensity<1.e-6||reach<=0)return;
    for(int j=0;j<2*w;j++){
       float x=(j*1.f/w-1.f)*reach;
       float q=x/reach;
       float i=smooth(1,.67,abs(q))*intensity*.188f;
       float b=.237f*sin(q*pi*1.4f+1.69f*t)*wav;
       for(int k=0;k<8;k++)refract({x,b},{.03f*q,.048f*sin(q*6+2*t)},i,k,split);
    }
 }
 void overture(float t){
   float k=t*.62f;
   float q=smooth(1.53,3.85,t),macro=smooth(5.39,8.36,t);
   float push=smooth(7.33,8.58,t);
   float jolt=hit(3.84,.374,t);
   shot(Frame{V(macro*(-.46f+.98f*smooth(6.41,8.58,t)),.128f*macro*cos(t*2.47f),0)}.ay(.11f+.37f*q+.37f*macro).ax(-.18f*q+.47f*macro).az(.061f*cosf(k)*q+.37f*macro),.877f+.018f*jolt+1.84f*macro+1.43f*push);
   glint=t<3.88f?.82f*(1-smooth(1.38,3.85,t)):.79f*sin((t-3.88f)*1.75f);
   angle=.21f*cos(time*1.19f);
   blade=(1-q)*1.75f;tint=q;
   for(int j=-23;j<=23;j++){
      float f=j/23.f;
      float a=smooth(1.25f+abs(f)*1.25f,3.39f+abs(f)*.81f,t);
      if(a<.0004f)continue;
      float roll=.73f+2.21f*sin(k+f*1.021f)*smooth(1.29,4.2,t)+2.81f*f*smooth(2.82,6.82,t);
      solid(Frame{V(f*1.085f,.084f*q*sin(k+f*pi),0)}.ax(roll),V(.0127f,.312f*a,.173f*a),f);
   }
   activation=(.81f+.51f*jolt-.47f*macro)*sq(1-smooth(7.82f,8.54f,t));
   photo();
   slit(.015f+1.146f*smooth(.114,1.432,t),smooth(.06,.58,t)*(1-smooth(2.13,3.27,t)),q,.064f*q,t);
   flare({0,0},.7f*hit(.43,.18,t)+.235f*hit(1.46,.21,t),white);
   for(int s:{-1,1}){
      float a=smooth(.15,1.49,t);
      flare({s*a*.965f,0},.42f*hit(.858,.416,t),s<0?ice:peach,.17f);
   }
   if(t>6.73)ribbon(t,smooth(6.94,8.63,t));
 }
 void ribbon(float t,float amount){
   float s=t-7;
   float fan=smooth(8.3,9.22,t);
   float meet=smooth(10.41,12.16,t);
   int n=37,m=w*2;
   for(int j=0;j<m;j++){
      float u=(j+.5f)/m*2.f-1.f;
      float a=u*pi;
      for(int i=0;i<n;i++){
         float v=2.f*i/(n-1)-1;
         float beta=.86f+1.52f*fan+sin(s*1.74f)*.8f;
         float phi=beta*v-.53f*s+.71f*a;
         float y=.193f*sin(a*1.346f+v*1.39f-s*1.09f)+.112f*sin(2.81f*v-1.48f*a+s*.74f);
         float x=u*1.27f+.166f*cos(phi)+.13f*v;
         P p={x,y*1.194f};
         p=p.rot(-.314f+.52f*fan);
         P lo={u*1.52f,.096f+.216f*u+.122f*sin(4*v+u-2*s)};
         p=mix(lo,p,fan);
         float circ=smooth(11.39,12.37,t);
         float r=.264f+.132f*sq(v)+(.063f*cosf(4*a+1.61f*s+v*2.7f)+.039f*sin(a*2+2*s))*(1-circ);
         r*=1+.76f*circ;
         P roll=ray(a+.6f*v+1.68f*s)*r;
         p=mix(p,roll,meet);
         float band=.021f+1.28f*pow4(cos(8.1f*v))+.48f*sq(sin(3.9f*v));
         float power=(.069f+.776f*pow4(cos(phi*1.62f)))*(.22f+rn(i+351))*band*amount;
         P delta=mix(P(.55f*sin(2.36f*v-.64f*s),.17f*v+.23f*sin(a-s)),ray(a+.6f*v+1.68f*s)*(.28f+.19f*v),meet);
         for(int k=0;k<8;k++)refract(p,delta,power,k,1.16f);
      }
   }
 }
 void wheel(float t){
   float v=t-12;
   float a=v*.864f;
   float birth=smooth(-.075f,.745f,v);
   float peak=smooth(4.82,6.847,v);
   float open=1-smooth(5.34,6.57,v);
   float taper=1-smooth(7.92,9.52,v);

   float near=1.06f*hit(.231,.823,v)+1.29f*hit(3.47,.77,v);
   shot(Frame{V(.13f*near*sin(v*1.93f),near*.083f*cos(v*1.74f),0)}.ay(.633f*sinf(a)*open).ax(-.513f*cos(a*.61f)*open).az(a*.52f),.924f+near);
   glint=.69f*sin(2.32f*v);angle=.32f*cos(2.36f*v);
   if(v<6.94f){
    for(int j=0;j<84;j++){
      float r=tau*j/84+.36f*a;
      float b=.27f+a*.5f+1.72f*cos(3*r-a);
      float rr=.314f-.044f*peak;
      solid(Frame{V(-sin(r)*rr,cos(r)*rr,0)}.az(r).ax(b),V(.0059f,.148f,.063f),sinf(r+.34f*a));
    }
    activation=birth*open*(.82f-near*.42f);
    photo();
   }
   if(v<1.03f)ribbon(t,sq(1-birth));
   if(v>3.96f)corona(v,peak,taper);
 }
#include "corona.h"
 void draw(uint8_t*out){
   int samples=(time>5.3f&&time<18.84f)?2:1;
   Plate acc(w,h);
   for(int q=0;q<samples;q++){
     float t=time+(q-.5f*(samples-1))*.00962f;
     plates.clear();
     if(t<8.58f)overture(t);
     else if(t<11.583f)ribbon(t,1);
     else wheel(t);
     if(samples>1){
        if(q==0)acc.pixels.swap(pixels);
        else for(int i=0;i<w*h;i++)pixels[i]=(pixels[i]+acc.pixels[i])*.5f;
     }
   }
   float t=time;
   motes(t,smooth(.15,3.1,t)*(1-smooth(20.85,23.32,t)));
   develop(out,exposure);
 }
};
