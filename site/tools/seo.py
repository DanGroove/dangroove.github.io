#!/usr/bin/env python3
# The search step: the domain tree made ready for Google and the rest. The last step before a commit on gh-pages, after
# domain.py (and takedown.py while that is in use).
#
#   python3 -I site/tools/seo.py --tree <dir> [--live <dir>] [--date YYYY-MM-DD]
#
# The site draws every word by script, and a case study or a piece opened at a # was no page of its own to a search
# engine. This step gives each one an address and a file, and puts in the files what the script draws:
# - every case study, road of Work and piece gets a page (site/seo.json names its address, title and description). It is
#   the same page as its parent, opened there; the path in the address bar follows it, and an old link's # still works;
# - the case studies' buttons and Work's cards are links to those pages, drawn and behaving as they did;
# - each file carries its page's own words and links, for readers without script. With script they never show, and the
#   page takes them out once it has drawn its own;
# - structured data (Dan, what each page is, the videos), share tags with the page's own picture (site/share/, taken by
#   share.cjs; a page without one keeps the site's), sitemap.xml with every page, picture and video;
# - the About page (site/about/) and Current projects (site/projects/), and their links in every page's header and menu;
# - Cloudflare's visitor counter on every page.
# The words come from the pages' own data, so a piece that is off the site stays out of all of this.
# Every change to a page is an exact swap with a set count, so a page that changed shape stops the run.
#
# --live is the tree that is live now (the gh-pages branch): a page whose words are the same there keeps its date in
# the sitemap. --date is today unless given.
import argparse, datetime, hashlib, html, json, os, re, shutil, sys
from xml.sax.saxutils import escape as xml

REPO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
ap = argparse.ArgumentParser()
ap.add_argument('--tree', required=True)
ap.add_argument('--live')
ap.add_argument('--date', default=datetime.date.today().isoformat())
a = ap.parse_args()
TREE = os.path.abspath(a.tree)
CFG = json.load(open(os.path.join(REPO, 'site', 'seo.json'), encoding='utf-8'))


def fail(msg): sys.exit('seo.py: ' + msg)
def at(path): return os.path.join(TREE, path)
def read(path): return open(at(path), encoding='utf-8', newline='').read()
def write(path, text):
    os.makedirs(os.path.dirname(at(path)), exist_ok=True)
    open(at(path), 'w', encoding='utf-8', newline='').write(text)
