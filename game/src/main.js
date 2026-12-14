// Dawnwater Pier: one fishing day — cast, read the bite, fight the tension, sell the story.
// Spots matter: shallows for coins, reeds for rarities, deep water for the Old King.
import { SPECIES, BAITS, RODS, pickSpecies } from './fish.js';
const cv = document.getElementById('cv'), ctx = cv.getContext('2d');
const $ = id => document.getElementById(id);
const q = new URLSearchParams(location.search);
let seed = +(q.get('seed') || 7);
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const S = { state:'idle', t:0, day:1, mins:360, coins:40, energy:10, spot:0, bait:0, rod:0,
  aim:0.55, power:0, bob:{x:760,y:430}, castT:0, wait:0, biteAt:0, fish:null, kg:0,
  tension:0.45, progress:0, holding:false, log:{}, catches:0, totalKg:0, msg:'', splash:[] };
const spots = [{x:700,name:'Shallows'},{x:930,name:'Reed Bed'},{x:1120,name:'Deep Water'}];
const swimmers = Array.from({length:9},(_,i)=>({x:350+rnd()*850,y:470+rnd()*200,s:0.4+rnd(),d:rnd()<.5?-1:1,sp:SPECIES[i%9]}));

function hud(){ $('coins').textContent=`🪙 ${S.coins}`; const h=String(Math.floor(S.mins/60)).padStart(2,'0'),m=String(S.mins%60).padStart(2,'0');
 $('clock').textContent=`${S.mins<720?'☀':'🌇'} Day ${S.day} · ${h}:${m}`; $('energy').textContent=`⚡ Energy ${S.energy}/10`;
 $('caught').textContent=`🎣 Caught ${S.catches} · ${S.totalKg.toFixed(1)} kg`;
 document.querySelectorAll('[data-spot]').forEach((b,i)=>b.classList.toggle('on',i===S.spot)); }
function prompt(t){ $('prompt').innerHTML=t; }

function startCharge(){ if(S.state!=='idle')return; if(S.energy<=0){endDay();return;} S.state='charging'; S.power=0; }
function releaseCast(){ if(S.state!=='charging')return; S.state='flying'; S.castT=0; S.energy--; S.mins+=12;
 const tx=spots[S.spot].x+(S.aim-0.5)*260+(S.power-0.6)*180; S.from={x:330,y:300}; S.to={x:Math.max(430,Math.min(1220,tx)),y:428+rnd()*26};
 prompt('Watch the bobber… tiny nibbles lie. Wait for the <b>!</b>'); hud(); }
function landBobber(){ S.state='waiting'; S.bob={...S.to}; S.wait=0; S.biteAt=(2.2+rnd()*4)/BAITS[S.bait].bite;
 splash(S.bob.x,S.bob.y,14); }
function hookFish(){ if(S.state==='bite'){ S.state='reeling'; S.fish=pickSpecies(S.spot,BAITS[S.bait].rare,rnd);
   S.kg=+(S.fish.kg[0]+rnd()*(S.fish.kg[1]-S.fish.kg[0])).toFixed(2); S.progress=0.12; S.tension=0.5; S.runT=0;
   prompt(`<b>${S.fish.name}</b> on! Hold to reel, release when it runs — keep tension in the green!`); }
 else if(S.state==='waiting'){ S.state='idle'; prompt('Too soon — you scared it off. Cast again.'); } }
function landFish(){ const gain=Math.max(3,Math.round(S.kg*S.fish.price)); S.coins+=gain; S.catches++; S.totalKg+=S.kg;
 const L=S.log[S.fish.name]||={n:0,best:0}; L.n++; L.best=Math.max(L.best,S.kg); S.log[S.fish.name]=L; S.gain=gain;
 S.state='caught'; splash(430,430,30); prompt(`Caught <b>${S.fish.name}</b> · ${S.kg} kg · +🪙${gain} — press SPACE to cast again`); hud(); }
function loseFish(why){ S.state='idle'; prompt(why+' Cast again — the lake owes you one.'); }
function endDay(){ S.state='dayend'; showPanel(`<h2>🌇 Day ${S.day} done</h2><p>${S.catches} fish · ${S.totalKg.toFixed(1)} kg · 🪙${S.coins} in your pocket.</p>
 <div class="row"><b>Rest at the inn<small>Energy restored, a new dawn, rarer fish after Day 2.</small></b><button onclick="nextDay()">Sleep → Day ${S.day+1}</button></div>`); }
