// node test/run.js [first-run later-raids lures new-faces new-player touch]   (none = all). Screenshots land in test/shots.
const fs=require('fs'),path=require('path'),{spawnSync}=require('child_process'),here=__dirname,shots=path.join(here,'shots');fs.mkdirSync(shots,{recursive:true});
const all=fs.readdirSync(path.join(here,'parts')).map(f=>f.replace('.js','')),want=process.argv.slice(2).length?process.argv.slice(2):all;let bad=0;
for(const n of want){const f=path.join(here,'.'+n+'.tmp.js');fs.writeFileSync(f,fs.readFileSync(path.join(here,'head.js'),'utf8')+fs.readFileSync(path.join(here,'parts',n+'.js'),'utf8'));console.log('\n== '+n);
  const r=spawnSync('node',[f],{encoding:'utf8',timeout:300000,env:{...process.env,DC_PAGE:path.join(here,'..','dist','test.html'),DC_SHOTS:shots,DC_SAVES:path.join(here,'saves')}});fs.unlinkSync(f);
  const out=(r.stdout||'')+(r.status?(r.stderr||''):'');console.log(out.trim());const ok=r.status===0&&/errors \[\]/.test(out);if(!ok)bad++;console.log(ok?'PASSED':'FAILED')}
process.exit(bad?1:0);
