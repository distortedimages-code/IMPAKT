# where the step playhead is in each frame (its dark outline), against the audio grid: the A/V offset to correct
import json, numpy as np, sys
from PIL import Image
clip=sys.argv[1]; t0=float(sys.argv[2]); t1=float(sys.argv[3]); yoff=int(sys.argv[4]) if len(sys.argv)>4 else 0
m=json.load(open(clip+'/clip.json')); g=json.load(open(clip+'/grid.json'))
L=json.load(open('../ram/layout.json'))['work']['steps']
F=sorted([f for f in m['frames'] if t0<=f['t']<=t1], key=lambda f: f['t'])
def ph(fn):
    a=np.asarray(Image.open(clip+'/f/'+fn).convert('L')).astype(float)
    sc=[]
    for (x,y,w,h) in L:
        y+=yoff
        ring=np.concatenate([a[y+1:y+4,x+8:x+w-8].ravel(),a[y+h-4:y+h-1,x+8:x+w-8].ravel(),a[y+8:y+h-8,x+1:x+4].ravel(),a[y+8:y+h-8,x+w-4:x+w-1].ravel()])
        sc.append(ring.mean())
    sc=np.array(sc); return int(np.argmin(sc)), sc.min(), np.median(sc)
res=[(f['t'],)+ph(f['n']) for f in F]
ok=[r for r in res if r[3]-r[2]>40]
print('frames',len(res),'with a clear playhead',len(ok))
est=[]
for a,b in zip(ok,ok[1:]):
    k=(b[1]-a[1])%16
    if k==1: est.append(((a[0]+b[0])/2, b[1]))
A0=g['A0']; d=[]
for t,i in est:
    n=round((t-A0-0.125*i)/2); d.append(t-(A0+2*n+0.125*i))
d=np.array(d)
print('step changes',len(est),' visual - audio(at): median %d ms, mean %d ms, p10/p90 %s'%(np.median(d)*1000, d.mean()*1000, np.round(np.percentile(d,[10,90])*1000)))
print('page - audio(at): %d ms'%(g['off']*1000))
