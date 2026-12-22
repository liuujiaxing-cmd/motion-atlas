#include "view.h"
#include <atomic>
struct Trace{
 struct Cell{uint8_t glow,rim;};vector<Cell> vals;
 int w=0,h=0;float ox,oy,k;
 void make(int frame){
   float t=frame/(float)FPS;
   Layer l; l.zscale=W/488.f;l.gnd=H*.897f;
   Crane m(l,t);m.draw();
   int x0=W,x1=0,y0=H,y1=0;
   for(int i=0;i<W*H;i++)if(l.px[i].a){x0=min(x0,i%W);x1=max(x1,i%W);y0=min(y0,i/W);y1=max(y1,i/W);}
   x0=max(x0-3,3);y0=max(y0-3,3);x1=min(x1+3,W-4);y1=min(y1+3,H-4);
   k=l.zscale;ox=(x0-W*.5f)/k;oy=(l.gnd-y0)/k;
   w=x1-x0+1;h=y1-y0+1;
   vals.resize(w*h);
   for(int j=y0;j<=y1;j++)for(int i=x0;i<=x1;i++){
      int n=j*W+i;auto c=l.px[n];
      if(!c.a)continue;
      int rim=0,edge=0;
      int span=max(1,int(.56f*k+.5f));
      for(int s:{-1,1,W,-W}){
        auto r=l.px[n+s*span];
        if(!r.a||abs(l.depth[n]-l.depth[n+s*span])>7)rim++;
        edge+=abs(r.g-c.g);
      }
      int e=clamp(int(edge*.18f+min(1,rim)*164),0,252);
      vals[(j-y0)*w+i-x0]={byte0((c.g*.52f+c.r*.27f+c.b*.21f)*.93f+20),uint8_t(e)};
   }
 }
 void shade(vector<C>&scene,Camera cam,float opacity,C tint,bool body=false,float blur=0){
   if(!w||opacity<.002)return;
   float sx=(ox-cam.cx)*cam.scale+W*.5f,sy=cam.y-oy*cam.scale,r=k/cam.scale;
   int endx=min(W-1,int(sx+(w-1.05f)/r)),endy=min(H-1,int(sy+(h-1.05f)/r));
   for(int y=max(0,(int)ceilf(sy));y<=endy;y++){
    float v=(y-sy)*r;int j=int(v);
    auto *row=vals.data()+j*w;
    for(int x=max(0,(int)ceilf(sx));x<=endx;x++){
      float u=(x-sx)*r;int i=int(u);
      Cell a=row[i],b=row[i+1],c=row[w+i],d=row[w+i+1];if(!(a.glow|b.glow|c.glow|d.glow))continue;
      float lum=mix(mix(float(a.glow),float(b.glow),u-i),mix(float(c.glow),float(d.glow),u-i),v-j);
      float rim=mix(mix(float(a.rim),float(b.rim),u-i),mix(float(c.rim),float(d.rim),u-i),v-j);
      auto&dst=scene[y*W+x];
      if(body){
        float dust=.80f+.52f*hash2(x,y);
        dst=dst*(1-.35f*opacity*sat(lum*.04f))+tint*((lum*.87f*dust+rim*.56f)*opacity);
      }else{
        dst=dst*(1-opacity*.16f*sat(lum*.07f))+tint*((lum*.28f+rim*.85f)*opacity);
      }
    }
   }
 }
};
Trace traces[FR];
void archive(int width,int count,int nth=4){
 W=width;H=W*5/8;sc=1;ground=1;
 atomic<int> head{0};vector<thread> jobs;
 for(int i=0;i<nth;i++)jobs.emplace_back([&]{
   for(int j;(j=head.fetch_add(1))<count;){traces[j].make(j);}
 });
 for(auto&j:jobs)j.join();
}
void remember(vector<C>&v,Camera cam,float t){
 float turn=ss(6.24,7.43,t)*ss(12.34,10.71,t);
 float second=ss(14.12,15.2,t)*ss(19.89,17.85,t);
 float hint=ss(3.46,4.43,t)*ss(6.56,5.11,t);
 int count=13;
 int f=int(roundf(t*FPS));
 for(int j=count;j>=1;j--){
    float u=j/(count+1.f);
    int offset=3*j+(j*j)/16;
    if(f<offset)continue;
    float opacity=(turn*.56f+second*.51f+hint*.31f)*powf(1-u,1.24f)*ss(6.34,7.14,t-offset/(float)FPS);
    opacity+=hint*.29f*(1-u)*ss(3.14,4.12,t-offset/(float)FPS);
    C sea=mix(C(.5,.84,1),C(.08,.54,.67),u);
    C fire=mix(C(1,.89,.64),C(1,.31,.07),u);
    traces[f-offset].shade(v,cam,opacity,mix(sea,fire,sat(second*1.43)));
 }
 float elder=ss(8.61f,11.38f,t)*ss(14.49f,13.06f,t);
 if(elder>.001){
   // A real, earlier passage returns to the same place on the floor.
   float pos=clamp(min(6.22f,t-7.0f)*FPS,0.f,FR-2.f);
   int i=(int)floor(pos);float p=pos-i;
   C amber(1.02,.711,.405);
   if(p<.02f||p>.98f)traces[roundf(pos)>i?i+1:i].shade(v,cam,.87f*elder,amber,true);
   else{
    traces[i].shade(v,cam,(1-p)*.87f*elder,amber,true);
    traces[i+1].shade(v,cam,p*.87f*elder,amber,true);
   }
 }
}
