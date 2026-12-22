import numpy as np
from scipy import signal as sig
from scipy.io.wavfile import write
from math import sin,cos,pi,sqrt,exp
R=48000
length=23.0
N=int(length*R)
np.random.seed(317)
rng=np.random.default_rng(3111)
rand=rng.uniform
def tic(d):return np.arange(int(d*R))/R
T=tic(length)
def smooth(t):
    s=np.clip(t,0,1)
    return s*s*(3-2*s)
def fade(t,left,right):return smooth((t-left)/(right-left))
def tone(t,f,decay):return np.sin(2*pi*t*f)*np.exp(-t*decay)
def filter(x,a,b,n=2):return sig.sosfilt(sig.butter(n,[a,b],btype='bandpass',fs=R,output='sos'),x)
def noise(t,a,b,n=2):
    x=filter(rng.standard_normal(len(t)),a,b,n)
    return x/(np.std(x)+1e-8)
def mod(t,rate):
    u=np.arange(-1,1+int(max(t[-1],1))*rate+2)
    y=rng.standard_normal(len(u))
    return np.interp(rate*t,u,y)
voice=np.zeros((2,N))
wet=voice.copy()
env=voice.copy()
def put(at,data,pos=0,rev=.3,spread=.82):
    first=int(at*R)
    n=min(N-first,len(data))
    if n<=0:return
    for j,side in enumerate((-1,1)):
        k=first+int(R*.00032*(1-pos*side))
        mul=np.sqrt(1+side*pos*spread)
        nn=min(N-k,n)
        voice[j,k:k+nn]+=data[:nn]*mul
        wet[j,k:k+nn]+=data[:nn]*rev*(1+.15*side*pos)
# Scattered spray, wind in the upper valley going through narrow passages
wash=.38+.42*fade(T,1,10)+.17*fade(T,11,16)
gust=(.5+.19*np.sin(T*.88+.1)+.17*np.cos(T*1.21+3))+.34*np.exp(-((T-9.8)/1.34)**2)
both=noise(T,58,189,2)*(.010+.007*mod(T,.67))*.88
for k in [0,1]:
    deep=both+noise(T,81,330,3)*(.0054+.0021*mod(T,.94))
    breeze=.0049*noise(T,388,750)*(.82+.17*mod(T,.42))+.00325*noise(T,641,1835)*(.65+.28*mod(T,1.4))
    pool=.00522*noise(T,310,1200)*(.84+.15*mod(T,2.2))+.00252*noise(T,2180,5820)*(.78+.14*mod(T,3.2))
    kiku=noise(T,258,272,2)*(.0023+.00075*mod(T,.35))+noise(T,406,413,2)*.0019
    env[k]+=(deep+(breeze+kiku)*gust)*(.44+.57*wash)+pool*wash
    env[k]+=.0084*noise(T,34,70,3)*np.exp(-((T-10.35)/3.65)**2)
# isolated drops and small stone splashes, interleaved in the stream
for n in range(310):
    at=rand(.2,22.8); f=rand(310,1100)*rand(.75,2.84)
    t=tic(.105);z=rand(.003,.01)
    droplet=np.sin(2*pi*f*t*(1+.062*np.exp(-t*188)))*(1-np.exp(-1470*t))*np.exp(-t/z)
    put(at,(droplet+.18*noise(t,780,5150)*np.exp(-130*t))*rand(.00053,.0095)*wash[int(at*R)],rand(-.77,.75),.18)
# slow bronze resonance. Split modes beat against the gorge.
def bronze(at,f,strength,dur=9,pan=.12,low=1.):
    t=tic(dur); x=t*0
    for ratio,amp,tau in [(1.,.97*low,4.6),(1.005,.47*low,3.3),(1.5045,.33,3.1),(2.019,.44,3.85),(2.6832,.23,2.31),(3.09,.14,2.46),(4.127,.088,1.5),(4.276,.04,1.53),(5.56,.07,.87),(6.55,.03,.69),(9.23,.022,.33)]:
        x+=np.sin(2*pi*f*ratio*t+rand(-1,1))*amp*np.exp(-t/tau)*fade(t,0,rand(.02,.17)/ratio)
    x+=noise(t,155,910)*np.exp(-18*t)*.072
    put(at,x*strength*fade(t,dur,dur-.59)*fade(t,0,.027),pan,.72)
bronze(.11,73.34,.044,10.4,-.22,.76)
bronze(9.36,97.95,.069,12,.19,1.04)
# open silk-string motifs. Moving stopped strings and open harmonics
def string(at,f,level,pan,damp=1,bend=0,point=.19):
    t=tic(7.)
    line=f*(1-.0015*np.exp(-t*44)+.00077*np.sin(2*pi*5.25*t)*fade(t,.32,.84))
    line*=1+bend*(fade(t,.48,1.41)+.016*np.sin(24*t)*fade(t,.86,1.2))
    ph=2*pi*np.cumsum(line)/R
    x=t*0
    for k in range(1,22):
        a=np.sin(k*pi*point)*1.8/k**1.035
        ratio=k*(1+.000019*k*k)
        s=(.45+.175*k+.0081*k*k)*damp
        x+=a*(np.sin(ph*ratio+.03*k)+.14*np.sin(ph*ratio*1.0019))*np.exp(-s*t)*fade(t,0,rand(.001,.007))
    x+=.27*noise(t,720,3170)*np.exp(-t*61)*fade(t,0,.003)
    x+=.038*noise(t,1200,3380)*np.exp(-t*8)
    x*=fade(t,7,6.6)
    put(at,x*level*.85,pan,.71)
    put(at-.059,.007*noise(t[:5910],720,2900)*np.exp(-((t[:5910]-.044)/.02)**2),pan,.39)
