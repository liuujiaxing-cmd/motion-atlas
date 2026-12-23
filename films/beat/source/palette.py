"""Original chamber jazz palette. No samples required."""
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.io import wavfile
from numpy import pi,sin,exp,cos
np.random.seed(4019)
sr=48000
Q=sr//2
mix=np.zeros((int(sr*32),2))
def timeline(n): return np.arange(round(sr*n))/sr
def noise(t): return np.random.randn(t.size)
def freq(p):return 440*2**((p-69)/12)
def band(x,l,h):return sosfilt(butter(2,[l,h],'bandpass',fs=sr,output='sos'),x)
def low(x,h):return sosfilt(butter(2,h,fs=sr,output='sos'),x)
def attack(t,a):return 1-exp(-t/a)
def release(t,a,r=.04):return exp(-np.maximum(0,t-a)/r)
def phase(hz):return np.cumsum(2*pi/sr*hz)
def put(b,x,vol,pan=0):
    i=round(b*Q)
    x=x*np.minimum(1,np.arange(x.size)[::-1]/160.)
    mix[i:i+x.size]+=np.stack([x,x],1)*vol*np.sqrt([1-pan,1+pan])
def bass(b,p,a=1,d=.74,slide=0):
    t=timeline(.5*d+.3)
    hz=freq(p)
    phi=phase(hz*(1+.023*exp(-t*40)+.105*exp(-t*384)+.002*sin(34*t)+slide*np.clip((t-.19)/.1,0,1)))
    x=0
    for k,v in enumerate([.87,.52,.29,.32,.18,.115,.07,.05,.07,.045,.033,.038],1):
        x+=sin(k*phi*(1+.000054*k*k)+.33*k)*v*exp(-(3.16+k**1.52*.42)*t)
    x=x*attack(t,.003)*release(t,d*.5,.033)
    x+=.55*band(noise(t),220,2030)*exp(-49*t)
    x+=.22*sin(2*pi*147*t)*exp(-17*t)
    put(b,np.tanh(x*1.12),.365*a,-.048)
def piano(b,p,a=.8,d=.35,pan=-.29):
    t=timeline(.5*d+.27)
    h=freq(p)
    x=0
    for k,v in enumerate([.98,.48,.42,.17,.21,.095,.084,.073,.04,.062,.02,.04],1):
        f=h*k*(1+.000096*k*k)
        x+=v*exp(-t*(2.98+k*.37+.009*h+.072*k*k))*(.65*sin(2*pi*f*t+.41*k)+.35*sin(2*pi*f*1.002*t+.53*k))
    x=x*release(t,.5*d,.04)*attack(t,.0014)
    x+=.21*band(noise(t),412,3782)*exp(-t*165)
    put(b,x,.196*a,pan)
def chord(b,n,a=.6,d=.34):
    voicings={'fm':[53,60,63,68,72],'f6':[56,60,62,67],'f7':[57,63,67,72],'bb':[56,62,65,72],
       'db':[53,59,63,68],'c':[52,58,63,68],'g':[53,58,61,65],'fm9':[56,63,67,72,77]}
    for k,p in enumerate(voicings[n]):piano(b+.009*k,p,a,d,-.24-.04*k)
def mallet(b,p,a=.6,d=.37,pan=.32):
    t=timeline(d+.29)
    phi=2*pi*freq(p)*t
    x=(sin(phi)*exp(-4.7*t)+.42*sin(3.991*phi)*exp(-31*t)+.37*sin(9.22*phi)*exp(-76*t)+.10*sin(1.005*phi)*exp(-3.5*t))
    x*=release(t,d,.056)*(1+.12*sin(2*pi*t*5.9))
    put(b,x,.226*a,pan)
def brass(b,p,d=.51,a=.71,pan=.22,scoop=-.67,fall=0,mute=0):
    # three-register, variable embouchure
    L=d*.5
    t=timeline(L+.18)
    air=band(noise(t),880,4200)
    w= np.clip((t-L*.45)/(.55*L),0,1)**2
    f=freq(p)*2**((scoop*exp(-t*58)+.13*sin(2*pi*t*5.79)*attack(t,.17)+.019*sin(49*t+.8)+fall*w + .003*air)/12)
    phi=phase(f)
    breath=attack(t,.016)*release(t,L*.9,.039)
    valve=(.35+.56*attack(t,.045)-.34*w)*breath
    x=0
    for k in range(1,min(33,round(13990/freq(p)))):
        l=k*freq(p)
        lip=.44+.89*exp(-((l-1130)/840)**2)+.38*exp(-((l-2620)/680)**2)
        if mute:
            form=810+1390*(.35+.65*cos(5*t/L))**2
            lip=(.3+1.57*exp(-((l-form)/508)**2))*.91
        x+=k**(-.64)*sin(phi*k+.19*k)*lip*exp(-(k-1)*(.3-.236*valve))*(1 if k%2 else .8)
    y=low(x*breath+air*breath*.087,6400)
    put(b,np.tanh(.92*y),.255*a,pan)
