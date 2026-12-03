from pathlib import Path
import json,hashlib,difflib
root=Path('/home/user/dangroove.github.io/design/case-studies');out=Path('/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out');sizes=['1416x900','1920x1080','1366x768','768x1024','412x730','390x844']
def read(name,default=None):
 p=out/name
 return json.loads(p.read_text()) if p.exists() else default
cases=[];pitpairs=[];caseFailures=[]
for size in sizes:
 d=read(f'2k-audit-{size}-all-all.json',{});stops=[r for r in d.get('records',[]) if r['test']=='stop'];refs=read(f'2k-pits-{size}-2j.json',{}).get('records',[])
 layers=[r for r in stops if r['date']];pairs=[]
 for r in layers:
  old=next((o for o in refs if o['id']==r['id'] and o['layer']==r['stage']),None)
  if old:pairs.append({'size':size,'id':r['id'],'layer':r['stage'],'before':old['height'],'after':r['pit']['height'],'native':float(r['native']),'floor':float(r['floor']),'difference':r['pit']['height']-old['height']})
 pitpairs+=pairs;caseFailures+=d.get('failures',[])+d.get('errors',[])
 cases.append({'size':size,'opening':sum(r['test']=='opening' for r in d.get('records',[])),'stops':len(stops),'surfaceEyes':[r['eye']['top']for r in stops if r['k']==1],'dateWhole':sum(r['date']['top']>=8 for r in layers),'dateMin':min((r['date']['top'] for r in layers),default=None),'fallback':[{'id':r['id'],'stage':r['stage'],'date':r['date'],'pit':r['pit']['height'],'floor':r['floor']} for r in layers if r['date']['top']<8],'bottomClearance':min((r['fade']-q['bottom'] for r in stops for q in r['own'] if r['k']<=len([s for s in stops if s['id']==r['id'] and s['date']])+2),default=None),'samePits':sum(abs(p['difference'])<=.5 for p in pairs),'shrunkPits':sum(p['difference']<-.5 for p in pairs),'tallerPits':[p for p in pairs if p['difference']>.5],'email':[r['email']|{'fade':r['fade'],'headingReference':next(s['similarEye']['top']for s in stops if s['id']==r['id'] and s['stage']=='similar')} for r in stops if r['email']],'failures':d.get('failures',[]),'errors':d.get('errors',[])})
frames=[];frameErrors=[];cancelled=[]
for w in [1416,412]:
 for delay in [0,1200]:
  d=read(f'2k-frames-{w}-{delay}.json',{});frames+=d.get('records',[]);cancelled+=d.get('cancelledClips',[])
  for e in d.get('errors',[]):
   (cancelled if '.mp4 net::ERR_ABORTED' in e else frameErrors).append(e)
books={};
for version in ['base','new']:
 books[version]={}
 for file in ['2f-book-turns.json','2g-back-covers.json']:
  d=read(f'2k-books-{version}/'+file,{})
  books[version][file]={'records':len(d.get('records',[])),'turns':sum(r.get('test')=='turn' for r in d.get('records',[])) if file.startswith('2f') else len(d.get('records',[])),'failures':d.get('failures',[]),'errors':d.get('errors',[]),'restError':max((r.get('restError',0)for r in d.get('records',[])),default=0),'blanks':sum(r.get('blank',0)for r in d.get('records',[]))}
email_names=['2k-input-1416-versions.json',*[f'2k-input-412-versions-page{i}.json'for i in range(3)],'2k-input-1416-walk.json','2k-input-412-walk.json','2k-related-input-1416.json','2k-related-input-412.json']
emails={n:{'records':len(d.get('records',[])),'failures':d.get('failures',[]),'errors':d.get('errors',[])}for n in email_names if(d:=read(n)) is not None}
caps=read('2k-captions-new.json',{});oldcaps=read('2k-captions-baseline.json',{});capCompare=[]
for w in [768,1416]:
 a=next((r for r in caps.get('records',[])if r['w']==w),None);b=next((r for r in oldcaps.get('records',[])if r['w']==w),None)
 if a and b:capCompare.append({'width':w,'identicalLines':[c['lines']for c in a['caps']]==[c['lines']for c in b['caps']]})
