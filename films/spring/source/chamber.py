"""An acoustic model of the bench and its instruments. Times in seconds."""
import numpy as np
from numpy import pi,exp,sin,cos
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.io import wavfile
R=48000
rng=np.random.default_rng(817)
full=np.zeros((27*R,2))
room=np.zeros_like(full)
F=2*pi
def clock(sec):
    return np.arange(int(sec*R))/R
def freq(p):return 440*2**((p-69)/12)
def bp(a,l,h):return sosfilt(butter(2,[l,h],fs=R,btype='band',output='sos'),a)
def noise(t):return rng.standard_normal(len(t))
def atk(t,x):return 1-exp(-t/x)
def put(time,x,level,pan=0,wet=.5):
    start=int(time*R+.5)
    x=x[:len(full)-start]
    x=x*np.minimum(1,np.arange(len(x))[::-1]/125)
    stereo=x[:,None]*np.sqrt([1-pan,1+pan])*level
    full[start:start+len(x)]+=stereo
    room[start:start+len(x)]+=stereo*wet
def tine(time,n,vel=.65,pan=0,hold=1,velvet=False):
    h=freq(n)
    t=clock(2.66*hold)
    phi=F*h*t+.0019*sin(F*t*4.3)
    timber=[(1,.91,1.86),(1.0016,.28,1.42),(2.006,.17,3.75),(3.003,.117,4.2),(4.009,.069,6.11),(5.017,.044,12),(6.148,.034,19)]
    steel=[(1,1,2.88),(1.004,.15,4.9),(2.001,.08,5.9),(2.781,.11,6.9),(5.431,.254,13.6),(9.72,.11,27),(13.11,.08,33)]
    x=0
    for k,a,d in (timber if velvet else steel):
        if h*k<15780:x+=a*sin(phi*k+.19*k)*exp(-t*(d+.002*h)/hold)
    x*=atk(t,.0042 if velvet else .00087)
    x+=.143*sin(F*(198+23*rng.random())*t)*exp(-77*t)
    x+=.167*bp(noise(t),498,4639)*exp(-t*211)
    put(time,x,.164*vel,pan,.67 if velvet else 1)
def felt(time,chord,level=.6,hold=1.04):
    for i,n in enumerate(chord):
        tine(time+.028*i+.008*rng.random(),n,level*(.96-.078*i),-.19+i*.096,hold,True)
def strings(time,n,d,level=.5,pan=-.12,attack=.35):
    t=clock(d+.29)
    fund=freq(n)
    env=np.clip(t/attack,0,1)*np.clip((d+.24-t)/.518,0,1)
    env=np.sin(env*pi*.5)**1.8
    x=0
    for j in range(3):
        vib=sin(t*F*(4.75+.256*j)+1.977*j)*(.0016+.0023*atk(t,.38))+.00231*(j-1)
        phase=F*fund/R*np.cumsum(1+vib-.017*exp(-t*22))
        tone=0
        for k in range(1,16):
            h=fund*k
            a=(1.27*exp(-((h-442)/365)**2)+.47*exp(-((h-908)/194)**2)+.226*exp(-((h-2011)/590)**2)+.045)
            tone+=sin(phase*k+.066*k*k+rng.random()*6.28)*a/k**1.17
        x+=tone*(.59+.19*sin(t*F*(.613+j*.28)+j))+.036*bp(noise(t),420,1761)
    put(time,x*env,.115*level,pan,.87)
def bow(time,notes,d,vol=.4):
    for j,n in enumerate(notes):strings(time+.027*j,n,d,vol*(1-j*.12),[-.19,.27,.05][j%3],min(.55,d*.37))
def strike(time,base=567,vol=.68,pan=0,scale=1,dry=.16):
    t=clock(.31*scale)
    x=0
    for k,v,dec in [(1,.81,55),(2.147,.68,87),(3.47,.33,118),(4.936,.23,139),(6.137,.23,97)]:
        if k*base<17200:x+=v*sin(F*t*base*k+.15)*exp(-t*dec/scale)
    x+=bp(noise(t),1140,9876)*exp(-t*346/scale)*1.6
    put(time,x*atk(t,.00024),vol*.138,pan,dry)
def cog(time,r=1,pan=0):
    strike(time,762,.83*r,pan,1.24)
    strike(time+.033,2310,.54*r,pan,.65)
    strike(time+.095,438,.44*r,pan,.82)
def winding(at,d,pan=.1,f=1):
    t=clock(d)
    u=t/d
    vel=sin(pi*u)**.81
    phase=F*np.cumsum((114+143*vel)*f)/R
    rub=(.133*sin(phase)+.087*sin(phase*3.11)+.32*bp(noise(t),421,3400))*(.42+.58*sin(phase*.069))
    put(at,vel*rub,.153,pan,.37)
    for j in range(14):
        v=np.arccos(1-2*(j+.51)/14)/pi
        strike(at+v*d,(1211+rng.random()*293)*f,.335+rng.random()*.227,pan,.61)
    strike(at+d,607,.692,pan,1.1)
    strike(at+d+.026,1934,.37,pan,.44)
def rustle(time,d,vol=.5,pan=0):
    t=clock(d)
    a=bp(noise(t),765,7732)
    x=a*(.64+.11*sin(t*F*16.1)+.13*sin(t*F*31.4))*sin(t*pi/d)**2
    put(time,x,.054*vol,pan,.46)
def thud(time,vol=.75,pan=-.28):
    t=clock(.28)
    x=.76*sin(F*(93*t+.547*atk(t,.004)))+.22*sin(F*217*t)+bp(noise(t),150,1099)*1.34
    put(time,x*exp(-t*39),vol*.155,pan,.4)
    strike(time+.004,467,.412*vol,pan,.64)
def shimmer(at,d,high,gain,pan=.07):
    t=clock(d); v=t/d
    x=0
    for n in high:
        p=F*freq(n)*t
        x+=sin(p+.13*sin(t*F*6.12))*sin(pi*v)**1.47*(.71+.26*cos(t*F*(n*.081)))
    put(at,x,.033*gain,pan,1.28)
def finish():
    for j in range(2):
        t=clock(2.64)
        ir=bp(noise(t),143,7236)*atk(t,.035)*exp(-t*4.13)
        ir=ir/np.linalg.norm(ir)
        amb=fftconvolve(room[:,j]*.67+room[:,1-j]*.33,ir)[:len(room)]
        full[:,j]+=.46*amb
        for sec,g in [(.027,.15),(.116,.119),(.234,.067),(.439,.051)]:
            n=int(R*sec)+j*133
            full[n:,j]+=room[:-n,1-j]*g
    t=clock(27)
    for j in range(2):
        breeze=bp(noise(t),77,362)*.0075+.00079*bp(noise(t),731,7117)
        full[:,j]+=breeze*(.58+.24*sin(.89*t+j))
    a=bp(full[:24*R].T,42,17000).T
    a*=np.clip((24-clock(24))/.636,0,1)[:,None]
    a*=np.clip(clock(24)/.044,0,1)[:,None]
    wavfile.write('spring.wav',R,np.int16(32767*.875*np.tanh(a*1.941)))
