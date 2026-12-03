from pathlib import Path
import subprocess,json,re
root=Path(__file__).resolve().parents[1]
out=Path('/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out')
records=[]
for f in sorted(root.rglob('*')):
 if f.suffix not in ('.js','.mjs','.cjs') or 'dist' in f.parts:continue
 p=subprocess.run(['node','--check',str(f)],capture_output=True,text=True);records.append({'file':str(f.relative_to(root)),'code':p.returncode,'error':p.stderr})
s=(root/'dist/case-studies.html').read_text()
for i,block in enumerate(re.findall(r'<script[^>]*>([\s\S]*?)</script>',s)):
 if not block.strip():continue
 f=out/f'2j-packed-block-{i}.js';f.write_text(block);p=subprocess.run(['node','--check',str(f)],capture_output=True,text=True);records.append({'file':'packed-block-'+str(i),'code':p.returncode,'error':p.stderr})
(out/'2j-syntax.json').write_text(json.dumps(records,indent=2)+'\n');print(json.dumps({'scripts':len(records),'errors':sum(bool(x['code']) for x in records)}))
raise SystemExit(any(x['code'] for x in records))
