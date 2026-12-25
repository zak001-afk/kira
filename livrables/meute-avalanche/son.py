# bande son 100 % synthetisee (numpy) : vent, grondement, hurlements, percussions, nappes
import numpy as np,wave,sys
R=44100;N=60*R;t=np.arange(N)/R;rng=np.random.default_rng(7);out=np.zeros((N,2));wet=np.zeros((N,2))
def ss(a,b,x): x=np.clip((x-a)/(b-a),0,1);return x*x*(3-2*x)
def noise(lo,hi,n=N,p=0.):
    f=np.fft.rfftfreq(n,1/R);S=np.fft.rfft(rng.standard_normal(n));S*=1/(1+(lo/np.maximum(f,1))**4)/(1+(f/hi)**4)*np.maximum(f,20)**-p
    x=np.fft.irfft(S,n);return x/np.abs(x).std()/4
def add(x,at,g=1,pan=0,rev=.3):
    i=int(at*R);n=min(len(x),N-i)
    if n<=0:return
    s=x[:n,None]*g*np.array([np.sqrt((1-pan)/2),np.sqrt((1+pan)/2)])*1.41;out[i:i+n]+=s;wet[i:i+n]+=s*rev
env=lambda pts:np.interp(t,*zip(*pts))
# vent
gust=.6+.4*np.sin(t*.7)*np.sin(t*.31+1)
for c in(0,1): out[:,c]+=noise(250,900)*gust*env([(0,.0),(1.5,.16),(14,.16),(23,.2),(45,.2),(46,.1),(49.5,.12),(52,.07),(60,.05)])+noise(1200,3500)*gust*env([(0,.02),(20,.03),(23,.07),(45,.07),(46,.02),(60,.015)])
# grondement de l'avalanche
A=env([(0,0),(12.9,0),(13.4,.10),(15.2,.14),(16.2,.5),(19,.62),(19.05,.36),(22.6,.45),(30,.62),(35,.85),(35.2,.6),(41,.72),(45.4,.85),(46,.42),(48.3,.5),(49.2,1.05),(49.7,.75),(51.5,.12),(54,0),(60,0)])
am=1+.35*noise(2,9)
for c in(0,1): out[:,c]+=A*(noise(28,95)*.62*am+noise(110,480)*.20*am+noise(700,3800)*.07*am)
# impacts
def boom(f=48,d=2.2,h=1.):
    n=int(d*R);x=np.arange(n)/R;return h*np.sin(2*np.pi*(f*x+f*.9*(1-np.exp(-x*16))/16))*np.exp(-x*3.2/d*1.4)+.35*noise(60,900,n)*np.exp(-x*14)
def crack():
    n=int(1.4*R);x=np.arange(n)/R;y=noise(900,6000,n)*np.exp(-x*22)
    for d in(.07,.13,.24,.31,.5): y+=np.where(x>d,noise(500,5000,n)*np.exp(-np.maximum(x-d,0)*32),0)*.6
    return y
add(crack(),14.7,.55,-.2,.8);add(crack(),15.2,.35,.2,.8);add(boom(40,3),14.75,.6);add(boom(36,3.5),15.45,.75);add(boom(44,2.5),22.6,.6);add(boom(40,2.5),30.1,.6);add(boom(38,3),41.1,.45);add(boom(32,4),48.95,.9)
# hurlement
def howl(d,f0,peak,vib=5.2,sd=0):
    n=int(d*R);x=np.arange(n)/R;q=x/d;f=f0+(peak-f0)*np.interp(q,[0,.14,.3,.7,.88,1],[0,.7,1,.93,.6,.05]);f*=1+.011*np.sin(2*np.pi*vib*x+sd)*ss(.15,.45,q)+.004*np.interp(x,np.arange(0,d+1,.07),rng.standard_normal(len(np.arange(0,d+1,.07))))
    ph=2*np.pi*np.cumsum(f)/R;y=0
    for k,a in enumerate([1,.42,.2,.10,.06,.03],1): y=y+a*(1/(1+((k*f-760)/650)**2)+.25)*np.sin(k*ph+k*.7)
    y+=noise(500,1600,n)*.035;return .36*y*ss(0,.09,q)*(1-ss(.72,1,q))
add(howl(4.1,330,585),8.75,.36,.3,1.1)
for i,(a,f,p,d,g)in enumerate([(11.1,290,500,2.2,.10),(11.4,350,640,2.0,.08),(11.25,260,440,2.3,.09),(11.6,480,860,1.4,.06)]):add(howl(d,f,p,4.6+i*.4,i),a,g,-.7+i*.15,1.5)
add(howl(3.0,330,585),56.8,.30,-.3,1.1)
for i,(a,f,p,d,g)in enumerate([(57.1,290,494,2.6,.11),(57.25,350,660,2.5,.09),(57.35,260,440,2.5,.10),(57.2,480,880,2.2,.07),(57.5,310,556,2.3,.09)]):add(howl(d,f,p,4.6+i*.35,i),a,g,-.1+i*.18,1.2)
# aboiements
def bark(f=420,d=.24):
    n=int(d*R);x=np.arange(n)/R;q=x/d;ff=f*np.interp(q,[0,.25,1],[.75,1.25,.6]);ph=2*np.pi*np.cumsum(ff)/R
    y=np.tanh(2.5*sum(np.sin(k*ph)/k**.6 for k in range(1,9))*.4+noise(500,2500,n)*.7);S=np.fft.rfft(y);fq=np.fft.rfftfreq(n,1/R);S*=1/(1+((fq-750)/600)**2)+.12
    return np.fft.irfft(S,n)*ss(0,.08,q)*(1-ss(.4,1,q))
