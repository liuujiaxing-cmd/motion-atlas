#pragma once
#include "shop.h"
struct Sample {float d=500;V n;float u,v;const Mat*m=nullptr;};
struct Camera{
 V o,x,y,z;float w,h,s;bool parallel;
 Camera(V p,V target,float width,float height,float span,float a=0,bool light=false){
   w=width;h=height;parallel=light;
   T t=axial(p,p-target).rot(a);o=p;x=t.x;y=-t.y;z=-t.z;s=width*(light?1:(target-p).len())/span;
 }
 V project(V p)const{V v=p-o;float d=v.dot(z);float f=parallel?s:s/max(.025f,d);return {w*.5f+v.dot(x)*f,h*.5f+v.dot(y)*f,d};}
 V unproject(int i,int j)const{return z+x*((i+.5f-w*.5f)/s)+y*((j+.5f-h*.5f)/s);}
};
template<bool isShadow>void scan(Stage&st,Camera a,Sample*gb,float*shadow){
 vector<V> screen;screen.reserve(st.verts.size());
 for(auto&v:st.verts)screen.push_back(a.project(v.p));
 int width=a.w,height=a.h;
 for(auto&obj:st.meshes){
   if(isShadow&&obj.m.kind==LAMP)continue;
   const Vertex* v=st.verts.data()+obj.id;
   V const*s=screen.data()+obj.id;
   auto tri=[&](int i,int j,int k){
     V p=s[i],q=s[j],r=s[k];
     if(min({p.z,q.z,r.z})<.02)return;
     int l=max(0,(int)floorf(min({p.x,q.x,r.x}))),h=min(width-1,int(max({p.x,q.x,r.x})));
     int u=max(0,(int)floorf(min({p.y,q.y,r.y}))),d=min(height-1,int(max({p.y,q.y,r.y})));
     if(h<l||d<u)return;
     q=q-p;r=r-p;
     float det=q.x*r.y-r.x*q.y;if(abs(det)<1.e-6)return;
     float bx=r.y/det,by=-r.x/det,cx=-q.y/det,cy=q.x/det;
     for(int y=u;y<=d;y++){
        float b=(l+.5f-p.x)*bx+(y+.5f-p.y)*by,cc=(l+.5f-p.x)*cx+(y+.5f-p.y)*cy;
        for(int x=l;x<=h;x++,b+=bx,cc+=cx){
           if(b<-.00004||cc<-.00004||b+cc>1.00004)continue;
           int idx=y*width+x;
           if(isShadow){shadow[idx]=min(shadow[idx],p.z+b*q.z+cc*r.z);continue;}
           Sample &o=gb[idx];
           float B=b/(p.z+q.z),C=cc/(p.z+r.z),z=1/((1-b-cc)/p.z+B+C);
           if(z>=o.d)continue;
           B*=z;C*=z;float A=1-B-C;
           o={z,v[i].n*A+v[j].n*B+v[k].n*C,v[i].u*A+v[j].u*B+v[k].u*C,v[i].v*A+v[j].v*B+v[k].v*C,&obj.m};
        }
     }
   };
   int stride=obj.a+1;
   for(int j=0;j<obj.b;j++)for(int i=0;i<obj.a;i++){
     int k=i+j*stride;tri(k,k+1,k+stride);tri(k+stride+1,k+stride,k+1);
   }
 }
}
float bell(float x){x=sat(x);x*=x;x*=x;return x;}
float spot(V dir,V target,float sharp){
 float x=sat(1.f-(1.f-dir.dot(target))*sharp);return sq(sq(x));
}
V window(V r,float rough,float warm){
 float x=r.x+.12f*r.z,y=r.y-.22f*r.x;
 float a=.27+rough*.33;
 float g=ease(a+.21,a-.16,fabs(y-.36))*ease(.05f,-.63f,r.z)*ease(-.05f,-.38f,x);
 float line=1-.5f*ease(.025+rough*.06,0,fabs(x+.58));
 float h=spot(r,V(.63,.32,-.69).unit(),2.1);
 V c=V(.062,.036,.018)*(1.f-.72f*r.y)+V(.072,.138,.177)*sat(r.y*1.1f+.13f);
 c+=V(1,.71,.38)*((3.4+warm*2.5)*g*line);
 c+=V(.46,.68,.95)*h*2.9f;
 c+=V(1,.92,.72)*spot(r,V(-.61,.62,.45).unit(),5.5)*2.6;
 c+=V(1,.55,.24)*spot(r,V(.87,-.12,.48).unit(),8.8)*2;
 return c;
}
struct Lens {
 int w,h,sw;Stage &st;Camera cam,light;
 vector<Sample> gb;vector<float> shadow,coc;
 vector<V> raw,lens;
 V taps[48];float focus;
 Lens(Stage&scene,int width,int height):w(width),h(height),sw(min(1860,int(width*1.6+448))),st(scene),cam(st.eye,st.at,w,h,st.field,st.roll),light(st.sun*14+Y*1.6,Y*1.6,sw,sw,10,0,true),gb(w*h),shadow(sw*sw,500),coc(w*h),raw(w*h),lens(w*h){
   focus=cam.project(st.focus).z;
   for(int i=0;i<48;i++)taps[i]=radial(2.3999632f*i)*sqrtf((i+.43)/48);
 }
 float shade(V p,float ndl){
    V c=light.project(p);
    if(min(c.x,c.y)<11||max(c.x,c.y)>sw-12)return 1;
    float slope=(1-sat(ndl));float bias=.010+.026*slope;
    float deep=c.z-shadow[int(c.y)*sw+int(c.x)];
    float scale=1.55f+sat(deep*1.7f)*5;
    int n=0;
    for(int i=0;i<15;i++){
      V d=taps[i]*scale;
      n+=(c.z-bias<=shadow[int(c.y+d.y)*sw+int(c.x+d.x)]);
    }
    return n/15.f;
 }
 float ambient(V n,float depth,int x,int y){
    float r=cam.s*min(.24f,.077f*st.field)/depth,occ=0;
    V a={n.dot(cam.x),n.dot(cam.y),n.dot(cam.z)};
    int j=(hash32(x+y*w)>>29);
    for(int i=0;i<14;i++){
       V v=taps[j+i*3]*(r*(.32f+.68f*i/14));
       int px=clamp(int(x+.5f+v.x),0,w-1),py=clamp(int(y+.5f+v.y),0,h-1);
       float z=gb[px+py*w].d-depth;
       float width=depth/cam.s;
       v={v.x*width,v.y*width,z};
       float d2=v.dot(v);
       occ+=sat(a.dot(v)/sqrtf(.000037f+d2)-.12f)*sat(1-d2*6.2f);
    }
    return max(.12f,1-1.52f*occ/14);
 }
 V surface(Sample&g,V d,V p,int x,int y){
   V n=g.n.unit(),v=-d.unit();
   if(n.dot(v)<0)n=-n;
   Mat m=*g.m;
   if(m.kind==LAMP)return m.col;
   int kind=m.kind;
   float u=p.x+.63*p.z+.21*p.y,b=p.y+.7*p.z-.48*p.x;
   if(kind==PAINT||kind==METAL){u=g.u*3.23f+1.4f;b=g.v*1.69f+.39f;}
   float pat=noise(u*27,b*23),fleck=noise(u*190,b*190)-.5f;
   float grain=noise(u*6,b*7);
   float rough=m.rough;
   if(kind==WOOD){
     float g0=noise(p.x*1.2,p.z*4.6);
     float t=p.z+g0*.013+.043*noise(p.x*.4,p.z*1.2);
     float stripe=noise(p.x*2,t*119),grain2=noise(p.x*.6,t*25);
     m.col=m.col*(.54f+grain2*.42f+stripe*.43f+fleck*.24f+.09f*sinf(t*45));
     n=(n+Z*((stripe-.44f)*.144f)).unit();
   }
   if(kind==PAINT||kind==METAL){
      float groove=noise((u+b)*54,(u-b)*503);
      float scratch=ease(.956f,.996f,groove)*.77f;
      float chip=ease(.764f,.836f,.4f*pat+.44f*grain+.16f*fleck+.08f);
      m.col=m.col*(.84f+.1f*pat+grain*.16f+fleck*.186f);
      if(kind==PAINT){
        m.col=mix(m.col,V(.154,.061,.018),chip);
        m.col+=V(.61,.46,.24)*(scratch*.47f);
      }else m.col=m.col*(1.f-.59f*chip+scratch);
      rough+=.13f*(grain-.47f)+.079f*fleck+chip*.29f;
      n=(n+V(pat-.5f,fleck,groove-.5f)*(.046f+.112f*chip)).unit();
   }
   if(kind==FABRIC||kind==ROCK){
     float f=sinf(390*u+163*b);
     m.col=m.col*(.76+.44*grain+.33*fleck+.11*f);
     n=(n+V(f,pat*2-1,fleck*2)*.14).unit();
   }
   float nv=sat(v.dot(n));
   V refl=n*(2*nv)-v;
   float ao=ambient(n,g.d,x,y);
   float ndl=n.dot(st.sun);
   float sh=shade(p,ndl);
   V cool(.32,.53,.674),amber(1,.59,.246),warm(1,.77,.46);
   V c=window(refl,rough,st.spring);
   V amb=mix(V(.307,.139,.067),cool,sat(n.y*.5f+.48f));
   V source=st.lan-p;float lampPower=st.light/(.23f+source.dot(source));V l=source.unit();
   V spark=st.dust-p;float magic=st.sparkle/(.049f+spark.dot(spark));
   float sky=sat(n.dot(V(-.6,.59,.5)));
   float rim=1.2*sat(n.dot(V(.74,.27,-.64)));
   float key=(1-.668*st.dusk);
   warm=mix(warm,V(.379,.66,.976),st.dusk);
   float strength=key*(1.8+1.45*st.spring);
   float wrap=kind==MILK?.38:.0;
   V dif=amb*(.41f-.17f*st.dusk)+warm*(.62f*sky*key)+cool*(rim*.58f);
   dif+=amber*(lampPower*(.18+sat(n.dot(l))))+warm*(magic*sat(n.dot(spark.unit())));
   dif=dif*ao+warm*(sh*strength*sat(ndl+wrap));
   if(kind==MILK)dif+=warm*(.215+.39*st.spring+.28*abs(ndl));
   rough=clamp(rough,.056f,.84f);
   float spec=spot(refl,st.sun,1.8f/(sq(rough)+.006f));
   c=c*(.72f-.27f*st.dusk)*(1.f-rough*.73f)*(.29+.71*ao);
   c+=warm*(strength*sh*spec*1.05f/(.045f+rough*rough));
   c+=amber*(lampPower*spot(refl,l,2.f/(rough+.04f))*1.53);
   c+=warm*(magic*spot(refl,spark.unit(),3.1));
   V f0=mix(V(.05,.048,.042),m.col,m.metal);
   V F=mix(f0,white,fifth(1-nv)*(1-.58f*rough));
   V result=dif*m.col*(1-m.metal*.84f)+F*c;
   if(kind==MILK)result=result*V(.95,1.09,1.34);
   if(kind==WOOD&&p.y<.006&&p.y>-.012){float foot=sq((p.x+.94f)/.54f)+sq((p.z-.18f)/.36f),pot=sq((p.x-1.16f)/.727f)+sq(p.z/.71f);result=result*(1-.86f*expf(-foot)-.81f*expf(-sq(pot)));}
   if(kind!=MILK)result=result*mix(white,V(.71,.98,1.23),st.dusk);
   float depth=sat((g.d-focus-.6f)*.083f);
   return mix(result,V(.136,.133,.122),depth*.36f);
 }
 void capture(){
   scan<true>(st,light,nullptr,shadow.data());scan<false>(st,cam,gb.data(),nullptr);
   for(int y=0;y<h;y++)for(int x=0;x<w;x++){
      int i=x+w*y;auto &s=gb[i];V d=cam.unproject(x,y);
      coc[i]=min(w*.051f,fabs(s.d-focus)/s.d*cam.s*st.focalBlur/focus);
      if(!s.m){raw[i]=V(.031,.055,.065)+V(1,.58,.194)*(.32*sat(.75f-x*1.f/w));continue;}
      raw[i]=surface(s,d,cam.o+d*s.d,x,y);
   }
   for(auto &f:st.flakes){
     V v=cam.project(f.p);if(v.z<.3)continue;
     float b=f.r*cam.s/v.z;
     float a=min(w*.06f,fabs(v.z-focus)/v.z*cam.s*st.focalBlur/focus);
     float radius=sqrtf(b*b+a*a+.8f);
     float power=min(1.f,b*b/(radius*radius))*(1+f.shine*a);
     for(int y=max(0,int(v.y-radius-1));y<=min(h-1,int(v.y+radius+1));y++)
     for(int x=max(0,int(v.x-radius-1));x<=min(w-1,int(v.x+radius+1));x++){
        int i=y*w+x;if(gb[i].d<v.z-f.r)continue;
        float r=sqrtf(sq(v.x-x-.5f)+sq(v.y-y-.5f))/radius;
        raw[i]+=f.col*(power*ease(1.01,.84,r)*(.75+.45*bell(r)));
     }
   }
 }
 void develop(unsigned char*out);
};
