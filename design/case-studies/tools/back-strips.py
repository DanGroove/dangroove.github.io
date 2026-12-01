from pathlib import Path
from PIL import Image,ImageDraw
import json,sys
out=Path(sys.argv[1]);folder=out/'shots-2g';data=json.loads((out/'2g-back-covers.json').read_text())
s=(Path(__file__).resolve().parent.parent/'data.js').read_text();tokens=json.loads(s[s.index('{'):s.rindex('}')+1])['tokens']
for id in ['spadina','hmc-report']:
 rows=[]
 for r in [r for r in data['records'] if r['id']==id]:
  strip=Image.new('RGB',(320*len(r['shots']),340),tokens['ink'])
  for j,shot in enumerate(r['shots']):
   im=Image.open(folder/shot['file']);q=r['clip'];im=im.crop((max(0,q['x']),max(0,q['y']),min(im.width,q['x']+q['width']),min(im.height,q['y']+q['height'])));im.thumbnail((320,310));strip.paste(im,(j*320+(320-im.width)//2,24));ImageDraw.Draw(strip).text((j*320+8,6),f"{r['w']} {r['from']} to {r['to']} - {shot['time']} ms",fill=tokens['paper'])
  rows.append(strip)
 result=Image.new('RGB',(rows[0].width,sum(r.height for r in rows)),tokens['ink']);y=0
 for row in rows:result.paste(row,(0,y));y+=row.height
 result.save(folder/('back-spadina.png' if id=='spadina' else 'back-hmc.png'))
