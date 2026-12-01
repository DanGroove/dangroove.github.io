# Paused 0.5 ms pairs. Keep raw results and show the pager exclusion explicitly.
from pathlib import Path
from PIL import Image
import numpy as np
import json,sys,collections
folder=Path(sys.argv[1]);log=json.loads((folder/'swap-log.json').read_text());groups=collections.defaultdict(list);rows=[]
for point in log:
 stem=f"{point['id']}-{point['w']}-{point['turn'].replace('-','')}-q{point['q']:g}"
 a=np.asarray(Image.open(folder/(stem+'-a.png')).convert('RGB')).astype('int16')
 b=np.asarray(Image.open(folder/(stem+'-b.png')).convert('RGB')).astype('int16')
 d=np.max(np.abs(a-b),axis=2);raw=d.copy();pager=point.get('pager');clip=point.get('clip')
 if pager and clip:
  x0=max(0,int(pager['x']-clip['x'])-4);y0=max(0,int(pager['y']-clip['y'])-4)
  x1=min(d.shape[1],int(pager['x']+pager['width']-clip['x'])+5);y1=min(d.shape[0],int(pager['y']+pager['height']-clip['y'])+5)
  d[y0:y1,x0:x1]=0
 row={**point,'rawPixels':int((raw>4).sum()),'rawMax':int(raw.max()),'pixels':int((d>4).sum()),'max':int(d.max())};rows.append(row);groups[(point['id'],point['w'],point.get('type',''),point['turn'])].append(row)
summary=[]
for key,rs in sorted(groups.items()):
 summary.append(dict(zip(['id','w','type','turn'],key),pairs=len(rs),zeroRaw=sum(r['rawPixels']==0 for r in rs),zero=sum(r['pixels']==0 for r in rs),rawPixels=sum(r['rawPixels'] for r in rs),pixels=sum(r['pixels'] for r in rs),rawMax=max(r['rawMax'] for r in rs),max=max(r['max'] for r in rs)))
r={'pairs':len(rows),'zeroRaw':sum(r['rawPixels']==0 for r in rows),'zero':sum(r['pixels']==0 for r in rows),'rawMax':max(r['rawMax'] for r in rows),'max':max(r['max'] for r in rows),'groups':summary,'rows':rows}
out=folder.parent/'2g-flat-pixels.json';out.write_text(json.dumps(r,indent=2))
for x in summary:print(json.dumps(x))
print(json.dumps({k:v for k,v in r.items() if k not in ['groups','rows']}))