string(3.28,219.95,.048,.32,1.06)
string(5.03,146.75,.074,-.2,1.1,.12243,.244)
string(7.24,195.99,.046,.06,1.12,0,.28)
string(10.06,97.95,.078,-.17,.72,0,.21)
string(12.87,293.71,.041,.21,.88,-.00022,.13)
string(15.07,246.93,.044,-.12,.91,-.1095,.285)
string(17.78,146.77,.054,-.39,1.05,-.0029,.29)
string(18.14,73.36,.048,.095,.86,.002,.215)
# exact distances as a function of screen time, including wake and slow-down
x=855-37.2*T-3.2*np.sin(1.224*T)-.42*np.sin(2.7*T)+12*fade(T,8,12)
mx=x+68+np.sin(.92*T+.58)*2.15
def passage(track):
    gain=fade(track,850,659)*fade(track,72,276)
    return gain
def smallbell(at,f,level,p):
    t=tic(1.89)
    x=sum(tone(t,f*r,d)*w for r,d,w in [(1,3.4,.92),(1.012,3.7,.54),(1.48,5.1,.37),(1.974,4.8,.16),(2.66,6.23,.23),(3.64,7,.18),(3.827,8,.12),(5.131,14,.11),(6.731,17,.053)])
    put(at,level*x*fade(t,0,.0027),p,.65)
for animal in [0,1]:
    track=mx if animal else x
    contact=(1070-mx)/(88*.477)*4 if animal else (920-x)/(74*.496)*2
    g=passage(track)
    prev=-1.2
    for i in np.where(np.diff(np.floor(contact))>0)[0]:
        at=T[i]
        kind=int(np.rint(contact[i]))%(4 if animal else 2)
        pos=np.clip((track[i]-480)*.0024,-.8,.8)
        body=(.095+.905*g[i])*(.77+.18*rand()+.12*np.cos(at*.58))
        bridge=fade(track[i],748,644)*fade(track[i],215,288)
        if animal:
            t=tic(.247)
            a=rand(.93,1.09)*(1.119 if kind%2 else .92)
            strike=1.1*tone(t,214*a,53)+.42*tone(t,420*a,79)+.33*tone(t,727*a,79)
            strike+=noise(t,267,1430)*np.exp(-72*t)*.65+noise(t,1140,5700)*np.exp(-193*t)*.33
            strike+=.52*tone(t,113*a,32)+.28*tone(t,929*a,29)*bridge
            strike*=fade(t,0,.0014)*(.63+.37*bridge)
            level=.038*rand(.67,1.17)*(1-.24*(kind%2))
            put(at+.011,strike*level*body,pos,.44)
            put(at+.031,noise(t,485,2100)*np.exp(-110*t)*.008*body,pos,.32)
            if (at-prev>rand(.62,1.6) and rand()<.39) or (1.35<at<1.84 and prev<0):
                prev=at
                bn=rand(858,876)
                s=rand(.007,.018)*(.42+.58*g[i])
                smallbell(at+.098,bn,s,pos)
                if rand()<.65:smallbell(at+rand(.195,.363),bn*1.008,s*.47,pos)
        else:
            t=tic(.264)
            boot=.55*tone(t,115*rand(.89,1.1),31)+noise(t,78,460)*np.exp(-31*t)
            boot+=.22*noise(t,778,3720)*np.exp(-t*31)
            put(at,boot*.022*body*fade(t,0,.0046),pos,.32)
            slip=noise(t,670,2270)*np.exp(-((t-.09)/.047)**2)*.0041
            put(at-.15,slip*body,pos,.3)
# wings briefly displace air above the pine
for j in range(10):
    t=tic(.38)
    put(9.94+.144*j,noise(t,182,2190)*np.exp(-((t-.12)/.052)**2)*.0033*(-.05*j+1),-.64+.064*j,.33)
# Early wall reflections, dark diffuse tail. Different path per ear.
for side in range(2):
    u=tic(5.0)
    impulse=fade(u,.07,.204)*np.exp(-1.88*u)*(noise(u,92,4140)*.56+noise(u,106,1550)*.38)
    impulse=impulse/np.sqrt(np.sum(impulse**2))*.52
    for dt,amp in [(.074,.132),(.109,.197),(.131,.108),(.189,.156),(.286,.072),(.379,.084),(.629,.059)]:
        impulse[int(R*(dt+rand(-.017,.017)))]+=amp
    ww=wet[side]*.7+wet[1-side]*.3
    env[side]+=sig.fftconvolve(ww,impulse)[:N]
mix=env+voice
mix*=fade(T,0,.49)*fade(T,22.98,20.35)
mix=sig.sosfilt(sig.butter(2,36,'highpass',fs=R,output='sos'),mix)
mix=np.tanh(2.47*mix)
print(np.max(np.abs(mix)), np.std(mix), flush=True)
write('score.wav',R,(mix.T*.96).astype('float32'))
