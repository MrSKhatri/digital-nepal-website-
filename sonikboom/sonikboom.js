/* SonikBoom: the Digital Nepal mascot who dashes in, says hello, dances and booms across the site.
   Its own module, kept apart from the site code: sonikboom/sonikboom.js + sonikboom/sonikboom.css.
   Animation engine: anime.js v3.2.2 by Julian Garnier, MIT licence (sonikboom/vendor/anime-LICENSE.md),
   https://github.com/juliangarnier/anime
   Original artwork: the mascot is the founder's own figure (sonikboom/sonikboom-figure.webp).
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
  var SAY_EN=["Namaste! I'm SonikBoom 🙏","Need code help? Ask me!","I can find free research sources 📚","Let's write your project brief ✍️","Websites, apps, automation. Ask me!"];
  var SAY_NE=["नमस्ते! म SonikBoom 🙏","कोडमा मद्दत चाहियो? सोध्नुस्!","निःशुल्क रिसर्च स्रोत खोजिदिन्छु 📚","तपाईंको प्रोजेक्ट ब्रिफ लेखौँ ✍️"];
  var sayN=0;
  var stage,run,body,shadow,say,ghosts=[],lines=[],busy=false,last=0,P,hist=[];

  /* several values in a row: turn [a,b,c,...] into anime.js keyframes spread over the step */
  function kf(v,d){var o=[{value:v[0],duration:0}],n=v.length-1;for(var i=1;i<=n;i++)o.push({value:v[i],duration:d/n});return o}
  function el(cls,parent,html){var d=document.createElement("div");d.className=cls;if(html)d.innerHTML=html;(parent||stage).appendChild(d);return d}
  function img(){return '<img src="'+FIG+'" alt="" decoding="async" draggable="false">'}
  function build(){
    if(stage)return;
    stage=document.createElement("div");stage.className="sbstage";stage.setAttribute("aria-hidden","true");stage.style.display="none";
    document.body.appendChild(stage);
    for(var i=0;i<6;i++)lines.push(el("sbline"));
    for(var g=0;g<4;g++)ghosts.push(el("sbghost",null,img()));
    run=el("sbrun");shadow=el("sbshadow",run);
    body=el("sbbody",run,img());
    say=el("sbsay");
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
  /* the friendly hello bubble beside the mascot's head */
  function hello(x,y,w){
    var list=ne()?SAY_NE:SAY_EN,t=list[sayN++%list.length];
    say.textContent=t;say.style.opacity=0;
    var bw=say.offsetWidth,right=x+w+bw+12<innerWidth;
    say.className="sbsay"+(right?"":" l");
    var bx=right?x+w*.82:x+w*.18-bw,by=y-8;
    A({targets:say,translateX:[bx,bx],translateY:[by+10,by],scale:[.6,1],opacity:[{value:1,duration:200},{value:1,duration:1500},{value:0,duration:260}],easing:"easeOutBack",duration:1960});
  }
  /* the run: dash in, say hello, dance (steps, twirl, a karate punch), boom, dash out */
  function dash(force){
    if(busy||isOff()||document.hidden)return;
    if(!force&&Date.now()-last<GAP)return;
    if(document.querySelector("#agent.on,.sheet.on,.modal.on"))return;
    build();busy=true;last=Date.now();show();
    var h=mob()?104:140,w=Math.round(h*RATIO),W=innerWidth,H=innerHeight;
    stage.style.setProperty("--sbw",w+"px");stage.style.setProperty("--sbh",h+"px");
    var ltr=Math.random()<.7,y=Math.round(Math.max(110,H*(.3+Math.random()*.35))),mid=Math.round(W*(.3+Math.random()*.3)),
        start=ltr?-w-60:W+60,end=ltr?W+60:-w-60,lean=ltr?16:-16,dir=ltr?1:-1;
    P={x:start,y:y,hop:0,lean:0,sx:1,sy:1,flip:1};hist=[];
    var tl=A.timeline({targets:P,update:draw,complete:function(){busy=false;ghosts.forEach(function(g){g.style.opacity=0});rest()}});
    tl.add({x:mid,lean:[0,lean],duration:620,easing:"easeOutExpo",begin:function(){streaks(start,mid,y,h)}})
      /* land with a squish */
      .add({lean:[lean,0],sx:[1.14,1],sy:[.84,1],duration:360,easing:"easeOutElastic(1,.5)",begin:function(){hello(mid,y,w)}})
      /* side steps with little hops */
      .add({x:kf([mid,mid-14,mid+14,mid-10,mid],900),hop:kf([0,-16,0,-16,0],900),lean:kf([0,-9,9,-7,0],900),easing:"easeInOutSine"})
      /* a happy twirl */
      .add({flip:kf([1,-1,1],560),hop:kf([0,-34,0],560),sy:kf([1,1.06,1],560),easing:"easeInOutQuad"})
      /* karate punch pose, then the boom */
      .add({sx:kf([1,1.12,1],360),lean:kf([0,-7*dir,0],360),easing:"easeOutBack",begin:function(){boom(P.x+w/2,P.y+h*.4,true)}})
      .add({x:end,lean:[0,lean*1.2],duration:520,easing:"easeInExpo",begin:function(){streaks(mid,end,y,h)}});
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
    setTimeout(function(){dash(true)},2500);
    window.addEventListener("hashchange",function(){setTimeout(dash,700)});
    setInterval(function(){dash()},IDLE);
    document.addEventListener("visibilitychange",function(){if(document.hidden&&stage&&!busy)stage.style.display="none"});
  }
  window.SonikBoom={dash:function(){dash(true)},boom:function(x,y){boom(x,y,true)},isOff:isOff};
  if(document.readyState==="complete")start();else window.addEventListener("load",start);
})();
