from pathlib import Path
from PIL import Image, ImageDraw, ImageStat, ImageChops
import json, math
out=Path('/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out')
folder=out/'shots-2k';folder.mkdir(exist_ok=True)
a=out/'2k-books-base';b=out/'2k-books-new'
records=[]
def read(root,name):return json.loads((root/name).read_text())
def crop(root,sub,file,box):
 im=Image.open(root/sub/file).convert('RGB');x,y,w,h=[box[k] for k in ['x','y','width','height']]
 return im.crop((math.floor(x),math.floor(y),math.ceil(x+w),math.ceil(y+h)))
def board(name,sub,sa,sb,ba,bb):
 targets=[0,120,240,360,480,600,720,840,960]
 width=180;height=160;sheet=Image.new('RGB',(width*len(targets),height*2),(20,20,20));draw=ImageDraw.Draw(sheet);stats=[]
 for j,target in enumerate(targets):
  ims=[];timings=[]
  for row,(root,samples,box) in enumerate([(a,sa,ba),(b,sb,bb)]):
   sample=min(samples,key=lambda r:abs(r.get('target',r.get('time'))-target))
   im=crop(root,sub,sample['file'],box);im.thumbnail((width-4,height-28));ims.append(im)
   sheet.paste(im,(j*width+(width-im.width)//2,row*height+24));draw.text((j*width+4,row*height+4),('ff3c5f4' if row==0 else 'new')+' '+str(target)+' ms',fill=(235,235,235))
   timings.append(sample.get('actual',sample.get('time')))
  # Normalized geometry comparison; sampling times differ between real-input recordings.
  aa=ims[0].resize(ims[1].size,Image.Resampling.LANCZOS);d=ImageChops.difference(aa,ims[1]);mean=sum(ImageStat.Stat(d).mean)/3
  changed=sum(max(p)>12 for p in d.getdata());stats.append({'target':target,'actual':timings,'meanLevels':mean,'pixelsOver12':changed,'pixels':d.width*d.height})
 file=name+'-compare.png';sheet.save(folder/file)
 return {'name':name,'file':file,'beforeBox':ba,'afterBox':bb,'samples':stats}
for filename,sub in [('2f-book-turns.json','shots-2f'),('2g-back-covers.json','shots-2g')]:
 old=read(a,filename);new=read(b,filename)
 if filename.startswith('2f'):
  def view(data,r):
   label='412' if r['name'].startswith('phone') else 'hmc' if r['name'].startswith('hmc') else 'spadina'
   q=next(x['view'] for x in data['records'] if x.get('test')=='view' and x['label']==label)
   return dict(x=q['x']-4,y=q['y']-4,width=q['width']+8,height=q['height']+8)
  for r in new['records']:
   if r.get('test')!='turn':continue
   o=next(x for x in old['records'] if x.get('name')==r['name'])
   records.append(board(r['name'],sub,o['samples'],r['samples'],view(old,o),view(new,r)))
 else:
  for r in new['records']:
   o=next(x for x in old['records'] if (x['id'],x['w'],x['from'],x['to'])==(r['id'],r['w'],r['from'],r['to']))
   name=f"back-{r['id']}-{r['w']}-{r['from']}-{r['to']}"
   records.append(board(name,sub,o['shots'],r['shots'],o['clip'],r['clip']))
result={'pairs':len(records),'records':records,'note':'Normalized crops from independent real-input recordings; times are not phase-locked. Means include sampling and JPEG differences.'}
(out/'2k-book-comparison.json').write_text(json.dumps(result,indent=2)+'\n')
print(json.dumps({'pairs':len(records),'restSamples':[{'name':r['name'],'beforeAfterBoxes':[r['beforeBox'],r['afterBox']],'meanAt0':r['samples'][0]['meanLevels'],'meanAt960':r['samples'][-1]['meanLevels']} for r in records]},indent=2))
