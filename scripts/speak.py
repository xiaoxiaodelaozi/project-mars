"""Render stand-alone Mandarin performances from named, stock Qwen speakers.

All inference is local. The engine is a production tool, never bundled with the
web game or its desktop build. Use fetch-voice.py to fetch verified weights.
"""
import os
import argparse
import time
from pathlib import Path
import json
import re
import sys

ROOT = Path(__file__).resolve().parents[1]
DUB = ROOT/'output/dubbing'
for key in ('HF_HUB_OFFLINE','TRANSFORMERS_OFFLINE','HF_HUB_DISABLE_TELEMETRY'):
    os.environ[key]='1'
os.environ['TOKENIZERS_PARALLELISM']='false'
os.environ['HF_HUB_DISABLE_PROGRESS_BARS']='1'
if hasattr(sys.stdout,'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8')
def now():
    return time.strftime('%H:%M:%S')

p=argparse.ArgumentParser(description=__doc__)
p.add_argument('--script',type=Path,default=ROOT/'scripts/voice.json')
p.add_argument('--output',type=Path,default=DUB/'takes')
p.add_argument('--device',default='cuda:0')
p.add_argument('--threads',type=int,default=7)
p.add_argument('--precision',choices=('float32','bfloat16','float16'))
p.add_argument('--redo',action='store_true')
p.add_argument('keys',nargs='*')
opt=p.parse_args()
opt.output.mkdir(parents=True,exist_ok=True)
rows=json.loads(opt.script.read_text(encoding='utf8'))
if opt.keys:
    rows=[next(r for r in rows if r['id']==key) for key in opt.keys]
todo=[]
for line in rows:
    name=line['id']
    if not re.fullmatch('[A-Za-z0-9_-]+',name):
        raise ValueError(name)
    args={'text':line.get('read',line['text']),'speaker':line['speaker'],
          'instruct':line['style'],'language':'Chinese','non_streaming_mode':True,
          'do_sample':True,'temperature':line.get('temp',0.8),'top_p':0.96,'top_k':45,
          'subtalker_temperature':0.88,'repetition_penalty':1.052,
          'max_new_tokens':line.get('limit',140)}
    spec={'seed':line['seed'],'voice':args}
    path=opt.output/(name+'.wav')
    meta=path.with_suffix('.json')
    if not opt.redo and path.exists() and meta.exists():
        current=json.loads(meta.read_text(encoding='utf8'))
        if current.get('params')==spec:
            print(now(),'cached',name,flush=True)
            continue
    todo.append((name,path,meta,spec))
if not todo:
    sys.exit()
print(now(),'Preparing',len(todo),'lines on',opt.device,flush=True)
import numpy as np
import soundfile as sf
import torch
from transformers import set_seed
from qwen_tts import Qwen3TTSModel
torch.set_num_threads(opt.threads)
torch.set_num_interop_threads(1)
is_cuda='cuda' in opt.device
dtype=getattr(torch,opt.precision or ('bfloat16' if is_cuda else 'float32'))
print(now(),'Loading',dtype,flush=True)
model=Qwen3TTSModel.from_pretrained(
    str(DUB/'model'),device_map=opt.device,dtype=dtype,
    attn_implementation='sdpa',local_files_only=True)
model.model.eval()
print(now(),'Ready',model.get_supported_speakers(),flush=True)
with torch.inference_mode():
    for name,path,meta,spec in todo:
        start=time.perf_counter()
        set_seed(spec['seed'])
        print(now(),'Take',name,spec['voice']['speaker'],spec['voice']['text'],flush=True)
        waves,sr=model.generate_custom_voice(**spec['voice'])
        x=np.asarray(waves[0],dtype=np.float32).reshape(-1)
        if not np.isfinite(x).all() or sr!=24000 or len(x)<.36*sr:
            raise ValueError(f'Unexpected audio on {name}, {sr} Hz, {len(x)} frames')
        active=np.flatnonzero(abs(x)>max(.0025,.012*abs(x).max()))
        if len(active)<sr*.025:
            raise ValueError(f'No signal in {name}')
        a=max(0,active[0]-round(.056*sr))
        b=min(len(x),active[-1]+round(.124*sr))
        # Preserve quiet consonants and breath with handles at both ends.
        x=x[a:b].copy()
        x[:240]*=np.linspace(0,1,240)
        x[-640:]*=np.linspace(1,0,640)
        x*=.902/max(.02,float(abs(x).max()))
        sf.write(path,x,sr,subtype='PCM_24')
        seconds=round(len(x)/sr,4)
        meta.write_text(json.dumps(dict(params=spec,seconds=seconds,device=opt.device,
            dtype=str(dtype)),ensure_ascii=False,indent=2),encoding='utf8')
        print(now(),name,seconds,'s in',round(time.perf_counter()-start,2),'s',flush=True)
