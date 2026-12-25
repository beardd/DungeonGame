// node docs/looks/old-map/make.js
// The chosen look, Old Map, on the rest of the game: every drawing, every ground, and the home,
// after-raid and new-ground screens. Still pictures only. Nothing here is wired to src/.
// DC_ART=path/to/art.js picks another drawings file (test 12 adds the barbarian, bat and trapdoor).
const fs=require('fs'),path=require('path'),here=__dirname;
const M=require('../make.js'),L=M.LOOKS.find(l=>l.id=='old-map'),INK='#2a1a12',VEL='#f8efd6';
const draw=(k,extra='')=>M.repaint((M.ART[k]||'')+extra,L.paint);
const fig=(k,vb='-24 -46 48 50',extra='')=>`<svg viewBox="${vb}" filter="url(#wob)" aria-hidden="true">${draw(k,extra)}</svg>`;

// ---- the seven grounds: a wash of colour and a mark an ink pen could make
const GROUNDS=[
 ['Flooded Caves','Heroes move a third slower','#8fbcc4','<path d="M0 6q6.500-6 13 0t13 0" fill="none" stroke="#2f6672" stroke-width=".9"/>',26,11],
 ['Crystal Halls','Traps reset twice as fast','#c9b6e0','<path d="M6 2l4 6-4 8-4-8z" fill="none" stroke="#5a3f86" stroke-width=".9"/><path d="M2 8h8" stroke="#5a3f86" stroke-width=".5"/><path d="M19 13l2.500 4-2.500 5-2.500-5z" fill="none" stroke="#5a3f86" stroke-width=".8"/>',26,24],
 ['Bone Yard','Monsters hit 40% harder','#d9d2bd','<path d="M3 4l9 5M3 9l9-5" stroke="#4a4030" stroke-width="1" stroke-linecap="round"/><circle cx="20" cy="16" r="2.800" fill="none" stroke="#4a4030" stroke-width=".9"/><path d="M19 19v1.800M21 19v1.800" stroke="#4a4030" stroke-width=".8"/>',28,24],
 ['The Furnace','Fire and imps burn 60% hotter','#e8a27c','<path d="M6 14q-4-5 0-11q4 6 0 11zM19 25q-3-4 0-9q3 5 0 9z" fill="none" stroke="#9a2f1c" stroke-width=".9"/>',26,26],
 ['The Gloom','Torches burn half again as fast','#8d8794','<circle cx="2" cy="2" r=".8" fill="#2a1a12"/><circle cx="6" cy="5" r=".7" fill="#2a1a12"/><circle cx="3" cy="8" r=".8" fill="#2a1a12"/><circle cx="8" cy="1" r=".6" fill="#2a1a12"/>',10,10],
 ['Mushroom Grotto','Poison bites 60% harder','#b9cf9a','<path d="M2 9q5-8 10 0z" fill="none" stroke="#3f5a2a" stroke-width=".9"/><path d="M6 9v5h2V9" fill="none" stroke="#3f5a2a" stroke-width=".8"/><path d="M17 21q3-5 6 0zM20 21v3" fill="none" stroke="#3f5a2a" stroke-width=".8"/>',28,26],
 ['Gold Vein','Vaults pay half again as much','#e6c878','<path d="M0 8l7-4 5 6 8-5 8 4" fill="none" stroke="#8a5a12" stroke-width="1"/><path d="M9 17l1.200 2.500 2.500 1.200-2.500 1.200-1.200 2.500-1.200-2.500-2.500-1.200 2.500-1.200z" fill="#8a5a12"/>',28,28]];
const gid=n=>'g-'+n.toLowerCase().replace(/[^a-z]+/g,'-');
const groundDefs=GROUNDS.map(([n,d,c,m,w,h])=>`<pattern id="${gid(n)}" width="${w}" height="${h}" patternUnits="userSpaceOnUse"><rect width="${w}" height="${h}" fill="${M.mix(c,'#f1e4c3',.35)}"/>${m}</pattern>`).join('');
const swatch=n=>`<svg class="sw" viewBox="0 0 60 44" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="60" height="44" fill="url(#${gid(n)})"/></svg>`;
const sharedDefs=`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${L.defs.match(/<filter id="wob"[^]*?<\/filter>/)[0]}${groundDefs}</defs></svg>`;

