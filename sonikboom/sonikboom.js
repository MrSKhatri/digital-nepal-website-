/* SonikBoom: the Digital Nepal mascot who dashes in, says hello, dances and booms across the site.
   Its own module, kept apart from the site code: sonikboom/sonikboom.js + sonikboom/sonikboom.css.
   Animation engine: anime.js v3.2.2 by Julian Garnier, MIT licence (sonikboom/vendor/anime-LICENSE.md),
   https://github.com/juliangarnier/anime
   Original artwork: the mascot is the founder's own figure (sonikboom/sonikboom-figure*.webp).
   Moves: steps, twirl, moonwalk, kick, spin, namaste, wiggle, jump split. Tips link to the site's own pages.
   No game characters, art or sounds are used.
   Light by design: nothing runs for visitors who ask for reduced motion or turn it off, nothing takes
   clicks or covers text (the stage ignores the mouse), and it rests while the tab is hidden. */
(function(){
  "use strict";
  var A=window.anime; if(!A||!document.body)return;
  var FIG="sonikboom/sonikboom-figure.webp?v=2", KEY="dn-sb-motion", GAP=12000, IDLE=45000, RATIO=191/320;
  var RM=window.matchMedia?matchMedia("(prefers-reduced-motion: reduce)"):{matches:false};
  var store={get:function(){try{return localStorage.getItem(KEY)}catch(e){return null}},set:function(v){try{localStorage.setItem(KEY,v)}catch(e){}}};
  var isOff=function(){return RM.matches||store.get()==="off"};
  var mob=function(){return innerWidth<640};
  var ne=function(){return document.documentElement.lang==="ne"};
  var HI="sonikboom/sonikboom-figure-640.webp?v=3", BIG="sonikboom/sonikboom-figure-960.webp?v=3", IKEY="dn-sb-intro";
  /* what SonikBoom says: a hello first, then short tips that point to the site's own pages (tap a tip to go there) */
  var SAY_EN=[["Namaste! I'm SonikBoom 🙏"],["Need a website? Studio builds from Rs 15,000 →","#studio"],["Play SonikBoom Dash with me 🎮 →","#play"],["Netflix, ChatGPT, Canva on your own account →","#shop"],["Live IELTS and language classes in DLEP →","#courses"],["Send your spreadsheets, we automate them →","#consult"],["Hire Nepali talent, or find work →","#work"],["Get found on Google and TikTok →","#boost"],["Watch our videos, collect DN Coins 🪙 →","#earn"],["Code help or research sources? Ask me!"],["See this week's MEGA Deals 🔥 →","#deals"]];
  var SAY_NE=[["नमस्ते! म SonikBoom 🙏"],["वेबसाइट चाहियो? Studio मा रु १५,००० देखि →","#studio"],["मसँग SonikBoom Dash खेल्नुस् 🎮 →","#play"],["Netflix, ChatGPT, Canva आफ्नै खातामा →","#shop"],["IELTS र भाषा कक्षा DLEP मा →","#courses"],["स्प्रेडसिट पठाउनुस्, हामी अटोमेट गर्छौँ →","#consult"],["नेपाली प्रतिभा खोज्नुस्, वा काम पाउनुस् →","#work"],["Google र TikTok मा भेटिनुस् →","#boost"],["भिडियो हेर्नुस्, DN Coin जम्मा गर्नुस् 🪙 →","#earn"],["कोड वा रिसर्चमा मद्दत? सोध्नुस्!"],["यो हप्ताका MEGA Deals 🔥 →","#deals"]];
  var sayN=0,curTl=null;
  var stage,run,body,shadow,say,ghosts=[],lines=[],busy=false,last=0,P,hist=[];

  /* several values in a row: turn [a,b,c,...] into anime.js keyframes spread over the step */
  function kf(v,d){var o=[{value:v[0],duration:0}],n=v.length-1;for(var i=1;i<=n;i++)o.push({value:v[i],duration:d/n});return o}
  function el(cls,parent,html){var d=document.createElement("div");d.className=cls;if(html)d.innerHTML=html;(parent||stage).appendChild(d);return d}
  function img(hi){return '<img src="'+FIG+'"'+(hi?' srcset="'+FIG+' 1x, '+HI+' 2x"':'')+' alt="" decoding="async" draggable="false">'}
  function build(){
    if(stage)return;
    stage=document.createElement("div");stage.className="sbstage";stage.setAttribute("aria-hidden","true");stage.style.display="none";
    document.body.appendChild(stage);
    for(var i=0;i<6;i++)lines.push(el("sbline"));
    for(var g=0;g<4;g++)ghosts.push(el("sbghost",null,img()));
    run=el("sbrun");shadow=el("sbshadow",run);
    body=el("sbbody",run,img(true));
    say=document.createElement("a");say.className="sbsay";say.tabIndex=-1;stage.appendChild(say);
  }
  function show(){stage.style.display="block"}
  function rest(){if(stage&&!busy)stage.style.display="none"}

  /* one frame: place the mascot and let the golden after-images follow its recent path */
  function draw(){
    run.style.transform="translate3d("+P.x+"px,"+P.y+"px,0)";
    body.style.transform="translateY("+P.hop+"px) rotate("+P.lean+"deg) scale("+(P.sx*P.flip)+","+P.sy+")";
    var lift=Math.min(1,-P.hop/60);shadow.style.transform="scale("+(1-lift*.45)+")";shadow.style.opacity=(1-lift*.6).toFixed(2);
    hist.push([P.x,P.y+P.hop,P.lean]);if(hist.length>40)hist.shift();
    var n=mob()?2:ghosts.length,prev=hist[hist.length-2]||hist[hist.length-1],speed=Math.abs(P.x-prev[0]);
    for(var i=0;i<ghosts.length;i++){
      var h=hist[Math.max(0,hist.length-1-(i+1)*2)],o=i<n?Math.min(.55,speed/50)*(1-i/n):0;
      ghosts[i].style.transform="translate3d("+h[0]+"px,"+h[1]+"px,0) rotate("+h[2]+"deg) scale("+(1-i*.06)+")";ghosts[i].style.opacity=o.toFixed(2);
    }
  }
  function streaks(from,to,y,h){
    var n=mob()?3:lines.length,dir=to>from?1:-1;
    for(var i=0;i<n;i++){(function(l,i){
      var w=60+Math.random()*120,top=y+h*(.2+Math.random()*.7);
      l.style.width=w+"px";l.style.transform="translate3d("+from+"px,"+top+"px,0) scaleX("+dir+")";
      A({targets:l,translateX:[from,to-dir*w],translateY:[top,top],scaleX:[dir,dir],opacity:[{value:.9,duration:120},{value:0,duration:380}],delay:i*45,easing:"easeOutQuad",duration:500});
    })(lines[i],i)}
  }
  /* the boom: shock rings, sparks, little hearts and an optional word, centred on x,y */
  function boom(x,y,big){
    if(isOff())return;build();show();
    var made=[],k=big?(mob()?10:16):(mob()?6:9);
    for(var r=0;r<(big?2:1);r++){var ring=el("sbring");made.push(ring);
      A({targets:ring,translateX:[x,x],translateY:[y,y],scale:[.2,big?7:3.5],opacity:[1,0],borderWidth:[4,1],easing:"easeOutExpo",duration:big?900:650,delay:r*140})}
    for(var i=0;i<k;i++){var heart=big&&i%4===0,sp=el("sbspark"+(heart?" h":i%3?"":" r"));if(heart)sp.textContent="♥";made.push(sp);
      var a=Math.PI*2*i/k+Math.random()*.4,d=(big?90:50)+Math.random()*(big?90:40);
      A({targets:sp,translateX:[x,x+Math.cos(a)*d],translateY:[y,y+Math.sin(a)*d-(heart?30:0)],scale:[heart?1.4:1.2,0],opacity:[1,0],easing:"easeOutCubic",duration:700+Math.random()*400})}
    if(big){var w=el("sbword");w.textContent="SonikBoom!";made.push(w);
      w.style.left=x+"px";w.style.top=(y-(mob()?90:120))+"px";
      A({targets:w,translateX:["-50%","-50%"],translateY:["-50%","-50%"],scale:kf([.5,1.08,1],600),opacity:[{value:1,duration:180},{value:1,duration:520},{value:0,duration:300}],easing:"easeOutBack",duration:1000})}
    setTimeout(function(){made.forEach(function(m){m.remove()});rest()},1400);
  }
  /* the speech bubble beside the head: a hello, or a tip that links to one of the site's pages */
  function hello(x,y,w,text){
    var list=ne()?SAY_NE:SAY_EN,it=text?[text]:list[sayN++%list.length];
    if(!text&&it[1]&&location.hash===it[1])it=list[sayN++%list.length];
    say.textContent=it[0];say.style.opacity=0;
    if(it[1]){say.href=it[1];say.classList.add("go")}else{say.removeAttribute("href");say.classList.remove("go")}
    var bw=say.offsetWidth,right=x+w+bw+12<innerWidth;
    say.className="sbsay"+(right?"":" l")+(it[1]?" go":"");
    var bx=Math.max(8,Math.min(innerWidth-bw-8,right?x+w*.82:x+w*.18-bw)),by=y-8,hold=it[1]?2600:1500;
    A({targets:say,translateX:[bx,bx],translateY:[by+10,by],scale:[.6,1],opacity:[{value:1,duration:200},{value:1,duration:hold},{value:0,duration:260}],easing:"easeOutBack",duration:hold+460});
  }
  /* the moves; each adds its steps to the dance. c = {mid,w,h,dir,lean} */
  var MOVES={
    steps:function(tl,c){tl.add({x:kf([c.mid,c.mid-14,c.mid+14,c.mid-10,c.mid],900),hop:kf([0,-16,0,-16,0],900),lean:kf([0,-9,9,-7,0],900),easing:"easeInOutSine"})},
    twirl:function(tl){tl.add({flip:kf([1,-1,1],560),hop:kf([0,-34,0],560),sy:kf([1,1.06,1],560),easing:"easeInOutQuad"})},
    moonwalk:function(tl,c){var b=c.mid-c.dir*70;tl.add({x:kf([c.mid,c.mid-c.dir*35,b],1100),hop:kf([0,-5,0,-5,0,-5,0],1100),lean:kf([0,-5*c.dir,-5*c.dir,0],1100),easing:"linear"}).add({x:[b,c.mid],hop:kf([0,-22,0],420),easing:"easeOutQuad"});c.at=c.mid},
    kick:function(tl,c){tl.add({hop:kf([0,-70,-70,0],760),lean:kf([0,-10*c.dir,38*c.dir,0],760),sy:kf([1,.9,1.05,1],760),easing:"easeOutQuad",begin:function(){setTimeout(function(){boom(P.x+c.w*(c.dir>0?1:0),P.y+P.hop+c.h*.55,false)},330)}})},
    spin:function(tl){tl.add({flip:kf([1,-1,1,-1,1,-1,1],780),hop:kf([0,-12,0,-12,0],780),sy:kf([1,.92,1,.92,1],780),easing:"linear"})},
    namaste:function(tl,c){tl.add({sy:kf([1,.88,.88,1],900),lean:kf([0,14*c.dir,14*c.dir,0],900),easing:"easeInOutSine",begin:function(){hello(P.x,P.y,c.w,ne()?"नमस्ते 🙏":"Namaste 🙏")}})},
    wiggle:function(tl){tl.add({lean:kf([0,-14,14,-14,14,0],760),sx:kf([1,1.06,.96,1.06,.96,1],760),easing:"easeInOutSine"})},
    jumpsplit:function(tl){tl.add({hop:kf([0,-60,0],620),sx:kf([1,1.25,1],620),sy:kf([1,.86,1],620),easing:"easeOutQuad"})}
  };
  var NAMES=Object.keys(MOVES);
  function pick(n,first){var pool=NAMES.filter(function(k){return k!==first}),out=first?[first]:[];while(out.length<n){var k=pool.splice(Math.floor(Math.random()*pool.length),1)[0];out.push(k)}return out}
  /* the run: dash in, say hello or a tip, two moves (or the one asked for), a karate finish with a boom, dash out */
  function dash(force,want){
    if(busy||isOff()||document.hidden)return;
    if(!force&&Date.now()-last<GAP)return;
    if(document.querySelector("#agent.on,.sheet.on,.modal.on,.sbintro"))return;
    if(!want&&location.hash==="#play"&&window.SBGame&&SBGame.running())return;
    build();busy=true;last=Date.now();show();
    var h=mob()?104:140,w=Math.round(h*RATIO),W=innerWidth,H=innerHeight;
    stage.style.setProperty("--sbw",w+"px");stage.style.setProperty("--sbh",h+"px");
    var ltr=Math.random()<.7,y=Math.round(Math.max(110,H*(.3+Math.random()*.35))),mid=Math.round(W*(.3+Math.random()*.3)),
        start=ltr?-w-60:W+60,end=ltr?W+60:-w-60,lean=ltr?16:-16,dir=ltr?1:-1,c={mid:mid,w:w,h:h,dir:dir,lean:lean};
    P={x:start,y:y,hop:0,lean:0,sx:1,sy:1,flip:1};hist=[];
    var tl=curTl=A.timeline({targets:P,update:draw,complete:function(){busy=false;curTl=null;ghosts.forEach(function(g){g.style.opacity=0});rest()}});
    tl.add({x:mid,lean:[0,lean],duration:620,easing:"easeOutExpo",begin:function(){streaks(start,mid,y,h)}})
      .add({lean:[lean,0],sx:[1.14,1],sy:[.84,1],duration:360,easing:"easeOutElastic(1,.5)",begin:function(){if(want!=="namaste")hello(mid,y,w)}});
    pick(want&&MOVES[want]?1:2,want&&MOVES[want]?want:null).forEach(function(k){MOVES[k](tl,c)});
    if(want&&MOVES[want])MOVES[pick(1,null)[0]](tl,c);
    /* karate punch pose, then the boom */
    tl.add({sx:kf([1,1.12,1],360),lean:kf([0,-7*dir,0],360),easing:"easeOutBack",begin:function(){boom(P.x+w/2,P.y+h*.4,true)}})
      .add({x:end,lean:[0,lean*1.2],duration:520,easing:"easeInExpo",begin:function(){streaks(mid,end,y,h)}});
  }

  /* the intro: once a week, SonikBoom drops in with the site's own type and colours; any tap, key or Skip ends it */
  function intro(force){
    if(isOff()||document.querySelector(".sbintro"))return false;
    var h=(location.hash||"").slice(1);if(!force&&/^(checkout|pay|account|p-)/.test(h))return false;
    var seen=0;try{seen=+localStorage.getItem(IKEY)||0}catch(e){}
    if(!force&&Date.now()-seen<7*864e5)return false;
    try{localStorage.setItem(IKEY,String(Date.now()))}catch(e){}
    var n=ne(),o=document.createElement("div");o.className="sbintro";
    o.innerHTML='<div class="sbi-glow" aria-hidden="true"></div><div class="sbi-ring" aria-hidden="true"></div><div class="sbi-ring b" aria-hidden="true"></div>'+
      '<img class="sbi-fig" src="'+HI+'" alt="" draggable="false">'+
      '<div class="sbi-copy"><p class="sbi-eye">'+(n?"DIGITAL NEPAL प्रस्तुत गर्छ":"DIGITAL NEPAL presents")+'</p>'+
      '<h2 class="sbi-name" aria-label="SonikBoom">'+"SonikBoom".split("").map(function(ch,i){return '<span'+(i>4?' class="g"':'')+'>'+ch+'</span>'}).join("")+'</h2>'+
      '<p class="sbi-tag">'+(n?"नेपालको डिजिटल घरमा तपाईंको साथी।":"Your guide to Nepal's digital home.")+'</p></div>'+
      '<button type="button" class="sbi-skip">'+(n?"छोड्नुस्":"Skip")+'</button>';
    document.body.appendChild(o);
    var done=false,t1,fin=function(){if(done)return;done=true;clearTimeout(t1);document.removeEventListener("keydown",key);
      A({targets:o,opacity:[1,0],duration:380,easing:"easeOutQuad",complete:function(){o.remove();last=Date.now()-GAP+1500}})};
    var key=function(e){if(e.key==="Escape"||e.key==="Enter"||e.key===" ")fin()};
    o.addEventListener("click",fin);document.addEventListener("keydown",key);
    var fig=o.querySelector(".sbi-fig");
    A.timeline({easing:"easeOutExpo"})
      .add({targets:o,opacity:[0,1],duration:260,easing:"linear"})
      .add({targets:fig,translateY:[-innerHeight-200,0],rotate:[-25,0],duration:700,easing:"easeInQuad"})
      .add({targets:fig,scaleX:[1.18,1],scaleY:[.82,1],duration:520,easing:"easeOutElastic(1,.45)"})
      .add({targets:".sbi-ring",scale:[.2,4.5],opacity:[.9,0],duration:900,delay:A.stagger(150)},"-=520")
      .add({targets:".sbi-eye",opacity:[0,1],translateY:[12,0],duration:420},"-=860")
      .add({targets:".sbi-name span",opacity:[0,1],translateY:[40,0],rotate:[12,0],duration:620,delay:A.stagger(45)},"-=700")
      .add({targets:".sbi-tag",opacity:[0,1],translateY:[14,0],duration:520},"-=380")
      .add({targets:fig,translateY:kf([0,-26,0,-14,0],900),rotate:kf([0,-6,6,-3,0],900),easing:"easeInOutSine"},"-=300");
    t1=setTimeout(fin,4300);
    return true;
  }

  /* a little jig on the SonikBoom buttons when you point at them */
  function jig(e){
    var t=e.target.closest&&e.target.closest(".sbhdr,#agFab,.hsb,.sbfoot,[data-agent-open]");if(!t||RM.matches)return;
    var a=t.querySelector(".sbav,.agav");if(!a)return;a.classList.remove("sbjig");void a.offsetWidth;a.classList.add("sbjig");
  }
  document.addEventListener("mouseover",jig,{passive:true});
  document.addEventListener("focusin",jig);
  /* opening SonikBoom makes a small boom where you pressed */
  document.addEventListener("click",function(e){
    var t=e.target.closest&&e.target.closest("[data-agent-open]");if(!t)return;
    var r=t.getBoundingClientRect();boom(e.clientX||r.left+r.width/2,e.clientY||r.top+r.height/2,false);
  });

  /* visitors can turn the animation off; the choice is kept in this browser only */
  function mark(){document.documentElement.classList.toggle("sb-off",store.get()==="off")}
  function toggleBtn(){
    var host=document.querySelector(".sbfoot>div");if(!host||RM.matches)return;
    var b=document.createElement("button");b.type="button";b.className="sbmotion";
    var label=function(){b.textContent=store.get()==="off"?"Turn SonikBoom animation on":"Turn SonikBoom animation off"};label();
    b.addEventListener("click",function(){var was=store.get()==="off";store.set(was?"on":"off");label();mark();if(was)setTimeout(function(){dash(true)},150);else if(stage)stage.style.display="none"});
    host.appendChild(document.createElement("br"));host.appendChild(b);
  }
  function credit(){var c=document.getElementById("credits");if(!c||c.querySelector(".sbcred"))return;
    var s=document.createElement("span");s.className="sbcred";s.innerHTML=' SonikBoom animation made with <a href="https://github.com/juliangarnier/anime" target="_blank" rel="noopener">anime.js</a> by Julian Garnier (MIT licence).';c.appendChild(s)}

  function start(){
    mark();toggleBtn();credit();
    if(!isOff()){var pre=new Image();pre.src=FIG}
    var showed=intro(false);
    setTimeout(function(){dash(true)},showed?5600:2500);
    window.addEventListener("hashchange",function(){setTimeout(dash,700)});
    setInterval(function(){dash()},IDLE);
    document.addEventListener("visibilitychange",function(){if(document.hidden&&stage&&!busy)stage.style.display="none"});
  }
  /* stop the page dancer at once (the game calls this when a run starts) */
  function stop(){if(curTl){try{curTl.pause()}catch(e){}curTl=null}busy=false;if(stage){stage.style.display="none";if(say)say.style.opacity=0}}
  window.SonikBoom={dash:function(){dash(true)},stop:stop,move:function(k){var n=0;(function tryIt(){if(!busy||n++>12)return dash(true,k);setTimeout(tryIt,400)})()},moves:NAMES,intro:function(){return intro(true)},boom:function(x,y){boom(x,y,true)},isOff:isOff,figure:{small:FIG,hi:HI,big:BIG}};
  if(document.readyState==="complete")start();else window.addEventListener("load",start);
})();
