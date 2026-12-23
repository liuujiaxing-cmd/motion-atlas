#pragma once
#include "glass.h"
uint8_t print(float x,float grain){
 x=max(0.f,x);
 float t=1-1/(1+x*(1.46f+.212f*x));
 return int(255*mask((sqrtf(t)*.63f+t*.37f)*.994f+grain)+.5f);
}
void Bench::develop(uint8_t*out,float exposure){
 vector<Plate> glow;
 glow.push_back(half());
 for(int i=1;i<=5;i++){
   if(glow.back().h<5)break;
   glow.emplace_back(glow.back().half());
 }
 for(int y=0;y<h;y++)for(int x=0;x<w;x++){
    int i=x+y*w;
    float a=(x-w*.5f)/h,b=(y-h*.5f)/h;
    RGB c=pixels[i]*.68f;
    float power[]={.22,.054,.037,.031,.018,.024};
    float q=.5;
    for(int j=0;j<glow.size();j++){
       c+=glow[j].get(q*(x+.5f)-.5f,q*(y+.5f)-.5f)*power[j];
       q*=.5;
    }
    c=c*(exposure*(1-.24f*sq(a*.73f)-.32f*b*b));
    float dust=rn(i+151)*.016f+rn(i+frame*461)*.016f-.016f;
    float veil=.00054f+.00051f*gauss((a-.1f)*1.66f)*gauss(b*1.91f);
    c+=RGB(.59,.655,1.1)*veil;
    *out++=print(c.r,dust);*out++=print(c.g,dust);*out++=print(c.b,dust);
 }
}
