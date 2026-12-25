// Dungeon Core 11 rules: a run. One maze that grows, six raids, monsters that live in it. One currency, and every raid asks one question: who do you let in?
const CW=7,CH=12,GATE=3,SIZE=CW*CH,ROWS0=6,STRIP=3,GROW=[2,4];
const RAIDS=6,MAXHP=10;
// fo: which strip of ground a cell lies in. The first six rows are the cellar, then three rows at a time.
const col=i=>i%CW,rowOf=i=>Math.floor(i/CW),fo=i=>Math.max(0,Math.floor((rowOf(i)-ROWS0)/STRIP)+1);
const rowsOf=S=>ROWS0+STRIP*(S.floors.length-1),open=(S,i)=>i>=0&&i<rowsOf(S)*CW;
const near=i=>[i-CW,col(i)<CW-1?i+1:-1,i+CW,col(i)>0?i-1:-1].filter(j=>j>=0&&j<SIZE);
const dk=(a,b)=>a<b?a+'-'+b:b+'-'+a;
const PIECES={
  tun:{n:'Tunnel',base:7,d:'Cheap. Dead ends burn torches'},
  den:{n:'Monster Den',base:30,d:'A home for one monster. What it does depends on who lives there'},
  hall:{n:'Trap Hall',base:24,d:'Springs on everyone who walks in'},
  vault:{n:'Vault',base:30,d:'Rogues rob it instead of going for the Core. All heroes drop more gold'}};
const WHO={
  gob:{n:'Goblin',room:'den',pow:8,hp:42,at:1,d:'Hits hard. Runs out for dropped gear'},
  slime:{n:'Slime',room:'den',pow:3,hp:110,at:2,d:'Never leaves. Holds them longest'},
  imp:{n:'Fire Imp',room:'den',pow:4.6,hp:46,at:3,d:'Burns a whole room. Chases runners'},
  bat:{n:'Bat',room:'den',pow:2.6,hp:64,at:4,d:'Blows out torches. Heroes get lost sooner'},
  spike:{n:'Spikes',room:'hall',pow:17,at:1,d:'Double damage after a slime'},
  poison:{n:'Poison',room:'hall',pow:4.8,at:2,d:'Keeps hurting for 5 seconds'},
  fire:{n:'Fire',room:'hall',pow:12,at:3,d:'Triple damage after poison'},
  pit:{n:'Trapdoor',room:'hall',pow:5,at:4,d:'Drops a hero back at the way in'}};
const HEROES={
  rogue:{n:'Rogue',hp:20,dps:3.2,gold:11,sp:.38,tor:.95,weak:'Want gold. They grab it and run for the way out. Dodge traps.'},
  knight:{n:'Knight',hp:27,dps:4,gold:16,sp:.5,tor:1.05,weak:'Go straight and shove past monsters. Use traps.'},
  mage:{n:'Mage',hp:20,dps:4.8,gold:14,sp:.44,tor:3,weak:'Sense the Core and never get lost. Fight or trap them.'},
  cleric:{n:'Cleric',hp:22,dps:2.6,gold:17,sp:.46,tor:1.3,weak:'Mend everyone near them. Split them off or beat them first.'},
  barb:{n:'Barbarian',hp:30,dps:6.2,gold:18,sp:.48,tor:1.2,weak:'Smash traps and fight every monster to the end. Use monsters that hit hard.'},
  boss:{n:'Dame Aurelia',hp:80,dps:10.5,gold:260,sp:.66,tor:99,weak:'Armored, so use traps. Smashes the first one, and each kind only fools her once.'}};
const anyT=(Q,t)=>Q.S.map.some(r=>r?.t==t),next=(Q,k)=>(Q.waves[Q.wave+1]||[]).filter(x=>x==k).length;
// ok(Q): could this help in the next wave? More than 1 means it suits what is coming.
const BOONS={
  rally:{n:'War drums',d:'Monsters hit 50% harder',ok:Q=>anyT(Q,'den')&&(next(Q,'rogue')+next(Q,'mage')>next(Q,'knight')?2:.6)},
  oil:{n:'Oiled gears',d:'Traps reset twice as fast',ok:Q=>anyT(Q,'hall')&&(next(Q,'knight')+next(Q,'mage')>next(Q,'rogue')?2:.6)},
  new:{n:'Fresh paint',d:'First hits land 45% harder',ok:Q=>1},
  wake:{n:'Second wind',d:'Monsters have 60% more health',ok:Q=>anyT(Q,'den')&&(Q.kos>0?2:.4)},
  react:{n:'Chain reaction',d:'Each room in a row hits harder',ok:Q=>Q.long>1?1.5:0},
  mend:{n:'Mend the Core',d:'Get a heart back, for good',ok:Q=>Q.hearts<MAXHP-4?3:Q.hearts<MAXHP?1.2:0},
  draft:{n:'Cold draft',d:'Torches burn out twice as fast',ok:Q=>Q.lost>0||Q.low>0?1.5:.3},
  venom:{n:'Slow venom',d:'Poison never wears off',ok:Q=>Q.S.map.some(r=>r?.w=='poison')?1.2:0}};
// What heroes leave behind. Plain gear is q 1, fine gear is q 2. on: den, hall, or any room that fights.
const GEAR={
  boots:{n:'Soft boots',from:'rogue',on:'den',d:q=>`Strikes ${q>1?70:35}% faster`},
  picks:{n:'Lockpicks',from:'rogue',on:'hall',d:q=>`Resets ${q>1?'three times':'twice'} as fast`},
  cloak:{n:'Thief\u2019s cloak',from:'rogue',on:'hall',d:q=>`Rogues never see it coming${q>1?', and it hits them 50% harder':''}`},
  dagger:{n:'Twin daggers',from:'rogue',on:'any',d:q=>`One blow in ${q>1?3:5} hits for triple`},
  shield:{n:'Tower shield',from:'knight',on:'den',d:q=>`Holds heroes ${q>1?120:60}% longer, even knights`},
  plate:{n:'Plate armor',from:'knight',on:'den',d:q=>`${q>1?'Triple':'Double'} health`},
  hammer:{n:'War hammer',from:'knight',on:'den',d:q=>`Breaks armor: knights and the boss feel ${q>1?'all':'most'} of it`},
  chain:{n:'Barbed chain',from:'knight',on:'hall',d:q=>`Heroes leave tangled and slow for ${q>1?8:4} s`},
  staff:{n:'Fire staff',from:'mage',on:'den',d:q=>`Hits ${q>1?60:30}% harder, and triple after poison`},
  orb:{n:'Frost orb',from:'mage',on:'any',d:q=>`Heroes leave chilled, half speed for ${q>1?6:3} s`},
  snuff:{n:'Candle snuffer',from:'mage',on:'any',d:q=>`Takes ${q>1?5:2.5} s off every torch that passes`},
  book:{n:'Spell book',from:'mage',on:'any',d:q=>`This room and the next ones hit ${q>1?50:25}% harder`},
  bell:{n:'Holy bell',from:'cleric',on:'den',d:q=>`Heals, and wakes itself ${q>1?'fast ':''}after a knockout`},
  axe:{n:'Great axe',from:'barb',on:'den',d:q=>`Hits everyone in the room${q>1?', 30% harder':''}`},
  totem:{n:'Bone totem',from:'barb',on:'hall',d:q=>`Can\u2019t be smashed, and hits ${q>1?50:25}% harder`},
  halo:{n:'Cracked halo',from:'cleric',on:'den',d:q=>`Every ${q>1?3:6} heroes it helps beat mend a heart`}};
const gq=(r,k)=>r?.g?r.g.reduce((a,x)=>x.k==k?Math.max(a,x.q):a,0):0;
const fits=(r,k)=>!!r&&!!r.w&&(GEAR[k].on=='any'||GEAR[k].on==r.t);
// Your champion: one monster with a name, levels of its own and room for more gear.
const CHAMPS={gob:{n:'Grub',d:'A goblin. Hits hard, one hero at a time',t:['Goblin','Goblin Brute','Goblin Chief','Goblin King']},
  slime:{n:'Puddle',d:'A slime. Holds heroes longest and leaves them slow',t:['Slime','Big Slime','Great Slime','Slime Queen'],need:'Finish a run'},
  imp:{n:'Cinder',d:'An imp. Burns everyone in the room at once',t:['Imp','Fire Imp','Fiend','Fire Lord'],need:'Beat the boss'}};
const champNeed=l=>l*l*2+4*l,champTitle=c=>CHAMPS[c.w].t[c.l>=7?3:c.l>=5?2:c.l>=3?1:0];
const slots=(S,r)=>r.champ?S.champ.l>=5?3:S.champ.l>=3?2:1:1;
// Heroes who reach the Core get away, and come back.
const NAMES={rogue:['Nim','Wren','Sly Petra','Corbin'],knight:['Sir Odo','Dame Isolde','Sir Bram','Garrick'],mage:['Elowen','Old Tamsin','Fennick','Maudlin'],cleric:['Brother Pell','Sister Ode','Father Quill','Novice Ash'],barb:['Ulf','Brakka','Red Hild','Torvald']};
// The first power: rocks fall on a spot, hurt whoever is under them and block the way for a while.
// Bats take a bite out of a torch with every swoop. A barbarian jams a trap for a while. A trapdoor takes longer to reset.
const BAT=.07,JAM=6,PITWAIT=3;
const CAVE={time:4,wait:14,hit:.3,boss:.08};
// The second power: a heap of fool's gold. Heroes close enough drop everything and walk to it. Each hero falls for it
// once. The boss and thieves on the run don't: a trick that made her walk traps twice made the game far too easy.
const BAIT={time:5,wait:18,reach:4,look:.8};
// Bigger crowds of weaker heroes, further apart: waves last long enough to act in.
const CROWD=1.5,FRAIL=.75,GAP=1.6;
const HPG=1.19,DG=1.15,DEAD=1.7,PURSE=[1.4,1.7,2.1,2.5,3,3],RESET=2.2,
  HOLD={gob:2.6,slime:4.5,imp:2.6,bat:3.2},LOSTPAY=.15,WINDOW=5,CHAIN=.25,SURPRISE=1.75,FRESH=3,MEMORY=4;
