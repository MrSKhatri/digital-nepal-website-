/* SonikBoom Dash: an original running game for DIGITAL NEPAL, starring SonikBoom (the founder's own figure).
   Its own module: sonikboom/sonikboom-game.js + sonikboom/sonikboom-game.css. Plain canvas, no libraries.
   Design: run across a Kathmandu night skyline, jump cones and potholes, duck under drones, punch the code bugs,
   collect gold coins and service orbs. Each orb shows one of the site's own services, and the end screen links to them.
   Game points are for fun only: they are not DN Coins and have no cash value. Best score stays in this browser. */
(function(){
  "use strict";
  var host=document.getElementById("sbPlay");if(!host)return;
  var FIG="sonikboom/sonikboom-figure-640.webp?v=3",BIG="sonikboom/sonikboom-figure-960.webp?v=3",RATIO=191/320,BKEY="dn-sb-best";
  var RM=window.matchMedia?matchMedia("(prefers-reduced-motion: reduce)"):{matches:false};
  var ne=function(){return document.documentElement.lang==="ne"};
  var esc=function(t){return String(t).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})};
  /* the services the orbs advertise: only facts the site itself shows */
  var ORBS=[
    {e:"🧑‍💻",k:"#a855f7",n:"Studio",t:"Websites and apps from Rs 15,000",h:"#studio"},
    {e:"🤖",k:"#06b6d4",n:"Expert Agentic Consultant",t:"Upload your spreadsheets, we automate them",h:"#consult"},
    {e:"🎓",k:"#3b82f6",n:"Distance Learning (DLEP)",t:"IELTS, PTE, languages and coding, live online",h:"#courses"},
    {e:"📦",k:"#64748b",n:"Subscriptions Shop",t:"Official app plans on your own account",h:"#shop"},
    {e:"🚀",k:"#7c3aed",n:"Business Boost",t:"Google, Facebook, TikTok and WhatsApp, measured monthly",h:"#boost"},
    {e:"💼",k:"#10b981",n:"Work",t:"Hire Nepali talent, or find projects",h:"#work"},
    {e:"🎬",k:"#ec4899",n:"Content and video ads",t:"Short videos and posts for your brand",h:"#creators"},
    {e:"🔥",k:"#d0142f",n:"MEGA Deals",t:"Our own packs and bundles",h:"#deals"},
    {e:"🛍️",k:"#f59e0b",n:"DN Marketplace",t:"Local shops and creators, opening for vendors",h:"#market"},
    {e:"🧪",k:"#16a34a",n:"Skill Arena",t:"Python and app games that check real skills",h:"#arena"}];
  var best=0;try{best=+localStorage.getItem(BKEY)||0}catch(e){}

  host.innerHTML=
  '<div class="sbp-hero"><div class="wrap sbp-hwrap">'+
    '<div class="sbp-copy"><div class="crumbs"><a href="#home">Home</a><span>/</span><span>SonikBoom Dash</span></div>'+
      '<p class="eyebrow">SonikBoom · Play</p>'+
      '<h1 class="ptitle">Run with SonikBoom. <em>Boom the bugs.</em></h1>'+
      '<p class="lead">Dash across a Kathmandu night, jump the cones and potholes, duck under the drones and punch the code bugs. Grab the glowing orbs to find what DIGITAL NEPAL can do for you.</p>'+
      '<p class="np">SonikBoom सँग दौडिनुस्, बग फुटाउनुस्, र DIGITAL NEPAL का सेवा भेट्नुस्।</p>'+
      '<div class="sbp-cta"><a class="btn" href="#play" data-sbp-start>Play now</a><button class="btn ghost" type="button" data-sbp-intro>Watch his intro</button></div>'+
      '<p class="sbp-keys"><b>Jump</b> Space, ↑ or tap · <b>Double jump</b> twice · <b>Punch</b> X or the Boom button · <b>Pause</b> P</p></div>'+
    '<figure class="sbp-3d" aria-label="SonikBoom, the DIGITAL NEPAL mascot. Drag to turn him, or tap Zoom for a closer look.">'+
      '<div class="sbp-floor" aria-hidden="true"></div><div class="sbp-tilt"><img src="'+FIG+'" srcset="'+FIG+' 640w, '+BIG+' 960w" sizes="(max-width:700px) 60vw, 360px" alt="SonikBoom: the founder as a chibi karate figure with a black belt and a tattooed arm" draggable="false"><i class="sbp-shine" aria-hidden="true"></i></div>'+
      '<button type="button" class="sbp-zoom" aria-pressed="false">Zoom</button><figcaption>Drag to turn him</figcaption></figure>'+
  '</div></div>'+
  '<div class="band sbp-band"><div class="wrap">'+
    '<div class="sbp-game" id="sbpGame">'+
      '<div class="sbp-hud" aria-hidden="true"><span>Score <b id="sbpScore">0</b></span><span>🪙 <b id="sbpCoins">0</b></span><span>Best <b id="sbpBest">'+best+'</b></span><button type="button" class="sbp-pause" id="sbpPause" aria-label="Pause">❚❚</button></div>'+
      '<canvas id="sbpCv" role="img" aria-label="SonikBoom Dash game area"></canvas>'+
      '<div class="sbp-tip" id="sbpTip" aria-live="polite"></div>'+
      '<div class="sbp-over" id="sbpOver"></div>'+
      '<div class="sbp-pad"><button type="button" class="sbp-b j" id="sbpJump">Jump</button><button type="button" class="sbp-b p" id="sbpPunch">💥 Boom</button></div>'+
    '</div>'+
    '<p class="sbp-note">Game points are for fun: they are not DN Coins and have no cash value. Your best score stays in this browser.</p>'+
    '<div class="sbp-row">'+
      '<div class="sbp-moves"><h2>Make him <em>dance.</em></h2><p>Pick a move and SonikBoom dances it across the page.</p><div class="sbp-mv" id="sbpMoves"></div><p class="sbp-off" id="sbpOff" hidden>Animation is turned off on this device. Turn it on from the footer to see the moves.</p></div>'+
      '<div class="sbp-where"><h2>Where can SonikBoom <em>take you?</em></h2><div class="sbp-links">'+ORBS.map(function(o){return '<a href="'+o.h+'" style="--k:'+o.k+'"><i aria-hidden="true">'+o.e+'</i><b>'+esc(o.n)+'</b><span>'+esc(o.t)+'</span></a>'}).join("")+'</div></div>'+
    '</div>'+
  '</div></div>';

  /* ---------- the turnable figure ---------- */
  var fig=host.querySelector(".sbp-3d"),tilt=host.querySelector(".sbp-tilt"),zb=host.querySelector(".sbp-zoom"),ry=-12,rx=4,zoom=false,drag=null;
  function setTilt(){tilt.style.transform="rotateY("+ry+"deg) rotateX("+rx+"deg) scale("+(zoom?1.7:1)+")";tilt.style.setProperty("--sh",(50+ry*1.4)+"%")}
  setTilt();
  fig.addEventListener("pointerdown",function(e){if(e.target===zb)return;drag={x:e.clientX,y:e.clientY,ry:ry,rx:rx};fig.setPointerCapture&&fig.setPointerCapture(e.pointerId)});
  fig.addEventListener("pointermove",function(e){
    if(drag){ry=Math.max(-40,Math.min(40,drag.ry+(e.clientX-drag.x)*.35));rx=Math.max(-18,Math.min(18,drag.rx-(e.clientY-drag.y)*.2))}
    else if(e.pointerType==="mouse"&&!RM.matches){var r=fig.getBoundingClientRect();ry=((e.clientX-r.left)/r.width-.5)*36;rx=-((e.clientY-r.top)/r.height-.5)*16}
    if(zoom){var r2=fig.getBoundingClientRect();tilt.style.transformOrigin=((e.clientX-r2.left)/r2.width*100)+"% "+((e.clientY-r2.top)/r2.height*100)+"%"}
    setTilt()});
  fig.addEventListener("pointerup",function(){drag=null});fig.addEventListener("pointercancel",function(){drag=null});
  fig.addEventListener("pointerleave",function(){if(!drag&&!zoom){ry=-12;rx=4;setTilt()}});
  zb.addEventListener("click",function(){zoom=!zoom;zb.setAttribute("aria-pressed",zoom);zb.textContent=zoom?"Zoom out":"Zoom";if(!zoom)tilt.style.transformOrigin="";setTilt()});

  /* ---------- dance buttons ---------- */
  var MV={steps:"Side steps",twirl:"Twirl",moonwalk:"Moonwalk",kick:"Flying kick",spin:"Spin",namaste:"Namaste bow",wiggle:"Wiggle",jumpsplit:"Star jump"};
  var mvBox=host.querySelector("#sbpMoves");
  Object.keys(MV).forEach(function(k){var b=document.createElement("button");b.type="button";b.className="btn ghost sm";b.textContent=MV[k];b.addEventListener("click",function(){if(window.SonikBoom&&SonikBoom.move&&!SonikBoom.isOff())SonikBoom.move(k);else offNote()});mvBox.appendChild(b)});
  function offNote(){var o=host.querySelector("#sbpOff");o.hidden=!(window.SonikBoom&&SonikBoom.isOff())}
  host.querySelector("[data-sbp-intro]").addEventListener("click",function(){if(window.SonikBoom&&SonikBoom.intro&&!SonikBoom.isOff())SonikBoom.intro();else offNote()});

  /* ---------- the game ---------- */
  var cv=host.querySelector("#sbpCv"),cx=cv.getContext("2d"),box=host.querySelector("#sbpGame"),over=host.querySelector("#sbpOver"),tipEl=host.querySelector("#sbpTip");
  var sEl=host.querySelector("#sbpScore"),cEl=host.querySelector("#sbpCoins"),bEl=host.querySelector("#sbpBest");
  var im=new Image();im.decoding="async";
  var W=800,H=340,G=280,dpr=1,state="ready",raf=0,lastT=0;
  var S;/* run state */
  function size(){
    var w=Math.min(1040,box.clientWidth||800);W=w;H=w<560?300:Math.round(Math.min(380,Math.max(320,w*.4)));G=H-54;
    dpr=Math.min(2,window.devicePixelRatio||1);cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);cv.style.height=H+"px";
    cx.setTransform(dpr,0,0,dpr,0,0);if(state!=="run")frame(0);
  }
  /* scenery made once: stars, the Himalaya, temple roofs and prayer flags */
  var stars=[],hills=[],temples=[];
  (function(){var i;for(i=0;i<70;i++)stars.push([Math.random(),Math.random()*.6,Math.random()*1.4+.3,Math.random()*6]);
    for(i=0;i<9;i++)hills.push([i/8,.22+Math.random()*.2,Math.random()<.6]);
    for(i=0;i<6;i++)temples.push([i/6+Math.random()*.08,1+Math.floor(Math.random()*3),.7+Math.random()*.5])})();
  function reset(){
    S={t:0,speed:W<560?300:340,dist:0,score:0,coins:0,y:G,vy:0,air:false,jumps:0,punch:0,pcool:0,hurt:0,
       things:[],parts:[],next:1.2,coinNext:.6,orbNext:5+Math.random()*4,got:[],tip:"",tipT:0,shake:0,holes:[]};
    sEl.textContent="0";cEl.textContent="0";
  }
  reset();
  var ph=function(){return W<560?78:96},pw=function(){return ph()*RATIO},px=function(){return W<560?56:96};
  function overGround(x){for(var i=0;i<S.holes.length;i++){var h=S.holes[i];if(x>h.x+6&&x<h.x+h.w-6)return false}return true}

  function jump(){
    if(state==="ready"||state==="over"){start();return}
    if(state!=="run")return;
    if(!S.air){S.vy=W<560?-760:-820;S.air=true;S.jumps=1;puff(px()+pw()/2,S.y,6)}
    else if(S.jumps<2){S.vy=W<560?-680:-720;S.jumps=2;ring(px()+pw()/2,S.y-ph()/2,"#efcf8b")}
  }
  function punch(){
    if(state==="ready"||state==="over"){start();return}
    if(state!=="run"||S.pcool>0)return;
    S.punch=.28;S.pcool=.45;ring(px()+pw()+18,S.y-ph()*.55,"#ea2844");
  }
  function start(){if(window.SonikBoom&&SonikBoom.stop)SonikBoom.stop();reset();state="run";over.classList.remove("on");over.innerHTML="";lastT=0;cancelAnimationFrame(raf);raf=requestAnimationFrame(loop);
    if(!im.src)im.src=FIG;try{box.scrollIntoView({block:"nearest",behavior:RM.matches?"auto":"smooth"})}catch(e){}}
  function pause(on){if(state==="run"&&on){state="paused";showOver("paused")}else if(state==="paused"&&!on){state="run";over.classList.remove("on");lastT=0;raf=requestAnimationFrame(loop)}}

  function spawn(){
    var r=Math.random(),lvl=Math.min(1,S.t/60),x=W+40;
    if(r<.3){S.things.push({k:"cone",x:x,w:30,h:38})}
    else if(r<.55){S.things.push({k:"bug",x:x,w:40,h:36,hp:1})}
    else if(r<.72+lvl*.06){S.things.push({k:"drone",x:x,w:52,h:22,yy:G-ph()-34,ph:Math.random()*6})}
    else{var hw=70+Math.random()*(40+lvl*40);S.holes.push({x:x,w:hw})}
    if(lvl>.5&&Math.random()<.25)S.things.push({k:"cone",x:x+150+Math.random()*60,w:30,h:38});
    S.next=Math.max(.62,1.45-lvl*.6)+Math.random()*.7;
  }
  function coinArc(){var n=4+Math.floor(Math.random()*4),x=W+40,hi=Math.random()<.5;
    for(var i=0;i<n;i++)S.things.push({k:"coin",x:x+i*34,yy:G-30-(hi?Math.sin(i/(n-1)*Math.PI)*110:0),r:11,s:Math.random()*6})}
  function orb(){var o=ORBS[Math.floor(Math.random()*ORBS.length)];S.things.push({k:"orb",x:W+40,yy:G-ph()-40-Math.random()*40,r:22,o:o,s:0})}

  function puff(x,y,n){for(var i=0;i<n;i++)S.parts.push({x:x,y:y,vx:-60-Math.random()*120,vy:-Math.random()*90,l:.5,c:"#c9b79c",r:3})}
  function ring(x,y,c){S.parts.push({x:x,y:y,ring:1,l:.45,L:.45,c:c})}
  function burst(x,y,c,n){for(var i=0;i<n;i++){var a=Math.PI*2*i/n;S.parts.push({x:x,y:y,vx:Math.cos(a)*(120+Math.random()*120),vy:Math.sin(a)*(120+Math.random()*120),l:.6,c:c,r:3+Math.random()*2})}}
  function hit(a,b){return a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y}

  function step(dt){
    S.t+=dt;S.speed=Math.min(W<560?640:760,S.speed+dt*9);var dx=S.speed*dt;S.dist+=dx;
    S.score+=dx/10*(1+S.t/120);
    /* the runner */
    S.vy+=2300*dt;S.y+=S.vy*dt;
    var footL=px()+pw()*.3,footR=px()+pw()*.7,ground=overGround(footL)||overGround(footR);
    if(S.y>=G&&ground&&S.vy>=0&&S.y-S.vy*dt<=G+4){if(S.air)puff(px()+pw()/2,G,4);S.y=G;S.vy=0;S.air=false;S.jumps=0}
    else if(S.y<G)S.air=true;
    if(S.y>H+120){return die("hole")}
    if(S.y>G+8&&!ground){S.air=true}
    S.punch=Math.max(0,S.punch-dt);S.pcool=Math.max(0,S.pcool-dt);S.tipT=Math.max(0,S.tipT-dt);S.shake=Math.max(0,S.shake-dt);
    /* spawning */
    S.next-=dt;S.coinNext-=dt;S.orbNext-=dt;
    if(S.next<=0)spawn();if(S.coinNext<=0){coinArc();S.coinNext=2.2+Math.random()*2.5}if(S.orbNext<=0){orb();S.orbNext=9+Math.random()*7}
    S.holes.forEach(function(h){h.x-=dx});S.holes=S.holes.filter(function(h){return h.x+h.w>-20});
    var me={x:px()+pw()*.22,y:S.y-ph()*.92,w:pw()*.56,h:ph()*.9},fist={x:px()+pw()*.6,y:S.y-ph()*1.05-14,w:pw()*.4+64,h:ph()*.85+14};
    for(var i=S.things.length-1;i>=0;i--){var o=S.things[i];o.x-=dx*(o.k==="drone"?1.12:1);
      if(o.x<-80){S.things.splice(i,1);continue}
      if(o.dead)continue;
      if(o.k==="coin"){var cb={x:o.x-o.r,y:o.yy-o.r,w:o.r*2,h:o.r*2};if(hit(me,cb)){o.dead=1;S.coins++;S.score+=10;burst(o.x,o.yy,"#efcf8b",6);S.things.splice(i,1)}continue}
      if(o.k==="orb"){var ob={x:o.x-o.r,y:o.yy-o.r,w:o.r*2,h:o.r*2};if(hit(me,ob)){S.things.splice(i,1);S.score+=100;burst(o.x,o.yy,o.o.k,14);ring(o.x,o.yy,o.o.k);
          if(S.got.indexOf(o.o)<0)S.got.push(o.o);S.tip=o.o.e+" "+o.o.n+": "+o.o.t;S.tipT=3.2;tipEl.textContent=S.tip}continue}
      var b=o.k==="drone"?{x:o.x,y:o.yy-o.h/2,w:o.w,h:o.h}:{x:o.x+4,y:G-o.h,w:o.w-8,h:o.h};
      if(S.punch>0&&(o.k==="bug"||o.k==="drone")&&hit(fist,b)){o.dead=1;S.score+=50;burst(o.x+o.w/2,b.y+b.h/2,o.k==="bug"?"#4ade80":"#38bdf8",16);ring(o.x+o.w/2,b.y+b.h/2,"#efcf8b");if(!RM.matches)S.shake=.18;S.things.splice(i,1);continue}
      if(hit(me,b))return die(o.k);
    }
    for(var j=S.parts.length-1;j>=0;j--){var p=S.parts[j];p.l-=dt;if(p.l<=0){S.parts.splice(j,1);continue}if(!p.ring){p.x+=(p.vx||0)*dt-dx*.3;p.y+=(p.vy||0)*dt;p.vy=(p.vy||0)+500*dt}}
    var sc=Math.floor(S.score);sEl.textContent=sc;cEl.textContent=S.coins;
  }
  function die(why){
    state="over";cancelAnimationFrame(raf);burst(px()+pw()/2,Math.min(S.y,G)-ph()/2,"#ea2844",18);if(!RM.matches)S.shake=.3;frame(0);
    var sc=Math.floor(S.score),nb=sc>best;if(nb){best=sc;try{localStorage.setItem(BKEY,String(best))}catch(e){}bEl.textContent=best}
    S.why=why;showOver("over",sc,nb);
  }
  function showOver(kind,sc,nb){
    var n=ne(),why={hole:"Into a pothole!",cone:"Tripped on a cone!",bug:"A bug got you!",drone:"Hit by a drone!"}[S.why]||"";
    if(kind==="ready")over.innerHTML='<div class="sbp-card"><p class="eyebrow">SonikBoom Dash</p><h3>Ready, <em>set, boom.</em></h3><p>Tap, Space or ↑ to jump. Tap twice for a double jump. X or the Boom button punches bugs and drones.</p><button type="button" class="btn" data-sbp-go>Start running</button></div>';
    else if(kind==="paused")over.innerHTML='<div class="sbp-card"><h3>Paused</h3><button type="button" class="btn" data-sbp-resume>Keep running</button></div>';
    else over.innerHTML='<div class="sbp-card"><p class="eyebrow">'+esc(why)+'</p><h3>'+(nb?'New best: <em>'+sc+'</em>':'Score: <em>'+sc+'</em>')+'</h3><p>🪙 '+S.coins+' coins · Best '+best+'</p>'+
      (S.got.length?'<p class="sbp-gotl">You found:</p><div class="sbp-got">'+S.got.map(function(o){return '<a href="'+o.h+'" style="--k:'+o.k+'"><i>'+o.e+'</i>'+esc(o.n)+'</a>'}).join("")+'</div>':'<p class="sbp-gotl">Grab a glowing orb next run to find a DIGITAL NEPAL service.</p>')+
      '<button type="button" class="btn" data-sbp-go>Run again</button></div>';
    over.classList.add("on");var b=over.querySelector("[data-sbp-go],[data-sbp-resume]");if(b&&kind!=="ready")setTimeout(function(){try{b.focus({preventScroll:true})}catch(e){}},60);
  }

  /* ---------- drawing ---------- */
  function sky(t){
    var g=cx.createLinearGradient(0,0,0,H);g.addColorStop(0,"#0b0a12");g.addColorStop(.6,"#2a0b16");g.addColorStop(1,"#3d0d1a");cx.fillStyle=g;cx.fillRect(0,0,W,H);
    cx.fillStyle="#fff";stars.forEach(function(s){cx.globalAlpha=.35+.35*Math.sin(t*1.5+s[3]);cx.fillRect((s[0]*W-(S.dist*.02))%W<0?(s[0]*W-(S.dist*.02))%W+W:(s[0]*W-(S.dist*.02))%W,s[1]*G,s[2],s[2])});cx.globalAlpha=1;
    /* moon */
    cx.fillStyle="#efcf8b";cx.globalAlpha=.85;cx.beginPath();cx.arc(W*.82,H*.2,18,0,7);cx.fill();cx.globalAlpha=.12;cx.beginPath();cx.arc(W*.82,H*.2,40,0,7);cx.fill();cx.globalAlpha=1;
    /* the Himalaya, far away */
    var off=(S.dist*.05)%W;cx.fillStyle="#2b2433";cx.beginPath();cx.moveTo(-off,G-20);
    for(var k=0;k<2;k++)hills.forEach(function(h){var x=h[0]*W+k*W-off;cx.lineTo(x-W/16,G-30);cx.lineTo(x,G-30-h[1]*H);cx.lineTo(x+W/16,G-30)});
    cx.lineTo(W*2,G);cx.lineTo(-off,G);cx.fill();
    cx.fillStyle="#e9e4ee";cx.globalAlpha=.75;for(var k2=0;k2<2;k2++)hills.forEach(function(h){if(!h[2])return;var x=h[0]*W+k2*W-off,top=G-30-h[1]*H;cx.beginPath();cx.moveTo(x,top);cx.lineTo(x-W/16*.32,top+h[1]*H*.32);cx.lineTo(x+W/16*.32,top+h[1]*H*.32);cx.fill()});cx.globalAlpha=1;
    /* temple roofs and prayer flags, closer */
    var o2=(S.dist*.22)%(W+200);
    for(var k3=0;k3<2;k3++)temples.forEach(function(tp,i){var x=tp[0]*(W+200)+k3*(W+200)-o2-100,s=tp[2]*(W<560?.8:1),base=G-6;
      cx.fillStyle="#1a1018";cx.fillRect(x-14*s,base-26*s,28*s,26*s);
      for(var f=0;f<tp[1];f++){var y=base-26*s-f*16*s,wd=(40-f*9)*s;cx.beginPath();cx.moveTo(x-wd,y);cx.lineTo(x,y-14*s);cx.lineTo(x+wd,y);cx.closePath();cx.fill();cx.fillStyle="#d6ab57";cx.globalAlpha=.5;cx.fillRect(x-wd,y-1,wd*2,1.5);cx.globalAlpha=1;cx.fillStyle="#1a1018"}
      cx.fillStyle="#d6ab57";cx.fillRect(x-1,base-26*s-tp[1]*16*s-20*s,2,8*s);cx.fillStyle="#1a1018";
      if(i%2===0){var cols=["#3b82f6","#f5f1ec","#d0142f","#16a34a","#f59e0b"],x2=x+70*s;cx.strokeStyle="#ffffff30";cx.beginPath();cx.moveTo(x,base-40*s);cx.quadraticCurveTo((x+x2)/2,base-22*s,x2,base-38*s);cx.stroke();
        for(var q=1;q<6;q++){var tt=q/6,fx=x+(x2-x)*tt,fy=base-40*s+((1-tt)*tt*2*18*s)+(-2*s*tt);cx.fillStyle=cols[q-1];cx.globalAlpha=.8;cx.fillRect(fx-3,fy,6,8*s);cx.globalAlpha=1}cx.fillStyle="#1a1018"}
    });
  }
  function ground(){
    cx.fillStyle="#141016";cx.fillRect(0,G,W,H-G);
    cx.fillStyle="#d6ab57";cx.fillRect(0,G,W,2);
    cx.fillStyle="#ffffff10";var o=S.dist%60;for(var x=-o;x<W;x+=60)cx.fillRect(x,G+18,30,3);
    S.holes.forEach(function(h){cx.fillStyle="#050405";cx.fillRect(h.x,G,h.w,H-G);cx.fillStyle="#ea284455";cx.fillRect(h.x,G,3,H-G);cx.fillRect(h.x+h.w-3,G,3,H-G)});
  }
  function thing(o,t){
    if(o.k==="cone"){var x=o.x,y=G;cx.fillStyle="#f97316";cx.beginPath();cx.moveTo(x+o.w/2,y-o.h);cx.lineTo(x+o.w,y);cx.lineTo(x,y);cx.fill();cx.fillStyle="#fff";cx.fillRect(x+o.w*.3,y-o.h*.55,o.w*.4,5);cx.fillRect(x+o.w*.18,y-o.h*.25,o.w*.64,5);cx.fillStyle="#7c2d12";cx.fillRect(x-3,y-4,o.w+6,4)}
    else if(o.k==="bug"){var bx=o.x,by=G-o.h,wob=Math.sin(t*14+o.x*.05)*2;cx.fillStyle="#15803d";cx.beginPath();cx.ellipse(bx+o.w/2,by+o.h/2+wob,o.w/2,o.h/2,0,0,7);cx.fill();
      cx.strokeStyle="#4ade80";cx.lineWidth=2;for(var l=0;l<3;l++){cx.beginPath();cx.moveTo(bx+8+l*12,by+o.h-6+wob);cx.lineTo(bx+4+l*12,by+o.h+2);cx.stroke()}
      cx.fillStyle="#bbf7d0";cx.font="700 13px ui-monospace,Menlo,monospace";cx.textAlign="center";cx.fillText("</>",bx+o.w/2,by+o.h/2+5+wob);cx.fillStyle="#fff";cx.fillRect(bx+6,by+8+wob,4,4)}
    else if(o.k==="drone"){var dy=o.yy+Math.sin(t*6+o.ph)*4;cx.fillStyle="#334155";cx.fillRect(o.x+10,dy-6,o.w-20,12);cx.fillStyle="#94a3b8";var sp=Math.sin(t*60)*10;cx.fillRect(o.x+2-sp/2,dy-12,16+sp,2);cx.fillRect(o.x+o.w-18-sp/2,dy-12,16+sp,2);cx.fillRect(o.x+9,dy-11,2,6);cx.fillRect(o.x+o.w-11,dy-11,2,6);cx.fillStyle="#ea2844";cx.beginPath();cx.arc(o.x+o.w/2,dy+2,3,0,7);cx.fill()}
    else if(o.k==="coin"){var sq=Math.abs(Math.cos(t*4+o.s));cx.fillStyle="#d6ab57";cx.beginPath();cx.ellipse(o.x,o.yy,o.r*sq+1,o.r,0,0,7);cx.fill();cx.fillStyle="#efcf8b";cx.beginPath();cx.ellipse(o.x,o.yy,(o.r-3)*sq+.5,o.r-3,0,0,7);cx.fill();
      if(sq>.5){cx.fillStyle="#7a5a1c";cx.font="800 8px Inter,sans-serif";cx.textAlign="center";cx.fillText("DN",o.x,o.yy+3)}}
    else if(o.k==="orb"){var oy=o.yy+Math.sin(t*3)*6,g=cx.createRadialGradient(o.x,oy,2,o.x,oy,o.r*1.8);g.addColorStop(0,o.o.k);g.addColorStop(1,"transparent");cx.fillStyle=g;cx.beginPath();cx.arc(o.x,oy,o.r*1.8,0,7);cx.fill();
      cx.fillStyle="#0b0a12";cx.beginPath();cx.arc(o.x,oy,o.r,0,7);cx.fill();cx.strokeStyle=o.o.k;cx.lineWidth=3;cx.stroke();cx.font="20px system-ui,'Apple Color Emoji','Segoe UI Emoji',sans-serif";cx.textAlign="center";cx.fillText(o.o.e,o.x,oy+7)}
  }
  function hero(t){
    var h=ph(),w=pw(),x=px(),y=Math.min(S.y,H+40),run=state==="run"&&!S.air,bob=run?Math.abs(Math.sin(t*16))*-5:0,
        lean=S.punch>0?14:(S.air?Math.max(-14,Math.min(14,S.vy/60)):6),sx=S.punch>0?1.12:1,sy=run?1-Math.abs(Math.sin(t*16))*.04:1;
    /* shadow */
    if(overGround(x+w/2)){var lift=Math.max(0,Math.min(1,(G-y)/160));cx.fillStyle="rgba(0,0,0,"+(.45*(1-lift*.6))+")";cx.beginPath();cx.ellipse(x+w/2,G+2,w*.42*(1-lift*.4),5,0,0,7);cx.fill()}
    /* speed trail */
    if(state==="run"&&im.complete&&im.naturalWidth){for(var i=1;i<=2;i++){cx.globalAlpha=.12/i;cx.drawImage(im,x-i*14,y-h+bob,w,h)}cx.globalAlpha=1}
    cx.save();cx.translate(x+w/2,y+bob);cx.rotate(lean*Math.PI/180);cx.scale(sx,sy);
    if(im.complete&&im.naturalWidth)cx.drawImage(im,-w/2,-h,w,h);else{cx.fillStyle="#efcf8b";cx.fillRect(-w/2,-h,w,h)}
    cx.restore();
    if(S.punch>0){var a=S.punch/.28;cx.strokeStyle="rgba(239,207,139,"+a+")";cx.lineWidth=3;for(var k=0;k<3;k++){cx.beginPath();cx.moveTo(x+w,y-h*.55+(k-1)*10);cx.lineTo(x+w+40+(1-a)*30,y-h*.55+(k-1)*14);cx.stroke()}}
  }
  function frame(t){
    cx.save();if(S.shake>0){cx.translate((Math.random()-.5)*8,(Math.random()-.5)*8)}
    sky(t);ground();S.things.forEach(function(o){thing(o,t)});hero(t);
    S.parts.forEach(function(p){if(p.ring){var k=1-p.l/p.L;cx.strokeStyle=p.c;cx.globalAlpha=1-k;cx.lineWidth=3;cx.beginPath();cx.arc(p.x,p.y,8+k*46,0,7);cx.stroke();cx.globalAlpha=1}else{cx.globalAlpha=Math.max(0,p.l/.6);cx.fillStyle=p.c;cx.beginPath();cx.arc(p.x,p.y,p.r,0,7);cx.fill();cx.globalAlpha=1}});
    if(S.tipT>0&&state==="run"){var a=Math.min(1,S.tipT*2);cx.globalAlpha=a;cx.font="600 "+(W<560?12:14)+"px Inter,system-ui,sans-serif";var tw=Math.min(W-24,cx.measureText(S.tip).width+28);
      cx.fillStyle="#fffaf0";if(cx.roundRect){cx.beginPath();cx.roundRect((W-tw)/2,12,tw,32,14);cx.fill()}else cx.fillRect((W-tw)/2,12,tw,32);
      cx.fillStyle="#1c1410";cx.textAlign="center";cx.fillText(S.tip,W/2,33,W-40);cx.globalAlpha=1}
    cx.restore();
  }
  function loop(ts){
    if(state!=="run")return;
    if(!lastT)lastT=ts;var dt=Math.min(.05,(ts-lastT)/1000);lastT=ts;
    step(dt);if(state==="run"){frame(ts/1000);raf=requestAnimationFrame(loop)}
  }

  /* ---------- controls ---------- */
  var onPage=function(){return (location.hash||"").replace(/^#/,"")==="play"||/^(game|sonikboom|sonikboom-dash)$/.test((location.hash||"").slice(1))};
  document.addEventListener("keydown",function(e){
    if(!onPage()||e.altKey||e.ctrlKey||e.metaKey)return;
    var tg=e.target;if(tg&&(tg.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName)))return;
    if(document.querySelector(".sbintro,#agent.on,.sheet.on,.modal.on"))return;
    var k=e.key;
    if(k===" "||k==="ArrowUp"||k==="w"||k==="W"){if(state==="ready"&&tg&&tg.closest&&tg.closest("a,button")&&!tg.closest("#sbpGame"))return;e.preventDefault();if(state==="paused")pause(false);else jump()}
    else if(k==="x"||k==="X"||k==="j"||k==="J"||k==="ArrowRight"){if(state==="run"){e.preventDefault();punch()}}
    else if(k==="p"||k==="P"||k==="Escape"){if(state==="run")pause(true);else if(state==="paused")pause(false)}
  });
  cv.addEventListener("pointerdown",function(e){e.preventDefault();if(state==="paused")pause(false);else jump()});
  host.querySelector("#sbpJump").addEventListener("pointerdown",function(e){e.preventDefault();if(state==="paused")pause(false);else jump()});
  host.querySelector("#sbpPunch").addEventListener("pointerdown",function(e){e.preventDefault();punch()});
  host.querySelector("#sbpJump").addEventListener("click",function(e){if(e.detail===0)jump()});
  host.querySelector("#sbpPunch").addEventListener("click",function(e){if(e.detail===0)punch()});
  host.querySelector("#sbpPause").addEventListener("click",function(){if(state==="run")pause(true);else if(state==="paused")pause(false)});
  over.addEventListener("click",function(e){if(e.target.closest("[data-sbp-go]"))start();else if(e.target.closest("[data-sbp-resume]"))pause(false)});
  host.querySelector("[data-sbp-start]").addEventListener("click",function(e){e.preventDefault();start()});
  document.addEventListener("visibilitychange",function(){if(document.hidden)pause(true)});
  function route(){if(onPage()){if(!im.src)im.src=FIG;size();if(state==="ready")showOver("ready");offNote()}else pause(true)}
  window.addEventListener("hashchange",route);window.addEventListener("resize",function(){if(onPage())size()});
  im.onload=function(){if(state!=="run")frame(0)};
  route();
  window.SBGame={running:function(){return state==="run"},start:start};
})();
