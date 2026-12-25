// node docs/looks/make.js
// DC_ART=path/to/art.js picks another drawings file.
// Writes three standalone mock-ups of the fight screen, one per look, next to this file.
// They are pictures of one frozen moment, not the game: nothing in them is wired to src/engine.js.
// The monsters, heroes and traps are the drawings in src/art.js, repainted for each look.
const fs=require('fs'),path=require('path'),vm=require('vm'),here=__dirname;
const ART=vm.runInNewContext(fs.readFileSync(process.env.DC_ART||path.join(here,'..','..','src','art.js'),'utf8')+';ART');

// ---- colour helpers
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const hex=a=>'#'+a.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');
const mix=(a,b,t)=>{const x=rgb(a),y=rgb(b);return hex(x.map((v,i)=>v+(y[i]-v)*t))};
const lum=h=>{const[r,g,b]=rgb(h);return(.299*r+.587*g+.114*b)/255};
const sat=h=>{const c=rgb(h),mx=Math.max(...c),mn=Math.min(...c);return mx?(mx-mn)/mx:0};
const neon=h=>{let[r,g,b]=rgb(h);const mx=Math.max(r,g,b)||1,k=255/mx;r*=k;g*=k;b*=k;const mn=Math.min(r,g,b),s=sat(h)<.18?.25:.78;return hex([r,g,b].map(v=>255-(255-(mn+(v-mn)))*1+0).map(v=>v-(mn*s)*(255-v)/255))};

