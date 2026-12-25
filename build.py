# python3 build.py  ->  dist/index.html (the page to publish), dist/test.html (the same page with a test handle)
#                      and dist/trial.html (a separate page to try a change on: own save, skips the lessons, every champion open)
import re,os,subprocess,sys,tempfile
here=os.path.dirname(os.path.abspath(__file__));rd=lambda f:open(os.path.join(here,'src',f),encoding='utf8').read()
p=rd('page.html').replace('/*ENGINE*/',rd('engine.js')).replace('/*ART*/',rd('art.js'))
out=os.path.join(here,'dist');os.makedirs(out,exist_ok=True)
open(os.path.join(out,'test.html'),'w',encoding='utf8').write(p)
live=re.sub(r'/\*T\*/.*?/\*T\*/','',p);assert '__t' not in live,'the test handle leaked into the live page'
open(os.path.join(out,'index.html'),'w',encoding='utf8').write(live)
trial=live
for old,new in [('<title>Dungeon Core prototype</title>','<title>Dungeon Core trial</title>'),("KEY='dungeon-core-run-1',KEY2='dungeon-core-maze-1'","KEY='dungeon-core-trial-1',KEY2='dungeon-core-trial-0'"),
    ('const fresh=newGame;','const fresh=(n,past,o={})=>newGame(n,past,{...o,meta:o.meta||{runs:1,wins:1,best:0}});'),('if(first)startSheet(true);','if(first||!o)startSheet();')]:
    assert trial.count(old)==1,'the trial page needs '+old; trial=trial.replace(old,new)
open(os.path.join(out,'trial.html'),'w',encoding='utf8').write(trial)
for m in re.findall(r'<script>(.*?)</script>',p,re.S):
    with tempfile.NamedTemporaryFile('w',suffix='.js',delete=False,encoding='utf8') as f: f.write(m)
    r=subprocess.run(['node','--check',f.name],capture_output=True,text=True);os.unlink(f.name)
    if r.returncode: sys.exit(r.stderr)
print('built dist/index.html',len(live),'bytes')
