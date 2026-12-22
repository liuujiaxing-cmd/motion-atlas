struct Pine:Pen{
 unsigned seed=1000;
 double rn(){return uni(++seed);}
 int tint=0x111e27,lit=0x4c5450;
 void branch(V a,V b,double s,double e,int d){
   V u=b-a,n=u.normal()*(1/u.len());
   if(d>0){
     V k=a+u*(.42+rn()*.23)+n*(u.len()*.24*(rn()-.48));
     branch(a,k,s,.5*(s+e),d-1);branch(k,b,.5*(s+e),e,d-1);return;
   }
   brush(a,b,s,e,tint);
   if(s>2.1){
    for(int i=0;i<5;i++){
      double off=(.5-rn())*.89;
      line(a+n*(s*off)+u*(rn()*.36),b+n*(e*off)+u*(rn()*.21),.38+.87*rn(),i%2?lit:0x10161c,.58);
    }
    for(int j=0;j<int(s);j++){
     V t=a+u*rn()+n*(s*(rn()-.5));oval(t.x,t.y,.68*rn()+.01,.6*rn()+.01,0x797669,.57);
    }
   }
 }
 void needle(V t,double z){
    double arc=rn()*1.1-.55;
    for(int i=0;i<23;i++){
     double a=(i/22.-.5)*3.72+arc;
     double r=z*(.56+.58*rn());
     V v=t+V(sin(a)*r*1.11,-cos(a)*r);
     double f=rn();
     line(t,v,.35+.76*f,f<.25?0x354342:0x091720,.83);
    }
 }
 void cluster(V base,V b,int k,double z){
   branch(base,b,max(1.,k*1.14),1.,2);
   for(int i=-k;i<=k;i++){
     double x=i*4.1*z;
     V t=b+V(x,(-5+4*rn()+.59*abs(i))*z);
     branch(b,t,1.21,.61,1);
     for(int q=0;q<4;q++)needle(t+V((rn()-.5)*9,(rn()-.5)*7),z*(4+rn()*6));
   }
 }
 void limb(V a,V b,V f,int k,double z){
   branch(a,b,k*1.7,2,3);branch(b,f,2,.8,1);
   cluster(b,f,k,z);cluster(b,b+V(-6,-11)*z,k-1,z*.85);
   cluster(b,b+V(17,2)*z,k-1,z*.76);
 }
 void paint(){
  tint=0x101c25;
  // A weather-beaten pine, spreading over the empty gorge
  save();move(-17,30);
  V a(44,1226),b(76,1195),d(70,1151),e(89,1128),h(86,1100);
  branch(a,{17,1220},11,2,3);branch(a,{21,1245},10,1.35,3);branch(a,{52,1248},11,1.45,4);
  branch(a,{75,1242},7,1.02,3);branch({45,1222},{19,1236},6,.71,3);
  branch(a,b,14,10,4);branch(b,d,10,7,4);branch(d,e,7,6,4);branch(e,h,6,4,3);
  branch(b,{134,1186},7.3,4.2,3);branch({134,1186},{169,1161},4.2,3.4,3);
  limb({169,1161},{231,1166},{248,1153},3,.86);
  limb({136,1184},{170,1180},{194,1182},2,.95);
  limb({169,1161},{183,1140},{210,1133},3,1.05);
  limb({166,1165},{152,1141},{163,1134},2,1.11);
  limb(d,{31,1144},{13,1151},3,1.26);
  limb({44,1146},{19,1129},{29,1120},3,.93);
  limb(h,{63,1078},{43,1072},3,.98);
  limb(e,{126,1109},{145,1099},3,1.07);
  limb({119,1112},{151,1116},{180,1114},2,.81);
  limb(h,{108,1061},{126,1052},4,1.12);
  limb({105,1067},{78,1054},{69,1059},3,.83);
  cluster({126,1059},{139,1061},2,.92);
  cluster({39,1142},{62,1125},3,.94);
  branch(d,{92,1166},3.5,2,1);
  branch({92,1166},{123,1157},2,.72,2);
  branch({105,1160},{111,1147},1.8,.4,1);
  branch({93,1164},{111,1155},2.5,1.1,3);
  branch({111,1155},{134,1157},1.1,.4,2);
  branch({128,1156},{136,1151},.8,.45,2);
  cluster({108,1154},{117,1145},1,.74);
  branch({49,1220},{3,1209},5,2,2);
  limb({7,1210},{1,1185},{17,1185},3,1.1);
  restore();
  // sedges in breaks in the stone
  for(int i=0;i<28;i++){
    double x=(i<17?216+rn()*57:697+rn()*39),y=ground(x)+rn()*8;
    double r=(.3+rn())*ss(319,240,x)*21+ss(677,720,x)*18*rn();
    for(int q=0;q<7;q++){
      double b=rn()-.5;
      M(x,y);C(x+b*6,y-3,x+r*b*.6,y-r*.63,x+r*b,y-r*rn());S(tint,.4+rn()*.8,.91);
    }
  }
  for(int i=0;i<460;i++){
    double u=rn()-.5,x=479+u*461, z=1.25*rn()*(.22+5*u*u);
    double y=ground(x)+7+rn()*3;
    if(rn()<.17)y-=9;
    oval(x,y,z*1.83,z,tint,.75);
  }
 }
};
vector<uint32_t> plants;
void initializeTree(){
 auto surface=cairo_image_surface_create(CAIRO_FORMAT_ARGB32,W,H);
 Pine p;p.c=cairo_create(surface);p.init();p.scale(Z,Z);p.paint();
 cairo_destroy(p.c);cairo_surface_flush(surface);
 auto raw=(uint32_t*)cairo_image_surface_get_data(surface);
 plants.assign(raw,raw+W*H);
 cairo_surface_destroy(surface);
}
