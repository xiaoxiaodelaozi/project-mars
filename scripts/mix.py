"""Mix the offline recorded game sound and the four pre-rendered voices."""
from pathlib import Path
import numpy as np
import soundfile as sf
import json
import scipy.signal as sig
from scipy.ndimage import uniform_filter1d

root=Path(__file__).resolve().parents[1]
d=root/'output/film141'
m=d/'deliverables'
m.mkdir(parents=True,exist_ok=True)
sr=48000
timeline=json.loads((d/'timeline.json').read_text(encoding='utf8'))
script=json.loads((root/'scripts/voice.json').read_text(encoding='utf8'))
rand=np.random.default_rng(71)
length=timeline['frames']*1600
bed=np.zeros(length)
vox=np.zeros(length)
radio=np.zeros((length,2))
# Short editorial transitions are an aperiodic intercom squelch. No score.
def amp(decibels):
    return 10**(decibels/20)
def filt(x,lo,hi):
    return sig.sosfilt(sig.butter(2,[lo,hi],btype='bandpass',output='sos',fs=sr),x)
def fades(x,enter=.013,leave=.026):
    x[:round(sr*enter)]*=np.sin(np.linspace(0,1.570796,round(sr*enter)))**2
    x[-round(sr*leave):]*=np.cos(np.linspace(0,1.570796,round(sr*leave)))**2
    return x
def rms(x):
    return max(1.e-8,np.sqrt(np.mean(x*x)))
def norm(x,db):
    return x*amp(db)/rms(x)
def envelope(x,t):
    return np.sqrt(np.maximum(1.e-10,uniform_filter1d(x*x,size=round(sr*t),mode='constant')))
def delayed(x,delay):
    return np.pad(x,(int(delay*sr),0))[:len(x)]
def air(at,volume,duration,pan):
    n=round(sr*duration)
    r=rand.normal(size=n)
    r=filt(r,760,6550)*np.exp(-np.linspace(0,3,n))
    r*=.43+np.abs(filt(rand.normal(size=n),80,960))*3.7
    r=fades(norm(r,volume),.002,.015)
    i=round(sr*at)
    radio[i:i+n,0]+=r*(1-pan)
    radio[i:i+n,1]+=r*(1+pan)

goals={'dawn':-33,'boarding':-30,'ignition':-17.8,'liftoff':-20.2,'engine':-21,'course':-23,'forge':-26,'satellite':-31,'descent':-28,'settlement':-34,'neighborhood':-32,'last':-35,'title':-34}
goals.update({'boarding':-31,'pipe':-32,'road':-35,'magnet':-32.7,'forge':-31,'seats':-31.5,'handoff':-36.8,'engine':-22,'course':-27.3,'deliver':-39,'shipyard':-39,'last':-36,'liftoff':-21.4})
for clip in timeline['scenes']:
    name=clip['name']
    x=np.fromfile(d/(name+'.s16'),dtype='<i2').astype(np.float64)/32768
    assert len(x)==clip['frames']*1600 and rms(x)>1.e-6,name
    i=clip['from']*1600
    x=filt(x,35,15500)
    x=norm(x,goals.get(name,-28.8))
    # A single sharp air release can dominate a quiet shot when normalized.
    # Limit short-term peaks independently from the sustained engine roar.
    ceil=amp(-15.5 if name in ('ignition','liftoff','engine') else -25.3)
    x/=np.maximum(1,envelope(x,.095)/ceil)**.78
    x=np.tanh(x*1.3)*.79
    bed[i:i+len(x)]=fades(x,.088 if name=='shipyard' else .019,.155 if name=='deliver' else .028)
for j,line in enumerate(script):
    name=line['id']
    i=round(sr*line['at'])
    x,rate=sf.read(root/'output/dubbing/lines'/(name+'.wav'))
    assert rate==24000
    x=sig.resample_poly(x,2,1)
    # Leave the vowels and softer consonants intact. The voices are central
    # even on a mono phone. A touch of bandwidth variation locates each mic.
    field=line['role'] in ('轨道站','地球救援队')
    engineer=line['role']=='首航工程师'
    clear=name in ('town','road','home','one','go')
    lo=83 if engineer else 74 if field else 61
    hi=10880 if clear else 9490 if field else 10500
    x=sig.sosfiltfilt(sig.butter(2,[lo,hi],btype='bandpass',output='sos',fs=sr),x)
    x=norm(x,-19)
    # Frequency-selective sibilance control (a maximum reduction of 3 dB).
    sibilant=sig.sosfiltfilt(sig.butter(2,4880,btype='highpass',output='sos',fs=sr),x)
    excess=np.clip((envelope(sibilant,.021)-.055)*8.8,0,1)
    x-=sibilant*excess*.284
    if field:
        close=sig.sosfiltfilt(sig.butter(2,[230,5780],btype='bandpass',output='sos',fs=sr),x)
        x=.84*x+.16*close
    x/=np.maximum(1,envelope(x,.064)/.153)**.49
    x=norm(np.tanh(x*1.21),-19+line.get('gain',-.58 if name in ('one','home') else 0))
    vox[i:i+len(x)]+=fades(x,.014,.043)
    line['seconds']=round(len(x)/sr,5)
    assert j==len(script)-1 or (i+len(x))/sr < script[j+1]['at']-.085,name
    if name in ('call','blackout','station','light','approved','next','follow'):
        air(line['at']-.132,-45 if name not in ('call','blackout') else -40,.157,-.19 if engineer else .21)
    if name in ('approved','next','station'):
        air((i+len(x))/sr-.043,-48,.11,.23)

# Use the game effects as the only source for the stereo room reflections.
side=delayed(bed,.013)*.14-delayed(bed,.027)*.096
wide=np.stack([bed+side,bed-side],axis=1)
dip=uniform_filter1d(np.clip(envelope(vox,.42)*14.5,0.,1.),round(sr*.107))
wide*=((1-dip*.675)[:,None])
mix=wide+radio
for k in [0,1]:
    room=.034*delayed(vox,.036+.011*k)+.018*delayed(vox,.086-.007*k)+.009*delayed(vox,.178+.013*k)
    mix[:,k]+=vox+filt(room,210,5600)
    mix[:,k]=fades(mix[:,k],.15,.96)
sf.write(d/'premix.wav',np.tanh(mix*1.23),sr,'PCM_24')
sf.write(m/'Project-Mars-narration-zh-CN.wav',vox,sr,'PCM_24')
(d/'dialogue.json').write_text(json.dumps(script,ensure_ascii=False,indent=2),encoding='utf8')
print(len(script),'lines,',len(mix)/sr,'seconds,',len(timeline['scenes']),'game audio cuts')
