// node docs/looks/shoot.js [folder]   Screenshots each look at phone size, next to this file. Needs Playwright.
const {chromium}=require('playwright'),path=require('path'),fs=require('fs'),here=process.argv[2]?path.resolve(process.argv[2]):__dirname;
(async()=>{const b=await chromium.launch();
  for(const f of fs.readdirSync(here).filter(f=>f.endsWith('.html'))){
    const p=await b.newPage({viewport:{width:390,height:760},deviceScaleFactor:2});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('requestfailed',r=>errs.push('failed '+r.url()));
    await p.goto('file://'+path.join(here,f));await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);
    await p.screenshot({path:path.join(here,f.replace('.html','.png')),fullPage:true});console.log(f,'errors',JSON.stringify(errs));await p.close()}
  await b.close()})();
