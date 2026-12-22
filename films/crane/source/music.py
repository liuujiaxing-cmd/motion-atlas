import numpy as np
from scipy import signal as sg
from scipy.io.wavfile import write
R=48000;N=22*R
pi=np.pi
T=np.arange(N)/R
r=np.random.default_rng(1026)
rand=r.uniform
dry=np.zeros((2,N));wet=dry.copy()
def sec(s):return np.arange(round(R*s))/R
def e(a,b,t):
    x=np.clip((t-a)/(b-a),0,1)
    return x*x*(3-2*x)
def pitch(n):return 440.*2**((n-69)/12)
def bp(x,a,b,n=2):return sg.sosfilt(sg.butter(n,[a,b],fs=R,btype='bandpass',output='sos'),x)
def n(t,a,b,N=2):
    x=bp(r.normal(size=len(t)),a,b,N);return x/(1e-6+x.std())
def breath(t,rate=16):
    u=np.arange(-1,2+int(t[-1]*rate))
    return np.interp(t*rate,u,r.normal(size=len(u)))
def mix(at,x,pan=0,verb=.5):
    if at>=22:return
    for k,side in enumerate([-1,1]):
        i=int((at+.000315*(1-pan*side))*R)
        l=min(N-i,len(x))
        if l<=0:continue
        dry[k,i:i+l]+=x[:l]*np.sqrt(1+side*.8*pan)
        wet[k,i:i+l]+=x[:l]*verb*(1+.13*pan*side)
def bow(at,note,d,l,p):
    t=sec(d)
    mask=e(0,d*.34,t)*e(d,d*.59,t)
    hz=pitch(note)
    a=r.normal()
    vib=(.00155*np.sin(2*pi*t*rand(4.45,5.57)+a)+.00072*breath(t,4.2))*e(.17,.82,t)
    ph=np.cumsum(2*pi*hz/R*(1+vib+.0005*breath(t,19)))
    q=np.zeros_like(t)
    for k in range(1,14):
        strength=rand(.7,1.18)*(1+.6*np.exp(-((hz*k-540)/120)**2))
        q+=np.sin(ph*k+rand(.1,6))*(strength/k**1.36)*(.88+.09*breath(t,6.7))
    q+=.035*n(t,783,3120)*(.91+.22*breath(t,13))
    mix(at,q*l*mask,p,.87)
def glass(at,note,l,p,ratio=1.0,speed=1):
    f=pitch(note)
    t=sec(5.3);s=t*speed
    x=t*0
    for k,v,d in [(1,1,.92),(1.003,.22,1.13),(2.002,.39,2.4),(3.012,.118,2.8),(4.26,.069,3.38),(5.74,.04,7.9),(7.423,.02,9.2)]:
        x+=np.sin(t*2*pi*f*k*ratio)*v*np.exp(-d*s)
    x+=.081*n(t,1100,5300)*np.exp(-s*99)
    mix(at,x*e(0,.006,s)*l*e(5.3,4.8,t),p,.74)
def breathwing(at,p,l,d):
    t=sec(d)
    z=n(t,57,390)*.98+.41*n(t,510,1930)+.19*n(t,775,6700)
    a=(.8+.12*breath(t,22)+.14*np.sin(2*pi*24*t))*np.exp(-((t/d-.43)/.191)**2)
    mix(at-.43*d,z*l*a,p,.36)
for i in range(2):
    dry[i]+=n(T,172,840)*(.0027+.00048*breath(T,1.28))+.0035*n(T,54,125)*(.9+.22*breath(T,.83))
    dry[i]+=n(T,2050,5430)*.0011
for at,p,amount in [(2.2,-.53,.28),(3.12,-.59,.25),(6.5,-.46,.91),(10.61,.47,1.13),(12.15,.43,.33),(14.34,.54,.91),(17.84,-.06,1.18)]:
    t=sec(1.1)
    mix(at,(n(t,130,600)*.021+n(t,590,3250)*.012)*np.exp(-4.16*t)*e(0,.075,t)*amount,p,.47)
    for i in range(61):
        pos=at+rand(0,.74)**1.72;v=sec(.14)
        hz=rand(482,3060);m=rand(.14,.55)
        drop=np.sin(2*pi*hz*v*(1-m*np.exp(-v*68)))*e(0,.001,v)*np.exp(-v*rand(50,270))
        mix(pos,drop*rand(.002,.024)*amount,p+rand(-.26,.27),.56)
