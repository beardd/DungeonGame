
const next=async()=>{await popup();if(await g.p.$('#over.show [data-a=home]'))await g.p.click('[data-a=home]');await wait(500)};
let store={};g=await open(store);await wait(800);console.log('new player |',await txt('#panel'));await g.p.click('[data-lesson]');await wait(150);console.log('lesson |',await txt('#panel'));await g.tap(23);await ready();await g.p.click('[data-let="0"]');await watch('n',{pics:false});await popup();await g.shot('n1');console.log('popup |',await txt('#over'));await next();console.log('second |',await txt('#panel'));
await g.p.click('[data-lesson]');await g.tap(24);await wait(200);await g.p.click('[data-a=x]');await ready();await g.p.click('[data-let="0"]');await watch('n',{pics:false});await next();console.log('third |',await txt('#over'));if(await g.p.$('[data-grow]'))await g.p.click('[data-grow]');await wait(1200);console.log('vault lesson |',await txt('#panel'));
await wait(3000);const q=()=>g.st(()=>JSON.stringify([__t.S.raids,__t.S.gold,__t.S.floors,__t.S.champ,__t.S.map,__t.S.doors]));const b4=await q();await g.p.reload();await wait(1600);console.log('same after a reload',b4===await q(),await info());
// a run caught in the middle by the update, on two floors with gear still unclaimed
store={'runs/u1':JSON.stringify({save:fs.readFileSync(process.env.DC_SAVES+'/two-floors.json','utf8'),notes:'x'})};g=await open(store);await wait(900);await ready();console.log('mid-run save',await info(),await rows());await g.shot('n2');await g.st(()=>{__t.cam=0});await wait(200);await g.shot('n3');
// leave and come back during a fight
await g.p.click('[data-let="0"]');await wait(2500);await wait(6000);await g.p.reload();await wait(1600);console.log('left mid-fight, back at',await info());
// small phone
await g.p.setViewportSize({width:360,height:600});await wait(500);await ready();await g.shot('n4');const sc=await g.st(()=>{const p=document.getElementById('panel');return[p.scrollHeight,p.clientHeight]});console.log('small phone: panel needs/has',sc.join('/'),await info());await g.p.click('[data-let="0"]');await wait(2500);await g.shot('n5');console.log('small phone fight',await size());
// wide screen
await g.p.setViewportSize({width:1200,height:800});await wait(700);await g.shot('n6');console.log('wide',await size(),'cam',await g.st(()=>[__t.cam,__t.max].map(Math.round).join('/')));
console.log('overflow',await g.st(()=>document.documentElement.scrollWidth-innerWidth),'errors',errs);await b.close()})().catch(e=>{console.error(String(e).slice(0,900));process.exit(1)});