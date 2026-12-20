"""Fit approved takes to picture, preserving pitch and checking edit handles."""
from pathlib import Path
import os
import subprocess
import sys
import json
import soundfile as sf
import numpy as np

ROOT=Path(__file__).resolve().parents[1]
WORK=ROOT/'output/dubbing'
TAKES=WORK/'takes'
READY=WORK/'lines'
READY.mkdir(exist_ok=True)
script=json.loads((ROOT/'scripts/voice.json').read_text(encoding='utf8'))
sr=24000
scan='--check' in sys.argv
bad=[]

def pace(x,speed):
    if speed==1:
        return x
    if not .92<=speed<=1.115:
        raise ValueError('Re-record this performance instead of excessive rate changes')
    cmd=['ffmpeg','-v','error','-nostdin','-f','f32le','-ar',str(sr),'-ac','1','-i','pipe:0',
         '-af',f'atempo={speed}','-f','f32le','-ac','1','pipe:1']
    data=subprocess.check_output(cmd,input=x.astype('<f4').tobytes(),creationflags=getattr(subprocess,'CREATE_NO_WINDOW',0))
    return np.frombuffer(data,dtype='<f4').astype(np.float64)

def report(x):
    size=round(sr*.02)
    arr=np.pad(x,(0,(-len(x))%size)).reshape(-1,size)
    levels=np.sqrt((arr**2).mean(axis=1))
    sil=np.r_[0,(levels<.017*levels.max()).astype(int),0]
    starts=np.flatnonzero(np.diff(sil)==1)
    ends=np.flatnonzero(np.diff(sil)==-1)
    return ' '.join(f'{a*.02:.2f}-{b*.02:.2f}' for a,b in zip(starts,ends) if b-a>=5 and a>0 and b<len(levels))

for j,line in enumerate(script):
    name=line['id']
    path=TAKES/(name+'.wav')
    if not path.exists() and scan:
        continue
    meta=json.loads(path.with_suffix('.json').read_text(encoding='utf8'))
    perf=meta['params']['voice']
    assert perf['text']==line.get('read',line['text']) and perf['speaker']==line['speaker'],name+' voice mismatch'
    assert perf['instruct']==line['style'] and line['seed']==meta['params']['seed'],name+' take mismatch'
    x,s=sf.read(path)
    assert s==sr and x.ndim==1 and np.isfinite(x).all()
    x=x[round(line.get('trim_in',0)*s):round(line.get('trim_out',len(x)/s)*s)].copy()
    for t,amount in line.get('edits',[]):
        at=round(s*t)
        n=round(s*amount)
        e=at-min(0,n)
        assert .018*s<at<=e<len(x)-.018*s
        assert np.max(abs(x[at-200:at]))<.032 and np.max(abs(x[e:e+200]))<.032,'edit in speech '+name
        x[at-150:at]*=np.linspace(1.,0.,150)
        x[e:e+150]*=np.linspace(0.,1.,150)
        x=np.r_[x[:at],np.zeros(max(0,n)),x[e:]]
    x=pace(x,line.get('tempo',1))
    x[:240]*=np.linspace(0,1,240)
    x[-340:]*=np.linspace(1,0,340)
    assert .36*s<len(x) and np.max(np.abs(x))>0.15
    duration=len(x)/s
    cut=script[j+1]['at'] if j+1<len(script) else 90.04
    slack=cut-line['at']-duration
    print(f'{name:12} length {duration:5.2f} gap {slack:5.2f}  '+report(x),flush=True)
    if slack<.085:
        bad.append(name)
    if not scan:
        sf.write(READY/path.name,x/max(1,np.max(abs(x))*1.05),s,subtype='PCM_24')
if bad:
    print('Review timing for',bad)
    if not scan:
        sys.exit(2)
