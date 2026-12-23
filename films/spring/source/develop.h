#pragma once
#include "lens.h"
uint8_t film(float x,float g){
 x=max(x-.003f,0.f);
 float f=(x*(2.51f*x+.03f))/(x*(2.43f*x+.59f)+.14f);
 return sat(sqrtf(sat(f))+g)*255+.48f;
}
void Lens::develop(unsigned char*out){
  int w4=w/4,h4=h/4;vector<V> bloom(w4*h4),buf(w4*h4),first(w4*h4);
  for(int y=0;y<h;y++)for(int x=0;x<w;x++){
    int i=x+w*y;
    float radius=coc[i];
    V c=raw[i];
    if(radius>1.22){
       uint32_t j=hash32(i)%10;
       float wsum=1;
       int steps=radius<3?12:27;
       for(int k=0;k<steps;k++){
          V t=taps[(k*17+j)%48]*radius;
          int p=clamp(int(x+.5f+t.x),0,w-1)+w*clamp(int(y+.5f+t.y),0,h-1);
          float weight=gb[p].d+.014f<gb[i].d?sat(1.2f*coc[p]/radius-.18f):1;
          c+=raw[p]*weight;wsum+=weight;
       }
       c=c/wsum;
    }
    lens[i]=c;
    float y0=c.maxc();
    bloom[(y/4)*w4+x/4]+=c*(min(1.0f,7.5f/(.001f+y0))*sat((y0-.42f)*.92f)/16);
  }
  for(int k=0;k<5;k++){
    int r=(k<2?max(1,w/491):max(2,w/114));
    for(int y=0;y<h4;y++){
      V sum;for(int j=-r;j<r;j++)sum+=bloom[y*w4+clamp(j,0,w4-1)];
      for(int x=0;x<w4;x++){sum+=bloom[y*w4+min(w4-1,x+r)];buf[y*w4+x]=sum/(r*2+1);sum=sum-bloom[y*w4+max(x-r,0)];}
    }
    for(int x=0;x<w4;x++){
      V sum;for(int j=-r;j<r;j++)sum+=buf[x+clamp(j,0,h4-1)*w4];
      for(int y=0;y<h4;y++){sum+=buf[x+min(h4-1,y+r)*w4];bloom[y*w4+x]=sum/(r*2+1);sum=sum-buf[x+max(y-r,0)*w4];}
    }
    if(k==1)first=bloom;
  }
  for(int y=0;y<h;y++)for(int x=0;x<w;x++){
    int i=y*w+x;float xx=float(x)/w-.5f,yy=float(y)/h-.5f;
    int j=(y/4)*w4+x/4;
    V c=lens[i];
    if(coc[i]>2.15&&x>3&&y>3&&x<w-4&&y<h-4){
       V blur;float total=0;
       int d=coc[i]>6.6f?2:1;
       for(int k=-d;k<=d;k++)for(int l=-d;l<=d;l++){
          int p=i+k+l*w;
          float g=sat(coc[p]*.31f);
          blur+=lens[p]*g;total+=g;
       }
       c=mix(c,blur/total,.92f*sat(coc[i]*.23f));
    }
    c+=first[j]*.085+bloom[j]*.264;
    c+=V(1,.48,.19)*(sq(sat(.415f-xx*.6f-yy*.77f))*.037*(1-st.dusk*.76f));
    float v=1.04-(xx*xx+yy*yy)*1.22f;
    c=c*(v*st.exposure);
    float g=(rn(i+(int)(st.time*17)*57)+rn(i+329)-1)*.034;
    *out++=film(c.x,g+.005);*out++=film(c.y,g+.007);*out++=film(c.z,g+.014);
  }
}
