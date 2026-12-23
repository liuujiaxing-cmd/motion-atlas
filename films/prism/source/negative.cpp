#include "score.h"
int main(int argc,char **argv){
 if(argc<3)return 1;
 int w=atoi(argv[1]),h=w*5/12,nt=atoi(argv[2]),count=argc>3?argc-3:24*24,next=0;
 if(w%24||h<200||nt<1)return 2;
 mutex lock;condition_variable cv;vector<thread>workers;
 auto start=chrono::steady_clock::now();
 for(int i=0;i<nt;i++)workers.emplace_back([&,i]{
  vector<uint8_t> rgb(w*h*3);
  for(int j=i;j<count;j+=nt){
    Sequence film(w,h,argc>3?lround(atof(argv[j+3])*24):j);film.draw(rgb.data());
    unique_lock<mutex> g(lock);cv.wait(g,[&]{return j==next;});
    if(fwrite(rgb.data(),1,rgb.size(),stdout)!=rgb.size())exit(3);
    if(j%24==0||j==count-1)fprintf(stderr,"%d/%d  %.2fs\n",j,count,chrono::duration<double>(chrono::steady_clock::now()-start).count());
    ++next;g.unlock();cv.notify_all();
  }
 });
 for(auto&w:workers)w.join();
}
