from pathlib import Path
from PIL import Image
import numpy as np
import json,os
root=Path('/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out')
phase=os.environ.get('PHASE','2j');folder=root/('shots-'+phase);result={'luminance':[],'exit':[],'metadata':[],'failures':[]}
def rgb(p):return np.asarray(Image.open(p).convert('RGB')).astype(float)
if (root/(phase+'-luminance.json')).exists():
 for r in json.loads((root/(phase+'-luminance.json')).read_text())['records']:
  a,b=rgb(folder/r['rest']),rgb(folder/r['zoom']);lum=lambda a:float((a*np.array([.2126,.7152,.0722])).sum(axis=2).mean());x,y=lum(a),lum(b);error=abs(y/x-1)*100;result['luminance'].append({'id':r['id'],'width':r['w'],'rest':x,'zoom':y,'differencePercent':error})
  if error>3:result['failures'].append(f"Luminance {r['id']} {r['w']}: {error}")
for w in (1416,412):
 if not (root/f'{phase}-exit-{w}.json').exists():continue
 for r in json.loads((root/f'{phase}-exit-{w}.json').read_text())['records']:
  b=r['box'];box=tuple(round(v) for v in (b['x'],b['y'],b['x']+b['width'],b['y']+b['height']));ref=np.asarray(Image.open(folder/r['frames'][-1]['file']).convert('RGB').crop(box)).astype(float);means=[]
  for f in r['frames']:
   a=np.asarray(Image.open(folder/f['file']).convert('RGB').crop(box)).astype(float);means.append({'ms':f['ms'],'meanDifference':float(np.abs(a-ref).mean())})
  result['exit'].append({'width':w,'origin':r['origin'],'means':means})
  if any(x['meanDifference']<=10 for x in means if x['ms']<=200) or any(x['meanDifference']>=2 for x in means if x['ms']>=400):result['failures'].append(f"Exit pixels {w} {r['origin']}")
for metaFile in sorted(root.glob(phase+'-metadata*.json')):
 for r in json.loads(metaFile.read_text())['records']:
  rest=Image.open(folder/'dig'/r['file']).convert('RGB');samples=[]
  for f in r['frames']:
   im=Image.open(folder/'dig'/f['file']).convert('RGB')
   for s in f['state']:
    for j,b in enumerate(s['boxes']):
     box=tuple(round(v) for v in (b['left'],b['top'],b['right'],b['bottom']));a=np.asarray(im.crop(box)).astype(float);z=np.asarray(rest.crop(box)).astype(float);pct=float((np.max(abs(a-z),axis=2)<=3).mean()*100);samples.append({'time':f['time'],'id':s['id'],'kind':j,'within3Percent':pct})
  result['metadata'].append({'width':r['w'],'samples':len(samples),'minimumWithin3Percent':min((s['within3Percent'] for s in samples),default=100),'misses':[s for s in samples if s['within3Percent']<99]})
  if any(s['within3Percent']<99 for s in samples):result['failures'].append(f"Metadata {r['w']}")
(root/(phase+'-pixels.json')).write_text(json.dumps(result,indent=2)+'\n');print(json.dumps(result,indent=2));raise SystemExit(bool(result['failures']))
