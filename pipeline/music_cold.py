import json, numpy as np, soundfile as sf
SR=44100
meta=json.load(open("timing.json")); TOTAL=meta[-1]["end"]+2.0
N=int(TOTAL*SR); t=np.arange(N)/SR
rng=np.random.default_rng(1)
def env_at(times, shape):
    out=np.zeros(N)
    for s in times:
        i=int(s*SR); L=min(len(shape),N-i); out[i:i+L]+=shape[:L]
    return out
# dark pad: chord progression Am - F - C - G -ish, slow
notes=[(130.8,164.8,196),(110,130.8,164.8),(87.3,110,130.8),(98,123.5,146.8)]  # C Am F G (lighter, wintry)
pad=np.zeros(N); seg=8.0
for k,ch in enumerate(notes*5):
    s=int(k*seg*SR); e=min(N,int((k+1)*seg*SR)+SR)
    if s>=N: break
    tt=t[s:e]-k*seg
    sig=sum(np.sin(2*np.pi*f*tt)+0.5*np.sin(2*np.pi*f*2.003*tt)+0.25*np.sin(2*np.pi*f*3.01*tt) for f in ch)
    a=np.clip(tt/2,0,1)*np.clip((seg+1-tt)/2,0,1)
    pad[s:e]+=sig*a
pad*=0.06*(0.8+0.2*np.sin(2*np.pi*0.13*t))
# sub drone
pad+=0.08*np.sin(2*np.pi*55*t)
# soft music-box bells (wintry, playful) instead of a heartbeat
bt=np.arange(int(1.2*SR))/SR
starts=[]; tones=[]; x=meta[1]["start"]; k=0
arp=[523.3,659.3,784,659.3, 440,523.3,659.3,523.3, 349.2,440,523.3,440, 392,493.9,587.3,493.9]
while x<meta[-1]["end"]:
    starts.append(x); tones.append(arp[k%len(arp)]); x+=0.5; k+=1
pulse=np.zeros(N)
for st,f in zip(starts,tones):
    i=int(st*SR); L=min(len(bt),N-i)
    if L<=0: break
    pulse[i:i+L]+=(np.sin(2*np.pi*f*bt[:L])+0.3*np.sin(2*np.pi*f*2.76*bt[:L]))*np.exp(-bt[:L]*5)*0.05
# tension riser in million scene
m=meta[-2]; s,e=int(m["start"]*SR),int(m["end"]*SR)
tt=t[s:e]-m["start"]
riser=np.sin(2*np.pi*(220+30*tt)*tt)*0.03*np.clip(tt/3,0,1)
pad[s:e]+=riser
# whoosh at scene starts
L=int(0.6*SR); noise=rng.normal(0,1,L)
from numpy.fft import rfft, irfft
w=np.linspace(0,1,L); wh=noise*np.sin(np.pi*w)**2
# simple lowpass sweep via moving average of varying width
wh=np.convolve(wh,np.ones(6)/6,'same')*0.25
whoosh=env_at([sc["start"]-0.15 for sc in meta[1:]],wh)
# boom at start and at "scary part"
bt=np.arange(int(1.5*SR))/SR
boom=(np.sin(2*np.pi*(50-20*bt)*bt)+0.4*rng.normal(0,1,len(bt))*np.exp(-bt*25))*np.exp(-bt*3)*0.6
booms=env_at([0.02, meta[-2]["start"]],boom)
mus=pad+pulse+whoosh+booms
sf.write("music_bed.wav", (pad+pulse).astype(np.float32), SR)  # music only -> mix.py adds VO + SFX
# VO
import subprocess
vo,sr=sf.read("vo.wav")
vo=np.interp(np.arange(int(len(vo)*SR/sr))/SR, np.arange(len(vo))/sr, vo)
voice=np.zeros(N); voice[:len(vo)]=vo[:N]
voice*=0.9/np.max(np.abs(voice))
# duck music under voice
venv=np.convolve(np.abs(voice),np.ones(4410)/4410,'same')
duck=1-0.45*np.clip(venv*12,0,1)
mix=voice+mus*duck*0.9
# fade out end
fo=int(1.5*SR); mix[-fo:]*=np.linspace(1,0,fo)
mix/=np.max(np.abs(mix))*1.05
sf.write("mix.wav",np.stack([mix,mix],1),SR)
print(TOTAL)