// ---- extra drawings shared by all three looks (same style as src/art.js: flat shapes, feet at 0,0)
const X={
 sack:'<circle cx="-11" cy="-9" r="6.500" fill="#ffcb4d"/><path d="M-14-15l3 3 3-3z" fill="#c8901a"/>',
 boulder:'<path d="M-17 13L-20-1-10-14 6-16 18-5 19 13Z" fill="#8a8794"/><path d="M-17 13L-20-1-10-14-4-1-8 13Z" fill="#6a6775"/><path d="M1-3l5 5-3 5" fill="none" stroke="#4a4755" stroke-width="2"/>',
 vault:[[-9,-2],[9,-2],[0,-9]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="10" ry="4.500" fill="#e0a01f"/><ellipse cx="${x}" cy="${y-3.5}" rx="10" ry="4.500" fill="#ffcb4d"/>`).join(''),
 core:'<path d="M0-21L17-9 17 9 0 21-17 9-17-9Z" fill="#ff5a6e"/><path d="M0-21L-17-9-17 9 0 21Z" fill="#d93a55"/><path d="M0-21L17-9 0-3-17-9Z" fill="#ff9aa5"/><ellipse cx="0" cy="6" rx="8" ry="5.500" fill="#fff3e0"/><circle cx="1.500" cy="6" r="2.800" fill="#2b1320"/>',
 gate:'<path d="M-17 0V-18Q-17-33 0-33Q17-33 17-18V0Z" fill="#b9a58c"/><path d="M-17 0V-18Q-17-33 0-33V0Z" fill="#9a8770"/><path d="M-10 0V-17Q-10-25 0-25Q10-25 10-17V0Z" fill="#4a3a4a"/><path d="M17-33v-12l12 4-12 4" fill="#e8563f"/>'};

// repaint a drawing: paint(fill,stroke) returns the attributes for that look
const repaint=(svg,paint)=>svg.replace(/<(path|rect|circle|ellipse)\b([^>]*?)\/>/g,(m,tag,a)=>{
  const f=(a.match(/\bfill="([^"]*)"/)||[])[1],s=(a.match(/\bstroke="([^"]*)"/)||[])[1];
  a=a.replace(/\s*\b(fill|stroke)="[^"]*"/g,'');return `<${tag}${a} ${paint(f&&f!='none'?f:null,s||null)}/>`});

// ---- the frozen moment: same maze and same people in every look
const CX=c=>51+48*c,CY=r=>68+48*r,W=390,SH=522;
const ROUTES=[[[3,-.5],[3,4],[1,4],[1,7],[4,7],[4,8]],[[3,2],[1,2]],[[3,3],[5,3]],[[3,4],[3,5],[5,5],[5,6]]];
const D=ROUTES.map(p=>'M'+p.map(([c,r])=>CX(c)+' '+CY(r)).join('L')).join('');
const ROOMS=[['trap',3,1,'spike'],['den',1,2,null],['den',4,3,'slime'],['vault',5,3,'vault'],['trap',2,4,'fire'],['den',1,6,'imp'],['trap',3,7,'poison']];
const ROCKS=[[5,1],[0,3],[6,5],[3,6],[6,8],[0,8],[2,9]];
const CORE=[4,8];
// who, column, row, facing (1 right, -1 left), carries a torch
const CAST=[['knight',3,1,1,1],['gob',2.05,2,1,0],['rogue',3.2,3,-1,1],['mage',1,4.75,1,1]];
const SAY=[['Stop, thief!',1.75,1.6,'shout'],['\u221224',3.75,.72,'hit']];

const rect=(c,r,s,rx,extra='')=>`<rect x="${CX(c)-s/2}" y="${CY(r)-s/2}" width="${s}" height="${s}" rx="${rx}" ${extra}/>`;
const lines=(w,col,extra='')=>`<path d="${D}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const wavy=(y,amp,seed,bottom=SH)=>{let d=`M-5 ${y}`;for(let x=0;x<=W;x+=30)d+=`Q${x+15} ${(y+amp*Math.sin(seed+x*.045)).toFixed(1)} ${x+30} ${(y+amp*.6*Math.cos(seed*2+x*.03)).toFixed(1)}`;return d+`V${bottom}H-5Z`};

const TRAP={spike:.5,fire:.52,poison:.5};
function people(L){let o='';
  for(const[t,c,r,k]of ROOMS){if(!k)continue;const s=TRAP[k]||(k=='vault'?1:.92);o+=`<g class="ch" style="--g:${L.glowOf(k)}" transform="translate(${CX(c)},${CY(r)+(TRAP[k]?12:14)}) scale(${s})">${repaint(k=='vault'?X.vault:ART[k],L.paint)}</g>`}
  o+=`<g class="ch core" style="--g:#ff5a6e" transform="translate(${CX(CORE[0])},${CY(CORE[1])})">${repaint(X.core,L.paint)}</g>`;
  for(const[k,c,r,f,torch]of CAST){if(torch)o+=L.torch(CX(c),CY(r));
    o+=`<g class="ch" style="--g:${L.glowOf(k)}" transform="translate(${CX(c)},${CY(r)+14}) scale(${f*.92},.92)">${repaint(ART[k]+(k=='rogue'?X.sack:''),L.paint)}</g>`}
  for(const[t,c,r,k]of SAY)o+=`<text class="say ${k}" x="${CX(c)}" y="${CY(r)-8}" text-anchor="middle">${t}</text>`;
  return o}
const boulders=L=>ROCKS.map(([c,r])=>`<g class="ch rock" transform="translate(${CX(c)},${CY(r)})">${repaint(X.boulder,L.paint)}</g>`).join('');
const gate=L=>`<g class="ch" transform="translate(${CX(3)},45) scale(.82)">${repaint(X.gate,L.paint)}</g>`;

// ---- the three looks
const LOOKS=[
{id:'paper-cut',name:'Paper Cut',fonts:'Fredoka:wght@500;600;700',
 glowOf:()=>'#000',
 paint:(f,s)=>(f?`fill="${f}" class="pc"`:'fill="none"')+(s?` stroke="${s}"`:''),
 torch:(x,y)=>`<circle cx="${x}" cy="${y}" r="30" fill="#ffe9a8" opacity=".16"/>`,
 defs:`<filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 .25  0 0 0 0 .15  0 0 0 0 .1  0 0 0 .55 0"/></filter>
<filter id="soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.6"/></filter>
<mask id="hole"><rect width="${W}" height="${SH}" fill="#000"/>${lines(28,'#fff')}${ROOMS.map(([t,c,r])=>rect(c,r,42,11,'fill="#fff"')).join('')}<circle cx="${CX(4)}" cy="${CY(8)}" r="27" fill="#fff"/></mask>
<mask id="solid"><rect y="-20" width="${W}" height="${SH+40}" fill="#fff"/>${lines(28,'#000')}${ROOMS.map(([t,c,r])=>rect(c,r,42,11,'fill="#000"')).join('')}<circle cx="${CX(4)}" cy="${CY(8)}" r="27" fill="#000"/></mask>`,
 scene(L){const band=(y,col,seed)=>`<path d="${wavy(y,5,seed)}" fill="${col}" style="filter:drop-shadow(0 -2px 2px rgba(50,20,10,.3))"/>`;
  const floor={den:'#7a4152',trap:'#5d566b',vault:'#7a5a22'};
  return `<rect width="${W}" height="48" fill="#cfe9e2"/><circle cx="338" cy="15" r="11" fill="#f6c453" class="pc"/><path d="M-5 40Q60 14 130 34T260 30T395 26V50H-5Z" fill="#a8cf86" class="pc"/>
${band(42,'#86b563',1)}${band(49,'#dd8d55',2)}${band(140,'#cc7347',3)}${band(236,'#b75c41',4)}${band(332,'#3f8f8f',5)}${band(424,'#337884',6)}${band(500,'#2a6274',7)}
<g mask="url(#hole)"><rect width="${W}" height="${SH}" fill="#3b2233"/>${ROOMS.map(([t,c,r])=>rect(c,r,42,11,`fill="${floor[t]}"`)).join('')}<circle cx="${CX(4)}" cy="${CY(8)}" r="27" fill="#8a2f4a"/>
<g filter="url(#soft)" transform="translate(0,5)" opacity=".75"><rect y="-20" width="${W}" height="${SH+40}" fill="#1a0a12" mask="url(#solid)"/></g></g>
${ROOMS.map(([t,c,r])=>rect(c,r,42,11,'fill="none" stroke="#f7ecd7" stroke-width="2.5" opacity=".9"')).join('')}<circle cx="${CX(4)}" cy="${CY(8)}" r="27" fill="none" stroke="#f7ecd7" stroke-width="2.500"/>
${gate(L)}${boulders(L)}${people(L)}<rect width="${W}" height="${SH}" filter="url(#grain)" opacity=".22" style="mix-blend-mode:multiply;pointer-events:none"/>`},
 css:`:root{--bg:#2a6274;--ink:#3a2320;--paper:#f7ecd7}
body{font-family:Fredoka,"Trebuchet MS",sans-serif;color:var(--ink)}
.pc{filter:drop-shadow(0 1.3px .5px rgba(45,15,10,.55))}.rock .pc{filter:drop-shadow(0 2px 1px rgba(45,15,10,.5))}
header,footer{background:var(--paper);position:relative;z-index:1}header{box-shadow:0 3px 0 #e2d0ae,0 6px 8px rgba(50,20,10,.35)}footer{box-shadow:0 -3px 0 #e2d0ae,0 -6px 8px rgba(50,20,10,.35)}
h1{font-weight:700;font-size:23px}h2{font-weight:700;font-size:27px}
button,.gold{background:#fff8ea;border-radius:14px;box-shadow:0 3px 0 #d9c49c;font-weight:600}
.gold{border-radius:99px}.coin{background:#f2b632;box-shadow:inset 0 0 0 3px #d9952a}
.heart{fill:#e8563f}.pips i{background:#3a232033}.pips i.d{background:#3a2320}.pips i.n{background:#fff8ea;box-shadow:0 0 0 2.5px #3a2320}.pips i.b{background:#e8563f}.pips u{background:#3a232055}
button.go{background:#2f8f86;box-shadow:0 3px 0 #1f6660;color:#fff}button.go svg{fill:#fff}
button.power{background:#f2b632;box-shadow:0 3px 0 #c98d1d}
.say{font-family:Fredoka,sans-serif;font-weight:700;font-size:14px;paint-order:stroke;stroke:#3a2320;stroke-width:4px;stroke-linejoin:round;fill:#fff8ea}.say.hit{fill:#ffb35c}`},

{id:'old-map',name:'Old Map',fonts:'IM+Fell+English+SC&family=IM+Fell+English:ital@0;1&family=Alegreya:wght@500;700',
 glowOf:()=>'#000',
 paint:(f,s)=>f?(lum(f)<.2?`fill="#2a1a12"`:`fill="${mix(f,'#f6ebcf',.38)}" stroke="#2a1a12" stroke-width="${lum(f)>.95?.6:1.15}" stroke-linejoin="round"`):`fill="none" stroke="${mix(s,'#2a1a12',.6)}" stroke-linecap="round"`,
 torch:(x,y)=>`<circle cx="${x}" cy="${y}" r="27" fill="#e9b44c" opacity=".2"/><circle cx="${x}" cy="${y}" r="27" fill="none" stroke="#2a1a12" stroke-width=".8" stroke-dasharray="1.5 4" opacity=".7"/>`,
 defs:`<filter id="wob" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="7"/><feDisplacementMap in="SourceGraphic" scale="3.2" xChannelSelector="R" yChannelSelector="G"/></filter>
<filter id="rag" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".06" numOctaves="2" seed="3"/><feDisplacementMap in="SourceGraphic" scale="14" xChannelSelector="R" yChannelSelector="G"/></filter>
<filter id="stain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".012" numOctaves="3" seed="11"/><feColorMatrix values="0 0 0 0 .45  0 0 0 0 .3  0 0 0 0 .12  0 0 0 1.1 -.42"/></filter>
<pattern id="hatch" width="5.5" height="5.5" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><path d="M0 2.7H5.5" stroke="#2a1a12" stroke-width=".85"/></pattern>
<pattern id="hatch2" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(-52)"><path d="M0 3.5H7" stroke="#2a1a12" stroke-width=".7"/></pattern>
<pattern id="wave" width="26" height="11" patternUnits="userSpaceOnUse"><path d="M0 6q6.500-6 13 0t13 0" fill="none" stroke="#2f6672" stroke-width=".9"/></pattern>
<pattern id="grid" width="12" height="12" patternUnits="userSpaceOnUse" x="3" y="8"><path d="M0 0H12M0 0V12" stroke="#2a1a12" stroke-width=".35" opacity=".45"/></pattern>
<mask id="halo"><g filter="url(#rag)">${lines(58,'#fff')}${ROOMS.map(([t,c,r])=>rect(c,r,68,16,'fill="#fff"')).join('')}<circle cx="${CX(4)}" cy="${CY(8)}" r="42" fill="#fff"/></g></mask>
<mask id="in"><rect width="${W}" height="${SH}" fill="#000"/>${lines(25.5,'#fff')}${ROOMS.map(([t,c,r])=>rect(c,r,40.5,5,'fill="#fff"')).join('')}<circle cx="${CX(4)}" cy="${CY(8)}" r="26" fill="#fff"/></mask>`,
 scene(L){const wash={den:'#d98a7a',trap:'#b9b3a6',vault:'#e3b44f'};
  const tuft=x=>`<path d="M${x} 44l-3-7M${x+3} 44l0-8M${x+6} 44l3-7" stroke="#2a1a12" stroke-width="1" fill="none" stroke-linecap="round"/>`;
  const tree=(x,s)=>`<g transform="translate(${x},44) scale(${s})"><path d="M0 0V-10" stroke="#2a1a12" stroke-width="1.4"/><path d="M-8-9Q-10-24 0-26Q10-24 8-9Z" fill="#b7c79a" stroke="#2a1a12" stroke-width="1.100"/></g>`;
  return `<rect width="${W}" height="${SH}" fill="#f1e4c3"/>
<path d="${wavy(332,3,2)}" fill="#8fbcc4" opacity=".42"/><path d="${wavy(332,3,2)}" fill="url(#wave)" opacity=".55"/>
<g filter="url(#wob)"><rect width="${W}" height="${SH}" fill="url(#hatch)" mask="url(#halo)" opacity=".8"/><rect width="${W}" height="${SH}" fill="url(#hatch2)" mask="url(#halo)" opacity=".45"/>
${lines(30,'#2a1a12')}${ROOMS.map(([t,c,r])=>rect(c,r,45,7,'fill="#2a1a12"')).join('')}<circle cx="${CX(4)}" cy="${CY(8)}" r="28.500" fill="#2a1a12"/>
${lines(25.5,'#f8efd6')}${ROOMS.map(([t,c,r])=>rect(c,r,40.5,5,`fill="${mix(wash[t],'#f8efd6',.5)}"`)).join('')}<circle cx="${CX(4)}" cy="${CY(8)}" r="26" fill="#f0b9a8"/>
<rect width="${W}" height="${SH}" fill="url(#grid)" mask="url(#in)"/>
<path d="M-5 45H${CX(3)-17}M${CX(3)+17} 45H395" stroke="#2a1a12" stroke-width="1.800" fill="none"/>${[18,60,98,236,300,352].map(tuft).join('')}${tree(40,.8)}${tree(268,1)}${tree(284,.7)}
${Array.from({length:12},(_,i)=>{const a=i*Math.PI/6;return `<path d="M${(CX(4)+31*Math.cos(a)).toFixed(1)} ${(CY(8)+31*Math.sin(a)).toFixed(1)}L${(CX(4)+(i%2?37:41)*Math.cos(a)).toFixed(1)} ${(CY(8)+(i%2?37:41)*Math.sin(a)).toFixed(1)}" stroke="#a8322a" stroke-width="1.4" stroke-linecap="round"/>`}).join('')}
${gate(L)}${boulders(L)}${people(L).replace(/<text[^]*$/,'')}</g>
<text class="lab" x="384" y="350" text-anchor="end">Flooded Caves</text>${(people(L).match(/<text[^]*$/)||[''])[0]}
<rect width="${W}" height="${SH}" filter="url(#stain)" opacity=".5" style="mix-blend-mode:multiply;pointer-events:none"/>`},
 css:`:root{--bg:#f1e4c3;--ink:#2a1a12;--paper:#f1e4c3}
body{font-family:Alegreya,Georgia,serif;font-weight:500;color:var(--ink);font-size:17px;font-variant-numeric:lining-nums tabular-nums}
header,footer{background:#ecdcb6;position:relative;z-index:1}header{border-bottom:1.5px solid var(--ink);box-shadow:0 4px 0 #ecdcb6,0 5px 0 var(--ink)}footer{border-top:1.5px solid var(--ink);box-shadow:0 -4px 0 #ecdcb6,0 -5px 0 var(--ink)}
h1,h2{font-family:"IM Fell English SC",Georgia,serif;font-weight:400;letter-spacing:.3px}h1{font-size:25px}h2{font-size:29px}h2 .n{font-family:Alegreya,Georgia,serif;font-weight:700;font-size:.84em}
button,.gold{background:transparent;border:1.5px solid var(--ink);border-radius:5px;font-size:17px}
.coin{background:#d9a441;box-shadow:inset 0 0 0 1.5px #2a1a12}
.heart{fill:#a8322a;stroke:#2a1a12;stroke-width:1.2}.pips i{background:transparent;box-shadow:inset 0 0 0 1.3px #2a1a12}.pips i.d{background:#2a1a12}.pips i.n{background:#f8efd6;box-shadow:0 0 0 2.5px #2a1a12}.pips i.b{background:#a8322a}.pips u{background:#2a1a12}
button.go{background:#a8322a;color:#f8efd6}button.go svg{fill:#f8efd6}
button.power{background:#dcae52}button.power b{font-family:"IM Fell English SC",serif;font-weight:400;font-size:20px}
.say{font-family:"IM Fell English",serif;font-style:italic;font-size:16px;paint-order:stroke;stroke:#f8efd6;stroke-width:4.5px;stroke-linejoin:round;fill:#2a1a12}.say.hit{fill:#a8322a;font-style:normal;font-size:17px}
.lab{font-family:"IM Fell English",serif;font-style:italic;font-size:13.500px;fill:#234f5a;paint-order:stroke;stroke:#dfe3c9;stroke-width:3px}`},

{id:'glow-cave',name:'Glow Cave',fonts:'Cinzel:wght@600;700&family=Outfit:wght@400;500;600',
 glowOf:k=>({knight:'#7fb2ff',rogue:'#5dffa0',mage:'#8f9bff',gob:'#b6ff5a',slime:'#ff7ac0',imp:'#ff7a50',spike:'#bfe9ff',fire:'#ff9a3c',poison:'#c8ff4a',vault:'#ffc94d'}[k]||'#fff'),
 paint:(f,s)=>{if(!f)return `fill="none" stroke="${neon(s)}" stroke-linecap="round"`;if(lum(f)<.2)return `fill="#f4fcff"`;const n=neon(f);return `fill="${mix(n,'#07060d',.8)}" stroke="${n}" stroke-width="1.35" stroke-linejoin="round"`},
 torch:(x,y)=>`<circle cx="${x}" cy="${y}" r="44" fill="url(#torch)"/>`,
 defs:`<radialGradient id="torch"><stop offset="0" stop-color="#ffb65c" stop-opacity=".42"/><stop offset=".55" stop-color="#ff8a3c" stop-opacity=".13"/><stop offset="1" stop-color="#ff8a3c" stop-opacity="0"/></radialGradient>
<radialGradient id="coreglow"><stop offset="0" stop-color="#ff5a8e" stop-opacity=".75"/><stop offset=".5" stop-color="#b03cff" stop-opacity=".22"/><stop offset="1" stop-color="#b03cff" stop-opacity="0"/></radialGradient>
<linearGradient id="deep" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a0818"/><stop offset=".6" stop-color="#080716"/><stop offset=".64" stop-color="#051420"/><stop offset="1" stop-color="#04101c"/></linearGradient>
<linearGradient id="night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#151040"/><stop offset="1" stop-color="#2a1a5c"/></linearGradient>
<pattern id="dots" width="12" height="12" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r=".9" fill="#2a2756"/><circle cx="8" cy="8" r=".6" fill="#1e1c44"/></pattern>
<pattern id="wave" width="30" height="14" patternUnits="userSpaceOnUse"><path d="M0 7q7.500-6 15 0t15 0" fill="none" stroke="#3fd0f0" stroke-width=".8" opacity=".22"/></pattern>
<filter id="bloom" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="3.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`,
 scene(L){const col={den:'#ff4fa3',trap:'#3ff0e0',vault:'#ffc94d'};let spores='';
  for(let i=0;i<46;i++){const x=(i*97+13)%W,y=50+(i*211+31)%(SH-56),c=['#3ff0e0','#ff4fa3','#8f7bff'][i%3];spores+=`<circle cx="${x}" cy="${y}" r="${1+(i%3)*.5}" fill="${c}" opacity="${.25+(i%4)*.12}"/>`}
  let stars='';for(let i=0;i<22;i++)stars+=`<circle cx="${(i*53+9)%W}" cy="${3+(i*17)%30}" r="${i%4?.7:1.1}" fill="#fff" opacity="${.4+(i%3)*.2}"/>`;
  return `<rect width="${W}" height="${SH}" fill="url(#deep)"/><rect y="45" width="${W}" height="${SH}" fill="url(#dots)"/><rect y="332" width="${W}" height="${SH}" fill="url(#wave)"/>
<rect width="${W}" height="45" fill="url(#night)"/>${stars}<path d="M322 10a10 10 0 1 0 9 15a8 8 0 1 1-9-15z" fill="#fff3c9" style="filter:drop-shadow(0 0 5px #fff3c9)"/>
<path d="M0 45H${W}" stroke="#8f7bff" stroke-width="1.6" style="filter:drop-shadow(0 0 4px #8f7bff)"/>
<g style="filter:blur(.4px)">${spores}</g>
<g filter="url(#bloom)">${lines(29.5,'#6a5cff')}${ROOMS.map(([t,c,r])=>rect(c,r,45,11,`fill="${col[t]}"`)).join('')}<circle cx="${CX(4)}" cy="${CY(8)}" r="28.500" fill="#ff5a8e"/></g>
${lines(26.5,'#0c0a1c')}${ROOMS.map(([t,c,r])=>rect(c,r,42,9.5,`fill="${mix(col[t],'#0c0a1c',.9)}"`)).join('')}<circle cx="${CX(4)}" cy="${CY(8)}" r="26.500" fill="#1a0a20"/>
<path d="${D}" fill="none" stroke="#6a5cff" stroke-width="1" stroke-dasharray="1 9" stroke-linecap="round" opacity=".7"/>
<circle cx="${CX(4)}" cy="${CY(8)}" r="70" fill="url(#coreglow)"/>
${gate(L)}${boulders(L)}${people(L)}`},
 css:`:root{--bg:#04101c;--ink:#ecebff;--paper:#0b0a18}
body{font-family:Outfit,"Trebuchet MS",sans-serif;color:var(--ink)}
.ch{filter:drop-shadow(0 0 1.5px var(--g)) drop-shadow(0 0 7px var(--g))}.ch.rock{filter:none;opacity:.8}.ch.core{filter:drop-shadow(0 0 8px #ff5a8e)}
header,footer{background:var(--paper);position:relative;z-index:1}header{border-bottom:1px solid #2c2960;box-shadow:0 0 18px #6a5cff55}footer{border-top:1px solid #2c2960;box-shadow:0 0 18px #6a5cff55}
h1,h2{font-family:Cinzel,Georgia,serif;font-weight:700;letter-spacing:.5px}h1{font-size:21px}h2{font-size:25px}
button,.gold{background:#14122b;border:1px solid #3a3678;border-radius:12px;font-weight:500}.gold{border-radius:99px;color:#ffd978}
.coin{background:#ffc94d;box-shadow:0 0 8px #ffc94d}
.heart{fill:#ff4f7a;filter:drop-shadow(0 0 4px #ff4f7a)}.pips i{background:#2c2960}.pips i.d{background:#8f7bff}.pips i.n{background:#fff;box-shadow:0 0 8px 2px #8f7bff}.pips i.b{background:#ff4f7a;box-shadow:0 0 6px #ff4f7a}.pips u{background:#3a3678}
button.go{background:#3ff0e0;border-color:#3ff0e0;color:#04201d;box-shadow:0 0 14px #3ff0e088}button.go svg{fill:#04201d}
button.power{background:linear-gradient(90deg,#3a2a08,#241a06);border-color:#ffc94d;color:#ffe3a0;box-shadow:0 0 12px #ffc94d44}button.power span{color:#d9c79a}
.say{font-family:Outfit,sans-serif;font-weight:600;font-size:14px;fill:#fff;paint-order:stroke;stroke:#07060d;stroke-width:4px;stroke-linejoin:round;filter:drop-shadow(0 0 5px #b6ff5a)}.say.hit{fill:#ff8f6b;filter:drop-shadow(0 0 5px #ff5a3c)}`}];

// ---- the page around the picture: same words and buttons in every look
const pips=n=>[1,2,3,4,5,6].map(i=>`<i class="${i<n?'d':i==n?'n':''}${i==6?' b':''}"></i>${i==2||i==4?'<u></u>':''}`).join('');
const page=(L,o={})=>page0(L,o).replace(/<h2>([^<]*)<\/h2>/g,(m,t)=>L.id=='old-map'?`<h2>${t.replace(/\d+/g,'<span class="n">$&</span>')}</h2>`:m);
const page0=(L,o={})=>`<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Dungeon Core look: ${L.name}${o.title?', '+o.title:''}</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=${L.fonts}&display=swap">
<style>
*{box-sizing:border-box;min-width:0}html,body{height:100%}
body{margin:0;background:var(--bg);font-size:16px;line-height:1.3;font-variant-numeric:tabular-nums;overflow:hidden}
#app{position:relative;height:100%;max-width:520px;margin:0 auto;display:grid;grid-template-rows:auto minmax(0,1fr) auto}
h1,h2,p{margin:0;line-height:1}
button{font:inherit;color:inherit;border:0;min-height:44px;padding:8px 14px;cursor:pointer}
header{padding:10px 14px 8px;display:grid;gap:8px}
.row{display:flex;align-items:center;gap:10px}.row h1,.row h2{flex:1;white-space:nowrap}
.gold{display:flex;align-items:center;gap:7px;padding:8px 13px;font-weight:600}.coin{width:15px;height:15px;border-radius:50%;flex:none}
.stat{font-weight:600;font-size:15px}.stat svg{width:18px;height:17px;flex:none;overflow:visible}
.pips{flex:1;display:flex;align-items:center;gap:6px}.pips i{width:11px;height:11px;border-radius:50%;flex:none}.pips i.b{border-radius:3px;transform:rotate(45deg);width:12px;height:12px}.pips u{width:1.5px;height:15px;flex:none}
#scene{display:block;width:100%;height:100%}
footer{padding:12px 14px 14px;display:grid;gap:10px}
button.go{width:58px;display:grid;place-items:center}button.go svg{width:18px;height:18px}
button.power{text-align:left;width:100%;padding:9px 14px}button.power b{display:block;font-size:18px}button.power span{display:block;font-size:14.5px;margin-top:2px}
${L.css}
${o.css||''}
</style></head><body>
<div id="app">
<header><div class="row"><h1>Dungeon Core</h1><span class="gold"><i class="coin"></i>${o.gold||'3.28K'}</span><button>Menu</button></div>
<div class="row stat"><svg viewBox="0 0 18 17" role="img" aria-label="Hearts"><path class="heart" d="M9 16C3 11 1 8 1 5a4 4 0 0 1 8-1.500A4 4 0 0 1 17 5c0 3-2 6-8 11z"/></svg><span>${o.hp||'7/10'}</span><span class="pips" role="img" aria-label="Raid ${o.raid||5} of 6">${pips(o.raid||5)}</span><span>Raid ${o.raid||5} of 6</span></div></header>
<svg id="scene" viewBox="0 0 ${W} ${SH}" preserveAspectRatio="xMidYMin slice" role="img" aria-label="${o.alt||'Your dungeon during a raid: a goblin chases a thief, a knight stands on spikes, a mage heads for the Core'}"><defs>${L.defs}</defs>${L.scene(L)}</svg>
${o.footer||`<footer><div class="row"><h2>Wave 3 of 3</h2><button class="go" aria-label="Pause"><svg viewBox="0 0 18 18"><rect x="3" y="2" width="4.500" height="14" rx="1"/><rect x="10.500" y="2" width="4.500" height="14" rx="1"/></svg></button><button>4\u00d7</button></div>
<button class="power"><b>Cave-in</b><span>Drop rocks on them and block the way</span></button></footer>`}${o.over||''}
</div></body></html>`;

module.exports={ART,X,LOOKS,CAST,SAY,page,repaint,mix,W,SH};
if(require.main===module)for(const L of LOOKS){fs.writeFileSync(path.join(here,L.id+'.html'),page(L));console.log('wrote',L.id+'.html')}
