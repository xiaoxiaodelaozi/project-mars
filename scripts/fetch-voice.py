"""Fetch the public Qwen Mandarin presets. Verify each file before loading it."""
import concurrent.futures
import hashlib
import json
import math
import os
from pathlib import Path
import subprocess
import time

root = Path(__file__).resolve().parents[1]
spec = json.loads((root/'scripts/voice-model.json').read_text(encoding='utf8'))
out = root / 'output/dubbing/model'
out.mkdir(parents=True,exist_ok=True)
cache = out.parent / 'downloads'
cache.mkdir(exist_ok=True)
chunk = 16 * 1024 * 1024
urls = [
   'https://modelscope.cn/models/' + spec['repo'] + '/resolve/master/',
   'https://huggingface.co/' + spec['repo'] + '/resolve/' + spec['revision'] + '/'
]
def digest(path):
    with path.open('rb') as f:
        return hashlib.file_digest(f,'sha256').hexdigest()
def pull(job):
    name,size,idx=job
    start=idx*chunk
    end=min(start+chunk,size)-1
    part=cache / (name.replace('/','-')+'.'+str(idx))
    if part.exists() and part.stat().st_size==end-start+1:
        return part
    for retry in range(7):
        args=['curl','-fsSL','--proto','=https','--connect-timeout','15','--max-time','155','--speed-time','19','--speed-limit','1000']
        if size>chunk:
            args.extend(['-r',str(start)+'-'+str(end)])
        result=subprocess.run([*args,'-o',str(part),urls[1 if retry in [2,5] else 0]+name],
           stdout=subprocess.DEVNULL,stderr=subprocess.PIPE,creationflags=getattr(subprocess,'CREATE_NO_WINDOW',0))
        if result.returncode==0 and part.stat().st_size==end-start+1:
            return part
        print('retry',name,idx,retry,result.returncode,flush=True)
        time.sleep(1+retry)
    raise IOError(f'Failed {name} {idx}')
def assemble(row):
    name,size,sha=row
    target=out/name
    if target.exists() and target.stat().st_size==size and digest(target)==sha:
        print('cached',name,flush=True)
        return
    target.parent.mkdir(exist_ok=True,parents=True)
    n=math.ceil(size/chunk)
    with concurrent.futures.ThreadPoolExecutor(6) as pool:
        pieces=[]
        for i,p in enumerate(pool.map(pull,[(name,size,i) for i in range(n)])):
            pieces.append(p)
            if i%10==0 or i+1==n:
                print(name,i+1,'/',n,flush=True)
    tmp=target.with_suffix('.download')
    with tmp.open('wb') as handle:
        for part in pieces:
            handle.write(part.read_bytes())
    if digest(tmp)!=sha:
        raise IOError('Verification failed for '+name)
    os.replace(tmp,target)
    for part in pieces:
        part.unlink()
    print('verified',name,flush=True)
if __name__=='__main__':
    for row in sorted(spec['files'],key=lambda r:r[1],reverse=True):
        assemble(row)
