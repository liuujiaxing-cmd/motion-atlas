#include "stage.h"
int main(int argc,char**argv){
 auto start=chrono::steady_clock::now();
 auto sec=[&]{return chrono::duration<double>(chrono::steady_clock::now()-start).count();};
 int threads=atoi(argv[3]);
 archive(atoi(argv[2]),FR,threads);
 W=atoi(argv[1]);H=W*5/8;
 int frames=argc==4?FR:argc-4;
 fprintf(stderr,"archive %.1f\n",sec());
 vector<thread> jobs;mutex m;condition_variable wake;
 int next=0;
 for(int j=0;j<threads;j++)jobs.emplace_back([&,j]{
   vector<uint8_t> v(W*H*3);
   for(int n=j;n<frames;n+=threads){
     float t=argc==4?n/float(FPS):atof(argv[n+4]);
     Film take(t);take.expose(v);
     unique_lock<mutex> lock(m);wake.wait(lock,[&]{return next==n;});
     fwrite(v.data(),1,v.size(),stdout);next++;lock.unlock();wake.notify_all();
     if(n%24==0)fprintf(stderr,"frame %d at %.2f\n",n,sec());
   }
 });
 for(auto &t:jobs)t.join();
 fprintf(stderr,"complete %.2fs\n",sec());
}
