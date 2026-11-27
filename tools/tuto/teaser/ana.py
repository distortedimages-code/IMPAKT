# the captured performance, bar by bar, on the transport's grid (found by matching the opening beat to the offline render)
import numpy as np, wave, json, sys
from scipy.signal import fftconvolve, butter, sosfilt
clip=sys.argv[1] if len(sys.argv)>1 else 'clips/perf'
m=json.load(open(clip+'/clip.json'))
def rd(p):
    w=wave.open(p); n=w.getnframes(); c=w.getnchannels(); x=np.frombuffer(w.readframes(n),dtype=np.int16).astype(np.float32)/32768
    return x.reshape(-1,c).mean(axis=1), w.getframerate()
x,sr=rd(clip+'/'+m['audio']['file']); ref,_=rd('perf_c.wav')
r=ref[:sr*4]; cc=fftconvolve(x[:sr*9], r[::-1], mode='valid'); k0=int(np.argmax(cc)); a0=k0/sr
A0=a0+m['audio']['at']
pb=np.array(m['bars']); n=np.round((pb-A0)/2).astype(int); off=pb-(A0+2*n)
print(f'transport start: audio {a0:.4f}s  clip {A0:.4f}s   page-audio offset median {np.median(off)*1000:.0f} ms (min {off.min()*1000:.0f} max {off.max()*1000:.0f})')
lo=sosfilt(butter(2,150,'low',fs=sr,output='sos'),x); hi=sosfilt(butter(2,3000,'high',fs=sr,output='sos'),x)
k=0
while True:
    c0=A0+2*k; i0=int((c0-m['audio']['at'])*sr); i1=i0+2*sr
    if i1>len(x): break
    s=x[i0:i1]; e=(s**2).sum()+1e-12
    names=[nm for nm,t in m['marks'].items() if c0<=t<c0+2]
    print(f"bar {k:2d} clip {c0:6.2f}  rms {10*np.log10(e/len(s)):6.1f}  pk {20*np.log10(abs(s).max()+1e-9):5.1f}  low {100*(lo[i0:i1]**2).sum()/e:3.0f}%  hi {100*(hi[i0:i1]**2).sum()/e:3.0f}%  {','.join(names)}")
    k+=1
json.dump({'A0':A0,'a0':a0,'off':float(np.median(off))}, open(clip+'/grid.json','w'))
