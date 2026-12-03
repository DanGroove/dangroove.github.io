from pathlib import Path
import json
root=Path('/home/user/dangroove.github.io/design/case-studies')
out=Path('/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out')
def read(name,default=None):
 p=out/name
 return json.loads(p.read_text()) if p.exists() else default
sizes=['1416x900','1920x1080','1366x768','412x730','390x844','768x1024']
stops=[];audit_errors=[]
for size in sizes:
 d=read(f'2j-audit-{size}-all.json',{})
 rows=[r for r in d.get('records',[]) if r['test']=='stop']
 if size in ['390x844','412x730']:
  p=read(f'2j-audit-{size}-spadina.json',{})
  if p:rows=[r for r in rows if r['id']!='spadina']+[r for r in p.get('records',[]) if r['test']=='stop']
 stops+=rows;audit_errors+=d.get('errors',[])
bed=[]
for size in ['360x640','375x600','390x844','412x730','430x932','480x800']:
 d=read(f'2j-bedrock-{size}-all.json') or read(f'2j-audit-{size}-all.json',{})
 for r in d.get('records',[]):
  if r['test']=='stop' and 'a-bed' in r.get('stage',''):bed.append(r)
frames=[];cancelled=[];frameerrors=[]
for w in [1416,412]:
 for delay in [0,1200]:
  d=read(f'2j-frames-{w}-{delay}.json',{});frames+=d.get('records',[])
  for e in d.get('errors',[]):
   if '.mp4 net::ERR_ABORTED' in e:cancelled.append(e)
   else:frameerrors.append(e)
  cancelled+=d.get('cancelledClips',[])
row=read('2j-row-matrix.json',[]);old=read('2i-row-matrix.json',[]);changes=[]
for r in row:
 b=next((v for v in old if v['w']==r['w'] and v['h']==r['h']),None)
 if b:
  a=[x['scroll'] for x in r['stops']];z=[x['scroll'] for x in b['stops']]
  if a!=z:changes.append({'w':r['w'],'h':r['h'],'before':z,'after':a})
email_names=['2j-input-1416-versions.json',*[f'2j-input-412-versions-page{i}.json' for i in range(3)],'2j-input-1416-walk.json','2j-input-412-walk.json','2j-related-input-1416.json','2j-related-input-412.json']
emails={n:{'records':len(d.get('records',[])),'failures':d.get('failures',[]),'errors':d.get('errors',[])} for n in email_names if (d:=read(n)) is not None}
books={n:read('2j-books/'+n,{}) for n in ['2f-book-turns.json','2g-back-covers.json']}
source=['data.js','src/10-content.js','src/20-widgets.js','src/30-dig.js','src/90-main.js','css/base.css','css/a.css','css/h.css','css/widgets.css']
a=(out/'2j-before/20-widgets.js').read_text();b=(root/'src/20-widgets.js').read_text();lo='  function turn(from, to, done) {';hi='  async function drain()';same=a[a.index(lo):a.index(hi)]==b[b.index(lo):b.index(hi)]
summary={
 'sourceFiles':source,'turnRendererUnchanged':same,
 'caseAudit':{'stops':len(stops),'sizes':sizes,'minimumBottomClearance':min((r['fade']-q['bottom'] for r in stops for q in r['controls']),default=None),'overflowMaximum':max((r['overflow'] for r in stops),default=0),'foreignBoxes':sum(len(r['foreign']) for r in stops),'headingsInFade':sum(len(r['headings']) for r in stops),'errors':audit_errors},
 'bedrock':{'observations':len(bed),'overflowMaximum':max((r['overflow'] for r in bed),default=0),'minimumPillHeight':min((p['height'] for r in bed for p in r['bedrock']['pills']),default=None),'maximumRightOverrun':max((p['right']-r['bedrock']['right'] for r in bed for p in r['bedrock']['pills']),default=None)},
 'finalFrames':{'opens':len(frames),'samples':sum(len(r['frames']) for r in frames),'emptyFrames':sum(r['bad'] for r in frames),'missingCoverFrames':sum(r['missing'] for r in frames),'maximumJump':max((r['jump'] for r in frames),default=0),'cancelledHoverClips':len(cancelled),'otherErrors':frameerrors},
 'coldOpen':{str(w):[r for r in read(f'2j-open-{w}x{900 if w==1416 else 730}-all.json',{}).get('records',[]) if r['test']=='open'] for w in [1416,412]},
 'row':{'sizes':len(row),'stops':sum(len(r['stops']) for r in row),'pendingFlags':sum(bool(s['flags']) and s['pending'] for r in row for s in r['stops']),'otherFlags':[{'w':r['w'],'h':r['h'],'flags':s['flags']} for r in row for s in r['stops'] if s['flags'] and not s['pending']],'errors':[e for r in row for e in r['errors']],'maximumStarError':max((abs(s['gap']-48) for r in row for s in r['stops'] if s['dug']),default=0),'maximumLineError':max((abs(s['lineError']) for r in row for s in r['stops'] if s['dug']),default=0),'stopChanges':changes},
 'quick':read('2j-quick.json'), 'pixels':read('2j-pixels.json'), 'drafts':read('2j-drafts.json'),'tabs':read('2j-tabs.json'),
 'emails':emails,'books':{n:{'records':len(d.get('records',[])),'failures':d.get('failures',[]),'errors':d.get('errors',[]),'maxRestError':max((r.get('restError',0) for r in d.get('records',[])),default=0)} for n,d in books.items()},
 'slow':{str(w):read(f'2j-slow-{w}.json') for w in [1416,412]},
 'syntax':{'scripts':len(syntax),'errors':sum(bool(x['code']) for x in syntax)} if (syntax:=read('2j-syntax.json')) else None,
 'packed':{n:(root/'dist'/n).stat().st_size for n in ['case-studies.html','preview-body.html']}}
(out/'2j-summary.json').write_text(json.dumps(summary,indent=2)+'\n')
print(json.dumps({k:v for k,v in summary.items() if k not in ['quick','pixels','drafts','tabs','coldOpen','slow']},indent=2))
