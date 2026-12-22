#include "light.h"
// x is along the bill, y is up, z is lateral. The two wings share a family of sections.
struct Pose{
 float t,yaw,open,flap,tilt,arc,neck,bow,look,jump,jump2,nod;
 V root;
 static float scoreTime(float s){
    float dt=s-(s<9.f?139.f:307.f)/24.f;
    return s-.986f*dt*gauss(dt/.513f)*ss(.704f,.438f,fabsf(dt));
 }
 Pose(float input):t(scoreTime(input)){
   float t=this->t;
   float hop=ss(6.50,10.62,t),h2=ss(14.32,17.86,t);
   float p=sat((t-6.50)/4.12),q=sat((t-14.32)/3.54);
   jump=4*p*(1-p);jump2=4*q*(1-q);
   yaw=step(t,{{0,-.27},{2,.06},{4.0,.28},{5.54,.14},{6.57,.20},{7.48,.76},{9.57,2.32},{10.76,2.95},{12.2,3.11},{13.77,2.84},{14.36,2.86},{15.78,1.97},{16.9,.50},{17.84,-.21},{19.53,.21},{22,.12}});
   float compression=10*gauss((t-6.23)*3.1)+13*gauss((t-10.92)*2.72)+11*gauss((t-14.09)*3)+9*gauss((t-18.1)*3.4);
   float offset=step(t,{{0,-73},{1.7,-72},{3.01,-53},{5.07,-51},{6.22,-58},{6.66,-51},{10.61,55},{10.97,56},{11.63,52},{12.9,45},{13.84,49},{14.36,47},{17.83,1},{18.24,-3},{19.48,2},{22,1}});
   offset+=travel(t);root={offset,65.3f-compression+44*jump+28*jump2+1.28f*sin(t*2.32f)*ss(.03,0,jump+jump2),-13*jump+9*jump2};
   open=step(t,{{0,.01},{1.75,.035},{2.77,.00},{3.5,.11},{4.84,.87},{5.45,.72},{6.22,.37},{7.33,1},{8.49,.98},{9.72,1},{10.62,.93},{11.72,.44},{12.37,.11},{13.69,.24},{14.2,.57},{15.27,1},{17.48,1},{18.33,.84},{19.41,.33},{20.5,.013},{21.4,.0}});
   flap=stroke(t);
   tilt=step(t,{{0,.105},{2.24,.176},{3,.05},{4.82,.34},{6.2,-.25},{7.18,.25},{8.6,.285},{10.4,.25},{11.02,-.124},{12.0,.16},{13.08,-.105},{14.05,-.24},{15,.12},{16.25,.365},{17.52,.29},{18.19,-.14},{19.6,.25},{22,.115}});
   arc=.095f*jump*cos(2*pi*p)+.12f*jump2*sinf(6*q);
   bow=step(t,{{0,.63},{.73,.70},{2.32,.033},{2.89,.16},{4.83,.0},{6.21,.94},{7.48,.02},{8.96,.06},{10.38,.0},{11.14,.49},{11.92,.02},{13.16,.84},{13.94,.52},{14.34,.32},{15.85,.01},{16.74,.0},{18.26,.64},{19.63,.07},{21.64,.44}});
   neck=step(t,{{0,.29},{1.48,.67},{2.45,.58},{4.82,.98},{6.16,.84},{7.22,.98},{8.48,.64},{10.6,.95},{11.59,.67},{13.09,.91},{15.74,.94},{17.19,.665},{18.68,.47},{19.64,.80},{21.88,.32}});
   look=step(t,{{0,.33},{1.24,.12},{3.64,.15},{5.03,-.25},{6.4,.27},{7.42,.59},{8.43,.86},{9.44,.18},{11,-.1},{12.8,.15},{14.26,-.58},{15.34,-1.0},{16.17,-.48},{17.8,.28},{19.73,.10},{20.9,.36}});
   nod=step(t,{{0,-.7},{1.44,-.28},{2.11,-.085},{3.78,-.42},{4.76,.86},{5.53,.21},{6.23,-.86},{7.52,.49},{8.6,.33},{10.41,.72},{11.3,-.35},{12.09,-.13},{13.12,-.63},{14.63,.20},{15.64,.37},{16.98,.8},{18.22,-.51},{19.56,.15},{20.8,-.19},{22,-.67}})+.03*sin(6*t);
 }
 static float travel(float t){return -43+94*ss(6.50,10.62,t)-51*ss(14.32,17.86,t);}
 static float stroke(float t){
  return step(t,{{0,0},{3.4,.04},{4.67,.93},{5.81,.08},{6.76,1.17},{7.66,-.36},{8.89,.67},{9.58,.33},{10.58,1.05},{11.46,-.04},{12.34,.17},{13.26,.49},{14.29,1.09},{15.30,-.42},{16.30,.81},{17.05,.27},{17.89,1.04},{18.78,.06},{19.38,.33},{20.6,0}});
 }
 V turn(V v)const{return v.roll(arc).pitch(tilt).yaw(yaw);}
 V loc(V v)const{return root+turn(v);}
};
struct Crane:Pose{
 Layer &a;
 Crane(Layer&layer,float time):Pose(time),a(layer){}
 // ribbed, tapered vanes, split at the trailing edge
 void feather(V base,V tip,V transverse,V bulge,float radius,C albedo,int seed,int seg=15,float arch=1){
   V dir=tip-base;
   V span=(transverse-dir.unit()*transverse.dot(dir.unit())).unit();
   V normal=dir.cross(span).unit();
   normal=normal*(normal.dot(bulge)>=0?1.f:-1.f);
   Vert prev[6];
   const float dx[6]={-1,-.65,-.043,.04,.63,1};
   float r0=rn(seed+547),tone=.91f+.17f*r0;
   for(int j=0;j<=seg;j++){
     float u=float(j)/seg,m=u*u;
     V ctr=base+dir*u+bulge*(4*u*(1-u));
     float width=radius*(.12f+.88f*sqrtf(max(.0f,1-sq((u-.53f)/.475f))))*(1-.82f*ss(.91,1,u));
     Vert left,old;
     for(int k=0;k<6;k++){
       float r=dx[k],as=fabs(r);
       V p=ctr+span*(r*width*(1+.16*r))+normal*((.22f*(1-as)+.04f*sinf(t*3+u*6+r0*4))*width*arch);
       V tangent=(dir+bulge*(4-8*u)).unit();
       V n=(normal+span*(r*.34f)+tangent*((u-.5f)*.35f)).unit();
       float illum=.64f+.3f*u+.11f*(1-as);
       C co=a.lit(albedo,n,p,.64f)*((.74f+.31f*illum)*tone);
       co=co+ivory*(.025f*(1-as)+.19f*ss(.71f,1.f,u)*(.52f+.48f*r0));
       co=co+warm*((k==0?.065f:.01f)*r0);
       Vert v=a.pt(p,co,r,u);
       if(k&&j)a.quad(old,prev[k],v,left,seed+1);
       old=prev[k];prev[k]=v;left=v;
     }
   }
 }
 void carpet(){
   // contours on the torso
   a.orb(root,turn(X*33.7),turn(Y*15.6),turn(Z*14.9),C(214,209,198),42,.9);
   for(int f=0;f<12;f++){
     float k=f/11.f-.5f;
     feather(loc(V(-15,3,k*14)),loc(V(-51+5*fabs(k),2+k*9,k*29)),turn(Z),turn(Y*3),4.5,C(178,187,191),382+f);
   }
   for(int side:{-1,1})for(int i=0;i<12;i++){
     float ph=(i/11.f-.47f)*2.8f;
     for(int j=0;j<14;j++){
       float u=-1.31f+j*.182f+.14f*rn(i*71+j);
       auto plum=[&](float p,float r){return loc({34*sinf(p),r*cosf(p)*sinf(ph),r*cosf(p)*cosf(ph)*side});};
       feather(plum(u+.31f,15.52),plum(u-.02f,16.06),turn({0,cosf(ph),-side*sinf(ph)}),turn({0,sinf(ph)*.84f,side*cosf(ph)*.84f}),2.83,C(215,214,207),320+i*18+j,7,.48);
     }
   }
 }
 void wing(float side){
   float ext=open;
   auto f=[&](float z,float x,float y,float u){
      float ang=stroke(t-.18f*sat((z-10)/102.f)-.13f*u+.043f*side);
      float angleOffset=side*.075f*sinf(t*3)*ext;
      float val=(ang+angleOffset)*(1.0f-.17f*ss(49,102,z));
      // stronger pitch outboard, elastic lag after the carpal joint
      float s=(z-10),lower=ss(55,114,z);
      float flapY=s*sinf(val)+lower*(stroke(t-.36)-ang)*19.f;
      return V(x+4*sinf(t*5+side)*lower*ext,8+y+flapY,side*(10+s*cosf(val)));
   };
   auto sec=[&](float v,float u,float h){
     float s=ss(0,.38,v),w=ss(.24,.78,v);
     float l=33+63*v,fe=ss(.50,1,v);
     float lateral=11+94*v;
     float x=12-20*sin(pi*v)+17*v-14*fe;
     float y=6*sinf(v*pi)+2;
     float xr=-46+v*17+50*powf(fe,2.12f);
     float zr=4+112*sinf(v*1.54f)+13*fe-11*ss(.93,1,v);
     float yr=-10-12*sin(pi*v)+14*fe+5*sinf(pi*fe);
     float roundness=sin(pi*u)*(5+7*w);
     V spread=f(mix(lateral,zr,u),mix(x,xr,u),mix(y,yr,u)+roundness+h,u);
     float p=.16f+v*2.73f;
     V rest={12-16*v-2*sin(5*v),2-11*cosf(p),side*(7.5f+8*sinf(p)+h)};
     V closed={-55+17*v-2*sinf(pi*v),-27+38*v+5*sinf(pi*v),side*(5+9*sinf(p)+h)};
     V fold=mix(rest,closed,u)+V(0,4,side*4.35f)*sin(pi*u);
     V r=mix(fold,spread,ext);
     r.y+=6.5f*sin(pi*ext)*(1-.26f*u);
     return r;
   };
   auto featherRow=[&](int n,float from,float to,float rise,int band){
     for(int j=0;j<n;j++){
       float u=float(j)/(n-1),v=.023f+.959f*u;
       int id=64*band+j+800+(side>0?401:0);float jit=rn(id);
       float end=to-(.055f*jit);
       V start=sec(v,from,rise),tip=sec(v,end,rise*.94);
       V d=sec(v+.027,end,rise)-sec(v-.027,end,rise);
       V off=sec(v,(end+from)*.5,rise)-mix(start,tip,.5f);
       V lift=mix(V(0,1,side),V(0,1,-side*.25f),ext);
       off+=lift*(.22f+.57f*jit);
       V out=(tip-start).unit();float width=(d-out*d.dot(out)).len()/(.054f*(n-1));
       float r=max((band?2.66f:3.44f)+ext*(band?.24f:1.61f),width*.86f);
       tip+=V(-1+rn(212+j)*2,rn(45+j)-.52f,side*(rn(j+101)-.40f))*(band?1.5:2.74);
       float isBlack=ss(.49,.66,v);
       C hue=band?mix(C(191,198,202),ivory,.6f*v+.12f*band):mix(C(17,23,33),C(213,217,217),isBlack);
       feather(loc(start),loc(tip),turn(d.unit()),turn(off),r,hue,id,band?9:16,1.26);
     }
   };
   // The lower coverts follow the radius and ulna on the inner side.
   if(ext>.03f){
     for(int j=0;j<39;j++){
       float v=(j+.6f)/40.f;
       float h=ss(.03,.32,ext);
       V start=sec(v,-.043f,-.82f),tip=sec(v,.23f+.225f*v+.044*rn(j+821),-2.32f);
       V tv=sec(v+.024,.38,-1.92f)-sec(v-.024,.38,-1.92f);
       V norm=(tip-start).cross(tv).unit();
       if(norm.y>0)norm=-norm;
       V dr=norm*((1.5f+.6f*rn(j+723))*h)+V(0,-4.f,-1.26f*side)*ext;
       feather(loc(start),loc(tip+dr),turn(tv.unit()),turn(dr*.86f),3.5f*h,C(202,207,211),j+1937,10);
     }
   }
   featherRow(26,.0,1,0,0);
   featherRow(29,-.013,.69,1.78,1);
   featherRow(33,-.026,.47,3.06,2);
   featherRow(34,-.038,.281,3.55,3);
   // Soft upper edge of the arm
   for(int j=0;j<25;j++){
     float v=(j+.4f)/25;
     V a1=loc(sec(v,-.028,1.33)),b1=loc(sec(v+.04,-.028,1.33));
     float r=2.57f-1.94f*v;
     a.rod(a1,b1,r,r-.10,C(232,229,220),10);
     a.bead(a1,r,C(229,227,224),10);
   }
 }
 void legs(float side){
   float flight=jump+jump2;
   float tm=ss(1.37,2.27,t),tn=ss(2.17,3.19,t);
   float lift=sin(pi*(side>0?tm:tn));
   float xd=side>0?mix(-72.f,-46.f,tm):mix(-78.f,-57.f,tn);
   float front=side;
   float late=ss(11.29,12.21,t);
   xd=mix(xd,side>0?52.f:62.f,ss(6.55,10.36,t));
   if(side>0)xd=mix(xd,39.f,late);
   lift+=(side>0?sin(pi*late):0.f);
   xd=mix(xd,side>0?9.f:-5.f,ss(14.32,17.83,t));
   float rel=ss(.0,.28,flight);
   V hip=loc({-.5f,-3.f,6.2f*side});
   V foot={xd+travel(t),1+12*lift,-side*6.f};
   if(t<11)foot.z=mix(6.f*side,-6.f*side,ss(6.63,10.48,t));
   if(t>13)foot.z=mix(-6.f*side,6.f*side,ss(14.41,17.8,t));
   float angle=yaw-.32f*flight;
   V airborne=hip+V(-21.f+side*15*sinf(2.71*t),-47+8*side*sin(t*3.2),4*side).yaw(angle);
   foot=mix(foot+Y*(root.y-65.3f)*ss(0,.18,flight),airborne,rel);
   V knee=hip+V(6.5f+5*lift,-12+6*lift,0).yaw(yaw);
   V diff=foot-knee;float L=diff.len();
   V normal=(V(diff.y,-V(diff).yaw(-yaw).x,0)).yaw(yaw).unit();
   V hock=knee+diff*.471f+normal*(min(22.f,sqrtf(max(8.f,27.2f*27.2f-.25f*L*L))));
   a.rod(hip,knee,4,2.53,C(156,158,153),16);
   a.rod(knee,hock,1.44,.91,C(54,52,50));a.rod(hock,foot,1.01,.66,C(53,51,54));
   a.bead(hock,1.23,C(67,57,47));a.bead(foot,.78,dark);
   for(int j=-1;j<=1;j++){
     V finger=V(10-2*abs(j),-.81,4.7f*j).pitch(-.93f*rel-.44f*lift).yaw(yaw);
     V tip=foot+finger;
     V knuckle=mix(foot,tip,.45f)+Y*.43f;
     a.rod(foot,knuckle,.58,.44,dark);a.rod(knuckle,tip,.43,.12,V(102,84,58));
   }
 }
 void head(){
  // The neck follows a constant-length centreline from the base of the breast to the nape
  V nodes[55];nodes[0]=loc({22,3,0});
  float len=70.f/54.f;
  for(int j=0;j<54;j++){
    float u=(j+.5)/54;
    float theta=.82f+(.49f+.52f*(1-neck))*sinf(5.52f*u-.8f)+.57f+.19f*sin(pi*u);
    theta-=.31f*(1-neck);
    theta=mix(theta,.13f+.84f*cos(pi*u)-.12f*sinf(8*u),bow);
    theta+=.079f*sinf(6.3*t+u*5)*(.25f+.43f*jump);
    V tangent=V(1,0,0).pitch(theta).yaw(yaw+look*(.15f+.62f*u));
    nodes[j+1]=nodes[j]+tangent*len;
  }
  Vert prev[29];
  for(int j=0;j<=54;j++){
     float u=j/54.f;
     V tangent=(nodes[min(54,j+1)]-nodes[max(0,j-1)]).unit();
     V back=Z.yaw(yaw+.5*look*u).cross(tangent).unit();
     V side=tangent.cross(back).unit();
     float r=3.44f+6.2f*expf(-u*10)+.84f*smooth((u-.35f)*7)+.84f*smooth((u-.91f)*14);
     Vert tmp,last;
     for(int k=0;k<=28;k++){
       float f=tau*k/28;V dir=back*cosf(f)+side*sinf(f);
       V p=nodes[j]+dir*r;
       float band=ss(.15,.39,u+.016f*cosf(9*f))*ss(.50f,.16f,cosf(f));
       C base=mix(ivory,C(10,15,20),band);
       Vert v=a.pt(p,a.lit(base,dir,p,.95));
       if(k&&j)a.quad(tmp,prev[k],v,last);
       tmp=prev[k];last=v;prev[k]=v;
     }
  }
  V skull=nodes[54],A=X.pitch(nod).yaw(yaw+look),B=Y.pitch(nod).yaw(yaw+look),D=Z.yaw(yaw+look);
  auto h=[&](float x,float y,float z){return skull+A*x+B*y+D*z;};
  a.orb(h(.45,0,0),A*7.42,B*5.15,D*4.76,V(14,17,23),28,.67);
  a.orb(h(-1.32,1.57,0),A*6.18,B*3.51,D*4.57,ivory,26);
  a.orb(h(1.59,4.21,0),A*4.36,B*1.44,D*3.09,V(255,22,11),28,.24);
  a.orb(h(1.2,4.84,.24),A*4.03,B*1.34,D*3.17,V(255,32,12),20,.27);
  for(int side:{-1,1}){
    a.orb(h(2.72,.44,4.35f*side),A*1.38,B*1.19,D*.58,dark,12,.1);
    a.bead(h(2.87,.52,4.75f*side),.812,C(205,129,44),14,.46);
    a.bead(h(2.97,.52,5.26f*side),.585,C(1,6,12),12,.12);
    a.bead(h(2.89,.82,5.73f*side),.219,ivory,10,1.54);
  }
  a.rod(h(5,-.48,0),h(25,-1.62,0),2.01,.12,V(183,152,91),14);
  for(int s:{-1,1}){
   a.line(h(6,-.87,s*1.93f),h(25,-1.62,.12f*s),.21,.078,C(54,38,29),dark);
   a.line(h(6,.16,s*1.75f),h(12,.02,1.26f*s),.20,.07,C(47,35,20),dark);
  }
 }
 void draw(){legs(-1);legs(1);carpet();wing(-1);wing(1);head();}
};