window.nextDay=()=>{ S.day++; S.mins=360; S.energy=10; S.state='idle'; hidePanel(); prompt('A new dawn. Hold <b>SPACE</b> to cast.'); hud(); };
function splash(x,y,n){ for(let i=0;i<n;i++)S.splash.push({x,y,vx:(rnd()-.5)*260,vy:-80-rnd()*220,t:0}); }

function showPanel(html){ const p=$('panel'); p.innerHTML=html+'<p style="text-align:center">B shop · L log · Esc close</p>'; p.classList.remove('hidden'); }
function hidePanel(){ $('panel').classList.add('hidden'); if(S.state==='panel')S.state='idle'; }
function shop(){ S.state='panel'; const item=(kind,arr,cur)=>arr.map((it,i)=>`<div class="row"><b>${it.name}<small>${it.desc}</small></b>
 <span>${i===cur?'EQUIPPED':it.cost?'🪙'+it.cost:'FREE'}</span><button ${i===cur||S.coins<it.cost?'disabled':''} onclick="buy('${kind}',${i})">${i===cur?'✓':'Buy'}</button></div>`).join('');
 showPanel(`<h2>🛒 Tackle Shop</h2><p>Coins 🪙${S.coins} · better bait finds rarer fish, better rods win fights.</p><h3>Bait</h3>${item('bait',BAITS,S.bait)}<h3>Rods</h3>${item('rod',RODS,S.rod)}`); }
window.buy=(kind,i)=>{ const arr=kind==='bait'?BAITS:RODS; if(S.coins<arr[i].cost)return; S.coins-=arr[i].cost; S[kind]=i; hud(); shop(); };
function log(){ S.state='panel'; const rows=SPECIES.map(s=>{const L=S.log[s.name];
 return `<div class="row"><span class="fish">${L?s.icon:'❔'}</span><b>${L?s.name:'???'}<small>${s.rar} · ${spots[s.spot].name}</small></b><span>${L?`×${L.n} · best ${L.best} kg`:'not caught'}</span></div>`;}).join('');
 showPanel(`<h2>📖 Catch Log</h2><p>${Object.keys(S.log).length}/9 species · ${S.catches} fish · ${S.totalKg.toFixed(1)} kg this trip. Complete the log!</p><div class="grid">${rows}</div>`); }
$('shopBtn').onclick=shop; $('logBtn').onclick=log;
document.querySelectorAll('[data-spot]').forEach(b=>b.onclick=()=>{ if(S.state==='idle'){S.spot=+b.dataset.spot;hud();prompt(`Moved to the <b>${spots[S.spot].name}</b>. Hold SPACE to cast.`);} });

addEventListener('keydown',e=>{ if(e.repeat)return;
 if(e.code==='Space'){ e.preventDefault(); S.holding=true;
   if(S.state==='idle')startCharge(); else if(S.state==='waiting'||S.state==='bite')hookFish();
   else if(S.state==='caught'){S.state='idle';prompt('Hold <b>SPACE</b> to charge your cast.');} }
 if(e.code==='ArrowLeft')S.aim=Math.max(0,S.aim-0.08); if(e.code==='ArrowRight')S.aim=Math.min(1,S.aim+0.08);
 if(e.code==='Digit1')S.spot=0; if(e.code==='Digit2')S.spot=1; if(e.code==='Digit3')S.spot=2;
 if(e.code==='KeyB')shop(); if(e.code==='KeyL')log(); if(e.code==='Escape')hidePanel(); hud(); });
addEventListener('keyup',e=>{ if(e.code==='Space'){S.holding=false; releaseCast();} });
cv.addEventListener('mousedown',()=>{S.holding=true; if(S.state==='idle')startCharge(); else if(S.state==='waiting'||S.state==='bite')hookFish();
 else if(S.state==='caught')S.state='idle';});
addEventListener('mouseup',()=>{S.holding=false; releaseCast();});
cv.addEventListener('mousemove',e=>{ const r=cv.getBoundingClientRect(); S.aim=Math.max(0,Math.min(1,(e.clientX-r.left-430)/760)); });