for a in(21.68,21.98,36.72,37.05,38.38,38.62,42.0,42.32,43.3,44.0,44.3):add(bark(380 if a<30 else 400),a,.34 if a<40 else .2,0 if a<30 else -.3,.7)
# galop : 4 appuis par foulee (0,.09,.37,.47)
def thud(s):
    n=int(.16*R);x=np.arange(n)/R;return np.sin(2*np.pi*(85-150*x)*x)*np.exp(-x*34)+.5*noise(400,2600,n)*np.exp(-x*30)*s
for a0,a1,g,k in((22.6,30.1,.15,4),(30.1,35.1,.06,4),(35.1,41.1,.20,2),(41.1,45.0,.08,3)):
    for w in range(k):
        T=.5 if w<k-1 else .5/1.15;o=rng.random()*T
        for b in np.arange(a0+o,a1,T):
            for h in(0,.09,.37,.47):add(thud(rng.random()),b+h*T,g*(.6+.5*rng.random()),rng.uniform(-.6,.6),.1)
def step():
    n=int(.22*R);x=np.arange(n)/R;return noise(900,5200,n)*np.exp(-x*18)*(1-np.exp(-x*120))
for b in np.arange(.4,6.9,.29):add(step(),b,.05*rng.uniform(.5,1.2),rng.uniform(-.4,.5),.1)
for b in np.arange(50.6,54.9,.29):add(step(),b,.10*rng.uniform(.6,1.1),-.35,.1)
# receptions du ravin
for a in(.75,1.37,1.95,2.5,3.05,3.62):add(boom(70,.6),41.1+a+.74,.2,.25)
add(boom(55,1.4),48.55,.4,.1)
# musique
def note(m,d,a=.5,r=.8,br=1.):
    n=int(d*R);x=np.arange(n)/R;f=440*2**((m-69)/12);y=0
    for dt in(-.0035,.0,.004):
        for k in range(1,9): y=y+np.sin(2*np.pi*f*(1+dt)*k*x+rng.random()*6)/k**(2.1-.5*br)
    return y/5*ss(0,a,x)*(1-ss(d-r,d,x))
def chord(ms,at,d,g,**k):
    for i,m in enumerate(ms):add(note(m,d,**k),at,g,-.5+i/(max(1,len(ms)-1)),.6)
pad=dict(a=1.4,r=1.6,br=.6)
for a,c in((0,[38,50,57,62,65]),(3.6,[34,46,53,62,65]),(7,[38,50,57,62,69]),(10.4,[41,48,53,60,69])):chord(c,a,4.8,.055,**pad)
chord([26,38,39,50],13.6,9.2,.07,a=3,r=.5,br=1)
pr=[38,34,41,36]
for i,b in enumerate(np.arange(22.6,45.3,2.)):
    r=pr[i%4];d=min(2.,45.45-b);chord([r,r+12,r+19,r+(27 if r==38 else 28)],b,d+.25,.05,a=.08,r=.3,br=1)
    for j in range(int(d/.25)):
        m=r+24+[0,7,12,7,(15 if r==38 else 16),12,7,12][j%8];add(note(m,.3,a=.012,r=.2,br=1.2),b+j*.25,.05+.02*(b>35),.4*(-1)**j,.5)
    for q,g in((0,1),(.75,.6),(1.,.8),(1.5,.7),(1.75,.5)):
        if q<d:add(boom(58,.7),b+q,.34*g*(.8+.4*(b>35)),0,.35)
mel=[(30.1,74,1.5),(31.6,77,.5),(32.1,76,1),(33.1,72,2),(35.1,74,1.5),(36.6,81,1.5),(38.1,79,1),(39.1,77,2),(41.1,74,1.5),(42.6,77,.5),(43.1,81,1),(44.1,82,1.3)]
for a,m,d in mel:add(note(m,d+.3,a=.12,r=.3,br=1),a,.07,.1,.9)
# saut au ralenti
chord([50,57,62,69,74],45.45,3.6,.05,a=.5,r=.6,br=.5)
for b in(45.75,46.55,47.35,48.1):add(boom(46,.45),b,.5);add(boom(42,.45),b+.2,.3)
for a,c in((50.4,[38,50,57,62]),(53.4,[43,50,59,62,67]),(56.2,[38,50,57,66,69,74])):chord(c,a,4.2,.062,**pad)
for a,m in((52.2,69),(53.2,74),(54.2,78),(55.2,76),(56.2,74),(57.4,81)):add(note(m,1.9,a=.03,r=1.5,br=.4),a,.07,.15,1.)
# reverberation montagne
L=int(3.2*R);x=np.arange(L)/R;n=2**int(np.ceil(np.log2(N+L)))
for c in(0,1):
    ir=noise(180,3800,L)*np.exp(-x*2.1);ir[:int(.03*R)]=0;ir/=np.sqrt((ir**2).sum());out[:,c]+=.5*np.fft.irfft(np.fft.rfft(wet[:,c],n)*np.fft.rfft(ir,n),n)[:N]
out*=(ss(0,.6,t)*(1-ss(59,59.95,t)))[:,None];out*=env([(0,1.9),(13,1.7),(15,1.25),(49.5,1.1),(51.5,1.9),(60,1.9)])[:,None];out=np.tanh(out*1.2);out*=.93/np.abs(out).max()
w=wave.open(sys.argv[1],'wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(R);w.writeframes((out*32767).astype('<i2').tobytes());w.close()
r=lambda a,b:20*np.log10(np.sqrt((out[int(a*R):int(b*R)]**2).mean()));print({k:round(float(r(*k)),1)for k in[(1,7),(9,12.5),(16,19),(23,30),(35,41),(45.8,48),(48.8,49.6),(53,56),(57,59)]})