const heart='<svg class="h" viewBox="0 0 18 17" aria-hidden="true"><path class="heart" d="M9 16C3 11 1 8 1 5a4 4 0 0 1 8-1.500A4 4 0 0 1 17 5c0 3-2 6-8 11z"/></svg>';
const dagger='<svg class="dg" viewBox="0 0 10 24" aria-hidden="true"><path d="M5 1l2.500 13h-5z" fill="#f8efd6" stroke="#2a1a12" stroke-width="1"/><path d="M1 14h8M5 14v8" stroke="#2a1a12" stroke-width="1.600" stroke-linecap="round"/></svg>';
const CSS=`
.small{min-height:40px;padding:6px 12px;white-space:nowrap}
footer.home h2{font-size:25px}footer.home{gap:8px}
.door{display:flex;align-items:center;gap:12px;border:1.5px solid ${INK};border-radius:5px;padding:5px 12px 5px 6px;background:#f4e8cb;min-height:60px}
.door .pic{width:48px;height:48px;flex:none;border:1.5px solid ${INK};border-radius:50%;background:${VEL};display:grid;place-items:center;overflow:hidden}.door .pic svg{width:40px;height:42px;overflow:visible}
.door b{flex:1;font-family:"IM Fell English SC",serif;font-weight:400;font-size:21px}
.chip{display:inline-flex;align-items:center;gap:5px;border:1.5px solid ${INK};border-radius:99px;padding:2px 11px;font-weight:700;background:${VEL};white-space:nowrap}.chip.bad{background:#dcae52}.chip.tag{background:#dcae52;font-weight:500}
.h{width:16px;height:15px;flex:none;overflow:visible}.dg{width:9px;height:22px;flex:none}.gear{display:flex;gap:4px;width:36px;justify-content:flex-end}
.hint{font-size:15.500px;line-height:1.3;font-style:italic;border-top:1px solid ${INK};padding-top:8px}
.over{position:absolute;inset:0;z-index:3;background:#2a1a1299;display:grid;place-items:center;padding:16px}
.card{width:100%;background:#f1e4c3;border:1.5px solid ${INK};outline:1.5px solid ${INK};outline-offset:-6px;border-radius:4px;padding:22px 22px 20px;display:grid;gap:12px;box-shadow:0 10px 30px #2a1a1288}
.card h2{font-size:33px;line-height:1.02}.card p{line-height:1.35}.card .row{justify-content:space-between}
.hearts{display:flex;gap:3px}.hearts .h{width:17px;height:16px}.won{font-weight:700;font-size:21px;color:#8a5a12}
.loot{display:flex;gap:12px;align-items:center;border:1.5px solid ${INK};border-radius:5px;padding:9px 12px;background:#f4e8cb}.loot svg{width:34px;height:34px;flex:none}.loot b{display:block;font-family:"IM Fell English SC",serif;font-weight:400;font-size:19px}.loot span{font-size:15.500px;line-height:1.25;display:block}
button.wide{width:100%;font-size:19px;min-height:48px}
button.ground{display:flex;gap:12px;align-items:center;text-align:left;width:100%;padding:8px 12px 8px 8px;background:#f4e8cb}.sw{width:60px;height:44px;flex:none;border:1.5px solid ${INK};border-radius:3px}button.ground b{display:block;font-family:"IM Fell English SC",serif;font-weight:400;font-size:20px}button.ground span{display:block;font-size:15px;line-height:1.25}`;

// ---- the maze with everyone at home and nobody visiting
const atHome=(cast=[['gob',1,2,1,0]])=>{M.CAST.splice(0,M.CAST.length,...cast);M.SAY.length=0};
const door=(k,name,loss,gear,vb)=>`<div class="door"><span class="pic">${fig(k,vb)}</span><b>${name}</b><span class="chip${loss>1?' bad':''}">${heart}\u2212${loss}</span><span class="gear">${dagger.repeat(gear)}</span></div>`;
const home=()=>{atHome();return M.page(L,{title:'home',hp:'10/10',gold:'1.42K',css:CSS,alt:'Your dungeon between raids',
 footer:`<footer class="home"><div class="row"><h2>Who do you let in?</h2><button class="small">Spend all</button></div>
${door('rogue','Rogues',1,1,'-17 -40 40 42')}${door('knight','Knights',1,2,'-15 -42 40 44')}${door(M.ART.barb?'barb':'mage',M.ART.barb?'Barbarians':'Mages',2,3,'-15 -43 44 46')}
<p class="hint">Tap rock to dig, even a few spaces away. Hold a room, then drag it to move it.</p></footer>`})+sharedDefs};
const dim='<footer><div class="row"><h2>Raid 1 is over</h2><span class="won">+107</span></div></footer>';
const after=()=>{atHome();return M.page(L,{title:'after a raid',hp:'10/10',gold:'197',raid:2,css:CSS,alt:'Your dungeon after a raid',footer:dim,
 over:`<div class="over"><div class="card" role="dialog" aria-label="Raid 1 of 6 is over"><p><span class="chip tag">Raid 1 of 6 is over</span></p><h2>None reached the Core</h2>
<div class="row"><span class="hearts" role="img" aria-label="10 hearts">${heart.repeat(10)}</span><span class="won">+107</span></div><p><b>Your monsters helped themselves:</b></p>
<div class="loot"><svg viewBox="-17 -17 34 34" filter="url(#wob)" aria-hidden="true"><circle r="15" fill="#b7c79a" stroke="${INK}" stroke-width="1.500"/><path d="M-8 8L5-6l3-1-1 3L-6 10zM-5 3l4 4" fill="${VEL}" stroke="${INK}" stroke-width="1.200" stroke-linejoin="round"/></svg><div><b>Twin daggers</b><span>Grub has it, from a rogue. One blow in 5 hits for triple</span></div></div>
<button class="go wide">On to raid 2</button></div></div>`})+sharedDefs};
const ground=()=>{atHome();return M.page(L,{title:'new ground',hp:'8/10',gold:'1.21K',raid:3,css:CSS,alt:'Your dungeon before new ground opens',footer:dim.replace('Raid 1 is over','Who do you let in?').replace('+107',''),
 over:`<div class="over"><div class="card" role="dialog" aria-label="New ground"><p><span class="chip tag">New ground</span></p><h2>The Core sinks deeper</h2>
<p>Rock opens up below and the Core digs itself in. <b>Your maze stays as it is</b>, the walk gets longer, and you get 110 gold.</p><p><b>What lies down there?</b></p>
${[GROUNDS[0],GROUNDS[5]].map(([n,d])=>`<button class="ground">${swatch(n)}<span><b>${n}</b><span>${d}, if you build there</span></span></button>`).join('')}</div></div>`})+sharedDefs};