function update(dt){ S.t+=dt;
 for(const f of swimmers){ f.x+=f.d*f.s*22*dt; if(f.x<330||f.x>1240)f.d*=-1; }
 S.splash=S.splash.filter(p=>(p.t+=dt)<0.8); for(const p of S.splash){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=620*dt;}
 if(S.state==='charging'){ S.power=Math.min(1,S.power+dt*0.85); prompt(`Power ${Math.round(S.power*100)}% — release to cast into the <b>${spots[S.spot].name}</b>`); }
 if(S.state==='flying'){ S.castT+=dt*1.5; const k=Math.min(1,S.castT);
   S.bob.x=S.from.x+(S.to.x-S.from.x)*k; S.bob.y=S.from.y+(S.to.y-S.from.y)*k-Math.sin(k*Math.PI)*170; if(k>=1)landBobber(); }
 if(S.state==='waiting'){ S.wait+=dt; if(S.wait>S.biteAt){S.state='bite'; S.biteT=0; splash(S.bob.x,S.bob.y,10);
   prompt('<b style="font-size:24px">!</b> NOW — press SPACE to hook it!');} }
 if(S.state==='bite'){ S.biteT+=dt; if(S.biteT>0.85)loseFish('It spat the hook.'); }
 if(S.state==='reeling'){ S.runT+=dt; const running=Math.sin(S.runT*1.7+S.kg)>0.25;
   S.tension+=((S.holding?0.55:-0.4)+(running?0.5*S.fish.fight:-0.12))*dt/RODS[S.rod].power;
   S.tension=Math.max(0,Math.min(1.15,S.tension));
   if(S.holding&&S.tension<0.92)S.progress+=dt*0.16*RODS[S.rod].power*(running?0.35:1);
   if(!S.holding)S.progress-=dt*0.03;
   S.bob.x+=(430-S.bob.x)*dt*0.25*(S.holding?1:-0.4); S.bob.y=440+Math.sin(S.t*9)*10;
   if(S.tension>=1)loseFish('💥 Line snapped under the strain!');
   else if(S.progress>=1)landFish(); else if(S.progress<-0.25)loseFish('It slipped away into the deep.'); }
}

function fishShape(x,y,len,sp,flip,alpha=1){ ctx.save(); ctx.translate(x,y); ctx.scale(flip?-1:1,1); ctx.globalAlpha=alpha;
 ctx.fillStyle=sp.color; ctx.beginPath(); ctx.ellipse(0,0,len/2,len/5,0,0,7); ctx.fill();
 ctx.beginPath(); ctx.moveTo(-len/2,0); ctx.lineTo(-len/2-len/4,-len/5); ctx.lineTo(-len/2-len/4,len/5); ctx.closePath(); ctx.fill();
 ctx.fillStyle=sp.belly; ctx.beginPath(); ctx.ellipse(len/8,len/10,len/3,len/9,0,0,7); ctx.fill();
 ctx.fillStyle='#10202e'; ctx.beginPath(); ctx.arc(len/3,-len/14,Math.max(2,len/28),0,7); ctx.fill();
 ctx.strokeStyle='#0006'; ctx.beginPath(); ctx.arc(len/6,0,len/6,-1,1); ctx.stroke(); ctx.restore(); }