def horn_section(b,p,d=.48,a=.84,fall=0):
    brass(b,p,d,a,.26,-1.13,fall)
    brass(b+.014,p-12,d+.05,a*.8,-.12,-1.65,fall-1.1,1)
    brass(b+.008,p+.094,d,a*.39,.49,-1,fall)
def kick(b,a=1):
    t=timeline(.34)
    x=sin(2*pi*(59*t+1.06*attack(t,.016)))*exp(-t*15)
    x+=.35*sin(2*pi*(113*t+1.6*attack(t,.01)))*exp(-t*33)
    x+=band(noise(t),135,1440)*2.1*exp(-t*178)
    put(b,x*attack(t,.001),.43*a,.02)
def snare(b,a=1,ring=.125):
    t=timeline(.36)
    x=(sin(2*pi*182*t+1.6*attack(t,.014))+.72*sin(2*pi*317*t)+.5*sin(2*pi*428*t))*exp(-t*29)
    x+=band(noise(t),966,10091)*1.28*attack(t,.002)*exp(-t*2/ring)+.48*noise(t)*exp(-t*108)
    put(b,np.tanh(x*.97),.249*a,-.19)
def cym(b,a=.55,d=.22,pan=.42):
    t=timeline(min(1.3,4*d))
    s=noise(t)
    x=band(s,5680,13700)*.65+band(s,3812,9131)*.49
    for h in [3183,4114,5168,5951,8120,8216,8713,9899,13251]:
        x+=.093*sin(t*2*pi*h+.92)*exp(-7*t)
    x*=.55*exp(-2.2*t/d)+.7*exp(-114*t)
    put(b,x*attack(t,.00048),.185*a,pan)
def wood(b,n,a=.8):
    t=timeline(.16)
    f=[514,698,908,1311][n]
    p=2*pi*f*t
    x=(sin(p)+.73*sin(p*1.49)+.52*sin(p*2.72))*exp(-51*t)
    x+=noise(t)*.43*exp(-t*190)
    put(b,x,.21*a,-.48+.32*n)
def swish(b,to,d=.5,a=.5):
    t=timeline(.5*d)
    x=band(noise(t),432,7264)
    put(b,x*sin(pi*t/(d*.5))**3,.143*a,to)
def boing(b,h1,h2,d,a=.6,pan=.25):
    t=timeline(d*.5)
    bend=t/(d*.5)
    p=phase(h2+(h1-h2)*(1-bend)**2+9*sin(2*pi*t*13))
    x=(sin(p)+.49*sin(p*2.005)+.23*sin(p*3.04))*attack(t,.002)*(1-bend)**1.47
    put(b,x,.222*a,pan)
def scratch(b,a=1,d=.25):
    t=timeline(d*.5)
    y=np.sin(t*2*pi/d)**2
    phi=phase((223+566*y)*(1+.01*noise(t)))
    x=sin(phi+.61*sin(3*phi))*.4+band(noise(t),680,4822)
    put(b,x*(.16+.84*y),.123*a,-.1)
def finish():
    blend=np.empty_like(mix)
    for j in [0,1]:
        irt=timeline(.57)
        ir=band(noise(irt),266,6082)*exp(-irt*11.3)*attack(irt,.015)
        ir=ir/np.linalg.norm(ir)
        room=fftconvolve(mix[:,j]*.72+mix[:,1-j]*.28,ir)[:len(mix)]
        blend[:,j]=mix[:,j]+.207*room
    for b,to in [(14.94,16),(18.94,20),(46.98,48)]:
        t=np.arange(len(mix))/Q
        env=np.maximum(np.clip((b-t)*9,0,1),np.clip((t-to+.023)*50,0,1))
        blend[:]*=(env*.991+.009)[:,None]
    tc=timeline(32)
    hiss=band(noise(tc),191,8692)*.0044
    for j in range(515):
        ix=np.random.randint(0,len(hiss)-120)
        hiss[ix:ix+113]+=.031*noise(tc[:113])*np.random.rand()**1.7*exp(-tc[:113]*2110)
    blend+=hiss[:,None]
    wow=.00026*sin(2*pi*1.31*tc)+.000069*sin(2*pi*7*tc)
    for j in range(2):
        m=np.interp(tc+wow,tc,blend[:,j])
        m=band(m,35,14410)
        blend[:,j]=np.tanh(m*1.12)*.824
    blend=blend[:30*sr]*np.clip((30-tc[:30*sr])*5,0,1)[:,None]
    wavfile.write("mix.wav",sr,np.round(blend*32766).astype(np.int16))
