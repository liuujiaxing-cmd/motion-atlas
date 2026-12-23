#include "story.h"
struct Fiber{int8_t dx,dy,grain,tone;uint8_t pore,speck;};
vector<Fiber> stock;
float noise(float x,float y){
 int l=x,m=y;float a=x-l,b=y-m;int i=l+m*77653;
 return mix(mix(rn(i),rn(i+1),a),mix(rn(i+77653),rn(i+77654),a),b);
}
void makePaper(){
 stock.resize(W*H);
 for(int y=0;y<H;y++)for(int x=0;x<W;x++){
    int i=y*W+x;float u=x/scale,v=y/scale;
    float grain=rn(i+41)+rn(i+32731)-1.;
    float fiber=noise(u*.107+111,v*.65)-.5;
    float tone=10*(noise(u/97.,v/81.)-.5)+11*(noise(u/23.,v/15.)-.5)+9*(noise(u/7.,v/6.)-.5)+fiber*13;
    float pore=rn(i+67)*.32+noise(u*.57,v*.69)*.37+noise(u*.23+127,v*.09)*.19+noise(u*.048,v*.025+260)*.12;
    float dx=noise(u*.25+6,v*.31)*1.1+grain*.6-.56;
    float dy=rn(i+104)*.61+noise(u*.35+11,v*.37+13)*1.2-.9;
    stock[i]={int8_t(round(dx*scale)),int8_t(round(dy*scale)),int8_t(grain*26),int8_t(tone),uint8_t(pore*255),uint8_t(255*rn(i+728))};
 }
}
unsigned char channel(int v){return clamp(v,0,255);}
void frame(int f, vector<uint8_t>& rgb){
  cairo_surface_t*s=cairo_image_surface_create(CAIRO_FORMAT_RGB24,W,H);
  cairo_t*c=cairo_create(s);
  cairo_scale(c,scale,scale);
  cairo_set_line_join(c,CAIRO_LINE_JOIN_ROUND);
  Play p;p.c=c;
  double b=f/12.;
  p.save();p.mv((rn(f/3)-.5)*1.34,(rn(f/3+32)-.5)*1.49);
  p.show(b);p.back();
  if(cairo_status(c)!=CAIRO_STATUS_SUCCESS){fprintf(stderr,"Frame %d: %s\n",f,cairo_status_to_string(cairo_status(c)));exit(2);}
  cairo_destroy(c);cairo_surface_flush(s);
  auto raw=(uint32_t*)cairo_image_surface_get_data(s);
  int jx=round((1.98+.47*sin(.41*f/3))*scale),jy=round(scale*.8);
  int rnd=h32(f/3)&1023;
  for(int y=0;y<H;y++){
    auto out=&rgb[3*y*W];
    for(int x=0;x<W;x++){
       int i=(y*W+x);auto &g=stock[i];
       int ix=clamp(x+g.dx,jx,W-jx-1),iy=clamp(y+g.dy,jy,H-jy-1);
       int m=ix+iy*W;
       uint32_t v=raw[m],v2=raw[m+jx-W*jy],v3=raw[m-jx];
       int r=v>>16&255,gr=v>>8&255,bl=v&255;
       int m2=v2>>16&255,m3=v3>>8&255;
       int fuzz=(int(stock[min(W*H-1,i+rnd)].speck)-128)/18;
       int dust=g.grain+g.tone+fuzz;
       int chip=clamp(((int)g.pore-199)*7,0,227);
       if(g.speck==0)chip=max(chip,32);
       int delta=abs(r-m2)+abs(gr-m3);
       if(delta>31){
          int strength=87+(g.speck>>2);
          r+=((m2-r)*strength)>>8;gr+=((m3-gr)*76)>>8;
          bl+=(((int)(v3&255)-bl)*41)>>8;
       }
       if(chip){
         r+=((248-r)*chip)>>8;gr+=((228-gr)*chip)>>8;bl+=((181-bl)*chip)>>8;
       }
       if(g.pore<42)dust-=min(91,(42-int(g.pore))*4);
       *out++=channel(r+dust);*out++=channel(gr+dust);*out++=channel(bl+dust);
    }
  }
  cairo_surface_destroy(s);
}
int main(int argc,char** argv){
 W=atoi(argv[1]);H=W*9/16;scale=double(W)/1600;
 int threads=atoi(argv[2]),total=argc>3?argc-3:720;
 makePaper();std::mutex gate;condition_variable cv;int next=0;
 vector<thread> workers;
 for(int i=0;i<threads;i++)workers.emplace_back([&,i]{
   vector<uint8_t> v(W*H*3);
   for(int j=i;j<total;j+=threads){
      frame(argc>3?round(atof(argv[j+3])*12):j,v);
      unique_lock<mutex> lk(gate);cv.wait(lk,[&]{return j==next;});
      if(fwrite(v.data(),1,v.size(),stdout)!=v.size())exit(3);
      if(j%48==0)fprintf(stderr,"%d/%d\n",j,total);
      ++next;lk.unlock();cv.notify_all();
   }
 });
 for(auto& w:workers)w.join();
}
