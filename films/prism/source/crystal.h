#pragma once
#include "emulsion.h"
struct V{
 float x,y,z;
 constexpr V(float x=0,float y=0,float z=0):x(x),y(y),z(z){}
 V operator+(V v)const{return {x+v.x,y+v.y,z+v.z};}
 V operator-(V v)const{return {x-v.x,y-v.y,z-v.z};}
 V operator-()const{return {-x,-y,-z};}
 V operator*(float f)const{return {x*f,y*f,z*f};}
 V operator*(V v)const{return {x*v.x,y*v.y,z*v.z};}
 float dot(V v)const{return x*v.x+y*v.y+z*v.z;}
 V cross(V v)const{return {y*v.z-z*v.y,z*v.x-x*v.z,x*v.y-y*v.x};}
 V norm()const{return *this*(1.f/sqrtf(dot(*this)+1e-18f));}
 float operator[](int i)const{return i==0?x:i==1?y:z;}
};
constexpr V X(1),Y(0,1),Z(0,0,1);
V abs3(V v){return {fabsf(v.x),fabsf(v.y),fabsf(v.z)};}
float largest(V v){return max(v.x,max(v.y,v.z));}
float smallest(V v){return min(v.x,min(v.y,v.z));}
V recip(V v){return {1/(v.x+1.e-9f),1/(v.y+1.e-9f),1/(v.z+1.e-9f)};}
struct Frame{
 V o,x=X,y=Y,z=Z;
 Frame ax(float a)const{float c=cosf(a),s=sinf(a);return {o,x,y*c+z*s,z*c-y*s};}
 Frame ay(float a)const{float c=cosf(a),s=sinf(a);return {o,x*c-z*s,y,x*s+z*c};}
 Frame az(float a)const{float c=cosf(a),s=sinf(a);return {o,x*c+y*s,y*c-x*s,z};}
 V vec(V a)const{return x*a.x+y*a.y+z*a.z;}
 V loc(V a)const{return {x.dot(a),y.dot(a),z.dot(a)};}
};
float pow4(float x){x*=x;return x*x;}
float soft(float x){return 1.f/(1.f+x*x);}
float strip(float s,float w){return pow4(mask(1-sq(s/w)));}
const RGB peach(1.15,.327,.083),blue(.054,.466,1.03),ice(.51,.885,1),rose(1.16,.109,.032);
struct Slab{Frame tr;V half;float f,depth;};
struct Studio:Bench{
 using Bench::Bench;
 Frame camera;
 vector<Slab> plates;
 float zoom=1,glint=0,angle=0,activation=1;
 float blade=0,tint=1;
 void shot(Frame view,float magnify){camera=view;zoom=magnify;}
 void solid(Frame k,V radii,float f){plates.push_back({k,radii,f,camera.z.dot(k.o-camera.o)});}
 RGB softbox(V d,V p){
    float x=d.x+.166f*p.x+.081f*p.z,y=d.y+.31f*p.y,z=d.z+.224f*p.z;
    float u=y+.37f*x-.19f*z+angle;
    float s=.76f*x-.34f*y+.6f*z;
    RGB a=white*(.065f*soft((s+.1f)*3)+.19f*soft((u-.12f)*8));
    a+=ice*(1.73f*soft(8.f*(u-.59f))+.53f*soft(37*(s+.421f))+.48f*soft(7*(y+.69f)));
    a+=peach*(3.84f*soft((u+.46f)*13)+1.31f*soft(18*(x-.533f)));
    a+=white*(3.76f*strip(u-.392f,.061f)+3.4f*strip(u+.669f,.028f)+1.52f*strip(s-.642f,.048f));
    return a;
 }
 void drawGlass(const Slab&pane){
    Frame m=pane.tr;V o=m.o;
    V c=camera.loc(o-camera.o),r=pane.half;
    V d=-m.loc(camera.z),absd=abs3(d);
    V dx=m.loc(camera.x),dy=m.loc(camera.y);
    float z=h*zoom;
    float u=w*.5f+c.x*z,v=h*.5f-c.y*z;
    float extent=abs3(dx).dot(r)*z+1,ey=abs3(dy).dot(r)*z+1;
    int l=max(0,int(u-extent)),last=min(w-1,int(u+extent));
    int top=max(0,int(v-ey)),btm=min(h-1,int(v+ey));
    if(l>last||top>btm)return;
    float f=pane.f;
    RGB dye=mix(RGB(.016,.21,1.34),RGB(1.5,.074,.014),smooth(-.33,.23,f+.135f*sin(time*.72f)));
    dye=mix(dye,RGB(.018,1.07,.965),.93f*hit(-.237,.213,f));
    dye=mix(dye,RGB(1.4,.63,.055),.94f*hit(.24,.177,f));
    float wave=glint-f;
    float flash=.15f+1.61f*soft(6.6f*wave)+1.32f*soft(5.5f*(glint+f));
    float ft=sin(4.4*f+time*.71f);
    for(int face=0;face<3;face++){
       if(absd[face]<.00003f)continue;
       V ax=face==0?X:face==1?Y:Z,b=face==0?Y:face==1?Z:X,c=face==2?Y:face==1?X:Z;
       V n=ax*(d[face]<0?1:-1);
       float cs=absd[face];
       float fr=.047f+.953f*pow4(1-cs)*(1-cs);
       V out=d+n*(2*cs);
       V transmitted=d*(1/1.528f)+n*(cs/1.528f-sqrtf(1-(1-cs*cs)/(1.528f*1.528f)));
       V path=recip(transmitted),exit=abs3(path)*r;
       V R=m.vec(out),D=m.vec(transmitted);
       float radius=face==0?r.x:face==1?r.y:r.z;
       float e1=b.dot(r),e2=c.dot(r);
       float project=1/cs;
       V stepX=(dx+d*(dx.dot(n)*project))*(1/z);
       V stepY=(dy+d*(dy.dot(n)*project))*(-1/z);
       V centre=d*(-radius*project);
       V head=centre+stepX*(l+.5f-u)+stepY*(top+.5f-v);
       float ed=.00168f/zoom;
       RGB sides=mix(ice,peach,smooth(-.6,.56,f));
       for(int j=top;j<=btm;j++,head=head+stepY){
         V q=head;
         for(int i=l;i<=last;i++,q=q+stepX){
           float p=q.dot(b),a=q.dot(c);
           float u=e1-abs(p),v=e2-abs(a);if(min(u,v)<0)continue;
           V world=o+m.vec(q);
           V travel=exit-path*q;
           float length=smallest(travel);V end=q+transmitted*length;
           V E=r-abs3(end);
           float e=max(min(E.x,E.y),min(E.z,max(E.x,E.y)));
           float edge=min(u,v);
           float cham=soft(edge/ed),shine=soft(e/ed);
           float section=(face?1.34f:.73f);
           RGB spec=softbox(R,world);
           RGB caustic=softbox(D,world+D*length);
           RGB light=spec*(fr*.61f)+caustic*(section*.046f);
           float micro=soft((world.y+.165f*world.x+.46f*world.z-.089f*ft)*19);
           float t=3.14f*(end.y+end.z*1.19f)+3.3f*f+angle*5.f;
           float beams=soft((sin(t)*10.56f));
           float led=soft(93.f*(world.y-glint*.288f+world.x*.324f));
           float center=soft(19*world.y)*soft(6*world.z);
           RGB lamp=(dye*(.004f+micro*.204f+led*.57f+beams*.11f)+ice*(.008f+.034f*micro))*flash;
           light+=lamp*section;
           light+=mix(white,dye,.57f)*flash*(.539f*shine+.21f*cham);
           light+=mix(white,sides,.62f)*(cham*(.45f+2.14f*strip(sinf(t*2.71f),.82f))+.413f*shine);
           light+=white*(cham*cham*.87+shine*.36)*spec;
           light+=white*((.68f+1.48f*cham)*center*blade);
           float W=world.y+.174f*world.x+.388f*world.z;
           float A=world.z*.814f+.645f*world.y+world.x*.152f;
           float ca=A+.34f*wave+.122f*ft;
           float ca2=.73f*W-.624f*world.z+wave*.124f;
           float sig=soft(ca*24)+soft(ca2*47);
           RGB flare=(mix(blue,RGB(.353,.982,1.22),mask(.41f-ft))*soft((ca+.046f)*29)+mix(rose,RGB(1.54,.718,.12),mask(.79f+ft))*soft((ca-.046f)*25));
           RGB cold=ice*(.8f*soft((W+.218f)*31)+.25f*soft((ca+.207f)*36));
           RGB amber=peach*(1.1f*soft((W-.211f)*26)+.31f*soft((ca-.172f)*36));
           RGB polish=white*(strip(ca,.025f)+strip(ca2,.015f)*.82f)+flare*.89f+amber+cold;
           light+=polish*((.038f+.14f*sig)*(face?8.f:1.f));
           if(face){
             float q=face==1?abs(a)/e2:abs(p)/e1;
             float pick=sq(sinf(q*3.9f+f*4.02f));
             light+=(polish*(1.18f+.83f*pick)+dye*(.11f+.39f*pick)+spec*.34f)*(.22f+.62f*sig+shine);
           }
           light+=dye*(.27f*soft(ca*23)+.8f*strip(ca2-.007f,.011f)*sig);
           float banding=sin(892.f*world.y+672.f*world.z+116*f);
           float scratch=.77f+.23f*banding;
           float fine=strip(sinf(world.y*206.f-world.z*92.f),.16f);
           float line=soft((ca+.128f)*123);
           RGB arc=white*(strip(ca2-.017f,.003f)*1.5f+strip(ca-.091f,.002f)*.5f);
           float G=soft(8.6f*ca-.34f)+.086f;
           light=light*(.341f+G*scratch*.511f);
           light+=dye*((face?1.38f:.094f)*(.048f+line*1.51f+sig*1.49f))*(.68f+fine*.47f);
           light+=arc*(.29f+.275f*sig*sig);
           light+=dye*(cham*(2.65f*sig+.478)+shine*.82f)+white*(1.974f*cham*sq(sig));
           light=light*mix(white,dye,tint*.53f);
           float bw=.333f*(light.r+light.g+light.b);light=mix(white*bw,light,tint);
           float amount=mask(.926f-fr*.54f-1.48f*length-.38f*cham);
           RGB through=mix(RGB(.94,.952,.986),dye,.296f);
           auto &pixel=at(i,j);
           pixel=pixel*through*amount+light*(activation*(.133f+.636f*flash));
         }
       }
    }
 }
 void photo(){
    sort(plates.begin(),plates.end(),[](auto&a,auto&b){return a.depth<b.depth;});
    for(auto&p:plates)drawGlass(p);
 }
};
