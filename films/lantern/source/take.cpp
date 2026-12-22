#include "weather.h"
#include "pine.h"
struct RG{float r,g,b;
 RG operator+(RG a)const{return {r+a.r,g+a.g,b+a.b};}
 RG operator*(float a)const{return {r*a,g*a,b*a};}
};
inline RG tone(float v){
  float m=fastbell((v-83)*.0098f),warm=ss(103,213,v);
  return {10+v*.963f-12*m+12*warm,15+v*.932f+5*m+4*warm,21+v*.905f+10*m-13*warm};
}
inline RG mix(RG a,RG b,float v){return a*(1-v)+b*v;}
inline unsigned char u8(float c){return uint8_t(clamp(c+.5f,0.f,255.f));}
struct Sprites {
  int left,top,w,h;float small;vector<uint32_t> data;
  V fire;
  void draw(float t,bool man){
    int k=man?3:1;
    left=man?int((bodyX(t)-64)*Z):0;top=man?int(1245*Z):int(515*Z);
    w=man?int(204*Z):W;h=man?int(225*Z):int(795*Z);
    auto surface=cairo_image_surface_create(CAIRO_FORMAT_ARGB32,w*k,h*k);
    Walk p;p.c=cairo_create(surface);p.init();
    p.scale(k,k);p.move(-left,-top);p.scale(Z,Z);
    if(man){p.procession(t);fire=p.wick;}else if(t>=9.6&&t<=21)p.flight(t);
    cairo_destroy(p.c);cairo_surface_flush(surface);
    auto raw=(uint32_t*)cairo_image_surface_get_data(surface);
    if(k==1)data.assign(raw,raw+w*h);
    else{
      data.resize(w*h);
      for(int j=0;j<h;++j)for(int i=0;i<w;i++){
       int a=0,r=0,g=0,b=0;
       for(int l=0;l<k;l++)for(int n=0;n<k;n++){
         uint32_t v=raw[(j*k+l)*w*k+i*k+n];
         a+=v>>24;r+=v>>16&255;g+=v>>8&255;b+=v&255;
       }
       data[j*w+i]=((a+4)/9<<24)|((r+4)/9<<16)|((g+4)/9<<8)|(b+4)/9;
      }
    }
    cairo_surface_destroy(surface);
  }
  inline uint32_t sample(int x,int y)const{
    unsigned i=x-left,j=y-top;if(i>=w||j>=h)return 0;return data[j*w+i];
  }
  inline RG over(RG c,int i,int j,float op)const{
    uint32_t px=sample(i,j);if(!px)return c;
    RG src={float(px>>16&255),float(px>>8&255),float(px&255)};
    return c*(1-(px>>24)*(.003921569f*op))+src*op;
  }
};
struct Atm {
 float front,reveal,far,mist;
 Atm operator+(Atm a)const{return {front+a.front,reveal+a.reveal,far+a.far,mist+a.mist};}
 Atm operator*(float a)const{return {front*a,reveal*a,far*a,mist*a};}
};
inline Atm atm(float x,float y,float t){
 float a=x*.0058f, b=y*.012f;
 float warp=noise(a+.12f*t,b*.6f-.12f*t);
 float f=clouds(a+.114f*t+.32f*warp,b+.30f*warp+.034f*t,5);
 float m=clouds(a*1.84f-.36f*t-.49f*warp,b*2.12f+.46f*warp+.092f*t,4);
 float l=clouds(a*.82f+.048f*t,b*.48f+1.32f*f,4);
 float mount=ss(1388,999,y);
 float travel=t-4.95f*mount-2.13f*(.77f-x/960.f)-1.29f*f-.78f*l-.91f*warp+1.42f;
 float transparency=ss(2.68f,7.45f,travel);
 float high=bell((y-1090.f-140*f+80*warp)*.005f);
 float far=ss(-.40f,.94f,f+.24f*m+.38f*l)*(.126f+high*.72f);
 float mist=ss(-.47f,1.22f,m+.76f*f-.4f*warp);
 float band=bell((y-1175+49*l+37*m+50*warp)*.011f);
 float front=mist*(.063f+.58f*band+.52f*bell((y-1470+51*l)*.009f));
 return {front,transparency,far,mist};
}
void render(int frame,float t,vector<uint8_t>& out){
 Sprites chars,birds;chars.draw(t,true);birds.draw(t,false);
 float lx=chars.fire.x,ly=chars.fire.y;
 if(frame<0)fprintf(stderr,"t %f wick %f,%f\n",t,lx,ly);
 float power=ss(799,720,lx)*ss(191,249,lx)*(1.f+.051f*sinf(t*13.7)+.031f*sinf(33*t)+.038f*noise(t*11,34));
 int d=max(1,int(2.6f*Z+.6f)),gx=W/d+2,gy=H/d+2;
 vector<Atm> grid(gx*gy);
 for(int i=0;i<gx;i++)for(int j=0;j<gy;j++)grid[j*gx+i]=atm(i*d/Z,j*d/Z,t);
 float dusk=ss(14,23.5,t),end=ss(20.9,22.86,t);
 for(int j=0;j<H;++j){
   float y=(j+.5f)/Z,vj=float(j%d)/d;
   float fall=.44f*noise(213,y*.081f-t*4.3f)+.6f*noise(0,y*.025-t*1.01)+.2f*sinf(y*.67-t*19.2f);
   float wavering=5*sin(y*.19-t*3.1)+11*noise(y*.43,t*1.96)+4*sin(y*1.04+t*2.1);
   float stream=noise(132,y*.47-t*1.25f)*.56f;
   float age=ss(12,0,t);
   for(int i=0;i<W;++i){
     int idx=j*W+i;
     auto&r=plate[idx];float x=(i+.5f)/Z;
     Atm *row=grid.data()+(j/d)*gx+(i/d);
     float vi=float(i%d)/d;
     Atm q= (row[0]*(1-vi)+row[1]*vi)*(1-vj)+(row[gx]*(1-vi)+row[gx+1]*vi)*vj;
     float fog=ss(835,1250,y+57*r.stone+133*q.far-46*q.mist);
     float above=ss(1640,1200,y);
     float visibility=ss(-.10f,1.1f,q.reveal+.095f*r.stone+.032f*r.dry)*ss(1.41f,4.26f,t+.0007f*(x-620));
     float hill= (r.cliff+q.far*19+6*ss(450,1240,y))*(.9f+.11f*visibility);
     if(r.waterfall>0)hill+=r.waterfall*(71+fall*113);
     float valley=169+10*r.dry-28*q.mist-15*r.stone+1*r.grain;
     float lum=mix(hill,valley,fog);
     float dawn=ss(7.4,13.8,t)*ss(22,15.6,t)*ss(1190,501,y);
     float light=fastbell((x+.53f*y+62*r.dry-210-39*(t-10))/217);
     lum+=dawn*light*(.19f*lum+3);
     lum=mix(lum,191+r.dry*11,q.far*(.94f-.2f*fog));
     if(y>1370){
        float N=noise(x*.034f+2*stream+y*.02f+t*.41f,y*.54f-t*1.19f+1.6f*r.stone);
        float chop=noise(x*.083f+.21f*t,y*.78f-t*1.07f+.8f*N);
        float p=noise(x*.024f+y*.02f+stream*.8f+t*.52f,y*.26f-t*.86f);
        float qx=x+9*stream+19*p+19*N+2*wavering;
        float water=40+89*fastbell((qx-472)*.0068f)+stream*7+12*N+14*p+1.7f*r.grain+8*r.stone+r.dry*10;
        water+=64*ss(.30,.81,p+.24f*chop)*ss(-.10,.62,N)*ss(.51,-.45,r.stone)+9*chop+13*r.ground;
        water-=57*bell((y-1580+10*p+4*N)*.03f);
        water+=12*noise(x*.022+t*.46,(y-3*t)*.26)+r.stone*18;
        lum+=r.grain;
        lum=mix(lum,water,ss(1420,1517,y));
     }
     RG c=tone(lum);
     if(y<1320&&y>500)c=birds.over(c,i,j,.88f);
     float near=clamp((r.nearInk-41.f)*1.09f+4,1.f,124.f);
     float na=r.nearMask;
     float beneath=ss(-6,7,y-r.road+r.stone*5);
     float ad=r.earth;
     c=mix(c,tone(near+3),na);
     if(r.arch>.0001f)c=mix(c,tone(r.rubble),r.arch);
     c=mix(c,tone(near),ad*na);
     if(y>980){
       float sx=(x-lx),sy=(y-ly),dd=sx*sx+sy*sy;
       float occlusion=na*r.reed;
       float visibilityOfFlame=ss(749,711,lx)*ss(213,252,lx);
       float flick=power*ss(10,0,y-r.road);
       if(dd<60000){
         float groundstrength=power*fastbell((y-r.road)*.167f)*fastbell(sx*.028f);
         c=c+RG{127,69,25}*groundstrength;
         c=c+RG{40,20,7}*(flick/(1+dd*.0012f));
       }
       if(y>r.road-6&&y<r.road+8){
          float shadow=fastbell((y-r.road)*.39f);
          c=c*(1-.32f*shadow*(fastbell((sx-24)*.058f)+fastbell((sx-93)*.038f)));
       }
       c=chars.over(c,i,j,1.f);
       c=mix(c,tone(near),na*r.reed*ss(1235,1270,y));
       if(uint32_t e=plants[idx]){
         RG paint={float(e>>16&255),float(e>>8&255),float(e&255)};
         c=c*(1.f-(e>>24)/255.f)+paint+RG{1,1,1}*((r.grain*.94f+4*r.dry)*((e>>24)/255.f));
       }
       if(dd<59000&&power>0){
         float s=power*(1-.89f*occlusion)*(.68f/(1.f+dd*.009f)+.37f/(1.f+dd*.00114f)+.16f/(1.f+dd*.00019f))*ss(59000,19000,dd);
         float glow=power*visibilityOfFlame*fastbell(dd*.025f)*(1-occlusion);
         c=c+RG{147,44,2}*s+RG{52,47,16}*glow;
         c=c+RG{67,26,3}*(occlusion*fastbell((x-(lx>480?699:244))*.052f)*fastbell(sy*.019f)*power);
         c.g=mix(c.g,min(c.g,176.0f),fastbell((dd-28)*.051f)*power*visibilityOfFlame*.74f);
         c.b*=1-.31f*power*visibilityOfFlame*fastbell(dd*.014f);
         if(dd<15)c=c+RG{31,69,52}*(power*visibilityOfFlame*ss(15,4,dd)*(1-occlusion));
       }
       if(y>=1460&&y<=1610&&x>340&&x<733){
        float spread=fastbell((x-lx+wavering+13*r.ground)/(12+19*stream));
        float vis=ss(1445,1520,y)*ss(1610,1554,y)*ss(374,420,x)*ss(677,632,x)*power*(1-na);
        c=c+RG{97,44,4}*(vis*spread*ss(-.11,.58,stream+r.ground*.22f));
       }
       c=mix(c,tone(max(1.f,1.03f*(r.sea-56))),r.ravine);
     }
     float shift=q.front*(.38f+.8f*ss(1501,1552,y)+.61f*above);
     c=mix(c,RG{177,185,183},shift);
     // eye adapts to the night. Moving veils part at the bank first.
     float glow=power*fastbell((x-lx)*.017f)*fastbell((y-ly)*.017f);
     float open=1-(1-visibility)*(1-glow*.68f);
     float silk=71+21*r.dry+12*r.stone+19*q.far+q.mist*22+min(32.f,max(-29.f,r.high*1.01f))*ss(1570,1060,y)+2*r.grain;
     RG paper={silk*1.024f+5,silk*.906f+4,silk*.728f+9};
     float vin=sq((x-480)*.00131f)+sq((y-818)*.00069f);
     c=c+RG{10,3,-5}*(dawn*light);
     c=mix(paper,c,open);
     c=c*(1-.224f*vin-.115f*dusk);
     float grain=r.grain+.92f*hashxy(idx,frame+2);
     c=c+RG{grain,grain,grain};
     if(end>0)c=mix(c,RG{5,8,10},end);
     out[3*idx]=u8(c.r);out[3*idx+1]=u8(c.g);out[3*idx+2]=u8(c.b);
   }
 }
}
int main(int argc,char**argv){
 if(argc<4 || (atoi(argv[2])!=0 && argc<5) || atoi(argv[1])<32 || atoi(argv[1])>4096){
   fprintf(stderr,"Usage: take WIDTH 0 SECONDS... or take WIDTH FRAME_COUNT THREADS FPS\n");
   return 1;
 }
 auto t0=chrono::steady_clock::now();
 auto elapsed=[&](){return chrono::duration<double>(chrono::steady_clock::now()-t0).count();};
 Film film;film.prepare(atoi(argv[1]));initializeTree();
 fprintf(stderr,"plate %.2fs\n",elapsed());
 int frames=atoi(argv[2]);
 if(frames==0){
   vector<uint8_t> out(W*H*3);
   for(int i=3;i<argc;i++){
    render(-1,atof(argv[i]),out);fwrite(out.data(),1,out.size(),stdout);
   }
   fprintf(stderr,"views %.2fs\n",elapsed());return 0;
 }
 int pool=atoi(argv[3]);double fps=atof(argv[4]);
 if(pool<1||pool>32||fps<=0)return 1;
 vector<thread> jobs;mutex mut;condition_variable ready;
 int next=0;
 for(int j=0;j<pool;j++)jobs.emplace_back([&,j]{
  vector<uint8_t> out(W*H*3);
  for(int f=j;f<frames;f+=pool){
    render(f,f/fps,out);
    unique_lock<mutex> lk(mut);ready.wait(lk,[&]{return f==next;});
    fwrite(out.data(),1,out.size(),stdout);++next;
    if(f%24==0)fprintf(stderr,"%d of %d %.2fs\n",f,frames,elapsed());
    lk.unlock();ready.notify_all();
  }
 });
 for(auto& a:jobs)a.join();
}
