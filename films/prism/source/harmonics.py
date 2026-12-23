"""Cross Section of White / audio negative. 48 kHz stereo, no samples."""
from numpy import pi, sin, cos, exp
import numpy as np
from scipy.signal import fftconvolve,butter,sosfilt
from scipy.io import wavfile
R=48000
F=2*pi
rng=np.random.default_rng(34771)
def clock(s):return np.arange(round(s*R))/R
def noise(t):return rng.standard_normal(len(t))
def env(x):
    u=np.clip(x,0,1)
    return u*u*(3-2*u)
def ease(t,a,b):return env((t-a)/(b-a))
def ph(f):return np.cumsum(f)*(F/R)
def band(x,l,h):return sosfilt(butter(2,[l,h],fs=R,btype='bandpass',output='sos'),x)
def atk(t,s):return 1-exp(-t/s)
def pulse(t,a,b):return exp(-((t-a)/b)**2)
mix=np.zeros((R*29,2))
send=np.zeros_like(mix)
def emit(at,x,amp,pan=0,wet=.69):
    start=int(at*R+.5)
    s=x*amp*np.minimum(1,np.arange(len(x))[::-1]/219)
    lr=np.stack([s*np.sqrt(1-pan),s*np.sqrt(1+pan)],1)
    mix[start:start+len(x)]+=lr
    send[start:start+len(x)]+=lr*wet
def strike(at,f,amp=1,pan=0,L=1,wet=.92):
    t=clock(min(3.6,3.25*L))
    x=0
    for j,r,d in [(1,1,2.89),(1.0027,.43,3.49),(2.371,.239,4.76),(4.088,.161,8.2),(6.235,.107,14.1),(8.63,.05,21.4)]:
        if f*j>15500:continue
        x+=sin(F*f*j*t+.077*sin(t*21+j))*r*exp(-d*t/L)
    x*=atk(t,.0013)
    x+=band(noise(t),614,15314)*.42*exp(-162*t/L)
    emit(at,x,.134*amp,pan,wet)
def whoosh(at,d,amp,pan=0,high=4401):
    t=clock(d)
    x=band(noise(t),113,high)
    x+=band(noise(t),633,high*1.56)*.47
    envl=(sin(pi*t/d))**2.4
    emit(at,x*envl,.086*amp,pan,.77)
def drop(at,f=49,amp=1,L=1):
    t=clock(2.6*L)
    p=F*f*(t+.046*atk(t,.024)+.02*atk(t,.113))
    x=sin(p)+.312*sin(2*p+.13)+.15*sin(3*p)
    x=x*atk(t,.004)*exp(-t*5/L)
    x+=2.18*band(noise(t),41,322)*exp(-t*12/L)
    x+=.57*band(noise(t),745,6535)*exp(-t*137/L)
    emit(at,x,.328*amp,.01,.4)
def chord(at,d,pitches,vel=.9,spread=.58):
    t=clock(d)
    for i,n in enumerate(pitches):
        k=i/max(1,len(pitches)-1)
        u=t/d
        life=(ease(u,0,.17+.13*k)*ease(u,1,.62+.13*k))**.81
        f=n*(1+.00087*sin(t*4.28+1.2*i)+.003*sin(t*1.21+i*.944)+.0021*exp(-33*t))
        p=ph(f)
        x=sin(p+.27*i)+.37*sin(2*p*1.0022+.67*sin(2*t+.93))+.173*sin(3*p+.54)+.42*sin(p*.9963+1.09*i)
        x+=.128*sin(p*4.002+.6)*(.5+.5*cos(t*3))
        x+=.12*band(noise(t),n,n*2)
        emit(at,x*life,.099*vel*(1-.45*k),spread*(.51+.43*sin(i*7.1+t*1.45))*(-1)**i,.96)
def gliss(at,d,a,b,vol,pan):
    t=clock(d)
    p=ph(a*(b/a)**env(t/d))
    envl=sin(pi*t/d)**1.42
    x=sin(p)+.34*sin(2*p+.31*sin(t*9))+.086*sin(p*3.18)
    emit(at,x*envl,.094*vol,pan,.95)
def orbit(at,d,n,base,amp,pan):
    t=clock(d)
    for i in range(n):
        a=F*i/n
        f=base*(1+.008*sin(a+2.56*t)+.034*exp(-t*.77)*cos(a))
        p=ph(f)
        envl=sin(t*pi/d)**1.31*(.25+.75*(.5+.5*sin(3.41*t+.34*t**2+a))**6)
        emit(at,(sin(p)+.23*sin(2*p))*envl,amp*.031,pan*np.cos(a+t*1.35),1.03)
def finish():
    t=clock(29)
    for j in range(2):
        u=clock(3.47)
        # high frequencies fade sooner in the chamber
        impulse=(band(noise(u),179,8225)*exp(-u*4.83)+band(noise(u),113,2094)*exp(-u*2.29))*atk(u,.035)
        impulse/=np.linalg.norm(impulse)
        mix[:,j]+=.516*fftconvolve(.76*send[:,j]+.24*send[:,1-j],impulse)[:len(t)]
        for a,k in [(.042,.148),(.147,.109),(.267,.084),(.618,.096)]:
            i=int(a*R+171*j)
            mix[i:,j]+=send[:-i,1-j]*k
        mix[:,j]=band(mix[:,j],28,15860)
    x=mix[:24*R]
    t=t[:24*R]
    x*=ease(t,.012,.12)[:,None]*ease(t,23.933,22.906)[:,None]
    wavfile.write('sound.wav',R,np.int16(.857*np.tanh(x*1.142)*32767))
