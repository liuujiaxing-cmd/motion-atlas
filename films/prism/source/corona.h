// The last aperture. The dispersion angle and the aperture both close to zero.
 void corona(float v,float start,float end){
    float q=smooth(5.41,7.46,v),a=v*.921f;
    float iris=(1-smooth(8.04,9.47,v))*(1+.73f*smooth(6.53,7.88,v));
    float swell=hit(7.43,.376,v);
    float ring=(.22f+.020f*sin(v*3.13f)+swell*.043f)*iris;
    float phase=a*.92f+smooth(5.76,7.43,v)*.538f;
    int m=h*4;
    if(iris>.0001f){
     for(int j=0;j<m;j++){
       float x=tau*j/m;
       float rotation=x-a;
       float folds=.47f+.367f*cosf(4*x-2*a)+.163f*cosf(7*x+2*a);
       float near=soft(7.9f*sinf(x-phase));
       float pulse=.068f+.68f*pow4(cosf(2*x-.71f*a))+.79f*near;
       float change=cosf(x*3-a*2.86f);
       float jitter=rn(j+78);
       P radial=ray(x);
       float whiteBand=ring+(.004f+.023f*(1-q))*change*iris;
       for(int i=0;i<28;i++){
         float f=i/27.f;
         float p=change+6.78f*f+a*.45f;
         float r=ring+iris*((.043f-.032f*q)*cosf(3*p+v*.24f)+.164f*sin(pi*f)*folds+.042f);
         float shift=.229f*change+.173f*sin(v*2.1f+f*5+x*3);
         float life=start*(.088f+.21f*sq(sin(11*f)))*(.15f+.85f*folds)*(.21f+rn(i+304));
         P pos=ray(x+shift)*r*(.97f+.11f*swell);
         P delta=radial*(.41f*(.34f+.61f*f))*iris;
         for(int k=0;k<8;k++)refract(pos,delta,life*end,k,1.21f);
       }
       if(v>5.41f){
          float under=q*iris;
          float len0=(.092f+.84f*pow4(1.08f*folds)+.196f*pulse+.039f*change);
          float fine=pow4(sinf(79*x-.631f*a+cosf(37*x+a)))+1.89f*pow4(jitter)+.041f;
          float axial=pow4(cos(x-.21f*change));
          RGB C=mix(peach,ice,smooth(-.32,.37,cos(x-1.2f+.83f*a)));
          RGB hue=mix(C,white,.37f);
          for(int l=0;l<193;l++){
             uint32_t hash=hash32(j*1278+l);
             float b=(l+rn(hash))/193;
             float radialTime=(.68f+.28f*rn(j*1935+87)+.86f*swell)*len0;
             float offset=radialTime*(.02f*b+.98f*b*b);
             float radius=whiteBand+offset*iris;
             float twist=.088f*b*sin(3*x+2*a)+.064f*b*b*change;
             P p=ray(x+twist)*radius;
             float intensity=(.0092f+.0358f*pulse+.182f*near+.019f*axial)*(.27f+fine)*under*sq(1-b)*(.89f+1.74f*swell);
             deposit(p,mix(hue,C,b)*intensity);
          }
          // Inner rim and overlapping wavefronts
          for(int k=0;k<11;k++){
             float r=whiteBand+.013f*sq(k*.088f)*iris;
             deposit(radial*r,hue*(q*iris*(.024f+.672f*near+.21f*pulse)*(1+swell*3.4f)));
          }
          for(int k=0;k<8;k++){
             float b=k/8.f;
             float r=whiteBand+iris*(.04f+.12f*b+.091f*cosf(2*x+1.8f*b-a))*folds;
             refract(radial*r,radial*(.38f*b*iris),.069f*pulse*under,k,.8f);
          }
       }
     }
    }
    if(v>5.41f){
       P entry=ray(phase)*ring;
       flare(entry,(.21f+1.34f*swell)*q*mask(iris),RGB(1,.781,.49),.246f+.138f*swell);
       flare(entry*(-1),.34f*q*mask(iris),ice,.132f);
    }
    if(v>7.88){
       flare({0,0},.884f*hit(9.432f,.156f,v),white,.387);
       slit((1-smooth(10.65,11.68,v))*1.14f,.98f*smooth(9.31,9.71,v)*(1-smooth(10.38,11.79,v)),0,0,v);
    }
 }
