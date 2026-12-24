# python3 build.py  ->  dist/index.html (the page to publish) and dist/test.html (the same page with a test handle)
import re,os,subprocess,sys,tempfile
here=os.path.dirname(os.path.abspath(__file__));rd=lambda f:open(os.path.join(here,'src',f),encoding='utf8').read()
p=rd('page.html').replace('/*ENGINE*/',rd('engine.js')).replace('/*ART*/',rd('art.js'))
out=os.path.join(here,'dist');os.makedirs(out,exist_ok=True)
open(os.path.join(out,'test.html'),'w',encoding='utf8').write(p)
live=re.sub(r'/\*T\*/.*?/\*T\*/','',p);assert '__t' not in live,'the test handle leaked into the live page'
open(os.path.join(out,'index.html'),'w',encoding='utf8').write(live)
for m in re.findall(r'<script>(.*?)</script>',p,re.S):
    with tempfile.NamedTemporaryFile('w',suffix='.js',delete=False,encoding='utf8') as f: f.write(m)
    r=subprocess.run(['node','--check',f.name],capture_output=True,text=True);os.unlink(f.name)
    if r.returncode: sys.exit(r.stderr)
print('built dist/index.html',len(live),'bytes')
