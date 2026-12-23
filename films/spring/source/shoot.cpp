#include "develop.h"
#include "studio.h"
#include <mutex>
#include <condition_variable>
int main(int argc,char**argv){
 if(argc<3)return 1;
 int w=atoi(argv[1]),h=w*9/16,nt=atoi(argv[2]);
 if(h%4||w%4||w<64||nt<1)return 2;
 int total=argc>3?argc-3:288,next=0;
 mutex gate;condition_variable cv;vector<thread> crew;
 auto start=chrono::steady_clock::now();
 for(int j=0;j<nt;j++)crew.emplace_back([&,j]{
    vector<unsigned char> out(w*h*3);
    for(int k=j;k<total;k+=nt){
      float t=argc>3?atof(argv[k+3]):k/12.f;
      Set st;st.set(t);Lens lens(st,w,h);
      lens.capture();lens.develop(out.data());
      unique_lock<mutex> lock(gate);
      cv.wait(lock,[&]{return k==next;});
      if(fwrite(out.data(),1,out.size(),stdout)!=out.size())exit(2);
      if(k%12==0||k==total-1)fprintf(stderr,"%d/%d t %.2f vertices %zu after %.2fs\n",k,total,t,st.verts.size(),chrono::duration<double>(chrono::steady_clock::now()-start).count());
      ++next;lock.unlock();cv.notify_all();
    }
 });
 for(auto&v:crew)v.join();
}