def js(value): return json.dumps(value, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
def esc(value): return html.escape(str(value), quote=True)
def raw(value): return (value.get('text') or '') if isinstance(value, dict) else (value or '')


def swap(text, old, new, where, count=1):
    """Swap an exact piece of a page, which must be there the set number of times."""
    if text.count(old) != count: fail(f'{where}: found {text.count(old)} times, not {count}: {old[:90]!r}')
    return text.replace(old, new)


def data(text, mark, where):
    """The JSON value that starts right after a mark in a page's script."""
    if text.count(mark) != 1: fail(f'{where}: {mark!r} found {text.count(mark)} times')
    return json.JSONDecoder().raw_decode(text, text.index(mark) + len(mark))[0]


if not os.path.exists(at('CNAME')): fail(f'{TREE} is not a domain tree (no CNAME)')
HOST = 'https://' + open(at('CNAME')).read().strip()
home, cases, work, kit = read('index.html'), read('case-studies/index.html'), read('work/index.html'), read('staging-kit/joins.js')
if 'site/tools/seo.py' in kit: fail('this tree has been through the search step already')

DATA, PICTURES = data(cases, 'const DATA = ', 'case studies'), data(cases, 'const PICTURES=', 'case studies')
WK, CARDS = data(work, 'window.WK_DATA=', 'Work'), set(data(work, 'window.WK_CARDS=', 'Work'))
MAP = data(home, '<script type="application/json" id="map-data">', 'journey')

# ---------- What there is to list: the open cases and Work's pieces, road by road in the page's own order ----------
CASES = [next(c for c in DATA['CASES'] if c['id'] == i) for i in DATA['ROW']]
CASES = [c for c in CASES if c.get('open') is not False]
JOBS, ROADS = WK['jobs'], WK['crafts']
PARTS = [dict(p, job=j) for j in JOBS for p in j['parts']]
# The newest first, jobs of one date in the data's order (Work's address.js).
road = {c: sorted((p for p in PARTS if p['craft'] == c), key=lambda p: p['job']['date'], reverse=True) for c in ROADS}

for kind, ids in (('cases', [c['id'] for c in CASES]), ('parts', [p['id'] for p in PARTS]), ('roads', ROADS)):
    missing = [i for i in ids if i not in CFG[kind]]
    if missing: fail(f'site/seo.json has no {kind} entry for: {", ".join(missing)}')
for kind, ids in (('cases', [c['id'] for c in CASES]), ('parts', [p['id'] for p in PARTS])):
    slugs = [CFG[kind][i]['at'] for i in ids]
    if len(set(slugs)) != len(slugs) or not all(re.fullmatch(r'[a-z0-9]+(-[a-z0-9]+)*', s) for s in slugs): fail(f'{kind}: two share an address, or one is not plain words')

case_at = {c['id']: f"/case-studies/{CFG['cases'][c['id']]['at']}/" for c in CASES}
part_at = {p['id']: f"/work/{p['craft'].lower()}/{CFG['parts'][p['id']]['at']}/" for p in PARTS}
road_at = {c: f'/work/{c.lower()}/' for c in ROADS}
# A piece whose job has a case study points search engines to the case study.
own = {p['id']: case_at[CFG['parts'][p['id']]['case']] for p in PARTS if CFG['parts'][p['id']].get('case') in case_at}

# ---------- The kit: the site sits at the domain's root, and its joins go to the new addresses ----------
kit = swap(kit, "  const ROOT = PAGE === 'journey' ? './' : '../';\n", "  const ROOT = '/';\n", 'kit')
kit = swap(kit, 'const onSite = u => u.origin === location.origin && SITE_PAGES.includes(u.pathname);',
           r'const onSite = u => u.origin === location.origin && (SITE_PAGES.includes(u.pathname) || /^\/(case-studies|work)\//.test(u.pathname));', 'kit')
line = "  const to = (page, hash = '') => ROOT + PATHS[page] + (KEEP ? '?' + KEEP : '') + hash;\n"
kit = swap(kit, line, line + f'''  // Every case study and Work piece has a page of its own (site/tools/seo.py).
  const CASE_AT = {js({i: u[1:] for i, u in case_at.items()})}, PART_AT = {js({i: u[1:] for i, u in part_at.items()})};
  const toCase = id => ROOT + (CASE_AT[id] || PATHS['case-studies']) + (KEEP ? '?' + KEEP : '');
  const toPiece = at => ROOT + (PART_AT[at.split('/')[1]] || PATHS.work) + (KEEP ? '?' + KEEP : '');
''', 'kit')
kit = swap(kit, "(t.kind === 'case' ? to('case-studies', '#' + t.id) : to('work', '#' + t.at))", "(t.kind === 'case' ? toCase(t.id) : toPiece(t.at))", 'kit')
kit = swap(kit, "go(to('case-studies', '#' + id));", 'go(toCase(id));', 'kit')
for i in re.findall(r"\bCASE\('([^']+)'\)", kit) + re.findall(r"^  const WORK_CASES = \{(.*)\};$", kit, re.M):
    for case in (re.findall(r": '([^']+)'", i) or [i]):
        if case not in case_at: fail(f'kit: a join to the case study {case}, which has no page')
for i in re.findall(r"\bWORK\('[a-z]+/([^']+)'\)", kit):
    if i not in part_at: fail(f'kit: a join to the piece {i}, which has no page')
# Current projects and About sit between Work and Contact in every header, and last in the phone's menu.
ABOUT, NOW = 'About ' + CFG['person']['name'], 'Current projects'
kit = swap(kit, "work: 'work/' };\n", "work: 'work/', projects: 'projects/', about: 'about/' };\n", 'kit')
line = "@media (max-width: 719px) { :root { --stg-g: 16px; --stg-t: 16px; --stg-m: 32px; --stg-gap: 20px; } }\n"
kit = swap(kit, line, line + """/* From a tablet to a small laptop the header has room for six words only when Current projects is just Projects. The link
   keeps its whole name for screen readers. */
@media (min-width: 720px) and (max-width: 899px) { :root { --stg-gap: 24px; } .stg-cur { display: none; } }
""", 'kit')
line = "  // The single header: marks a page's header, its mark and its list of links for the shared look (see css), names\n"
kit = swap(kit, line, f"""  // The links to Current projects and About, after the page's own link to Work.
  const nowLink = model => {{ const n = cloneLink(model, '', 'go', to('projects')); n.removeAttribute('aria-haspopup'); n.setAttribute('aria-label', {js(NOW)}); n.innerHTML = '<span class="stg-cur">Current </span>projects'; return n; }};
  const aboutLink = model => {{ const n = cloneLink(model, 'About', 'go', to('about')); n.removeAttribute('aria-haspopup'); n.setAttribute('aria-label', {js(ABOUT)}); return n; }};

""" + line, 'kit')
kit = swap(kit, 'home.after(cs, wk);', 'const now = nowLink(wk), ab = aboutLink(wk);\n        home.after(cs, wk, now, ab);', 'kit')
kit = swap(kit, 'follow(cs, wk); follow(cs, contact);', 'follow(cs, wk); follow(cs, now); follow(cs, ab); follow(cs, contact);', 'kit')
kit = swap(kit, "        n.classList.add('stg-a'); mark(n, 'go');\n      }\n", "        n.classList.add('stg-a'); mark(n, 'go');\n        if (w === 'Work') n.after(nowLink(n), aboutLink(n));\n      }\n", 'kit')
kit = swap(kit, "        const c = cloneLink(model, 'Contact', 'talk', '#');\n", "        nav.append(nowLink(model), aboutLink(model));\n        const c = cloneLink(model, 'Contact', 'talk', '#');\n", 'kit')
line = "  const UPGRADE = { journey: upgradeJourney, 'case-studies': upgradeCases, work: upgradeWork }[PAGE];\n"
kit = swap(kit, line, """  // Current projects and About have their links in their files; Contact, Menu and the button that opens the card come from here.
  const upgradeAbout = root => {
    const nav = root.querySelector('.ab-links:not([data-stg])');
    // The link to About is the last one in the file: before it is there, the header is still arriving.
    if (nav && nav.querySelector('a[href$="about/"]')) {
      const mk = root.querySelector('.ab-mark'), links = [...nav.querySelectorAll('a')];
      for (const a of [mk, ...links]) mark(a, 'go');
      const c = cloneLink(links[0], 'Contact', 'talk', '#');
      c.setAttribute('aria-haspopup', 'dialog'); c.setAttribute('role', 'button');
      nav.appendChild(c);
      unify(nav.closest('.ab-head'), mk, nav);
      mark(nav, 'nav');
    }
    // Only a real button is Let's chat: a pill can also be a link that leads off the site.
    for (const b of root.querySelectorAll('.go button.pill:not([data-stg])')) mark(b, 'talk');
  };

""" + line.replace('work: upgradeWork }', 'work: upgradeWork, projects: upgradeAbout, about: upgradeAbout }'), 'kit')
kit = swap(kit, "work: '.wk-header,.wk-header-links,button.wk-header-mark,button.wk-case-link' }[PAGE]", "work: '.wk-header,.wk-header-links,button.wk-header-mark,button.wk-case-link', projects: '.ab-head,.ab-links,.go button.pill', about: '.ab-head,.ab-links,.go button.pill' }[PAGE]", 'kit')
kit = swap(kit, "work: 'Work' };\n", "work: 'Work', projects: 'Current projects', about: 'About' };\n", 'kit')
kit = swap(kit, "${item('work', 'Work')}", "${item('work', 'Work')}${item('projects', 'Current projects')}${item('about', 'About')}", 'kit')
kit = swap(kit, "${item('work', 'Work', 2)}", "${item('work', 'Work', 2)}${item('projects', 'Current projects', 3)}${item('about', 'About', 4)}", 'kit', 2)
KIT = 'staging-kit/joins.js?v=' + hashlib.sha256(kit.encode()).hexdigest()[:10]

# ---------- The case studies: addresses in the path, links for buttons ----------
CS = 'case studies'
cases = re.sub(r'(["\'`(])media/', r'\1/case-studies/media/', cases)
cases = swap(cases, '../', '/', CS, 6)
cases = swap(cases, 'const PACKED_REVIEW=false;\n', f'''const PACKED_REVIEW=false;
// Every case study has a page of its own (site/tools/seo.py); an old link's # still opens it.
const ADDRESS={js({'base': '/case-studies/', 'title': CFG['case-studies']['title'], 'at': {i: CFG['cases'][i]['at'] for i in case_at}, 'titles': {i: CFG['cases'][i]['title'] for i in case_at}})};
const pathOf=id=>ADDRESS.base+(id?ADDRESS.at[id]+'/':''),addressOf=id=>pathOf(id)+location.search;
''', CS)
cases = swap(cases, '''const see = c => `<button type="button" class="pill a-open"${c.open===false?' aria-disabled="true"':''} aria-label="${esc(c.open===false?raw(c.title)+UI.buriedAria:UI.seeAria+raw(c.title))}">${c.open===false?copy(UI.stillBuried):esc(UI.see)+' '+ARR}</button>`;''',
             '''const see = c => c.open===false ? `<button type="button" class="pill a-open" aria-disabled="true" aria-label="${esc(raw(c.title)+UI.buriedAria)}">${copy(UI.stillBuried)}</button>` : `<a class="pill a-open" href="${esc(addressOf(c.id))}" draggable="false" aria-label="${esc(UI.seeAria+raw(c.title))}">${esc(UI.see)+' '+ARR}</a>`;''', CS)
cases = swap(cases, "b.addEventListener('click',()=>{intent();goTo(b.closest('.h-item').dataset.id);});",
             "b.addEventListener('click',e=>{if(b.href&&(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey))return;e.preventDefault();intent();goTo(b.closest('.h-item').dataset.id);});\n      if(b.href)b.addEventListener('keydown',e=>{if(e.key===' '){e.preventDefault();if(!e.repeat)b.click();}});", CS)
router = cases[cases.index('let shownId = null, pendingEntry = null;\n'):cases.index("document.addEventListener('keydown', e => { if(!e.defaultPrevented")]
if hashlib.sha256(router.encode()).hexdigest() != '85729c78e771e7bc2e67e2f9757d26fdeeeb424391408627ea63e5f810bd64b8': fail('case studies: the routing changed; read it again and set its new form here')
cases = swap(cases, router, '''let shownId = null, pendingEntry = null;
const idAt = new Map(Object.entries(ADDRESS.at).map(([id,at])=>[at,id]));
// What the address asks for: an old link's #, or the path.
function asked() {
  let id='';try{id=decodeURIComponent(location.hash.slice(1));}catch(_){}
  return id||idAt.get(location.pathname.slice(ADDRESS.base.length).split('/')[0])||'';
}
function goTo(id = '') {
  if(id&&!canOpen(id))return;
  if(!id&&shownId){
    const entry=history.state?.caseStudies;
    if(entry?.fromRow){history.go(-Math.max(1,entry.depth));return;}
    history.replaceState({...history.state,caseStudies:{id:'',fromRow:false,depth:0}},'',addressOf(''));route();return;
  }
  if(asked()!==id){const previous=history.state?.caseStudies;pendingEntry={id,fromRow:shownId===''||!!previous?.fromRow,depth:shownId===''?1:previous?.fromRow?(previous.depth||0)+1:0};history.pushState(null,'',addressOf(id));setTimeout(route);}else route();
}
function route() {
  let id=asked();if(id&&!canOpen(id))id='';
  const saved=history.state?.caseStudies,entry=pendingEntry||(saved?.id===id?saved:{id,fromRow:false,depth:0});pendingEntry=null;
  history.replaceState({...history.state,caseStudies:entry},'',addressOf(id));shownId=id;
  document.title=id?ADDRESS.titles[id]:ADDRESS.title;$('link[rel=canonical]')?.setAttribute('href',location.origin+pathOf(id));
  dig.show(id);
}
''', CS)
cases = swap(cases, "addEventListener('hashchange', route);", "addEventListener('popstate', route);", CS)
cases = swap(cases, '.then(() => { route(); dig.resize(); });', ".then(() => { route(); dig.resize(); document.getElementById('st')?.remove(); });", CS)

# ---------- Work: the same ----------
WORK = 'Work'
work = re.sub(r'''(["'`(])(media|pieces)/''', r'\1/work/\2/', work)
work = swap(work, '../', '/', WORK, 6)
address = {'base': '/work/', 'title': CFG['work']['title'], 'roads': {c: CFG['roads'][c]['title'] for c in ROADS}, 'at': {i: CFG['parts'][i]['at'] for i in part_at},
           'titles': {i: CFG['parts'][i]['title'] for i in part_at}, 'own': own, 'cases': case_at}
line = 'const W=window.WK={},D=window.WK_DATA,S=window.WK_SIZES;\n'
work = swap(work, line, line + f'''// Every road and piece has a page of its own (site/tools/seo.py); an old link's # still opens it.
W.at={js(address)};
W.pathOf=v=>W.at.base+(v.kind==='cross'?'':D.crafts[v.r].toLowerCase()+'/'+(v.kind==='piece'?W.at.at[v.part]+'/':''));
''', WORK)
line = "const el=W.el;W.button=(label,fn,cls='wk-pill')=>{const b=el('button',cls,label);b.type='button';if(fn)b.addEventListener('click',fn);return b;};\n"
work = swap(work, line, line + '''// A button that goes somewhere: a link, pressed like a button. Without fn it is followed as any link is.
W.link=(href,label,fn,cls='wk-pill')=>{const a=el('a',cls,label);a.href=href;a.draggable=false;a.style.textDecoration='none';a.style.webkitTouchCallout='none';if(fn)a.addEventListener('click',e=>{if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();fn(e);});a.addEventListener('keydown',e=>{if(e.key===' '){e.preventDefault();if(!e.repeat)a.click();}});return a;};
''', WORK)
work = swap(work, "catch{return cross();}const r=C.findIndex(", "catch{return cross();}if(!bits[0]){bits=location.pathname.slice(W.at.base.length).split('/').filter(Boolean);if(bits[1])bits[1]=partAt.get(bits[1]);}const r=C.findIndex(", WORK)
work = swap(work, 'function read(){let bits;', 'const partAt=new Map(Object.entries(W.at.at).map(([id,at])=>[at,id]));\nfunction read(){let bits;', WORK)
work = swap(work, "const url=v=>location.pathname+location.search+(v.kind==='cross'?'':'#'+C[v.r].toLowerCase()+(v.kind==='piece'?'/'+v.part:''));", 'const url=v=>W.pathOf(v)+location.search;', WORK)
work = swap(work, "function title(v){document.title=W.word('document.'+v.kind,{craft:C[v.r],title:v.part?W.part(v.part).job.title:'',label:v.part?W.part(v.part).label:''});}",
            "function title(v){document.title=v.kind==='cross'?W.at.title:v.kind==='road'?W.at.roads[C[v.r]]:W.at.titles[v.part];document.querySelector('link[rel=canonical]')?.setAttribute('href',location.origin+(v.kind==='piece'&&W.at.own[v.part]||W.pathOf(v)));}", WORK)
work = swap(work, "el('h2','wk-open-title',job.title)", "el('h1','wk-open-title',job.title)", WORK)
work = swap(work, "const b=btn(W.word('caseStudy'),()=>W.toast(W.word('caseStub')),'wk-pill wk-case-link');", "const b=W.link(W.at.cases[job.caseStudy]||'/case-studies/',W.word('caseStudy'),null,'wk-pill wk-case-link');", WORK)
work = swap(work, "const card=W.button('',()=>{if(turnMove||pendingTurn", "const card=W.link(W.pathOf({kind:'piece',r,part:p.id})+location.search,'',()=>{if(turnMove||pendingTurn", WORK)
work = swap(work, 'await W._imagesMounted(images);W._ready();}', "await W._imagesMounted(images);W._ready();document.getElementById('st')?.remove();}", WORK)

# ---------- The journey ----------
JM = 'journey'
home = swap(home, '"docTitle":' + js(MAP['COPY']['docTitle']), '"docTitle":' + js(CFG['home']['title']), JM)
# A placeholder no visitor sees, which Google had in its copy of the page.
home = swap(home, '"heroCaption":' + js(MAP['COPY']['heroCaption']), '"heroCaption":""', JM)
line = "yield* cardsBuildSteps($('cards'), goStop, false);\n"
home = swap(home, line, line + "document.getElementById('st')?.remove();\n", JM)
# The one change a visitor sees, when seo.json has it: the greeting says what Dan does and where.
if CFG['home'].get('line'):
    greeting = re.findall(r'<span class="hero-lede-more">[^<]*</span>', home)
    if len(greeting) != 1: fail(f'{JM}: the greeting changed shape')
    home = swap(home, greeting[0], f'<span class="hero-lede-more">{esc(CFG["home"]["line"])}</span>', JM)

# ---------- The words in the files ----------
CSS = '''<style>.st{display:none}a.pill,a.wk-pill{text-align:center}</style>
<noscript><style>
html,body{height:auto!important;overflow:auto!important;background:#151314!important}
.st,.hero,.hero-say,.hero-name,.hero-lede,#app,#case-studies,#wk-main,#wk-winds,.cx-h1,.w-h1{all:unset!important;display:block!important;visibility:visible!important}.hero>:not(.hero-say),.hero-say>:not(.hero-name,.hero-lede),#jm{display:none!important}
.st,.hero-say,.cx-h1,.w-h1{box-sizing:border-box!important;max-width:760px!important;margin:0 auto!important;padding:40px 20px 0!important;color:#F7F6F3!important;font:300 17px/1.55 Outfit,system-ui,sans-serif!important}
.st{padding-bottom:96px!important}.hero-name{margin-bottom:14px!important}
.st h1,.hero-name,.cx-h1,.w-h1{font-size:clamp(38px,8vw,68px)!important;font-weight:800!important;line-height:1!important;letter-spacing:-.03em!important}
.st h1{margin:28px 0 14px}.st h2{margin:44px 0 10px;font-size:27px;font-weight:800;line-height:1.15}.st h3{margin:26px 0 4px;font-size:19px;font-weight:700}
.st p,.st ul,.st ol,.st dl{margin:0 0 12px}.st li{margin:0 0 6px}.st dt{font-weight:700}.st dd{margin:0 0 8px}.st a{color:inherit;text-decoration-color:#F0484F;text-underline-offset:.2em}.st img,.st video{display:block;max-width:100%;height:auto;margin:20px 0}
</style></noscript>'''


# A link off the site opens in a new tab, as every one on the site does (Dan, 12-28).
NEW_TAB = ' target="_blank" rel="noopener"'
def link(url, words): return f'<a href="{url}"{NEW_TAB if url.startswith("http") else ""}>{esc(words)}</a>'
def p(*words): return ''.join(f'<p>{w}</p>' for w in words if w)
def ul(items): return '<ul>' + ''.join(f'<li>{i}</li>' for i in items) + '</ul>' if items else ''
def join(words):
    words = list(words)
    return words[0] if len(words) < 2 else ', '.join(words[:-1]) + ' and ' + words[-1]
def crumbs(trail): return '<nav aria-label="Breadcrumb">' + ' / '.join(link(u, n) for n, u in trail) + '</nav>'
def static(body): return f'<div class="st" id="st">{body}</div>'


def picture(src, width, height, alt):
    if not os.path.exists(at(src.lstrip('/'))): fail(f'no picture {src}')
    return {'src': src, 'w': width, 'h': height, 'alt': alt}


def img(q): return f'<img src="{q["src"]}" width="{q["w"]}" height="{q["h"]}" alt="{esc(q["alt"])}" loading="lazy" decoding="async">'


def case_pictures(c):
    """Every picture of a case study under the layer it belongs to, with the words the page gives it."""
    out = {}
    def add(layer, key, alt):
        if key and not any(q['key'] == key for qs in out.values() for q in qs):
            size = PICTURES[key]
            out.setdefault(layer, []).append(dict(picture('/case-studies/' + size['src'], size['width'], size['height'], alt), key=key))
    for item in c['final']['items']: add('final', item.get('img'), item.get('alt') or raw(c['title']))
    for s in c['layers']:
        what = s.get('what') or raw(s.get('name'))
        if s.get('img'): add(s['id'], s['img'], s.get('alt') or what)
        for q in s.get('pages') or []:
            name, key = (q[0], q[1]) if isinstance(q, list) else (q['name'], q['img'])
            add(s['id'], key, f"{raw(c.get('short')) or raw(c['title'])}: {name}")
        for t in s.get('tiles') or []: add(s['id'], t.get('img'), f"{raw(c.get('short')) or raw(c['title'])}: {raw(t.get('alt') or t.get('cap'))}")
        for k in ('a', 'b'):
            if isinstance(s.get(k), str): add(s['id'], s[k], s.get('alt' + k.upper()) or what)
    return out


def part_picture(name, part, i):
    size = WK['pictureSizes'][name]
    small = name in CARDS and max(size['w'], size['h']) <= 292
    alt = (part.get('picNames') or [None] * (i + 1))[i] or part['label'] + (f' {i + 1}' if len(part['pics']) > 1 else '')
    return picture(f"/work/media/{'card/' if small else ''}{name}.webp", size['w'], size['h'], f"{part['job']['title']}: {alt[:1].lower() + alt[1:]}")


def client(j): return WK['clients'][j['client']]['name']
def piece_name(q): return CFG['parts'][q['id']]['title'].split(' | ')[0]
def seconds(s): return f'PT{round(s)}S'


pages = []
def page(path, words, body, parent, trail=(), pictures=(), kind='WebPage', extra=(), video=None, canonical=None, about=None, items=()):
    pages.append(dict(path=path, title=words['title'], description=words['description'], body=body, parent=parent, trail=list(trail), pictures=list(pictures),
                      kind=kind, extra=list(extra), video=video, canonical=canonical or path, about=about, items=list(items)))


HOME, CASE_ROOT, WORK_ROOT = ('Danial Endrawes', '/'), ('Case studies', '/case-studies/'), ('Work', '/work/')
ui, words = DATA['ui'], WK['words']
case_list = [f"{link(case_at[c['id']], raw(c['title']))}, {esc(DATA['CLIENTS'][c['client']]['name'])}, {esc(raw(c['when']))}. {esc(raw(c['line']))}" for c in CASES]
road_list = lambda c: [f"{link(part_at[q['id']], piece_name(q))}, {esc(client(q['job']))}, {esc(q['job']['year'])}" for q in road[c]]

# The journey: the card of each stop seo.json lists.
stops = []
for s in (next(s for s in MAP['STOPS'] if s['id'] == i) for i in CFG['home']['stops']):
    c = s['copy']
    stops.append(f"<li><h3>{esc(s['name'])}</h3>{p(esc(s['role']) + ', ' + esc(s['dates'][:1].lower() + s['dates'][1:]), esc(c['headline']) + ' ' + esc(c['para']), esc(DATA['ui']['took']) + ': ' + esc(c['took']))}</li>")
page('/', CFG['home'], f'''{p(not CFG['home'].get('line') and esc(CFG['home']['lead']))}<h2>{esc(MAP['COPY']['title'])}</h2><p>{esc(MAP['COPY']['srMap'])}.</p><ol>{''.join(stops)}</ol>
<h2>{link(CASE_ROOT[1], ui['caseStudies'])}</h2>{ul(case_list)}<h2>{link(WORK_ROOT[1], words['title'])}</h2>{ul([link(road_at[c], c) + ': ' + ', '.join(link(part_at[q['id']], piece_name(q)) for q in road[c]) for c in ROADS])}
<p>{link(CFG['person']['sameAs'][0], 'Danial Endrawes on LinkedIn')}</p>''', 'home', kind='ProfilePage')

page(CASE_ROOT[1], CFG['case-studies'], f'''{crumbs([HOME])}<h2>{esc(ui['caseStudies'])}</h2><p>{esc(ui['landingLine'])}</p>{ul(case_list)}<p>{esc(ui['bedLine'])} {link(WORK_ROOT[1], words['title'])}</p>''',
     'cases', [CASE_ROOT], kind='CollectionPage', items=[(raw(c['title']), case_at[c['id']]) for c in CASES])
for c in CASES:
    pics = case_pictures(c)
    body = [crumbs([HOME, CASE_ROOT]), f"<h1>{esc(raw(c['title']))}</h1>", p(f"{esc(DATA['CLIENTS'][c['client']]['name'])}, {esc(raw(c['when']))}", esc(raw(c['line'])), esc(raw(c['final']['text'])))]
    body += [img(q) for q in pics.get('final', [])]
    for head, key in (('brief', 'brief'), ('happened', 'happened'), ('took', 'took')):
        if raw(c.get(key)): body.append(f"<h2>{esc(ui[head])}</h2>" + p(esc(raw(c[key])), esc(c[key].get('note') or '') if isinstance(c[key], dict) else ''))
    facts = [(ui[k], raw(c.get(k))) for k in ('role', 'tools', 'formats') if raw(c.get(k))]
    body.append('<dl>' + ''.join(f'<dt>{esc(k)}</dt><dd>{esc(v)}</dd>' for k, v in facts) + '</dl>')
    clip = None
    for s in c['layers']:
        body.append(f"<h2>{esc(raw(s['title']))}</h2>" + p(f"{esc(raw(s['tool']))}, {esc(raw(s['when']))}", esc(raw(s['text'])), f"{esc(ui['part'])}: {esc(raw(s['part']))}" if raw(s.get('part')) else '', esc(raw(s.get('note')))))
        body += [img(q) for q in pics.get(s['id'], [])]
        for v in s.get('clips') or []:
            if v.get('src') and clip is None: clip = {'src': f"/case-studies/media/{v['src']}.mp4", 'still': '/case-studies/' + PICTURES[CFG['cases'][c['id']].get('still', v['poster'])]['src'], 'seconds': v['len'], 'name': f"{raw(c['title'])}: {raw(s['title']).rstrip('.').lower()}", 'text': raw(s['text'])}
    body.append(f"<h2>{esc(ui['caseStudies'])}</h2>" + ul([link(case_at[o['id']], raw(o['title'])) for o in CASES if o is not c] + [link(WORK_ROOT[1], words['title'])]))
    flat = [q for qs in pics.values() for q in qs]
    page(case_at[c['id']], CFG['cases'][c['id']], ''.join(body), 'cases', [CASE_ROOT, (raw(c['title']), case_at[c['id']])], flat, video=clip,
         about={'name': raw(c['title']), 'description': raw(c['line']), 'date': re.findall(r'\d{4}', raw(c['when']))[-1], 'role': 'creator', 'genre': 'Case study'})

page(WORK_ROOT[1], CFG['work'], f"{crumbs([HOME])}<h2>{WORK_ROOT[0]}</h2><p>{esc(words['subtitle'])}</p>" + ''.join(f'<h2>{link(road_at[c], c)}</h2>{ul(road_list(c))}' for c in ROADS),
     'work', [WORK_ROOT], kind='CollectionPage', items=[(piece_name(q), part_at[q['id']]) for c in ROADS for q in road[c]])
for c in ROADS:
    page(road_at[c], CFG['roads'][c], f"{crumbs([HOME, WORK_ROOT])}<h1>{esc(c)}</h1><p>{esc(CFG['roads'][c]['description'])}</p>{ul(road_list(c))}<h2>{esc(words['title'])}</h2>{ul([link(road_at[o], o) for o in ROADS if o != c])}",
         'work', [WORK_ROOT, (c, road_at[c])], kind='CollectionPage', items=[(piece_name(q), part_at[q['id']]) for q in road[c]])
    for q in road[c]:
        j, entry = q['job'], CFG['parts'][q['id']]
        pics = [part_picture(n, q, i) for i, n in enumerate(q['pics'])]
        others = [o for o in PARTS if o['job'] is j and o['id'] != q['id']]
        apps = [WK['apps'].get(x, x) for x in q.get('apps') or []]
        body = [crumbs([HOME, WORK_ROOT, (c, road_at[c])]), f"<h1>{esc(j['title'])}</h1>", p(f"{esc(client(j))}, {esc(j['year'])}", esc(q['label']) + (f", {q['pages']} pages" if q.get('pages') else ''), esc(j['words'])),
                f"<h2>{esc(words['myPart'].capitalize())}</h2>{p(esc(j['role']))}" if j.get('role') else '', p(esc(j.get('note') or ''), 'Made with ' + esc(join(apps)) + '.' if apps else '')]
        body += [img(x) for x in pics]
        clip = None
        if q.get('clip'):
            clip = {'src': f"/work/media/{q['clip']}", 'still': pics[0]['src'], 'seconds': None, 'name': piece_name(q), 'text': entry['description'], 'published': entry.get('published')}
            body.append(f'<video controls preload="none" playsinline poster="{clip["still"]}" src="{clip["src"]}"></video>')
        if q['id'] in own: body.append(p(link(own[q['id']], words['caseStudy'])))
        if others: body.append('<h2>From the same job</h2>' + ul([link(part_at[o['id']], f"{o['label']} ({o['craft']})") for o in others]))
        body.append(f"<h2>More on the {c} road</h2>" + ul([link(part_at[o['id']], piece_name(o)) for o in road[c] if o['id'] != q['id'] and o['job'] is not j] + [link(WORK_ROOT[1], words['title'])]))
        page(part_at[q['id']], entry, ''.join(body), 'work', [WORK_ROOT, (c, road_at[c]), (piece_name(q), part_at[q['id']])], pics, video=clip, canonical=own.get(q['id']),
             about={'name': piece_name(q), 'description': j['words'], 'date': re.findall(r'\d{4}', j['date'])[-1], 'role': 'contributor' if j.get('role') or 'isn’t mine' in j['words'] or 'worked on' in j['words'] else 'creator', 'genre': c})

# About and Current projects: their words are in their own files (site/about/index.html, site/projects/index.html), which
# this step only gives a head and an address. Their pictures go to /media/.
def own_page(folder):
    at_src = os.path.join(REPO, 'site', folder)
    os.makedirs(at('media'), exist_ok=True)
    for name in sorted(os.listdir(at_src)):
        if name == 'index.html': continue
        if os.path.exists(at('media/' + name)): fail(f'two pages bring a media/{name}')
        shutil.copyfile(os.path.join(at_src, name), at('media/' + name))
    text = open(os.path.join(at_src, 'index.html'), encoding='utf-8').read()
    return text, text[text.index('<main'):text.index('</main>')]
about, about_words = own_page('about')
now, now_words = own_page('projects')
# A word that still waits for Dan is a mockup's: SITE_MOCKUP=1 lets it through for a preview, never for the live site.
if 'class="todo"' in now_words and os.environ.get('SITE_MOCKUP') != '1': fail('current projects: a placeholder is still in the page (class="todo")')
PHOTOS = [picture(f['src'], f['w'], f['h'], CFG['person']['name']) for f in CFG['person']['photos']]
page('/projects/', CFG['projects'], now_words, 'projects', [(NOW, '/projects/')], [picture(x['src'], x['w'], x['h'], x['alt']) for x in CFG['projects'].get('pictures', [])], kind='CollectionPage')
page('/about/', CFG['about'], about_words, 'about', [('About', '/about/')], PHOTOS[:1], kind='ProfilePage')
OWN = ('about', 'projects')

# ---------- Structured data ----------
ME, SITE = HOST + '/#dan', HOST + '/#website'
def person():
    q = CFG['person']
    return {'@type': 'Person', '@id': ME, 'name': q['name'], 'alternateName': q['alternateName'], 'givenName': q['givenName'], 'familyName': q['familyName'], 'url': HOST + '/', 'jobTitle': q['jobTitle'], 'description': q['description'],
            'image': [{'@type': 'ImageObject', 'url': HOST + x['src'], 'width': x['w'], 'height': x['h'], 'caption': x['alt']} for x in PHOTOS], 'mainEntityOfPage': HOST + '/about/', 'address': dict({'@type': 'PostalAddress'}, **q['area']), 'alumniOf': [{'@type': 'CollegeOrUniversity', 'name': n} for n in q['alumniOf']], 'knowsAbout': q['knowsAbout'], 'sameAs': q['sameAs']}
def website(): return {'@type': 'WebSite', '@id': SITE, 'url': HOST + '/', 'name': CFG['person']['name'], 'alternateName': [CFG['person']['alternateName'], HOST.split('//')[1]], 'inLanguage': 'en', 'publisher': {'@id': ME}}


def graph(q):
    url = HOST + q['path']
    node = {'@type': q['kind'], '@id': url + '#page', 'url': url, 'name': q['title'], 'description': q['description'], 'inLanguage': 'en', 'isPartOf': {'@id': SITE}, 'author': {'@id': ME}}
    out = [website(), person() if q['path'] in ('/', '/about/') else {'@type': 'Person', '@id': ME, 'name': CFG['person']['name'], 'jobTitle': CFG['person']['jobTitle'], 'url': HOST + '/', 'image': HOST + PHOTOS[0]['src'], 'sameAs': CFG['person']['sameAs']}, node]
    if q['kind'] == 'ProfilePage': node.update({'dateCreated': CFG['published'], 'dateModified': q['date'] + 'T00:00:00+00:00', 'mainEntity': {'@id': ME}})
    if q['pictures']: node['primaryImageOfPage'] = {'@type': 'ImageObject', 'url': HOST + q['pictures'][0]['src'], 'width': q['pictures'][0]['w'], 'height': q['pictures'][0]['h'], 'caption': q['pictures'][0]['alt']}
    if q['items']: node['mainEntity'] = {'@type': 'ItemList', 'itemListElement': [{'@type': 'ListItem', 'position': i + 1, 'name': n, 'url': HOST + u} for i, (n, u) in enumerate(q['items'])]}
    if q['about']:
        w = q['about']
        node['mainEntity'] = {'@type': 'CreativeWork', '@id': url + '#work', 'name': w['name'], 'description': w['description'], 'genre': w['genre'], 'dateCreated': w['date'], w['role']: {'@id': ME}, 'image': [HOST + x['src'] for x in q['pictures'][:6]]}
    if q['video']:
        v = q['video']
        node['video'] = {'@type': 'VideoObject', 'name': v['name'], 'description': v['text'], 'thumbnailUrl': HOST + v['still'], 'uploadDate': v.get('published') or CFG['published'], 'contentUrl': HOST + v['src']}
        if v['seconds']: node['video']['duration'] = seconds(v['seconds'])
    if len(q['trail']) > 0:
        node['breadcrumb'] = {'@id': url + '#crumbs'}
        out.append({'@type': 'BreadcrumbList', '@id': url + '#crumbs', 'itemListElement': [{'@type': 'ListItem', 'position': i + 1, 'name': n, 'item': HOST + u} for i, (n, u) in enumerate([HOME] + q['trail'])]})
    return {'@context': 'https://schema.org', '@graph': out}


def mp4_seconds(path):
    """A clip's length, from its movie header."""
    b = open(at(path.lstrip('/')), 'rb').read()
    i = b.find(b'mvhd') + 4
    if i < 4: fail(f'{path}: no movie header')
    scale, long = (b[i + 20:i + 24], b[i + 24:i + 32]) if b[i] else (b[i + 12:i + 16], b[i + 16:i + 20])
    return int.from_bytes(long, 'big') / int.from_bytes(scale, 'big')


# ---------- The date each page last changed: its own words, against the live tree's ----------
def words_of(q): return hashlib.sha256(json.dumps([q['title'], q['description'], q['body'].replace(NEW_TAB, '')], ensure_ascii=False).encode()).hexdigest()[:16]
old = {}
if a.live and os.path.exists(os.path.join(a.live, 'sitemap.xml')):
    was = open(os.path.join(a.live, 'sitemap.xml'), encoding='utf-8').read()
    for loc, date in re.findall(r'<loc>([^<]+)</loc>\s*<lastmod>([^<]+)</lastmod>', was):
        file = os.path.join(a.live, loc[len(HOST) + 1:], 'index.html')
        mark = os.path.exists(file) and re.search(r'<!-- words ([0-9a-f]{16}) -->', open(file, encoding='utf-8').read())
        if mark: old[loc[len(HOST):]] = (mark.group(1), date)
for q in pages:
    if q['video'] and not q['video']['seconds']: q['video']['seconds'] = mp4_seconds(q['video']['src'])
    was = old.get(q['path'])
    q['date'] = was[1] if was and was[0] == words_of(q) else a.date


# ---------- The files ----------
def share_name(q): return 'share/' + q['path'].strip('/').replace('/', '-') + '.jpg'
def jpeg_size(path):
    b, i = open(path, 'rb').read(), 2
    while not 0xc0 <= b[i + 1] <= 0xc2: i += 2 + int.from_bytes(b[i + 2:i + 4], 'big')
    return int.from_bytes(b[i + 7:i + 9], 'big'), int.from_bytes(b[i + 5:i + 7], 'big')


def head(text, q, where):
    """A page's head for its address: title, description, share tags, structured data."""
    end = text.index('</head>')
    top, rest = text[:end], text[end:]
    def one(pattern, value):
        nonlocal top
        top, n = re.subn(pattern, lambda m: m.group(1) + esc(value) + m.group(2), top)
        if n != 1: fail(f'{where}: {pattern} found {n} times in the head')
    url = HOST + q['path']
    one(r'(<title>)[^<]*(</title>)', q['title'])
    one(r'(<link rel="canonical" href=")[^"]*(">)', HOST + q['canonical'])
    one(r'(<meta name="description" content=")[^"]*(">)', q['description'])
    for tag, value in (('property="og:url"', url), ('property="og:title"', q['title']), ('property="og:description"', q['description']), ('name="twitter:title"', q['title']), ('name="twitter:description"', q['description'])):
        one(rf'(<meta {tag} content=")[^"]*(">)', value)
    one(r'(<meta property="og:type" content=")[^"]*(">)', 'article' if q['about'] else 'profile' if q['parent'] == 'about' else 'website')
    named = f"{q['about']['name']}, as it looks on my site." if q['about'] else PHOTOS[0]['alt'] if q['parent'] == 'about' else CFG['projects']['share'] if q['parent'] == 'projects' else ''
    if named and os.path.exists(os.path.join(REPO, 'site', share_name(q))):
        size, alt = jpeg_size(os.path.join(REPO, 'site', share_name(q))), named
        for tag, value in (('property="og:image"', f'{HOST}/{share_name(q)}'), ('property="og:image:width"', size[0]), ('property="og:image:height"', size[1]), ('property="og:image:alt"', alt), ('name="twitter:image"', f'{HOST}/{share_name(q)}'), ('name="twitter:image:alt"', alt)):
            one(rf'(<meta {tag} content=")[^"]*(">)', value)
        os.makedirs(at('share'), exist_ok=True)
        shutil.copyfile(os.path.join(REPO, 'site', share_name(q)), at(share_name(q)))
    elif named: plain.append(q['path'])
    top = re.sub(r'<script type="application/ld\+json">.*?</script>', '', top, flags=re.S)
    first = re.search(r'<script src="[^"]*staging-kit/joins\.js"[^>]*></script>', top)
    if not first: fail(f'{where}: no kit in the head')
    tag = re.sub(r'src="[^"]*"', f'src="/{KIT}"', first.group(0))
    top = top.replace(first.group(0), tag, 1)
    return top + f'<meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1"><script type="application/ld+json">{js(graph(q))}</script>\n{CSS}\n' + rest


def body(text, q, where):
    """The page's words, before the page's first script, and the counter at the end."""
    mark = f'<!-- words {words_of(q)} -->\n'
    if q['parent'] in OWN: return swap(text, '</body>', mark + CFG['counter'] + '\n</body>', where)
    # Every page's header links to Current projects and About; those links are no change to the page's own words.
    block = static(q['body'] + p(link('/projects/', NOW), link('/about/', ABOUT))) + mark
    if q['parent'] == 'home': spot = '<section class="hero is-entering is-loading" data-hero>'
    else: spot = {'cases': '<div id="app">', 'work': '<main id="wk-main">'}[q['parent']]
    if text.count(spot) != 1: fail(f'{where}: {spot} found {text.count(spot)} times')
    if q['parent'] == 'home':
        i = text.index('</section>', text.index(spot)) + len('</section>\n')
        text = text[:i] + block + text[i:]
    else:
        if q['path'] not in ('/case-studies/', '/work/'):
            # This page's one h1 is its own; the script makes the landing's.
            text = swap(text, {'cases': '<h1 class="cx-h1">You found the X.</h1>', 'work': '<h1 class="w-h1">Everything else</h1>'}[q['parent']], '', where)
        end = {'cases': '</main></div>\n', 'work': '</main>\n'}[q['parent']]
        i = text.index(end, text.index(spot)) + len(end)
        text = text[:i] + block + text[i:]
    i = text.rindex('</body>')
    return text[:i] + CFG['counter'] + '\n' + text[i:]


base, plain = {'home': home, 'cases': cases, 'work': work, 'projects': now, 'about': about}, []
for q in pages:
    file = q['path'].lstrip('/') + 'index.html'
    if q['path'] not in ('/', '/case-studies/', '/work/') and os.path.exists(at(file)): fail(f'{file} is there already')
    write(file, body(head(base[q['parent']], q, file), q, file))
write('staging-kit/joins.js', kit)
nf = swap(read('404.html'), '<a href="/work/">Work</a></nav>', '<a href="/work/">Work</a><a href="/projects/" aria-label="Current projects"><span class="cur">Current </span>projects</a><a href="/about/">About</a></nav>', '404')
nf = swap(nf, '@media (max-width: 719px) { nav { display: none; } }\n', '@media (max-width: 899px) { nav { gap: 24px; } .cur { display: none; } }\n@media (max-width: 719px) { nav { display: none; } }\n', '404')
write('404.html', nf[:nf.rindex('</body>')] + CFG['counter'] + '\n' + nf[nf.rindex('</body>'):])
for file in CFG['noindex']:
    if os.path.exists(at(file)): write(file, swap(read(file), '<meta charset="utf-8" />', '<meta charset="utf-8" />\n    <meta name="robots" content="noindex" />', file))
shutil.copyfile(os.path.join(REPO, 'site', 'favicon.ico'), at('favicon.ico'))

# ---------- The sitemap: every page that is its own, with its pictures and video ----------
rows = []
for q in pages:
    if q['canonical'] != q['path']: continue
    row = f"  <url>\n    <loc>{HOST}{q['path']}</loc>\n    <lastmod>{q['date']}</lastmod>\n"
    row += ''.join(f"    <image:image><image:loc>{HOST}{x['src']}</image:loc></image:image>\n" for x in q['pictures'])
    if q['video']:
        v = q['video']
        row += (f"    <video:video>\n      <video:thumbnail_loc>{HOST}{v['still']}</video:thumbnail_loc>\n      <video:title>{xml(v['name'])}</video:title>\n      <video:description>{xml(v['text'])}</video:description>\n"
                f"      <video:content_loc>{HOST}{v['src']}</video:content_loc>\n      <video:duration>{round(v['seconds'])}</video:duration>\n      <video:publication_date>{v.get('published') or CFG['published']}</video:publication_date>\n    </video:video>\n")
    rows.append(row + '  </url>\n')
write('sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">\n' + ''.join(rows) + '</urlset>\n')

# ---------- Checks: what the pages point to is there, and nothing starts from the wrong folder ----------
listed = {q['path'] for q in pages}
for q in pages:
    file = q['path'].lstrip('/') + 'index.html'
    text = read(file)
    for url in re.findall(r'(?:href|src|poster)="(/[^"]*)"', q['body']):
        if url not in listed and not os.path.exists(at(url.lstrip('/'))): fail(f'{file}: {url} is not in the tree')
    if len(q['title']) > 65 or not 50 <= len(q['description']) <= 160: fail(f"{file}: title {len(q['title'])}, description {len(q['description'])} characters")
    if text.count('id="st"') != (q['parent'] not in OWN) or text.count(CFG['counter']) != 1 or len(re.findall('<title>', text[:text.index('</head>')])) != 1: fail(f'{file}: not as built')
    if q['parent'] != 'home' and re.search(r'''["'`(](\.\./|media/|pieces/)''', text): fail(f'{file}: an address that starts from the page\'s folder')
    if len(text.encode()) > 2_000_000: fail(f'{file}: over the 2 MB Google reads')
for key in ('title', 'description'):
    seen = [q[key] for q in pages]
    if len(set(seen)) != len(seen): fail(f'two pages share a {key}: {[s for s in seen if seen.count(s) > 1][:2]}')

print(json.dumps({'pages': len(pages), 'in the sitemap': len(rows), 'pictures listed': sum(len(q['pictures']) for q in pages if q['canonical'] == q['path']), 'videos listed': sum(1 for q in pages if q['video'] and q['canonical'] == q['path']),
                  'kept their date': sum(q['date'] != a.date for q in pages), 'without a share picture of their own (share.cjs)': plain, 'kit': KIT, 'bytes added': sum(os.path.getsize(at(q['path'].lstrip('/') + 'index.html')) for q in pages if q['path'] not in ('/', '/case-studies/', '/work/'))}, indent=1))
