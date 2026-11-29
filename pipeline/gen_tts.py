import json, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
from script import SCENES
k = Kokoro("kokoro.onnx", "voices.bin")
SR=24000
out=[]; meta=[]
gap_sent=0.28; gap_scene=0.55
t=0.0; audio=[]
for sid,title,sents in SCENES:
    sc={"id":sid,"title":title,"start":t,"sents":[]}
    if title: # small pause for title card swoosh
        audio.append(np.zeros(int(0.35*SR))); t+=0.35
    for s in sents:
        a,sr=k.create(s, voice="am_michael", speed=1.0, lang="en-us")
        # trim silence
        nz=np.where(np.abs(a)>0.01)[0]; a=a[max(0,nz[0]-200):nz[-1]+800]
        sc["sents"].append({"text":s,"start":t,"end":t+len(a)/SR})
        audio.append(a); t+=len(a)/SR
        audio.append(np.zeros(int(gap_sent*SR))); t+=gap_sent
    audio.append(np.zeros(int(gap_scene*SR))); t+=gap_scene
    sc["end"]=t; meta.append(sc)
a=np.concatenate(audio).astype(np.float32)
sf.write("vo.wav",a,SR)
json.dump(meta,open("timing.json","w"),indent=1)
print("total",t)
for m in meta: print(m["id"],round(m["start"],2),round(m["end"],2))
