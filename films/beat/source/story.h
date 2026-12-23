#include "chase.h"
struct Play:Chase{
 void grab(double b){
   double v=b-40;
   if(v<4){
     double hold=smooth(1.42,2.23,v), plunge=smooth(3.47,4.1,v);
     double sl=smooth(.12,2.77,v),pulse=bump(v,2.,.08);
     bg(hold>.58?Y:R);
     V clash=V(1094,316)+V(-135,128)*plunge;
     if(hold>.58){
       go(clash.x,clash.y,.08*v,1+.23*pulse+.33*plunge);
       star({0,0},1417,393,14,K,.49,.99);star({0,0},815,276,10,P,.43,1.29);
       star({0,0},378,189,13,B,.48,.84);back();
     }else{
       for(int i=0;i<41;i++){
         V o=V(2521*frac(rn(i+6)+v*.59)-387,rn(i)*1451-239);
         taper(o+V(-762,256),o,2,3+38*rn(i+872),i%2?Y:VV);
       }
       for(int j=0;j<5;j++)line({1250.,256.+36*j},{1811.,376.+53*j},5,P);
     }
     double move=key(v,{{0,-541},{.916,294},{1.65,495},{2,510},{3.5,568},{4,526}});
     double h=key(v,{{0,1113},{.916,632},{1.65,546},{2,555},{3.4,624},{4,702}});
     double big=1+plunge*2.05;
     go(842,436,plunge*.24-(v-2)*.024*hold,big);mv(-842,-436);
     cairo_push_group(c);
     go(move,h,-.33+.24*sl+.05*pulse,1.18+.22*sl);
     stride(.35*v,.92+.08*sl,1,.24,P);back();
     auto fg=cairo_pop_group(c);
     for(V shift:{V(-9,-8),V(8,7)}){save();mv(shift);color(P);cairo_mask(c,fg);back();}
     cairo_set_source(c,fg);cairo_paint(c);cairo_pattern_destroy(fg);
     double d=key(v,{{0,1730},{.8,1409},{1.94,1125},{2.04,1109},{3.34,1140},{3.9,1040}});
     double y=key(v,{{0,477},{.85,244},{1.9,282},{2.05,321},{3.34,369},{3.9,425}});
     go(d,y);size(1-.24*pulse,1+.26*pulse);
     dot(0,0,129,K);dot(0,0,121,P);disc(0,0,111, -6.78*smooth(0,2.01,v)+.4*hold);back();
     if(hold>.58){
       for(int i=0;i<10;i++){
          double a=i*.627+v*.077;
          V p=V(d,y)+ray(a)*(205+82*rn(i+16)+41*sin(i+v*3));
          twinkle(p.x,p.y,21+15*sin(i*18+v*5),i%3?R:Y,a);
       }
     }
     back();
   }else{
      double u=v-4;bool dark=u>=3;
      bg(dark?K:B);
      double spin=u*1.75;double r=218+891*hit(u,6);
      if(!dark){
        flash({810,457},18,1317,.51-.13*u,D,188,1.5);
        for(int i=0;i<10;i++){
          double a=tau*i/10-.23*u;V p=V(800,489)+ray(a)*(520+95*sin(i+u*2));
          go(p.x,p.y,a+.17);note(0,0,.1,1.65,i%2?Y:P,i%3==1);back();
        }
      }
      double py=key(u,{{0,900},{.6,610},{1.3,391},{2,281},{2.66,285},{3,276}});
      go(823+24*sin(5*u),py,-.085*cos(u*4),1.94);
      face(v,{-.5+.88*sin(2.4*u),.79},1-bump(u,2.73,.17),.64,1-smooth(.4,2.46,u),0,K);
      back();
      if(dark){
        bg(K); // the band cuts out
        for(int i:{-1,1}){go(807+164*i,393,0,1.94);eye(i,1-bump(u,3.367,.1),{key(u,{{3,-.92},{3.33,-.77},{3.51,.86}}),-.41},.12);back();}
      }else{
        double lift=key(u,{{0,445},{.8,454},{1.87,693},{2.45,670},{2.83,646},{3,609}});
        dot(800,lift,1.05*r,K);disc(800,lift,r,hit(u,2.1)*3.9+.16*sin(u*6));
        for(int i:{-1,1}){
          V o={800+(216.+551*hit(u,6))*i,lift-27+24*sin(i+spin)};
          arm(o,V(o.x+206*i,o.y),{800.+501*i,801},{800.+412*i,1240},134,226,K);
          mitten(o.x,o.y,i*1.36,1.72,.45); // curls over the rim
        }
        twinkle(951,lift-142,70*bump(u,1.,.18),P,.22);
      }
   }
 }
 void glyph(int i,int ink){
    // carved title characters, local square 250
    if(i==0){
      for(int j=0;j<2;j++){
        go(j*119,-6-7*j,j==0?-.026:.013);
        poly({{24,3},{65,11},{19,85},{-8,68}},ink);
        poly({{27,28},{116,17},{112,51},{24,58}},ink);
        poly({{48,44},{84,38},{99,69},{66,79}},ink);
        back();
      }
      poly({{13,85},{227,73},{222,144},{42,149},{39,165},{239,156},{233,234},{172,244},{168,214},{196,211},{197,192},{1,198},{10,124},{184,113},{185,107},{13,115}},ink);
      taper({124,85},{125,251},41,45,ink);
      poly({{99,170},{141,178},{28,258},{5,226}},ink);
    }
    if(i==1){
      poly({{1,12},{44,10},{50,235},{8,247}},ink);
      poly({{7,15},{245,0},{237,241},{190,244},{196,47},{14,59}},ink);
      poly({{9,205},{217,192},{218,234},{12,244}},ink);
      M(72,33);L(111,34);C(111,118,101,147,59,180);L(37,150);C(78,108,71,86,72,33);fill(ink);
      poly({{128,37},{168,36},{161,120},{214,117},{211,158},{125,162}},ink);
    }
    if(i==2){
      poly({{29,7},{78,2},{71,244},{14,250},{6,214},{32,211}},ink);
      poly({{1,59},{97,48},{93,89},{-3,100}},ink);
      poly({{0,146},{95,110},{96,145},{5,191}},ink);
      poly({{165,-4},{213,5},{166,74},{127,61}},ink);
      poly({{103,53},{145,51},{144,245},{99,247}},ink);
      poly({{121,54},{251,44},{247,236},{204,244},{204,84},{124,90}},ink);
      poly({{131,130},{231,122},{225,159},{136,164}},ink);
      poly({{111,207},{242,200},{230,238},{110,244}},ink);
    }
 }
 void cover(double b){
    double v=b-56;bg(Y);
    poly({{0,0},{1411,0},{0,644}},R);poly({{0,776},{1600,356},{1600,910},{0,910}},B);
    save();path({{0,0},{773,0},{0,409}});clip();dots(-20,-12,830,435,16,VV,.74,-1);back();
    for(int i=0;i<5;i++)line({-10.,840.+29*i},{1699.,318.+36*i},6,K);
    go(1372,528,0,1+hit(v,6));vinyl(1.45+v*.37,534);back();
    double alive=pop(v-.11,.96);
    go(1248,1116-783*alive,-.172-.081*hit(v-2.66),1.39);
    poly({{-83,102},{102,80},{197,496},{-169,563}},K);collar();
    face(v,{-.76+.91*smooth(2,2.44,v),.37},1,.85,.04,1-smooth(.12,.29,abs(v-2.75)),P,.16*bump(v,2.65,.12));
    back();
    for(int i=0;i<3;i++){
      double p=pop(v-.08-i*.32,.98);
      if(p<.01)continue;
      go(184+296*i,486-65*i,-.16+.16*rn(i*76)-.21*hit(v-i*.32-.08),p*(1.09+.041*sin(i*2+2*v)));
      mv(-123,-132);
      save();mv(13,15);glyph(i,i==0?VV:K);back();
      glyph(i,P);back();
    }
    if(v>.64){
      double h=pop(v-.64);
      go(1242,1030-359*h,.18*sin(v*3)*hit(v-.65,1.5),.9);
      disc(0,0,174,-.21);
      for(int i:{-1,1}){mitten(178*i,9,i*1.38,1.4); }back();
    }
    for(int i=0;i<4;i++){
      twinkle(104+269*i,233-47*i,26+31*bump(v,1.33+i*.38,.21),P,.15*i);
      note(196+216*i,784-64*i+12*cos(v*4+i),-.27+.11*sin(5*v+i),1+i*.16,i%2?Y:P,i%2);
    }
    if(v>2.48)twinkle(1432,192,96*bump(v,2.71,.15),P,.33);
 }
 void show(double b){
   if(b<4)start(b);else if(b<20)count(b,false);else if(b<24)thief(b);
   else if(b<32)chase(b);else if(b<40)brass(b);else if(b<48)grab(b);
   else if(b<56)count(b,true);else cover(b);
 }
};