for a,p,h,d in [(3.96,-.5,.009,1.08),(5.47,-.47,.007,.83),(6.51,-.46,.02,1.37),(7.49,-.32,.021,1.24),(8.62,.18,.009,1.28),(10.46,.52,.016,1.12),(11.35,.39,.013,.88),(14.41,.5,.018,1.21),(15.14,.30,.022,1.32),(16.04,.04,.012,1.17),(17.74,-.12,.013,1.28),(18.44,.02,.014,.87),(19.96,.06,.005,.77)]:
    breathwing(a,p,h,d)
for a,d,notes,volume in [(0,6.54,[38,50,57,64],.023),(2.19,4.72,[53,60,69],.017),(5.03,5.47,[34,46,53,57,62],.035),(8.37,4.63,[41,48,57,64],.023),(10.12,3.22,[36,48,55,62],.018),(12.81,5.87,[31,43,50,58,65],.027),(14.28,5.18,[36,48,55,60,64],.033),(17.33,4.6,[38,45,53,57,64],.022)]:
    for ix,note in enumerate(notes):
        bow(a+rand(0,.35),note,d*rand(.82,1.03),volume/(1+.21*ix),rand(-.72,.72))
for at,note,h,p in [(.28,69,.027,-.3),(1.43,76,.025,-.45),(2.24,72,.038,-.2),(3.64,65,.032,-.37),(4.76,69,.043,-.46),(5.12,76,.02,-.44),(6.48,46,.049,-.34),(6.64,53,.026,-.23),(7.24,62,.035,-.13),(7.41,69,.028,.11),(7.62,72,.021,.20),(7.88,77,.017,.31),(8.69,81,.027,.23),(9.66,76,.022,.5),(10.58,53,.041,.46),(11.02,72,.034,.16),(11.76,69,.035,-.52),(12.12,76,.024,-.38),(12.81,86,.023,-.045),(12.83,74,.024,.26),(14.33,50,.032,.4),(14.56,57,.031,.37),(14.89,62,.035,.29),(15.33,65,.041,.38),(16.34,72,.036,.25),(17.02,76,.018,.055),(17.87,50,.043,.02),(18.56,65,.023,-.14),(19.20,69,.034,.1),(19.77,76,.02,.02)]:
    glass(at,note,h,p)
for at,key,vol in [(6.51,34,.042),(10.68,29,.043),(14.43,31,.033),(17.82,38,.064)]:
    t=sec(2.92)
    sub=np.sin(2*pi*t*pitch(key)*(1+.44*np.exp(-8*t)))*np.exp(-2.8*t)*e(0,.054,t)
    mix(at,sub*vol,0,.48)
# Aftertouch, tiny out-of-phase struck fragments scattering across the stage
for i in range(44):
    at=12.85+rand(0,1.13)**1.38
    t=sec(1.)
    note=r.choice([69,74,77,81,86,89,93,98])
    amp=rand(.001,.0068)
    mix(at,amp*np.sin(t*2*pi*pitch(note+rand(-.34,.34)))*np.exp(-6*t)*e(.0,.012,t),rand(-.88,.34),.92)
for k in range(2):
    t=sec(5.7)
    impulse=(.65*n(t,155,3500)+.43*n(t,126,1370))*np.exp(-1.49*t)*e(.027,.143,t)
    impulse*=.88/np.sqrt(np.sum(impulse**2))
    for h in [.031,.048,.071,.12,.17,.231]:
        impulse[int((h+rand(-.006,.007))*R)]+=rand(.13,.23)
    dry[k]+=sg.fftconvolve(wet[k]*.63+wet[1-k]*.37,impulse)[:N]
dry=bp(dry,32,16800)
dry*=e(0,.28,T)*e(21.98,19.78,T)
x=np.tanh(dry*1.95)*.94
print(abs(x).max(),x.std())
write('feathers.wav',R,x.T.astype('float32'))