// ---- one sheet with every drawing and every ground
const sheet=()=>{const tile=(k,n,vb,extra)=>M.ART[k]?`<figure><span class="box">${fig(k,vb,extra)}</span><figcaption>${n}</figcaption></figure>`:'';
 const sec=(t,items)=>`<h2>${t}</h2><div class="grid">${items.join('')}</div>`;
 return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Dungeon Core look: Old Map, everyone and every ground</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=${L.fonts}&display=swap">
<style>*{box-sizing:border-box}body{margin:0;background:#f1e4c3;color:${INK};font:500 16px/1.3 Alegreya,Georgia,serif;font-variant-numeric:lining-nums}
main{max-width:520px;margin:0 auto;padding:18px 16px 28px}h1,h2{font-family:"IM Fell English SC",Georgia,serif;font-weight:400;margin:0}h1{font-size:30px;border-bottom:1.5px solid ${INK};padding-bottom:8px;box-shadow:0 4px 0 #f1e4c3,0 5px 0 ${INK}}h2{font-size:22px;margin:20px 0 8px}
.grid{display:grid;grid-template-columns:repeat(4,1fr);gap:10px 8px}figure{margin:0;text-align:center}figcaption{font-size:14.500px;line-height:1.15;margin-top:4px}
.box{display:grid;place-items:center;aspect-ratio:1;border:1.5px solid ${INK};border-radius:5px;background:${VEL}}.box svg{width:78%;height:78%;overflow:visible}
.gr{display:grid;gap:8px}.gr div{display:flex;gap:12px;align-items:center}.gr b{font-family:"IM Fell English SC",serif;font-weight:400;font-size:19px;display:block}.gr span span{font-size:15px}.sw{width:92px;height:46px;flex:none;border:1.5px solid ${INK};border-radius:3px}
</style></head><body>${sharedDefs}<main><h1>Old Map: everyone</h1>
${sec('Heroes',[tile('rogue','Rogue','-22 -42 46 46'),tile('knight','Knight','-20 -44 46 48'),tile('mage','Mage','-20 -48 46 50'),tile('barb','Barbarian','-20 -45 52 50'),tile('boss','Dame Aurelia','-30 -68 62 72')])}
${sec('Monsters',[tile('gob','Goblin','-26 -40 52 44'),tile('slime','Slime','-26 -36 52 42'),tile('imp','Fire Imp','-28 -50 56 54'),tile('bat','Bat','-34 -42 68 46')])}
${sec('Traps and treasure',[tile('spike','Spikes','-44 -40 88 60'),tile('poison','Poison','-44 -44 88 62'),tile('fire','Fire','-44 -46 88 62'),tile('pit','Trapdoor','-42 -50 96 66'),`<figure><span class="box"><svg viewBox="-24 -30 48 40" filter="url(#wob)">${M.repaint(M.X.vault,L.paint)}</svg></span><figcaption>Vault</figcaption></figure>`,`<figure><span class="box"><svg viewBox="-26 -26 52 52" filter="url(#wob)">${M.repaint(M.X.core,L.paint)}</svg></span><figcaption>The Core</figcaption></figure>`,`<figure><span class="box"><svg viewBox="-26 -22 52 44" filter="url(#wob)">${M.repaint(M.X.boulder,L.paint)}</svg></span><figcaption>Boulder</figcaption></figure>`])}
<h2>Grounds</h2><div class="gr">${GROUNDS.map(([n,d])=>`<div><svg class="sw" viewBox="0 0 92 46" filter="url(#wob)"><rect width="92" height="46" fill="url(#${gid(n)})"/></svg><span><b>${n}</b><span>${d}</span></span></div>`).join('')}</div></main></body></html>`};

for(const[f,html]of[['home',home()],['after-raid',after()],['new-ground',ground()],['everyone',sheet()]]){fs.writeFileSync(path.join(here,f+'.html'),html);console.log('wrote',f+'.html')}
