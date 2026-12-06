import {execFileSync} from 'node:child_process';
import {OUT} from './part2n-lib.mjs';
// Read screenshots only. Pillow avoids changing or repainting the live page.
const result=execFileSync('python',['-c',String.raw`
import json, math, re, sys
from pathlib import Path
from PIL import Image
out=Path(sys.argv[1]); records=[]; failures=[]
def channels(s): return tuple(map(int,re.findall(r'\d+',s)[:3]))
def same(a,b): return max(abs(x-y) for x,y in zip(a,b))<=2
for phase in ['before','after']:
 for r in json.loads((out/('phone-'+phase+'.json')).read_text())['records']:
  im=Image.open(out/('phone-%s-%s-%s.png'%(phase,r['w'],r['entry']))).convert('RGB')
  s=r['screen']; x,y,w,h=s['x'],s['y'],s['width'],s['height']; radius=r['radius']; bg=channels(r['background'])
  sides={k:{'sampled':0,'background':0} for k in ['top','right','bottom','left']}
  for py in range(math.floor(y),math.ceil(y+h)):
   for px in range(math.floor(x),math.ceil(x+w)):
    xx,yy=px+.5-x,py+.5-y
    if not(0<=xx<w and 0<=yy<h): continue
    dx=max(radius-xx,xx-(w-radius),0); dy=max(radius-yy,yy-(h-radius),0)
    if dx*dx+dy*dy>radius*radius: continue
    for side,on in [('top',yy<2),('right',xx>w-2),('bottom',yy>h-2),('left',xx<2)]:
     if on:
      sides[side]['sampled']+=1
      sides[side]['background']+=int(same(im.getpixel((px,py)),bg))
  rec={'kind':'phone','phase':phase,'w':r['w'],'entry':r['entry'],'sides':sides}
  records.append(rec)
  if phase=='after' and any(v['sampled']==0 or v['background'] for v in sides.values()): failures.append(rec)
for phase in ['before','after']:
 for r in json.loads((out/('pill-'+phase+'.json')).read_text())['records']:
  box=r['rest']['box']; crop=r['crop']; paper=channels(r['rest']['paper']); x=box['x']-crop['x']; y=box['y']-crop['y']; w=box['width']; h=box['height']; samples={}
  for state in ['rest','focus']:
   im=Image.open(out/('pill-%s-%s-%s-%s.png'%(phase,r['w'],r['stop'],state))).convert('RGB')
   cx=int(x+w/2); cy=int(y+h/2)
   rays={
    'top':[im.getpixel((cx,int(y)-d)) for d in range(1,7)],
    'bottom':[im.getpixel((cx,int(y+h)+d-1)) for d in range(1,7)],
    'left':[im.getpixel((int(x)-d,cy)) for d in range(1,7)],
    'right':[im.getpixel((int(x+w)+d-1,cy)) for d in range(1,7)]}
   exterior=sum(same(im.getpixel((px,py)),paper) for py in range(im.height) for px in range(im.width) if px+.5<x or px+.5>=x+w or py+.5<y or py+.5>=y+h)
   samples[state]={'paperPixelsOutsideBox':exterior,'paperAtDistances1to6':{k:[same(p,paper) for p in ray] for k,ray in rays.items()},'rays':rays}
  # Curved end caps antialias across adjacent pixels: also count their coverage.
  coverage={}
  for side in ['top','right','bottom','left']:
   coverage[side]=[sum(max(0,min(1,(f-b)/max(1,p-b))) for f,b,p in zip(fp,bp,paper))/3 for fp,bp in zip(samples['focus']['rays'][side],samples['rest']['rays'][side])]
  rec={'kind':'pill','phase':phase,'w':r['w'],'stop':r['stop'],'samples':samples,'focusCoverageAtDistances1to6':coverage}; records.append(rec)
  if phase=='after':
   expected=[False,False,True,True,False,False]
   straight=all(samples['focus']['paperAtDistances1to6'][side]==expected for side in ['top','bottom'])
   curved=all(abs(sum(coverage[side])-2)<.05 and coverage[side][0]<.02 and max(coverage[side][4:])<.02 for side in ['left','right'])
   if not straight or not curved or any(any(a) for a in samples['rest']['paperAtDistances1to6'].values()): failures.append(rec)
data={'records':records,'failures':failures}
(out/'pixels.json').write_text(json.dumps(data,indent=2)+'\n')
print(json.dumps({'records':len(records),'failures':[{'kind':r['kind'],'w':r['w'],'stop':r.get('stop'),'entry':r.get('entry')} for r in failures]},indent=2))
`,OUT],{encoding:'utf8'});
console.log(result);
if(JSON.parse(result).failures.length)process.exitCode=1;