// Each floor below has its own ground.
const FLOORS=[{n:'The Cellar',d:'Plain rock'},
  {n:'Flooded Caves',d:'Water slows every hero by a third',sp:1.33},
  {n:'Crystal Halls',d:'Traps reset twice as fast',reset:.5},
  {n:'Bone Yard',d:'Monsters hit 40% harder',mon:1.4},
  {n:'The Furnace',d:'Fire and imps burn 60% hotter',fire:1.6,imp:1.6},
  {n:'The Gloom',d:'Torches burn half again as fast',tor:.67},
  {n:'Mushroom Grotto',d:'Poison bites 60% harder',psn:1.6},
  {n:'Gold Vein',d:'Vaults pay half again as much',rich:1.5}];
const flAt=(S,i)=>FLOORS[S.floors?.[fo(i)]||0],holdOf=(S,w,i)=>HOLD[w]*(w=='slime'&&flAt(S,i).slime||1)*(1+.6*gq(S.map[i],'shield'));
const below=S=>{const R=rng(S.seed*31+5),a=FLOORS.map((_,k)=>k).slice(1);for(let i=a.length;i-->1;){const j=Math.floor(R()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a.filter(k=>!S.floors.includes(k)).slice(0,2)};
const LV=l=>Math.pow(1.22,l-1)*Math.pow(2,Math.floor(l/5));
const coreMul=c=>Math.pow(1.2,c-1),maxLv=c=>3*c+1;
const upCost=r=>Math.round(PIECES[r.t].base*.9*Math.pow(1.52,r.l-1));
const count=(S,t,f)=>S.map.filter((r,i)=>r?.t==t&&!r.champ&&(f==null||fo(i)==f)).length;
// every strip of ground has its own prices
const digCost=(S,t,f=0)=>t=='tun'?Math.round(6*Math.pow(1.07,Math.max(0,count(S,'tun',f)-2))):Math.round(PIECES[t].base*Math.pow(1.5,count(S,t,f)));
function rng(s){s=s>>>0||1;return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const coreAt=S=>S.map.findIndex(r=>r?.t=='core'),champAt=S=>S.map.findIndex(r=>r?.champ);
const exits=(S,i)=>near(i).filter(j=>S.map[j]&&S.doors[dk(i,j)]);
function dists(S,from){const d=Array(SIZE).fill(Infinity);if(from<0)return d;d[from]=0;const q=[from];for(const i of q)for(const j of exits(S,i))if(d[j]==Infinity){d[j]=d[i]+1;q.push(j)}return d}
function roomStat(S,i,core=S.core){const r=S.map[i];if(!r||!PIECES[r.t])return{};const m=LV(r.l),cm=coreMul(core),F=flAt(S,i),ch=r.champ?1+.2*(S.champ.l-1):1;
  if(r.t=='vault')return{cap:2+Math.floor((r.l-1)/2),bonus:.3*(1+.25*(r.l-1))*Math.pow(1.4,Math.floor(r.l/5))*(F.rich||1)};
  if(r.t=='den')return{pow:WHO[r.w].pow*m*cm*ch*(F.mon||1)*(r.w=='imp'&&F.imp||1),hp:WHO[r.w].hp*m*cm*ch*(r.champ?1.6:1)*(1+gq(r,'plate')),fed:gq(r,'bell')>0};
  if(r.t=='hall')return{pow:WHO[r.w].pow*m*cm*(r.w=='fire'&&F.fire||1)*(r.w=='poison'&&F.psn||1),reset:RESET*(r.w=='pit'?PITWAIT:1)*(F.reset||1)/(1+gq(r,'picks'))};return{}}
// each further vault adds half as much as the one before
const goldMul=S=>(1+S.map.map((r,i)=>r?.t=='vault'?roomStat(S,i).bonus:0).filter(Boolean).sort((a,b)=>b-a).reduce((a,b,k)=>a+b*Math.pow(.5,k),0));
// one torch has to last all the way down
const TORCH=10.5,torch=(k,lure)=>HEROES[k].tor*TORCH*Math.pow(1.055,lure);
const last6=S=>S.raids>=RAIDS-1,needGrow=S=>S.floors.length<=GROW.filter(g=>S.raids>=g).length;
// Three parties, one question. The further down the list, the tougher they are and the more gear they leave.
function cards(S){if(S.raids<3&&!S.old||last6(S))return[];const R=rng(S.seed*1013+S.raids*77+7),k=S.raids>2?['rogue','knight','mage','cleric','barb']:['rogue','knight','mage'];for(let i=k.length;i-->1;){const j=Math.floor(R()*(i+1));[k[i],k[j]]=[k[j],k[i]]}return[0,1,2].map(n=>({lead:(S.lead||k)[n],n,gear:n+1}))}
// How tough each party is. Scouts look at the dungeon the moment a raid is announced and pick a strength that would
// cost about AIM hearts as it stands. Whatever you build after that makes it easier. LO rises whether you build or not,
// and HI lets a strong dungeon pull ahead. REACT: practice raids never upgrade mid-wave or drop a cave-in; people do.
const LO=[1,2,4,7,10,11],HI=[12,15,20,27,34,28],AIM=[1.9,3.6,4.5],BOSSAIM=.74,LEAN=0,BOSSLV=19.8,PURR=.3,REACT=.55;
const sides=S=>{const c=cards(S);return c.length?c:[null]};
const lureFor=(S,c)=>(S.lv&&S.lv[c?c.n:0])||LO[Math.min(S.raids,RAIDS-1)],lureNow=S=>lureFor(S,cards(S)[S.card||0]);
function*scout(S0){const hp0=S0.hp,S=JSON.parse(JSON.stringify(S0)),r=Math.min(S.raids,RAIDS-1),boss=last6(S);S.hp=MAXHP;S.lead=null;const aim=AIM.map((a,n)=>Math.min(a*(S.ease?.5:(r?1:.72)+PURR*Math.min(1.4,S.gold/(90*PURSE[r]))),n>1?99:hp0*[.55,.9][n])),out=[];if(!reachable(S))return{lv:sides(S).map(()=>LO[r]),lead:null};
  const cs=sides(S);if(cs.length==3){const lo=S.ease||hp0<5?1:LO[r],span=[];for(const c of cs){const at=[];for(const l of[lo,HI[r]]){let v=0;for(let j=0;j<2;j++){v+=forecast(S,{card:c,lure:l,n:4,from:j*4,dt:1/12}).loss/2;yield}at.push(v)}span.push(at)}
    let best=99,pick=null;for(const p of[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]]){const miss=p.reduce((t,c,n)=>t+Math.max(0,span[c][0]-aim[n],aim[n]-span[c][1]),0);if(miss<best-.8){best=miss;pick=p}}S.lead=pick.map(c=>cs[c].lead)}
  for(const c of sides(S)){let a=S.ease||hp0<5?1:LO[r],b=c||boss?HI[r]:[1,3,6][r];for(let k=0;k<5&&b-a>.3;k++){const m=(a+b)/2;let v=0;for(let j=0;j<3;j++){const f=forecast(S,{card:c||undefined,lure:m,n:4,from:j*4,dt:1/12});v+=(boss?f.die:f.loss)/3;yield}if(v<(boss?BOSSAIM:c?aim[c.n]:1))a=m;else b=m}out.push((a+b)/2)}
  // partly measured party by party, partly on the whole dungeon: a dungeon with a blind spot still feels it
  if(out.length==3){const m=out.reduce((x,y)=>x+y)/3,d=Math.max(1,m*.08);out.forEach((x,n)=>out[n]=!n?x:Math.max(S.ease||hp0<5?1:LO[r],Math.min(HI[r],x*(1-LEAN)+(m+(n-1)*d)*LEAN)))}if(boss)out[0]=out[0]*.2+BOSSLV*.8;return{lv:out.map(x=>Math.round(x*10)/10),lead:S.lead}}
const setLevels=S=>{if(S.lv)return;const g=scout(S);let x;do x=g.next();while(!x.done);S.lv=x.value.lv;S.lead=x.value.lead};
const partyFor=(S,card,boss)=>party(S.seed,boss,S.raids,card,1,S.raids>2);
const CREW=[0,.7,1.4,2.1,2.8];
function party(seed,boss,raids=9,card,many=1,deep){if(boss)return[['rogue','knight','rogue','mage'],['knight','cleric','mage','rogue','knight'],['rogue','boss','cleric']];
  if(!card&&raids==0)return[['rogue','rogue'],['rogue','rogue'],['rogue','rogue','rogue']];
  if(!card&&raids==1)return[['knight'],['knight'],['knight','knight']];
  if(!card&&raids==2)return[['rogue','rogue','rogue'],['rogue','rogue','rogue'],['rogue','rogue','rogue','rogue','rogue']];
  const lead=card?card.lead:'rogue',R=rng(seed*7919+raids*101+lead.length*31),w={rogue:3,knight:1,mage:1,cleric:deep?.7:0,barb:deep?.6:0},cnt=many*CROWD;w[lead]=11;
  const pick=()=>{let x=R()*(w.rogue+w.knight+w.mage+w.cleric+w.barb);for(const k in w)if((x-=w[k])<0)return k;return'rogue'};
  return[0,1,2].map(i=>Array.from({length:Math.round((2+(i>0)+CREW[Math.min(raids,4)])*cnt)},(_,n)=>n?pick():lead))}
// Where would this hero go next? pure=true gives the plain instinct, for drawing routes.
function choose(N,h,R,pure){const{S}=N;if(h.bag!=null){const b=exits(S,h.c).sort((a,b)=>N.dg[a]-N.dg[b])[0]??-1;return b===N.block?-3:b}const all=exits(S,h.c).filter(j=>!h.vis[j]),op=N.block==null?all:all.filter(j=>j!==N.block);
  if(h.k=='boss'){const b=exits(S,h.c).sort((a,b)=>N.dc[a]-N.dc[b])[0]??-1;return b===N.block?-3:b}
  if(!op.length&&all.length)return-3;
  if(!op.length)return-2;if(op.length==1)return op[0];
  if(!pure&&(N.wander||R()<.12))return op[Math.floor(R()*op.length)];
  if(h.k=='rogue'||N.greed){let b=-1,bd=Infinity;for(const v of N.vaults)if(!h.vis[v.i]&&(!N.left||N.left[v.i]>0))for(const j of op)if(v.d[j]<v.d[h.c]&&v.d[j]<bd){bd=v.d[j];b=j}if(b>=0)return b}
  if(h.k=='rogue'){const s=h.c+(h.c-h.prev),side=op.filter(j=>j!=s);return pure?side[0]:side[Math.floor(R()*side.length)]}
  if(h.k=='knight'){const s=h.c+(h.c-h.prev);if(op.includes(s))return s}
  if(h.k=='mage'){const aim=N.core,f=j=>Math.hypot(col(j)-col(aim),rowOf(j)-rowOf(aim));const b=Math.min(...op.map(f));const o=op.filter(j=>f(j)<b+.01);return pure?o[0]:o[Math.floor(R()*o.length)]}
  return pure?op[0]:op[Math.floor(R()*op.length)]}
const isDead=(S,i)=>S.map[i]&&!['core','gate'].includes(S.map[i].t)&&exits(S,i).length==1;
const nav=S=>{const core=coreAt(S);return{dead:S.map.map((r,i)=>isDead(S,i)),S,core,dc:dists(S,core),dg:dists(S,GATE),dm:{},vaults:S.map.map((r,i)=>r?.t=='vault'?{i,d:dists(S,i)}:0).filter(Boolean)}};
function route(S,k,lure=lureNow(S),card){const q={},N=nav(S),h={k,c:GATE,prev:GATE-CW,vis:{[GATE]:1},stack:[]},path=[GATE];N.greed=q.greed;let t=torch(k,lure)*(q.tor||1);
  for(let n=0;n<320;n++){let to=choose(N,h,null,true);if(to==-2){to=h.stack.pop();if(to==null)return{path,end:'lost'}}else if(to==-1)return{path,end:'lost'};else h.stack.push(h.c);
    t-=HEROES[k].sp*(q.sp||1)*(flAt(S,h.c).sp||1)/(flAt(S,h.c).tor||1);if(S.map[to].t=='vault'&&!h.vis[to]){if(k=='rogue'){path.push(to);return{path,end:'steal'}}t-=1}if(N.dead[to]&&!h.vis[to]&&k!='boss')t-=DEAD;if(t<=0)return{path,end:'lost'};h.prev=h.c;h.c=to;h.vis[to]=1;path.push(to);if(to==N.core)return{path,end:'core'}}return{path,end:'lost'}}
// A room is a surprise where heroes have not met that kind in the last few raids. Only the few newest changes count.
const isNew=(S,i)=>{const r=S.map[i],m=S.mem?.[i]?.[r.w];return m==null||S.raids-m>=MEMORY};
const surprises=S=>S.map.map((r,i)=>r&&r.w&&isNew(S,i)?i:-1).filter(i=>i>=0).sort((a,b)=>(S.map[b].mv||0)-(S.map[a].mv||0)).slice(0,(S.relics||[]).includes('stars')?99:FRESH);
const reachable=S=>dists(S,GATE)[coreAt(S)]<Infinity;
const copy=S=>({map:S.map.map(r=>r&&{...r}),doors:S.doors,core:S.core,floors:S.floors,champ:{...S.champ},raids:S.raids});
function newRaid(S,o={}){const boss=o.boss??last6(S),card=boss?null:o.card||cards(S)[S.card||0]||null,lure=o.lure||lureFor(S,card),q={},C=copy(S);C.doors={...S.doors};
  const Q={card,q,rel:new Set(),low:0,kos:0,forks:S.map.filter((r,i)=>r&&exits(S,i).length>2).length,fresh:new Set(surprises(S)),links:0,long:0,combos:{},S:C,N:nav(C),soft:1,gm:goldMul(C),lure,boss,bank:0,cd:0,cave:null,paint:{},waves:o.waves||partyFor(S,card,boss),foes:o.foes||(S.foes||[]).slice(0,2).map(f=>({...f})),wave:-1,heroes:[],hearts:S.hp,hp0:S.hp,bait:null,bcd:0,pot:0,kills:0,breach:0,lost:0,boons:[],D:{},T:{},time:0,state:'next',R:rng(o.seed||Math.floor(Math.random()*1e9)),ev:[],id:0,steps:Array(SIZE).fill(0),marks:[],by:{},dmg:{},slain:[],away:[],halo:0,ground:[],loot:[],purse:S.gold||0,stolen:0,saved:0,fled:[],mop:0,gd:0};
  Q.N.greed=q.greed;Q.st=C.map.map((r,i)=>roomStat(C,i));Q.pack=boss?[]:packFor(S,card,Q.waves);return Q}
const packFor=(S,card,W)=>packs(W,card?.gear||1,S.seed*71+S.raids*13+(card?.n||0),(S.raids>2?.35:.1)+.15*(card?.n||0));
// what a party carries, best first: exactly what newRaid will hand out, so a card can promise it
const prizes=(S,card)=>last6(S)?[]:packFor(S,card,partyFor(S,card,false)).map(p=>p.x).sort((a,b)=>b.q-a.q);
// who carries what: a few heroes in the party have gear worth having, and it shows
function packs(W,n,seed,fine){const R=rng(seed),all=W.flatMap((w,a)=>w.map((k,b)=>[a,b,k])),used=new Set(),o=[];for(let t=0;t<60&&o.length<n&&all.length;t++){const[a,b,k]=all.splice(Math.floor(R()*all.length),1)[0],g=Object.keys(GEAR).filter(x=>GEAR[x].from==k&&!used.has(x));if(!g.length)continue;const x=g[Math.floor(R()*g.length)];used.add(x);o.push({a,b,x:{k:x,q:R()<fine?2:1}})}return o}
const denMax=(Q,i)=>Q.st[i].hp*(Q.boons.includes('wake')?1.6:1)*(Q.rel.has('grip')?1.8:1);
const monster=(Q,i)=>{const mx=denMax(Q,i);return{hp:mx,max:mx,ko:0,cd:0,c:i,to:i,t:0,st:'home',goal:null,item:null,carry:null}};
function nextWave(Q,early){Q.wave++;Q.mop=0;const b=Q.boons,f=[1,1.12,1.28][Q.wave],t=Math.pow(HPG,Q.lure-1)*Q.soft*(Q.q.hp||1)*(Q.card?FRAIL:1),dp=Math.pow(DG,Q.lure-1)*Q.soft*(Q.card?FRAIL:1);Q.N.left={};Q.S.map.forEach((r,i)=>{if(r?.t=='vault')Q.N.left[i]=Q.st[i].cap});if(b.includes('new'))Q.S.map.forEach((r,i)=>{if(r?.w&&!Q.fresh.has(i)){Q.fresh.add(i);Q.paint[i]=1}});
  Q.S.map.forEach((r,i)=>{if(r?.t=='den'&&!early)Q.D[i]=monster(Q,i)});
  Q.waves[Q.wave].forEach((k,n)=>{const H=HEROES[k],hp=H.hp*f*t*(.88+Q.R()*.24),tr=torch(k,Q.lure)*(k=='boss'?1:Q.q.tor||1);Q.heroes.push({id:++Q.id,k,hp,max:hp,dps:H.dps*dp,c:GATE,prev:GATE-CW,to:GATE,t:0,mode:'wait',wait:n*(Q.card?GAP:1),vis:{},stack:[],torch:tr,tmax:tr,psn:0,pleft:0,walk:0,kinds:[],cAt:-99,slimed:0,chill:0,met:{},seen:{},hitBy:{},mendT:0,gear:Q.pack.find(p=>p.a==Q.wave&&p.b==n)?.x||null})});
  // someone who got away before comes back tougher, in the second and third waves
  const v=Q.foes[Q.wave-1];if(v&&Q.wave){const H=HEROES[v.k],hp=H.hp*f*t*(1.7+.4*v.n),tr=torch(v.k,Q.lure)*1.4;Q.heroes.push({id:++Q.id,k:v.k,vet:v,hp,max:hp,dps:H.dps*dp*1.3,c:GATE,prev:GATE-CW,to:GATE,t:0,mode:'wait',wait:Q.waves[Q.wave].length*(Q.card?GAP:1),vis:{},stack:[],torch:tr,tmax:tr,psn:0,pleft:0,walk:0,kinds:[],cAt:-99,slimed:0,chill:0,met:{},seen:{},hitBy:{},mendT:0,gear:vetGear(Q,v)})}
  Q.state='run'}
const vetGear=(Q,v)=>{const a=Object.keys(GEAR).filter(g=>GEAR[g].from==v.k);return{k:a[(v.name||'x').length*7%a.length],q:2,by:v.name}};
// Different kinds of room hitting one hero in a row make a chain: more damage, more gold.
function chain(Q,h,w,i){if(Q.time-h.cAt>WINDOW*(Q.rel.has('grudge')?2:1))h.kinds=[];h.cAt=Q.time;if(!h.kinds.includes(w)){h.kinds.push(w);for(let b=gq(Q.S.map[i],'book');b-->0;)h.kinds.push(w+b);const n=h.kinds.length;if(n>1){Q.links++;Q.long=Math.max(Q.long,n);Q.ev.push({e:'chain',h,n})}}return 1+CHAIN*(Q.boons.includes('react')?2:1)*(h.kinds.length-1)}
const combo=(Q,h,n)=>{Q.combos[n]=(Q.combos[n]||0)+1;Q.ev.push({e:'combo',h,n})};
// what a room's blow is worth against this hero, all bonuses counted
function worth(Q,h,i,w){const g=w=='cave'?null:Q.S.map[i];let m=chain(Q,h,w,i);if(g)h.hitBy[i]=1;const dg=gq(g,'dagger');if(dg&&Q.R()<(dg>1?.34:.2)){m*=3;Q.ev.push({e:'crit',h})}if(h.sur===i)m*=Q.paint[i]?1.45:SURPRISE;if(w=='spike'&&h.slimed>Q.time){m*=2;combo(Q,h,'Pinned')}if(w=='fire'&&h.pleft>0){m*=3;combo(Q,h,'Blaze')}else if(w=='fire'&&h.slimed>Q.time&&Q.rel.has('ember')){m*=3;combo(Q,h,'Grease fire')}if(w=='gob'&&Q.rel.has('toxic')){h.psn=Math.max(h.psn,Q.st[i].pow*.35);h.pleft=Math.max(h.pleft,4)}const sf=w!='cave'&&gq(g,'staff');if(sf){m*=1+.3*sf;if(!h.kinds.includes('flame'))h.kinds.push('flame');if(h.pleft>0){m*=3;combo(Q,h,'Blaze')}}if(h.k=='boss'&&h.met[w]!=null&&h.met[w]!==i)m*=.1;const hm=gq(g,'hammer');if(hm&&h.k=='knight')m*=(hm>1?1:.7)/.22;if(hm&&h.k=='boss')m*=hm>1?8:5;const tm=gq(g,'totem');if(tm)m*=1+.25*tm;if(gq(g,'axe')>1)m*=1.3;const ck=gq(g,'cloak');if(ck&&h.k=='rogue')m*=(ck>1?1.5:1)/.22;if(h.met[w]==null)h.met[w]=i;return m}
function hurt(Q,h,d,src,room){if(h.hp<=0)return;d*=.75+Q.R()*.5;if(src=='mon'&&h.k=='knight')d*=.22;if(src=='mon'&&h.k=='boss')d*=.1;if(src=='trap'&&h.k=='rogue')d*=.22;
  const real=Math.min(d,h.hp);if(room!=null)Q.dmg[room]=(Q.dmg[room]||0)+real;h.hp-=d;Q.ev.push({e:'hit',h,d,src});if(h.hp<=0)fall(Q,h,'kill',1,src)}
function fall(Q,h,how,share,src){h.out=1;if(h.bag){Q.pot+=h.bag;Q.saved+=h.bag;Q.ev.push({e:'caught',h,g:h.bag});h.bag=0}if(h.gear)drop(Q,h);const b=Q.boons,g=HEROES[h.k].gold*PURSE[Math.min(Q.S.raids,5)]*Q.gm*share*(Q.card?1/CROWD:1)*(Q.q.gold||1)*(h.vet?2.5:1)*(how=='kill'&&Q.time-h.cAt<=WINDOW?1+.15*Math.max(0,h.kinds.length-1):1);Q.pot+=g;
  if(how=='kill'){Q.kills++;if(h.vet)Q.slain.push(h.vet);for(const i in h.hitBy){const r=Q.S.map[i];if(r?.champ)feed(Q,+i,h.k=='boss'?9:h.vet?3:1);const hl=gq(r,'halo');if(hl&&++Q.halo%(hl>1?3:6)==0&&Q.hearts<MAXHP){Q.hearts++;Q.ev.push({e:'mend',i:+i})}}}else Q.lost++;
  const s=src=='mon'?'monsters':src=='trap'||src=='mimic'?'traps':src=='cave'?'cave-ins':'dark';Q.by[h.k]=Q.by[h.k]||{};Q.by[h.k][s]=(Q.by[h.k][s]||0)+1;Q.marks.push({c:h.c,how});Q.ev.push({e:how,h,g})}
function feed(Q,i,n){const c=Q.S.champ;c.xp+=n;c.beat=(c.beat||0)+1;while(c.xp>=champNeed(c.l)){c.l++;Q.st[i]=roomStat(Q.S,i);const d=Q.D[i],mx=denMax(Q,i);if(d){d.max=mx;d.hp=mx;}Q.ev.push({e:'grow',i,l:c.l})}}
function arrive(Q,h){const i=h.c,r=Q.S.map[i];const first=!h.vis[i];h.vis[i]=1;if(first&&Q.N.dead[i]&&h.k!='boss'&&h.bag==null){h.torch-=DEAD;h.duds=(h.duds||0)+1;Q.ev.push({e:'dead',h});if(Q.rel.has('revolve')&&!h.spun)h.spin=i}Q.steps[i]++;h.walk++;h.sur=first&&Q.fresh.has(i)?i:-1;if(h.sur>=0)Q.ev.push({e:'surprise',h,i});
  if(h.bag!=null&&i==GATE){h.out=1;Q.stolen+=h.bag;const f=h.vet?{...h.vet,n:h.vet.n+1}:{k:h.k,n:1};Q.away.push(f);Q.fled.push(h.bag);Q.ev.push({e:'fled',h,g:h.bag});return}
  if(r.t=='core'&&h.bag==null){const thief=h.k=='rogue';if(!thief)h.out=1;Q.breach++;Q.hearts-=h.k=='boss'?99:1;if(h.k!='boss'&&!thief)Q.away.push(h.vet?{...h.vet,n:h.vet.n+1}:{k:h.k,n:1});Q.by[h.k]=Q.by[h.k]||{};Q.by[h.k].core=(Q.by[h.k].core||0)+1;(Q.through=Q.through||[]).push({k:h.k,walk:h.walk-1});Q.marks.push({c:h.prev,how:'breach'});Q.ev.push({e:'breach',h});if(Q.hearts<=0){Q.state='lost';return}if(thief){grab(Q,h);h.mode='stay';h.stay=.5}return}
  const sn=gq(r,'snuff');if(sn&&h.k!='boss'){h.torch-=2.5*sn;Q.ev.push({e:'snuff',h})}const ob=gq(r,'orb');if(ob)h.chill=Q.time+3*ob+.5;
  if(r.t=='hall'&&!(Q.T[i]>0)){if(h.k=='boss'&&!h.smashed&&!gq(r,'totem')){h.smashed=1;Q.T[i]=1e9;Q.ev.push({e:'smash',i})}else if(h.k=='barb'&&!gq(r,'totem')){Q.T[i]=JAM;Q.ev.push({e:'jam',i})}else{Q.T[i]=Q.st[i].reset*(Q.boons.includes('oil')?.5:1);Q.ev.push({e:'trap',i,w:r.w});const p=Q.st[i].pow*worth(Q,h,i,r.w);
    if(r.w=='poison'){h.pAt=i;h.psn=Math.max(h.psn,p*(h.k=='rogue'?.22:1));h.pleft=Q.boons.includes('venom')?99:Math.max(h.pleft,5)}else hurt(Q,h,p,'trap',i);const bc=gq(r,'chain');if(bc)h.slimed=Math.max(h.slimed,Q.time+4*bc);if(h.out)return;if(r.w=='pit'&&h.k!='boss'&&h.k!='rogue'&&h.bag==null&&!h.spun)h.spin=i;if(Q.rel.has('echo'))h.echo=i}}
  if(r.t=='den'&&!Q.D[i].ko&&Q.D[i].st=='home'){h.mode='fight';h.push=holdOf(Q.S,r.w,i)*(h.k=='rogue'?.5:1)*(h.k=='knight'&&!gq(r,'shield')?.12:1)*(h.k=='barb'?99:1);if(r.w=='slime')h.slimed=Q.time+(h.k=='knight'?4:7);return}
  if(r.t=='vault'&&first&&h.bag==null&&!h.loot){h.loot=1;h.mode='stay';h.stay=h.k=='boss'?0:1;if(h.k!='rogue')Q.ev.push({e:'loot',h});else if(Q.N.left&&Q.N.left[i]>0){Q.N.left[i]--;grab(Q,h)}else Q.ev.push({e:'empty',h,i});if(Q.rel.has('mimic')){Q.ev.push({e:'bite',h,i});hurt(Q,h,11*LV(r.l)*coreMul(Q.S.core)*worth(Q,h,i,'mimic'),'mimic',i)}return}go(Q,h)}
function go(Q,h){if(Q.S.map[h.c]?.t=='den')h.from=h.c;if(h.echo===h.c){const i=h.c,r=Q.S.map[i];h.echo=-1;Q.ev.push({e:'trap',i,w:r.w});if(r.w=='poison')h.pleft=Math.max(h.pleft,7);else hurt(Q,h,Q.st[i].pow*.6*worth(Q,h,i,r.w),'trap');if(h.out)return}
  if(h.spin===h.c){h.spin=-1;h.spun=1;Q.ev.push({e:'spin',h,i:h.c});h.c=GATE;h.prev=GATE-CW;h.stack=[];h.vis={[GATE]:1}}
  const lured=heed(Q,h);if(lured===h.c){h.wise=1;h.mode='stay';h.stay=BAIT.look;Q.fooled=(Q.fooled||0)+1;Q.ev.push({e:'fooled',h});return}
  if(lured>=0){if(!h.fell)Q.ev.push({e:'heed',h});h.fell=Q.bait.id;if(h.stack[h.stack.length-1]===lured)h.stack.pop();else h.stack.push(h.c);h.prev=h.c;h.to=lured;h.t=0;h.mode='move';return}
  let to=choose(Q.N,h,Q.R);if(to==-3||to==-2&&h.stack.length&&h.stack[h.stack.length-1]===Q.N.block){if(h.mode!='stuck')Q.ev.push({e:'stuck',h});h.mode='stuck';return}if(to==-2){to=h.stack.pop();if(to==null){fall(Q,h,'dark',(Q.rel.has('dark')?1:LOSTPAY+.35*(1-Math.max(0,h.hp)/h.max)));return}}else if(to==-1){fall(Q,h,'dark',(Q.rel.has('dark')?1:LOSTPAY+.35*(1-Math.max(0,h.hp)/h.max)));return}else h.stack.push(h.c);h.prev=h.c;h.to=to;h.t=0;h.mode='move'}
// the next room on the way to the fool's gold, or -1 for a hero who isn't going. Never through the Core
function heed(Q,h){const b=Q.bait;if(!b||h.k=='boss'||h.bag!=null||h.wise||h.fell&&h.fell!==b.id)return-1;const d={[b.i]:0},q=[b.i];for(const i of q)for(const j of exits(Q.S,i))if(!(j in d)&&j!==Q.N.core&&j!==Q.N.block){d[j]=d[i]+1;q.push(j)}
  if(!(h.c in d)||!h.fell&&d[h.c]>BAIT.reach)return-1;return h.c===b.i?b.i:exits(Q.S,h.c).find(j=>d[j]===d[h.c]-1)??-1}
function step(Q,dt){if(Q.state!='run')return;Q.time+=dt;for(const i in Q.T)Q.T[i]-=dt;Q.cd=Math.max(0,Q.cd-dt);Q.bcd=Math.max(0,Q.bcd-dt);if(Q.bait&&(Q.bait.t-=dt)<=0)Q.bait=null;
  if(Q.cave&&(Q.cave.t-=dt*(Q.heroes.some(h=>h.k=='boss'&&h.mode=='stuck')?2:1))<=0){Q.ev.push({e:'clear',i:Q.cave.i});Q.cave=null;Q.N.block=null}
  const burn=Q.boons.includes('draft')?2:1;
  for(const h of Q.heroes){if(h.out)continue;if(h.mode=='wait'){h.wait-=dt;if(h.wait<=0){h.mode='move';h.to=GATE;h.c=GATE;h.enter=1;h.t=0}continue}
    if(h.bag==null)h.torch-=dt*burn/(flAt(Q.S,h.c).tor||1);if(h.torch<h.tmax*.3&&!h.dim){h.dim=1;Q.low++}if(h.torch<=0&&h.k!='boss'){fall(Q,h,'dark',(Q.rel.has('dark')?1:LOSTPAY+.35*(1-Math.max(0,h.hp)/h.max)));continue}
    if(h.pleft>0){h.pleft-=dt;h.tick=(h.tick||0)+dt;if(h.tick>=.5){h.tick-=.5;hurt(Q,h,h.psn*.5/(h.k=='rogue'?.22:1),'trap',h.pAt);if(h.out)continue}}
    if(h.mode=='move'){h.t+=dt/(HEROES[h.k].sp*(h.k=='boss'?1:Q.q.sp||1)*(flAt(Q.S,h.c).sp||1)*(h.slimed>Q.time?1.3:1)*(h.chill>Q.time?h.k=='boss'?1.3:2:1));
      if(h.k=='cleric'&&(h.mendT+=dt)>1.2){h.mendT=0;const o=Q.heroes.filter(x=>!x.out&&x!==h&&x.k!='boss'&&x.mode!='wait'&&x.hp<x.max&&(x.c===h.c||near(h.c).includes(x.c))).sort((a,b)=>a.hp/a.max-b.hp/b.max)[0];if(o){o.hp=Math.min(o.max,o.hp+o.max*.16);Q.ev.push({e:'heal',h:o})}}if(h.t>=1){h.c=h.to;h.enter=0;arrive(Q,h);if(Q.state!='run')return}}
    else if(h.mode=='stay'){h.stay-=dt;if(h.stay<=0)go(Q,h)}
    else if(h.mode=='stuck'){if(!Q.cave||heed(Q,h)>=0)go(Q,h)}
    else if(h.mode=='fight'){const d=Q.D[h.c];if(!d||d.ko||d.st!='home'||(h.push-=dt)<=0)go(Q,h);else{d.hp-=h.dps*dt;if(d.hp<=0){d.ko=1;Q.kos++;d.rest=0;Q.ev.push({e:'ko',i:h.c})}}}}
  for(const i in Q.D)live1(Q,+i,Q.D[i],dt);
  Q.heroes=Q.heroes.filter(h=>!h.out);if(!Q.heroes.length&&Q.state=='run'){
    // the last hero is gone: give the goblins a moment to clear up
    if((Q.ground.length||Object.values(Q.D).some(d=>d.carry))&&(Q.mop+=dt)<4&&Object.entries(Q.D).some(([i,d])=>!d.ko&&Q.S.map[i].w=='gob'&&(d.st!='home'||d.carry||Q.ground.some(g=>dm(Q,+i)[g.c]<=FETCH))))return;
    settle(Q);Q.state=Q.wave>=2?'held':'pick';Q.cave=Q.bait=null;Q.N.block=null}}
/* ---------- monsters with a life of their own ---------- */
// goblins fetch, imps chase, slimes stay. How far each will go from home, in rooms.
const FETCH=5,CHASE=3,HUNT=8,RUN={gob:.3,imp:.26,slime:.5,bat:.3};
const dm=(Q,c)=>Q.N.dm[c]||(Q.N.dm[c]=dists(Q.S,c));
const toward=(Q,a,b)=>{if(a===b)return a;const d=dm(Q,b);let n=-1,m=d[a];for(const j of exits(Q.S,a))if(d[j]<m&&j!==Q.N.block){m=d[j];n=j}return n};
const touching=(h,c)=>!h.out&&h.mode!='wait'&&!h.enter&&(h.mode=='move'?(h.t<.6&&h.c===c||h.t>.4&&h.to===c):h.c===c);
const gold1=Q=>PURSE[Math.min(Q.S.raids,5)];
function grab(Q,h){const have=Math.max(0,Q.purse+Q.pot),g=Math.min(have,Math.max(16*gold1(Q),have*.18));h.bag=g;Q.pot-=g;Q.thieves=(Q.thieves||0)+1;Q.ev.push({e:'steal',h,g})}
function drop(Q,h){const x=h.gear,r=Q.S.map[h.c];h.gear=null;const it={id:++Q.id,x,c:h.c,k:h.k};
  // it falls in a room that can use it: that room keeps it
  if(r&&r.w&&fits(r,x.k)&&better(Q,h.c,x)&&!(Q.D[h.c]&&(Q.D[h.c].ko||Q.D[h.c].st!='home'))){Q.ev.push({e:'drop',it});wear(Q,h.c,it);return}
  Q.ground.push(it);Q.ev.push({e:'drop',it})}
const better=(Q,i,x)=>{const r=Q.S.map[i],g=r.g||[];return g.length<slots(Q.S,r)||g.some(y=>y.q<x.q)};
const cashFor=S=>Math.round(26*PURSE[Math.max(0,Math.min(S.raids,5))]/5)*5;
function wear(Q,i,it){const r=Q.S.map[i],g=r.g||[],x=it.x;let was=null;if(g.length>=slots(Q.S,r)){const n=g.findIndex(y=>y.q<x.q);was=g[n];r.g=g.filter((_,z)=>z!=n)}r.g=[...(r.g||[]),{k:x.k,q:x.q}];Q.gd=1;Q.st[i]=roomStat(Q.S,i);const d=Q.D[i];if(d){const mx=denMax(Q,i);d.hp*=mx/d.max;d.max=mx}Q.loot.push({x,i,from:it.k,id:r.id});Q.ev.push({e:'wear',i,x});if(was)sell(Q,{x:was,k:it.k},i,1)}
function sell(Q,it,i,old){const g=cashFor(Q.S);Q.pot+=g;Q.loot.push({x:it.x,i:-1,g,from:it.k,old});Q.ev.push({e:'sold',i,g,x:it.x})}
// nearest room that could use it
const homeFor=(Q,c,x)=>{const d=dm(Q,c);let b=-1,m=Infinity;Q.S.map.forEach((r,i)=>{if(r&&r.w&&fits(r,x.k)&&better(Q,i,x)&&d[i]<m){m=d[i];b=i}});return b};
function settle(Q){for(const i in Q.D){const d=Q.D[i];if(d.carry){Q.ground.push({...d.carry,c:d.c});d.carry=null}}for(const it of Q.ground){const b=homeFor(Q,it.c,it.x);if(b>=0)wear(Q,b,it);else sell(Q,it,it.c)}Q.ground=[]}
function live1(Q,i,d,dt){const r=Q.S.map[i],w=r.w;
  if(d.ko){if(Q.st[i].fed){d.rest+=dt;if(d.rest>(gq(r,'bell')>1?3:6)){d.ko=0;d.hp=d.max*.7;Q.ev.push({e:'wake',i})}}return}
  if(Q.st[i].fed)d.hp=Math.min(d.max,d.hp+d.max*.03*dt);
  const guests=Q.heroes.filter(h=>!h.out&&h.mode=='fight'&&h.c==i);
  if(d.st=='home'){if(!guests.length&&w!='slime'&&think(Q,i,d,w))step1(Q,i,d,w)}
  else{const inside=d.t<.5?d.c:d.to,foes=Q.heroes.filter(h=>touching(h,inside));
    for(const h of foes)d.hp-=h.dps*.45*dt;if(d.hp<=0){if(d.carry){Q.ground.push({...d.carry,c:d.c,by:null});d.carry=null}if(d.item)d.item.by=null;Object.assign(d,{ko:1,rest:0,st:'home',c:i,to:i,t:0,goal:null,item:null});Q.kos++;Q.ev.push({e:'ko',i});return}
    d.t+=dt/RUN[w]*(foes.length?.8:1);if(d.t>=1||d.c===d.to){d.c=d.to;d.t=0;reach(Q,i,d,w);if(d.st!='home')step1(Q,i,d,w)}
    d.cd-=dt;if(d.cd<=0&&foes.length){d.cd=.55/(1+.35*gq(r,'boots'));Q.ev.push({e:'swing',i});bite(Q,i,w,w=='imp'?foes:[foes[0]],w=='imp'?1:.7)}return}
  d.cd-=dt;if(d.cd>0)return;if(!guests.length){d.cd=0;return}d.cd+=.55/(1+.35*gq(r,'boots'));Q.ev.push({e:'swing',i});bite(Q,i,w,w=='imp'||gq(r,'axe')?guests:[guests[0]],1)}
function bite(Q,i,w,list,m){const p=Q.st[i].pow*(Q.boons.includes('rally')?1.5:1)*m;for(const h of list){if(w=='slime')h.slimed=Q.time+6;if(w=='bat'&&h.k!='boss'&&h.bag==null){h.torch-=h.tmax*BAT;Q.ev.push({e:'snuff',h})}hurt(Q,h,p*worth(Q,h,i,w),'mon',i)}}
// is there something worth leaving home for?
function think(Q,i,d,w){const D=dm(Q,i);d.goal=null;
  if(w=='gob'){if(d.carry){d.goal=homeFor(Q,d.c,d.carry.x);if(d.goal<0){sell(Q,d.carry,d.c);d.carry=null}else return true}
    let b=null,m=Infinity;const e=dm(Q,d.c);for(const g of Q.ground)if((!g.by||g.by===i)&&D[g.c]<=FETCH&&e[g.c]<m){m=e[g.c];b=g}if(b){if(d.item&&d.item!==b)d.item.by=null;b.by=i;d.item=b;d.goal=b.c;if(d.st=='home')Q.ev.push({e:'off',i,w});return true}}
  if(w=='imp'){let b=null,m=Infinity;const e=dm(Q,d.c);for(const h of Q.heroes){if(h.out||h.mode=='wait'||h.enter||h.k=='boss')continue;const at=h.mode=='move'&&h.t>.5?h.to:h.c,far=e[at],ok=h.bag!=null?far<=HUNT:h.from===i&&D[at]<=CHASE;if(ok&&far<m){m=far;b=h}}if(b){d.prey=b.id;d.goal=b.mode=='move'?b.to:b.c;if(d.st=='home')Q.ev.push({e:'off',i,w,thief:b.bag!=null});return true}}
  return false}
function step1(Q,i,d,w){d.st='out';const g=d.goal??i,n=toward(Q,d.c,g);d.to=n<0?d.c:n;d.t=0}
// a monster arrives in a room
function reach(Q,i,d,w){if(w=='gob'){const at=Q.ground.findIndex(g=>g.c===d.c&&(!g.by||g.by===i));if(at>=0&&!d.carry){const it=Q.ground.splice(at,1)[0];d.item=null;Q.ev.push({e:'take',i,it});if(fits(Q.S.map[i],it.x.k)&&better(Q,i,it.x))wear(Q,i,it);else d.carry=it}
    else if(d.carry&&d.c===d.goal){const it=d.carry;d.carry=null;if(better(Q,d.c,it.x))wear(Q,d.c,it);else sell(Q,it,d.c)}}
  if(!think(Q,i,d,w)){d.goal=null;if(d.c===i){d.st='home';d.to=i}}}
function offers(Q){const k=Object.keys(BOONS).filter(b=>!Q.boons.includes(b)).map(b=>[b,+BOONS[b].ok(Q)||0]).filter(x=>x[1]>0),o=[];while(o.length<3&&k.length){let x=Q.R()*k.reduce((a,b)=>a+b[1],0),n=0;while(n<k.length-1&&(x-=k[n][1])>0)n++;o.push(k.splice(n,1)[0][0])}return o}
function take(Q,b){Q.boons.push(b);if(b=='mend')Q.hearts=Math.min(MAXHP,Q.hearts+1)}
const payout=Q=>Q.state=='held'?Q.pot:Math.max(0,Q.pot);
function autoRaid(S,o){const Q=newRaid(S,o);nextWave(Q);let n=0;while(n++<12000){step(Q,o?.dt||1/20);Q.ev.length=0;if(Q.state=='pick'){take(Q,offers(Q)[0]);nextWave(Q)}else if(Q.state!='run')break}return Q}
function forecast(S,o={}){const N=o.n||16;let g=0,br=0,die=0,ht=0,kills=0;for(let i=0;i<N;i++){const Q=autoRaid(S,{...o,seed:(i+(o.from||0))*101+7});if(Q.state=='held')g+=payout(Q);else die++;br+=Q.state=='held'?Math.max(0,Q.hp0-Q.hearts+(Q.boons.includes('mend')?1:0)):Math.max(5.5,Q.hp0);ht+=Q.time;kills+=Q.kills}return{loss:br/N*REACT,die:die/N,gold:g/Math.max(1,N-die),time:ht/N,kills:kills/N}}
function rest(S,Q,n=14){let loss=0;for(let i=0;i<n;i++){const q=newRaid(S,{lure:Q.lure,boss:Q.boss,card:Q.card,waves:Q.waves,foes:Q.foes,seed:i*101+7});q.wave=Q.wave;q.hearts=Q.hearts;q.boons=[...Q.boons];for(let g=0;g<9000;g++){if(q.state!='run'){if(q.state=='held'||q.state=='lost')break;take(q,offers(q)[0]);nextWave(q)}step(q,1/15);q.ev.length=0}loss+=q.state=='held'?Math.max(0,Q.hearts-q.hearts):Math.max(5.5,Q.hearts)}return loss/n*REACT}
const firstMap=(w='gob')=>{const m=Array(SIZE).fill(null);m[3]={t:'gate',l:1};m[10]={t:'tun',l:1};m[17]={t:'den',w,l:1,spent:0,champ:1};m[24]={t:'tun',l:1};m[31]={t:'core',l:1};return{map:m,doors:{'3-10':1,'10-17':1,'17-24':1,'24-31':1}}};
// boulders: different every run, never right beside the way in
const boulders=(S,f,n)=>{const R=rng(S.seed*13+f*977+3),free=S.map.map((r,i)=>fo(i)!=f||r||near(i).includes(GATE)?-1:i).filter(i=>i>=0);for(let k=0;k<n&&free.length;k++)S.rock[free.splice(Math.floor(R()*free.length),1)[0]]=1};
// the cheapest way to dig from one cell to another: around boulders if it can, through rooms only if it must
function bore(S,from,goal){const d=Array(SIZE).fill(Infinity),p={},done=new Set();d[from]=0;for(;;){let i=-1;for(let k=0;k<SIZE;k++)if(!done.has(k)&&d[k]<Infinity&&(i<0||d[k]<d[i]))i=k;if(i<0)return null;if(goal(i)&&i!==from){const path=[i];while(path[0]!==from)path.unshift(p[path[0]]);return path}done.add(i);for(const j of near(i)){if(!open(S,j)||S.map[j]?.t=='gate')continue;const c=d[i]+1+(j!=i+CW?.15:0)+(S.rock?.[j]?3:0)+(S.map[j]&&!goal(j)?60:0);if(c<d[j]){d[j]=c;p[j]=i}}}}
function shaft(S,path){path.forEach((i,n)=>{delete S.rock[i];if(!S.map[i]){S.map[i]={t:'tun',l:1,spent:0};tag(S,i)}if(n)S.doors[dk(path[n-1],i)]=1})}
// rock some way off: the shortest row of tunnels that gets there
function digPath(S,to,pref){if(!open(S,to)||S.map[to]||S.rock?.[to])return null;const d={[to]:null},q=[to];let end=null;for(const i of q){const c=near(i).filter(j=>S.map[j]&&S.map[j].t!='core');if(c.length){const a=c.includes(pref)?pref:c.find(j=>S.map[j].t=='tun')??c[0];end=[a,i];break}for(const j of near(i))if(!(j in d)&&open(S,j)&&!S.map[j]&&!S.rock?.[j]){d[j]=i;q.push(j)}}if(!end)return null;const path=[end[1]];while(d[path[path.length-1]]!=null)path.push(d[path[path.length-1]]);
  const n={};let cost=0;for(const i of path){const f=fo(i);cost+=Math.round(6*Math.pow(1.07,Math.max(0,count(S,'tun',f)+(n[f]||0)-2)));n[f]=(n[f]||0)+1}return{from:end[0],path,cost}}
/* ---------- everything a player can do: the page and the text version both use these ---------- */
const newGame=(n=1,past=[],o={})=>{const w=o.champ||'gob',S={v:3,n,past,meta:o.meta||{runs:0,wins:0,best:0},old:(o.meta?.runs||0)>0,...firstMap(w),champ:{w,l:1,xp:0,beat:0},floors:[0],rock:{},hp:MAXHP,gold:90,core:2,card:0,lv:null,t:11,mem:{},mv:0,foes:[],spoils:null,keep:0,over:'',seed:o.seed??Math.floor(Math.random()*9999),raids:0,free:1,seen:Date.now(),L:{play:0,ups:[],gaps:[],calls:{},built:{},moves:0,walls:0,by:{},log:[],chains:0,long:0,combos:{},gear:[],surprise:0}};if(S.old){S.map[24]={t:'hall',w:'spike',l:1,spent:0};S.map[23]={t:'vault',l:1,spent:0};S.doors['23-24']=1}S.map.forEach((r,i)=>r&&tag(S,i));if(S.old)boulders(S,0,6);return S};
const stamp=(S,i)=>{if(S.map[i])S.map[i].mv=S.mv=(S.mv||0)+1},tag=(S,i)=>{S.map[i].id=S.nid=(S.nid||0)+1};
const A={
  join(S,i,pref){const c=near(i).filter(j=>S.map[j]);if(!c.length)return false;const d=dists(S,GATE),f=j=>(j===pref?-1000:0)+(S.map[j].t=='core'?500:0)+(d[j]==Infinity?100:-d[j]);c.sort((a,b)=>f(a)-f(b));S.doors[dk(i,c[0])]=1;return true},
  // gold earned and gear picked up go straight into the dungeon
  bank(S,Q){const g=Math.max(-S.gold,Q.pot);S.gold+=g;Q.bank+=g;Q.pot=0;Q.purse=S.gold;if(Q.gd){Q.gd=0;Q.S.map.forEach((r,i)=>{const o=S.map[i];if(r&&o&&r.w&&o.id===r.id)o.g=r.g&&r.g.length?r.g.map(x=>({...x})):undefined})}},
  // a room changed while heroes are inside: keep monsters' wounds and traps' timers
  live(S,Q){A.bank(S,Q);const old=Q.S.map,N=Q.N;Q.S=copy(S);Q.S.doors={...S.doors};Q.S.champ=S.champ;Q.N=Object.assign(nav(Q.S),{greed:N.greed,wander:N.wander,block:N.block,left:N.left});Q.S.map.forEach((r,i)=>{if(r?.t=='vault'&&N.left&&N.left[i]==null)N.left[i]=2});Q.st=Q.S.map.map((r,i)=>roomStat(Q.S,i));Q.gm=goldMul(S);
    Q.S.map.forEach((r,i)=>{if(r?.w&&!old[i]?.w&&isNew(S,i))Q.fresh.add(i);if(r?.t!='den')return;const mx=denMax(Q,i),d=Q.D[i];if(d){d.hp*=mx/d.max;d.max=mx}else Q.D[i]=monster(Q,i)})},
  inside:(Q,i)=>Q.heroes.some(h=>!h.out&&h.mode!='wait'&&(h.c===i||h.to===i)),
  liveUp(S,Q,i,big){const g=S.gold,e=big?A.jump(S,i):A.up(S,i);if(e)return e;A.live(S,Q);S.L.live=(S.L.live||0)+1;S.L.liveGold=(S.L.liveGold||0)+g-S.gold;return''},
  livePlace(S,Q,i,t){if(S.map[i]?.t!='tun')return'Build on an empty tunnel';if(A.inside(Q,i))return'A hero is in there. Try another spot';const g=S.gold,e=A.place(S,i,t);if(e)return e;A.live(S,Q);S.L.live=(S.L.live||0)+1;S.L.liveGold=(S.L.liveGold||0)+g-S.gold;return''},
  cave(S,Q,i){if(Q.state!='run')return'Wait for the next wave';if(Q.cd>0)return'Still recharging';const r=Q.S.map[i];if(!r||r.t=='core'||r.t=='gate')return'Pick a tunnel or a room';Q.cd=CAVE.wait;Q.cave={i,t:CAVE.time,full:CAVE.time};Q.N.block=i;S.L.caves=(S.L.caves||0)+1;Q.ev.push({e:'cave',i});let n=0;
    for(const h of Q.heroes){if(h.out||h.mode=='wait'||h.enter)continue;const here=h.mode=='move'?(h.to===i&&h.t>.35||h.c===i&&h.t<.4):h.c===i;if(!here)continue;n++;hurt(Q,h,h.max*(h.k=='boss'?CAVE.boss:CAVE.hit)*worth(Q,h,i,'cave'),'cave')}S.L.caught=(S.L.caught||0)+n;return''},
  bait(S,Q,i){if(Q.state!='run')return'Wait for the next wave';if(Q.bcd>0)return'Still recharging';const r=Q.S.map[i];if(!r||r.t=='core'||r.t=='gate')return'Pick a tunnel or a room';Q.bcd=BAIT.wait;Q.bait={i,id:++Q.id,t:BAIT.time,full:BAIT.time};S.L.baits=(S.L.baits||0)+1;Q.ev.push({e:'bait',i});return''},
  // the player rebuilt between waves: bring the raid up to date
  sync(S,Q){A.bank(S,Q);Q.S=copy(S);Q.S.doors={...S.doors};Q.S.champ=S.champ;Q.N=nav(Q.S);Q.N.greed=Q.q.greed;Q.st=Q.S.map.map((r,i)=>roomStat(Q.S,i));Q.gm=goldMul(S);Q.D={};surprises(S).forEach(i=>Q.fresh.add(i));Q.forks=S.map.filter((r,i)=>r&&exits(S,i).length>2).length;for(const i in Q.T)if(Q.T[i]<1e6||!Q.S.map[i]?.w)delete Q.T[i]},
  jumpTo(S,i){const r=S.map[i];if(!r||!PIECES[r.t]||r.t=='tun')return null;const to=Math.min(maxLv(S.core),(Math.floor(r.l/5)+1)*5);let c=0;for(let l=r.l;l<to;l++)c+=upCost({...r,l});return to>r.l?{to,c,big:to%5==0}:null},
  jump(S,i){const j=A.jumpTo(S,i);if(!j)return'That\u2019s as high as it goes until after this raid';if(S.gold<j.c)return'Not enough gold';while(S.map[i].l<j.to)A.up(S,i);return''},
  // New ground opens below and the Core sinks into it, digging as it goes. Everything above stays as it is.
  grow(S,k){if(!needGrow(S))return'Not yet';if(!below(S).includes(k))return'Pick one of the two';const c=coreAt(S),r0=rowsOf(S);S.floors=[...S.floors,k];boulders(S,S.floors.length-1,4);const p=bore(S,c,i=>rowOf(i)==r0+1&&!S.map[i]),core=S.map[c];S.map[c]={t:'tun',l:1,spent:0};tag(S,c);shaft(S,p);S.map[p[p.length-1]]=core;S.lv=S.lead=null;S.gold+=GROWGOLD;S.way=p;return''},
  // gear: one item a room, up to three on the champion
  equip(S,i,x){const r=S.map[i];if(!fits(r,x.k))return'That won\u2019t fit there';r.g=[...(r.g||[]),{k:x.k,q:x.q}].slice(-slots(S,r));S.L.gear.push(x.k+x.q);return''},
  moveGear(S,i,n,j){const a=S.map[i],b=S.map[j],x=a?.g?.[n];if(!x||!fits(b,x.k)||i==j)return'That won\u2019t fit there';const full=(b.g||[]).length>=slots(S,b),o=full?b.g[0]:null;if(o&&!fits(a,o.k))return`${GEAR[o.k].n} can\u2019t go back the other way`;a.g=a.g.filter((_,z)=>z!=n);if(o){b.g=b.g.slice(1);a.g.push(o)}b.g=[...(b.g||[]),x];return''},
  cut(S,i){near(i).forEach(j=>delete S.doors[dk(i,j)])},
  dig(S,i,pref,force){if(!open(S,i))return'Solid bedrock. The Core has to sink first';if(S.map[i])return'already dug';if(S.rock?.[i])return'Solid rock. Dig around it';if(!near(i).some(j=>S.map[j]))return'Rooms must touch your dungeon';const free=!S.old&&S.raids==0&&S.free,c=free?0:digCost(S,'tun',fo(i));if(S.gold<c)return`A tunnel costs ${c} gold`;S.gold-=c;S.free=0;S.map[i]={t:'tun',l:1,spent:c};tag(S,i);if(force)S.doors[dk(i,pref)]=1;else A.join(S,i,pref);S.L.built.tun=(S.L.built.tun||0)+1;return''},
  // a whole row of tunnels at once
  digRoute(S,R){if(!R||S.gold<R.cost)return`That costs ${R?R.cost:0} gold`;let a=R.from;for(const i of R.path){const e=A.dig(S,i,a,true);if(e)return e;a=i}return''},
  place(S,i,t,pref){const r=S.map[i];if(t=='tun')return A.dig(S,i,pref);if(S.rock?.[i])return'Solid rock. Dig around it';if(r?r.t!='tun':!near(i).some(j=>S.map[j]))return'Pick a tunnel, or rock beside your dungeon';const c=digCost(S,t,fo(i));if(S.gold<c)return'Not enough gold';S.gold-=c;S.map[i]={t,l:1,spent:c,...(t=='den'?{w:'gob'}:t=='hall'?{w:'spike'}:{})};tag(S,i);stamp(S,i);if(!r)A.join(S,i,pref);S.L.built[t]=(S.L.built[t]||0)+1;return''},
  kind(S,i,w){const r=S.map[i];if(!r||!r.w||WHO[w]?.room!=r.t)return'That does not fit there';if(r.champ)return'Your champion stays who they are';if(S.core<WHO[w].at)return'Not yet';r.w=w;stamp(S,i);S.L.kinds=(S.L.kinds||0)+1;return''},
  up(S,i){const r=S.map[i];if(!r||!PIECES[r.t]||r.t=='tun')return'Nothing to upgrade';if(r.l>=maxLv(S.core))return'That\u2019s as high as it goes until after this raid';const c=upCost(r);if(S.gold<c)return'Not enough gold';S.gold-=c;r.spent=(r.spent||0)+c;r.l++;return''},
  // spend what is left on upgrades: the busiest rooms first, the champion ahead of the rest
  auto(S,steps=[]){let n=0;for(;;){let b=-1,v=0;S.map.forEach((r,i)=>{if(!r||!PIECES[r.t]||r.t=='tun'||r.l>=maxLv(S.core))return;const c=upCost(r);if(c>S.gold)return;const s=((steps[i]||0)+1)*(r.champ?1.5:1)*(r.t=='vault'?.5:1)/c;if(s>v){v=s;b=i}});if(b<0)return n;A.up(S,b);n++}},
  wall(S,a,b){if(!S.map[a]||!S.map[b]||!near(a).includes(b))return'Those rooms are not side by side';const k=dk(a,b);if(S.doors[k])delete S.doors[k];else S.doors[k]=1;S.L.walls++;return''},
  move(S,i,j,pref){const a=S.map[i],b=S.map[j];if(!a||i==j)return'Nothing to move';if(S.rock?.[j])return'Solid rock. Build around it';if(a.t=='gate'||b?.t=='gate')return'The way in can\u2019t move';if(!open(S,j))return'Solid bedrock. The Core has to sink first';if(b){S.map[i]=b;S.map[j]=a;stamp(S,i);stamp(S,j)}else{if(!near(j).some(n=>S.map[n]&&n!=i))return'Rooms must touch your dungeon';S.map[i]=null;A.cut(S,i);S.map[j]=a;stamp(S,j);A.join(S,j,pref)}S.L.moves++;return''},
  clear(S,i){const r=S.map[i];if(!r||!PIECES[r.t]||r.champ)return'That has to stay';S.gold+=r.spent||0;if(r.t=='tun'){S.map[i]=null;A.cut(S,i)}else{S.map[i]={t:'tun',l:1,spent:0};tag(S,i)}return''},
  begin(S,f,o={}){setLevels(S);const w=last6(S)?'Boss':cards(S).length?['easy','middle','hard'][S.card||0]:'lesson';S.L.calls[w]=(S.L.calls[w]||0)+1;(S.L.odds=S.L.odds||[]).push(Math.round((f?.loss||0)*10)/10);const Q=newRaid(S,o);Q.S.champ=S.champ;return Q},
  // all the bookkeeping after a raid
  finish(S,Q){if(Q.ground.length)settle(Q);A.bank(S,Q);const alive=Q.state=='held',pay=alive?payout(Q):0,L=S.L,lost=Math.max(0,Q.hp0-Math.max(0,Q.hearts));
    S.gold+=pay;S.hp=Math.max(0,Q.hearts);L.fooled=(L.fooled||0)+(Q.fooled||0);S.map.forEach((r,i)=>{if(r&&r.w&&Q.steps[i]>0)S.mem[i]={...S.mem[i],[r.w]:S.raids}});
    // who got away, and who finally didn't
    const gone=new Set(Q.foes.map(f=>f.name)),R=rng(S.seed*17+S.raids*5+1);S.foes=(S.foes||[]).filter(f=>!gone.has(f.name));for(const g of Q.away.slice(-2))S.foes.push(g.name?g:{...g,name:NAMES[g.k].filter(n=>!S.foes.some(f=>f.name==n))[Math.floor(R()*3)]||NAMES[g.k][0]});S.foes=S.foes.slice(-3);
    if(alive&&!Q.boss)S.core++;for(const l of Q.loot)if(l.i>=0)L.gear.push(l.x.k+l.x.q);L.stolen=(L.stolen||0)+Math.round(Q.stolen);L.saved=(L.saved||0)+Math.round(Q.saved);L.thieves=(L.thieves||0)+(Q.thieves||0);L.sold=(L.sold||0)+Q.loot.filter(l=>l.i<0).length;
    const sum={r:S.raids+1,w:Q.boss?'Boss':'',lead:Q.card?.lead||'',up:Q.card?.n||0,lost,beat:Q.kills};L.log.push(`${sum.r}:${Q.boss?'boss':(sum.lead||'lesson')+(sum.up?'+'+sum.up:'')} -${lost}\u2665`);
    S.raids++;S.card=0;S.lv=S.lead=null;delete S.ease;if(Q.boss||!alive){S.over=alive?'won':'lost';S.meta.runs++;if(alive)S.meta.wins++;S.meta.best=Math.max(S.meta.best,S.raids)}
    for(const k in Q.by)for(const c in Q.by[k]){L.by[k]=L.by[k]||{};L.by[k][c]=(L.by[k][c]||0)+Q.by[k][c]}L.chains+=Q.links;L.long=Math.max(L.long,Q.long);for(const k in Q.combos)L.combos[k]=(L.combos[k]||0)+Q.combos[k];L.surprise+=[...Q.fresh].filter(i=>Q.steps[i]).length;
    return{held:alive,boss:Q.boss,breach:Q.breach,lostHp:lost,pot:Q.pot+Q.bank,bank:Q.bank,pay,long:Q.long,combos:Q.combos,steps:Q.steps,marks:Q.marks,dmg:Q.dmg,slain:Q.slain,escaped:S.foes.filter(f=>Q.away.some(g=>g.k==f.k)),through:Q.through||[],loot:Q.loot,stolen:Q.stolen,saved:Q.saved,fled:Q.fled.length,thieves:Q.thieves||0}}};
const GROWGOLD=110;
// a test 7 dungeon: wells become tunnels and pay back what they cost, and the Core catches up with the raids it has held
function modern(S){if(S.t>=8)return modern11(S);S.map.forEach((r,i)=>{if(r?.t=='well'){S.gold+=Math.max(26,r.spent||0);S.map[i]={t:'tun',l:1,spent:0,id:r.id}}});S.gold+=Math.round((S.mana||0)/2);delete S.mana;S.core=Math.max(S.core,2+S.raids);S.lv=null;S.card=0;S.t=8;if(S.raids||S.L.ups.length)S.from7=S.ease=1;return modern11(S)}
// a dungeon with stairs and two floors: join them into one maze
function modern11(S){if(S.t>=11)return S;if(S.spoils){S.gold+=45*Math.max(1,S.keep||1);S.spoils=null;S.keep=0}
  if(S.floors.length==2){const a=S.map.findIndex(r=>r?.t=='stair');S.floors=[0,S.floors[1],S.floors[1]];if(S.map[45]?.t=='gate')S.map[45]={t:'tun',l:1,spent:0,id:S.map[45].id};if(a>=0){S.map[a]={t:'tun',l:1,spent:0,id:S.map[a].id};const p=bore(S,a,i=>i==45);if(p)shaft(S,p)}}
  S.lv=S.lead=null;S.t=11;return S}