booksource=(root/'src/20-widgets.js').read_text();refhtml=Path('/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/crit/build-r1/case-studies.html').read_text();lo='  function turn(from, to, done) {';hi='  async function drain()';a=booksource[booksource.index(lo):booksource.index(hi)];b=refhtml[refhtml.index(lo):refhtml.index(hi)]
row=read('2k-row-matrix.json',[]);quick=read('2k-quick.json',{});data=(root/'data.js').read_text();olddata=(out/'2k-before/data.js').read_text()
oldrow=read('2j-row-matrix.json',[]);rowComparison=[]
for r in row:
 old=next((q for q in oldrow if (q['n'],q['w'],q['h'])==(r['n'],r['w'],r['h'])),None)
 if old:rowComparison.append({'size':str(r['w'])+'x'+str(r['h']),'sameStops':[(q['scroll'],q['label'])for q in r['stops']]==[(q['scroll'],q['label'])for q in old['stops']]})
summary={'bookComparison':read('2k-book-comparison.json'),'rowComparison':rowComparison,'cases':cases,'caseFailures':caseFailures,'pitPairs':pitpairs,'pitTaller': [p for p in pitpairs if p['difference']>.5],'openingReturn':read('2k-opening-return.json'),'coldOpen':{size:read(f'2k-open-{size}-all.json')for size in ['1416x900','412x730']},'gestures':{str(w):read(f'2k-settle-{w}-full-new.json')for w in[1416,412]},'held':read('2k-settle-412-hold-new.json'),'keys':read('2k-keys-new.json'),'referenceGestures':{str(w):read(f'2k-settle-{w}-full-baseline.json')for w in[1416,412]},'leave':{str(w):read(f'2k-leave-{w}.json')for w in[1416,412]},'nav':{str(w):read(f'2k-nav-{w}.json')for w in[1416,412]},'captions':caps,'captionComparison':capCompare,'books':books,'rendererIdentical':a==b,'rendererSha256':hashlib.sha256(a.encode()).hexdigest(),'frames':{'opens':len(frames),'samples':sum(len(r['frames'])for r in frames),'bad':sum(r['bad']for r in frames),'missing':sum(r['missing']for r in frames),'jump':max((r['jump']for r in frames),default=0),'cancelledClips':len(cancelled),'otherErrors':frameErrors},'slow':{str(w):read(f'2k-slow-{w}.json')for w in[1416,412]},'pixels':read('2k-pixels.json'),'row':{'sizes':len(row),'stops':sum(len(r['stops'])for r in row),'flags':sum(bool(s['flags'])and not s['pending'] for r in row for s in r['stops']),'pendingFlags':sum(bool(s['flags'])and s['pending']for r in row for s in r['stops']),'errors':[e for r in row for e in r['errors']]},'quick':{'records':len(quick.get('records',[])),'frames':sum(len(r['samples'])for r in quick.get('frames',[])),'failures':quick.get('failures',[]),'errors':quick.get('errors',[])},'emails':emails,'syntax':read('2k-syntax.json') or read('2j-syntax.json'),'check':read('2k-check.json'),'dataDiff':''.join(difflib.unified_diff(olddata.splitlines(True),data.splitlines(True))),'packed':{n:(root/'dist'/n).stat().st_size for n in ['case-studies.html','preview-body.html']}}
(out/'2k-summary.json').write_text(json.dumps(summary,indent=2)+'\n');print(json.dumps({'cases':[{k:v for k,v in r.items()if k not in['email','failures','errors']}for r in cases],'caseFlags':len(caseFailures),'pitTaller':len(summary['pitTaller']),'frames':summary['frames'],'row':summary['row'],'quick':summary['quick'],'emails':emails,'books':books,'rendererIdentical':a==b},indent=2))