function draw(){ const dayK=Math.min(1,Math.max(0,(S.mins-360)/720));
 const sky=ctx.createLinearGradient(0,0,0,440); sky.addColorStop(0,dayK<.5?'#7ec8e8':'#f2a56b'); sky.addColorStop(1,dayK<.5?'#ffe9c4':'#ffd0a0');
 ctx.fillStyle=sky; ctx.fillRect(0,0,1280,440);
 ctx.fillStyle='#fff3b0'; ctx.beginPath(); ctx.arc(1080,110+dayK*170,46,0,7); ctx.fill();
 ctx.fillStyle='#ffffffcc'; for(let i=0;i<5;i++){const cx=(i*300+S.t*6)%1400-60,cy=70+i*36;
   ctx.beginPath(); ctx.ellipse(cx,cy,70,20,0,0,7); ctx.ellipse(cx+45,cy+6,50,16,0,0,7); ctx.fill();}
 ctx.fillStyle='#5b7d94'; ctx.beginPath(); ctx.moveTo(0,440); ctx.lineTo(240,270); ctx.lineTo(470,440); ctx.lineTo(760,300); ctx.lineTo(1010,440); ctx.lineTo(1280,330); ctx.lineTo(1280,440); ctx.fill();
 ctx.fillStyle='#3d5c46'; ctx.beginPath(); ctx.moveTo(0,440); ctx.lineTo(0,380); ctx.quadraticCurveTo(300,340,560,440); ctx.fill();
 const wat=ctx.createLinearGradient(0,430,0,720); wat.addColorStop(0,'#2e8fa8'); wat.addColorStop(1,'#0d3d5c');
 ctx.fillStyle=wat; ctx.fillRect(0,430,1280,290);
 ctx.strokeStyle='#ffffff55'; ctx.lineWidth=2;
 for(let i=0;i<26;i++){const y=452+i*10,x=(i*173+S.t*30*(i%3+1))%1280; ctx.beginPath(); ctx.moveTo(x,y); ctx.quadraticCurveTo(x+26,y-4,x+52,y); ctx.stroke();}
 for(const f of swimmers) fishShape(f.x,f.y+Math.sin(S.t*2+f.x)*5,54*f.s+30,f.sp,f.d<0,0.5);
 // reeds + spot markers
 ctx.strokeStyle='#2f7a4d'; ctx.lineWidth=5;
 for(let i=0;i<16;i++){const x=880+i*9;ctx.beginPath();ctx.moveTo(x,470);ctx.quadraticCurveTo(x+8,400,x+Math.sin(S.t+i)*10,368);ctx.stroke();}
 ctx.font='700 16px Georgia'; ctx.textAlign='center';
 spots.forEach((s,i)=>{ ctx.fillStyle=i===S.spot?'#ffd98a':'#ffffffaa';
   ctx.fillText(`${i+1} ${s.name}`,s.x,690); ctx.beginPath(); ctx.ellipse(s.x,660,86,13,0,0,7);
   ctx.strokeStyle=i===S.spot?'#ffd98a':'#ffffff44'; ctx.stroke(); });
 // dock + angler
 ctx.fillStyle='#6b4a2f'; ctx.fillRect(60,452,330,18); for(let i=0;i<6;i++)ctx.fillRect(80+i*56,470,14,90);
 ctx.strokeStyle='#4c331f'; for(let i=0;i<7;i++){ctx.beginPath();ctx.moveTo(70+i*48,452);ctx.lineTo(70+i*48,470);ctx.stroke();}
 ctx.fillStyle='#20303f'; ctx.beginPath(); ctx.arc(300,356,17,0,7); ctx.fill();           // head
 ctx.fillStyle='#e8a33d'; ctx.fillRect(276,338,48,9); ctx.fillRect(288,322,24,18);        // hat
 ctx.strokeStyle='#20303f'; ctx.lineWidth=13; ctx.lineCap='round';
 ctx.beginPath(); ctx.moveTo(300,372); ctx.lineTo(296,428); ctx.stroke();                  // body
 ctx.beginPath(); ctx.moveTo(296,428); ctx.lineTo(282,452); ctx.moveTo(296,428); ctx.lineTo(316,452); ctx.stroke();
 const bend=S.state==='reeling'?S.tension*46:S.state==='charging'?S.power*24:6;
 const tip={x:452,y:268+bend};
 ctx.strokeStyle='#7a4a22'; ctx.lineWidth=6; ctx.beginPath(); ctx.moveTo(308,392);
 ctx.quadraticCurveTo(392,300-bend,tip.x,tip.y); ctx.stroke();
 ctx.lineWidth=9; ctx.strokeStyle='#20303f'; ctx.beginPath(); ctx.moveTo(300,386); ctx.lineTo(336,398); ctx.stroke();
 // line + bobber / fish
 const inWater=['waiting','bite','reeling','flying'].includes(S.state);
 if(inWater){ ctx.strokeStyle='#ffffffdd'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(tip.x,tip.y);
   ctx.quadraticCurveTo((tip.x+S.bob.x)/2,Math.min(tip.y,S.bob.y)+70,S.bob.x,S.bob.y); ctx.stroke();
   ctx.fillStyle='#e83d3d'; ctx.beginPath(); ctx.arc(S.bob.x,S.bob.y,9,Math.PI,0); ctx.fill();
   ctx.fillStyle='#fff'; ctx.beginPath(); ctx.arc(S.bob.x,S.bob.y,9,0,Math.PI); ctx.fill();
   ctx.strokeStyle='#ffffff88'; ctx.beginPath(); ctx.ellipse(S.bob.x,S.bob.y+4,26+Math.sin(S.t*4)*5,7,0,0,7); ctx.stroke(); }
 if(S.state==='bite'){ ctx.fillStyle='#ffdf3d'; ctx.font='900 64px Georgia'; ctx.strokeStyle='#7a2d00'; ctx.lineWidth=6;
   ctx.strokeText('!',S.bob.x,S.bob.y-44); ctx.fillText('!',S.bob.x,S.bob.y-44); }
 if(S.state==='reeling'&&S.fish){ const fx=S.bob.x-46,fy=492+Math.sin(S.t*7)*16;
   fishShape(fx,fy,110+S.kg*7,S.fish,true,0.95);
   ctx.fillStyle='#fff'; ctx.font='700 19px Georgia'; ctx.fillText(`${S.fish.name} · ~${S.kg} kg`,fx,fy-58);
   // tension + progress meters
   ctx.fillStyle='#0b1c2bd9'; ctx.fillRect(390,566,500,74); ctx.strokeStyle='#ffd98a'; ctx.strokeRect(390,566,500,74);
   ctx.fillStyle='#fff'; ctx.font='700 16px Georgia'; ctx.textAlign='left'; ctx.fillText('TENSION',404,590);
   ctx.fillStyle='#3a4a55'; ctx.fillRect(404,598,472,14); ctx.fillStyle='#37c978'; ctx.fillRect(404+472*0.3,598,472*0.45,14);
   ctx.fillStyle='#e83d3d'; ctx.fillRect(404+472*0.88,598,472*0.12,14);
   ctx.fillStyle='#ffdf3d'; ctx.fillRect(404+472*Math.min(1,S.tension)-3,594,6,22);
   ctx.fillStyle='#fff'; ctx.fillText('REELING IN',404,632); ctx.fillStyle='#3a4a55'; ctx.fillRect(510,620,366,12);
   ctx.fillStyle='#4db8e8'; ctx.fillRect(510,620,366*Math.max(0,S.progress),12); ctx.textAlign='center'; }
 if(S.state==='charging'){ ctx.fillStyle='#0b1c2bd9'; ctx.fillRect(490,556,300,44); ctx.strokeStyle='#ffd98a'; ctx.strokeRect(490,556,300,44);
   ctx.fillStyle='#37c978'; ctx.fillRect(502,570,276*Math.min(1,S.power),16); ctx.fillStyle='#fff'; ctx.font='700 16px Georgia';
   ctx.fillText('CAST POWER',640,552); }
 if(S.state==='caught'&&S.fish){ fishShape(470,392,170+S.kg*9,S.fish,false,1);
   ctx.fillStyle='#0b1c2be8'; ctx.fillRect(590,300,430,168); ctx.strokeStyle='#ffd98a'; ctx.lineWidth=3; ctx.strokeRect(590,300,430,168);
   ctx.textAlign='left'; ctx.fillStyle='#ffd98a'; ctx.font='900 36px Georgia'; ctx.fillText(`${S.fish.icon} ${S.fish.name}`,616,352);
   ctx.fillStyle='#fff'; ctx.font='22px Georgia';
   ctx.fillText(`${S.fish.rar} · ${S.kg} kg · sold for 🪙${S.gain}`,616,392);
   ctx.fillText(`Day ${S.day}: ${S.catches} fish · ${S.totalKg.toFixed(1)} kg · 🪙${S.coins}`,616,428); ctx.textAlign='center'; }
 ctx.fillStyle='#ffffff'; for(const p of S.splash){ctx.beginPath();ctx.arc(p.x,p.y,3,0,7);ctx.fill();}
 ctx.fillStyle='#ffffffdd'; ctx.font='italic 700 30px Georgia'; ctx.textAlign='left';
 ctx.fillText('🌅 Dawnwater Pier',22,700); ctx.font='16px Georgia';
 ctx.fillText(`${RODS[S.rod].name} · ${BAITS[S.bait].name}`,24,672); ctx.textAlign='center';
}
let last=performance.now();
function frame(now){ const dt=Math.min(0.05,(now-last)/1000); last=now;
 if(!q.get('shot'))update(dt); draw(); requestAnimationFrame(frame); }

// screenshot seeding: real states, frozen for the camera
const shot=q.get('shot');
if(shot){ S.coins=146; S.catches=7; S.totalKg=11.4; S.energy=6; S.mins=1010;
 S.log={'Sunny Perch':{n:3,best:0.8},'Pond Carp':{n:2,best:2.1},'Reed Pike':{n:1,best:3.9},'Ember Koi':{n:1,best:2.2}};
 if(shot==='play'){ S.state='reeling'; S.spot=1; S.fish=SPECIES[5]; S.kg=2.2; S.tension=0.62; S.progress=0.58; S.bob={x:880,y:446};
   prompt('<b>Ember Koi</b> on! Hold to reel, release when it runs — keep tension in the green!'); }
 if(shot==='catch'){ S.state='caught'; S.fish=SPECIES[5]; S.kg=2.2; S.gain=121;
   prompt('Caught <b>Ember Koi</b> · 2.2 kg · +🪙121 — press SPACE to cast again'); }
 if(shot==='shop'){ S.bait=1; shop(); }
 if(shot==='log'){ log(); }
 hud(); }
hud(); requestAnimationFrame(frame);
