#include "jazz.h"
struct Chase:Jazz{
 void city(double v){
   bg(Y);
   dot(1275-64*v,222,169,P);
   for(int j=0;j<3;j++){
     double width[]={160,193,295};double speeds[]={57,148,343};int colors[]={OX,B,K};
     double w=width[j],pos=speeds[j]*v;
     for(int i=floor(pos/w)-1;i<=int((pos+1680)/w)+1;i++){
       int id=801*abs(i+45)+324*j;
       V top={i*w-pos,193+j*184+rn(id)*191+57*sin(2.2*i)};
       go(top.x,top.y);
       double skew=-.19+.35*rn(345+id);
       cairo_matrix_t m={1,0,skew,1,0,0};cairo_transform(c,&m);
       int co=colors[j];double a=rn(id+10)*72-36;
       int light=j==2?Y:P;
       double wide=w*(.66+rn(36+id)*.4);
       if(rn(id+68)>.53){
         line({w*.54,55},{w*.54,-121},4+j*2,co);
         line({w*.32,-88},{w*.8,-108},5,co);
         dot(w*.54,-121,9,co);
         box(w*.24,-55,.4*w,63,co);
       }else if(rn(id+13)<.48){
         poly({{.23*w,15},{.32*w,-60},{.4*w,-61},{.6*w,19}},co);
       }
       poly({{0,a},{wide,0},{wide,847},{-4,837}},co);
       if(j==0){
         for(int k=0;k<11;k++)line({12,47.+k*33},{wide-11,36.+k*33},9,Y,.76);
       }else{
         for(int l=0;l<4;l++)for(int k=0;k<7;k++){
           if(rn(id+l+k*71)<.21)continue;
           double x=wide*(.08+.23*l);
           double y=43+k*53+(1-x/wide)*a;
           box(x,y,wide*.124,32,rn(id+42*l+k)<.33?D:light,.98);
         }
       }
       back();
     }
   }
   for(int j=0;j<7;j++){
     double x=1760-fmod(v*397+j*337,2100.);
     note(x,112+49*sin(v*3.04+j*2.1),.28*sin(j+v*2.62),.55+rn(j+69)*.92,j%2?R:K,j%2);
   }
 }
 void keys(double v,double cx,double cy,double dx,double dy,double leap){
   double pos=v*731;
   box(-300,671,2310,380,K);
   double w=144;
   for(int i=int(pos/w)-4;i<int(pos/w)+18;i++){
     double x=i*w-pos;
     double punch=(1-leap)*bump(x+60,cx+121*cos(v*tau),94)+bump(x+60,dx,106)*smooth(518,589,dy);
     double h=677+64*punch;
     poly({{x,h},{x+w-6,h},{x+w+125,1123},{x+134,1123}},P);
     poly({{x,h},{x+w-6,h},{x+w+18,h+62},{x+19,h+59}},punch>.4?Y:GG);
   }
   for(int i=int(pos/w)-3;i<int(pos/w)+16;i++){
     double x=i*w-pos;int k=(i+14)%7;
     if(k==3||k==6)continue;
     poly({{x-37,671},{x+37,671},{x+94,822},{x+5,822}},K);
     poly({{x-30,674},{x+28,674},{x+77,792},{x+13,793}},D);
     line({x-18,684},{x+18,779},4,GG);
   }
 }
 void chase(double b){
   double v=b-24;
   double push=1+.10*bump(v,3.38,.81)+.08*hit(v,6)-.076*gauss((v-6.8)/.91);
   double tilt=-.024+.067*sin(v*1.27);
   save();city(v);back();
   go(800,465,tilt,push);mv(-800,-465);
   double leap=bump(v,2.46,.54)+bump(v,5.51,.51)+smooth(7.2,8.1,v);
   double reach=bump(v,2.71,.49)+bump(v,5.81,.48)+smooth(7.3,8.1,v);
   double cx=545-929*hit(v,3.1)+138*sin(v*1.61-1)+114*reach+70*leap;
   double s=.98+.122*bump(v,3.2,1.2);
   double cy=684-161*s-(125*leap)+(16-17*cos(tau*2*v))*(1-leap);
   double dx=1181+103*leap+118*sin(v*2.29+.48)+475*smooth(7.09,7.96,v);
   double u=frac(v+.06);
   double dy=593-curve(u)*((v<4?273:223)+122*rn(5+(int)(v+.06)));
   keys(v,cx,cy,dx,dy,leap);
   if(v>.06&&u<.37)star({dx,690},169*hit(u,3),40*hit(u,3),9,R,.4,1.1);
   for(int i=0;i<9;i++){
      double x=cx-216-rn(i+29)*320-161*frac(v*1.64+i*.137),y=cy-101+34*i;
      taper({x-245,y+2},{x,y},1,6,i%2?P:R);
   }
   cairo_push_group(c);
   go(cx,cy,-.095*leap,s);
   stride(v,leap,reach,(dy-417)/420);back();
   auto ink=cairo_pop_group(c);
   save();mv(-6,-9);color(P);cairo_mask(c,ink);back();
   save();mv(2,7);color(P);cairo_mask(c,ink);back();
   cairo_set_source(c,ink);cairo_paint(c);cairo_pattern_destroy(ink);
   for(int i=0;i<3;i++){
     V o={dx-113,dy-48.+i*41};
     taper(o-V(101+56*rn(i*70+45),(-.5+u)*162),o,2,6,P);
   }
   go(dx,dy);size(1+.2*hit(u,9),1-.23*hit(u,9));
   dot(5,7,100,K);disc(0,0,98,3.16*v);back();
   back();
 }
 void instrument(double v){
   // hand-bent tubing
   double wheeze=bump(v,1.5,.29)+.54*bump(frac(v),.13,.13);
   double z=1+.11*wheeze+.137*bump(v,4.9,1.2)+.48*smooth(6.8,7.9,v);
   V pos=V(920,443)+V(73*wheeze+549*smooth(6.49,8,v),-25*wheeze);
   go(pos.x,pos.y,-.15+.052*sin(v*4)+.09*wheeze,z);
   cap();
   for(int j=0;j<4;j++){
     go(0,(double[]){0.,0.,-8.,-27.}[j]);
     M(-483,-121);L(391,-121);C(718,-121,644,258,394,258);
     L(-106,258);C(-297,258,-307,55,-117,55);L(716,55);
     stroke((int[]){K,OX,Y,P}[j],(double[]){106.,88.,71.,10.}[j]);back();
   }
   cap(false);
   for(int i=0;i<3;i++){
     go(-51+i*151,0);
     double d=hit(v-2-i,4)+hit(v-5-i*.667,4);
     double y=-283+86*d;
     box(-15,y,30,163,K);box(-7,y,14,141,P);
     oval(3,y+7,58,18,K);oval(-1,y-2,53,13,P);
     box(-43,-175,86,335,K);box(-34,-175,70,322,OX);box(-34,-169,54,313,Y);
     box(-24,-161,11,293,P);
     for(int k=0;k<2;k++){box(-54,-187+k*311,108,32,K);box(-47,-182+k*311,93,18,P);}
     for(int k=0;k<4;k++)line({-31,85.+k*10},{30,85.+k*10},4,K);
     if(d>.16)star({0,y-64},78*d,23*d,7,P,.05,1.);
     back();
   }
   // bell
   M(-721,-438);C(-487,-191,-313,-190,-155,-175);L(-152,-67);
   C(-429,-60,-551,18,-721,183);this->z();fill(K);
   M(-720,-426);C(-483,-180,-283,-185,-161,-168);L(-160,-75);
   C(-408,-68,-561,13,-720,172);this->z();fill(Y);
   M(-699,148);C(-533,-19,-402,-65,-160,-79);L(-160,-101);C(-373,-109,-568,-93,-699,12);fill(OX);
   M(-665,-336);C(-484,-178,-332,-170,-160,-160);L(-161,-149);
   C(-328,-143,-492,-143,-665,-268);fill(P);
   save();path({{-694,-84},{-245,-101},{-626,22}});clip();dots(-700,-108,463,153,10,K,.83,0);back();
   double ex=-686,ey=-125;
   oval(ex,ey,137,311,K);oval(ex-2,ey,124,299,P);oval(ex-3,ey,117,288,OX);
   oval(ex-15,ey,106,278,K);oval(ex+28,ey,51,155,VV);
   if(v<1.57){
     double u=sat(v/1.45);
     V p=mix(V(-984,-215),V(ex+30,ey),u)+V(0,-84*curve(u));
     disc(p.x,p.y,102*(1-smooth(1.08,1.52,v)),2.53*v);
   }
   if(v>=1.45&&v<7.125){
     static const V points[]={{-655,-121},{-51,-121},{100,-121},{251,-121},{468,-112},{570,53},{366,258},{-101,258},{-141,55},{-186,-128},{-638,-126}};
     static const double t[]={1.45,2,3,4,4.33,4.67,5,5.68,6.31,6.7,7.13};
     int n=0;while(n<9&&v>t[n+1])n++;
     double f=sat((v-t[n])/(t[n+1]-t[n]));
     V p=mix(points[n],points[n+1],f);
     if(n==4)p=p+V(25,-27)*curve(f);
     if(n==5)p=p+V(49,31)*curve(f);
     if(n==7)p=p+V(-112,17)*curve(f);
     double r=(1+.4*hit(frac(v))+.39*smooth(6,7,v))*70*pop(v-1.45,.55);
     dot(p.x,p.y,r+7,K);disc(p.x,p.y,r,2.8*(v-2));
   }
   if(v>7.125){
     double a=(v-7.125)/.875;
     V p={ex+63-519*a,ey-82*a};star({ex-20,ey},443*a,91,13,P,.24,1.3);
     for(int j=-1;j<=1;j++)taper(p+V(124,j*55),p+V(406,j*18),12,1,K);
     disc(p.x,p.y,105+a*36,-5*a);
   }
   twinkle(-451,-194,30+50*bump(frac(v),.2,.25),P);
   back();
 }
 void brass(double b){
    double v=b-32;
    bg(B);flash({1123,483},25,1955,.23,D,210,1.3);
    for(int i=0;i<5;i++)line({0.,825.+31*i},{1698.,437.+i*51},5,P);
    for(int i=0;i<17;i++){
      go(rn(i+31)*1600,788-934*frac(.23*v+rn(i+48)),sin(i+v*2.33),.66+rn(i+7)*.64);
      if(i%2)twinkle(0,0,23,Y);else note(0,0,.16,1,P,i%3==1);back();
    }
    instrument(v);
 }
};
