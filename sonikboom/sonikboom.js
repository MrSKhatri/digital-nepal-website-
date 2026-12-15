/* SonikBoom: the Digital Nepal avatar that dashes, dances and booms across the site.
   Its own module, kept apart from the site code: sonikboom/sonikboom.js + sonikboom/sonikboom.css.
   Animation engine: anime.js v3.2.2 by Julian Garnier, MIT licence (sonikboom/vendor/anime-LICENSE.md),
   https://github.com/juliangarnier/anime
   Original artwork: the avatar is the founder's own photo. No game characters, art or sounds are used.
   Light by design: nothing runs for visitors who ask for reduced motion or turn it off, nothing takes
   clicks or covers text (the stage ignores the mouse), and it rests while the tab is hidden. */
(function(){
  "use strict";
  var A=window.anime; if(!A||!document.body)return;
  var AV="team/sonikboom-avatar.jpg", KEY="dn-sb-motion", GAP=12000, IDLE=45000;
  var RM=window.matchMedia?matchMedia("(prefers-reduced-motion: reduce)"):{matches:false};
  var store={get:function(){try{return localStorage.getItem(KEY)}catch(e){return null}},set:function(v){try{localStorage.setItem(KEY,v)}catch(e){}}};
  var isOff=function(){return RM.matches||store.get()==="off"};
  var mob=function(){return innerWidth<640};
  var stage,run,body,ghosts=[],lines=[],busy=false,last=0,P,hist=[];

  function el(cls,parent,html){var d=document.createElement("div");d.className=cls;if(html)d.innerHTML=html;(parent||stage).appendChild(d);return d}
  function build(){
    if(stage)return;
    stage=document.createElement("div");stage.className="sbstage";stage.setAttribute("aria-hidden","true");stage.style.display="none";
    document.body.appendChild(stage);
    for(var i=0;i<6;i++)lines.push(el("sbline"));
    for(var g=0;g<5;g++)ghosts.push(el("sbghost"));
    run=el("sbrun");el("sbshadow",run);
    body=el("sbbody",run);
    el("sbface",body,'<img src="'+AV+'" alt="" decoding="async">');
    el("sbface back",body,'<img src="'+AV+'" alt="" decoding="async">');
  }
  function show(){stage.style.display="block"}
  function rest(){if(stage&&!busy)stage.style.display="none"}

  /* one frame: place the avatar and let the after-images follow its recent path */
  function draw(){
    run.style.transform="translate3d("+P.x+"px,"+(P.y+P.hop)+"px,0)";
    body.style.transform="rotateZ("+P.lean+"deg) rotateY("+P.spin+"deg) scale("+P.scale+")";
    hist.push([P.x,P.y+P.hop]);if(hist.length>40)hist.shift();
    var n=mob()?3:ghosts.length,prev=hist[hist.length-2]||hist[hist.length-1],speed=Math.abs(P.x-prev[0]);
    for(var i=0;i<ghosts.length;i++){
      var h=hist[Math.max(0,hist.length-1-(i+1)*2)],o=i<n?Math.min(.6,speed/45)*(1-i/n):0;
      ghosts[i].style.transform="translate3d("+h[0]+"px,"+h[1]+"px,0) scale("+(1-i*.08)+")";ghosts[i].style.opacity=o.toFixed(2);
    }
  }
  function streaks(from,to,y,s){
    var n=mob()?3:lines.length,dir=to>from?1:-1;
    for(var i=0;i<n;i++){(function(l,i){
      var w=60+Math.random()*120,top=y+s*(.15+Math.random()*.7);
      l.style.width=w+"px";l.style.transform="translate3d("+from+"px,"+top+"px,0) scaleX("+dir+")";
      A({targets:l,translateX:[from,to-dir*w],translateY:[top,top],scaleX:[dir,dir],opacity:[{value:.9,duration:120},{value:0,duration:380}],delay:i*45,easing:"easeOutQuad",duration:500});
    })(lines[i],i)}
  }
  /* the boom: shock rings, sparks and an optional word, centred on x,y */
  function boom(x,y,big){
    if(isOff())return;build();show();
    var made=[],k=big?(mob()?10:16):(mob()?6:9);
    for(var r=0;r<(big?2:1);r++){var ring=el("sbring");made.push(ring);
      A({targets:ring,translateX:[x,x],translateY:[y,y],scale:[.2,big?7:3.5],opacity:[1,0],borderWidth:[4,1],easing:"easeOutExpo",duration:big?900:650,delay:r*140})}
    for(var i=0;i<k;i++){var sp=el("sbspark"+(i%3?"":" r"));made.push(sp);
      var a=Math.PI*2*i/k+Math.random()*.4,d=(big?90:50)+Math.random()*(big?90:40);
      A({targets:sp,translateX:[x,x+Math.cos(a)*d],translateY:[y,y+Math.sin(a)*d],scale:[1.2,0],opacity:[1,0],easing:"easeOutCubic",duration:700+Math.random()*300})}
    if(big){var w=el("sbword");w.textContent="SonikBoom!";made.push(w);
      w.style.left=x+"px";w.style.top=(y-(mob()?60:84))+"px";
      A({targets:w,translateX:["-50%","-50%"],translateY:["-50%","-50%"],scale:[.5,1.08,1],opacity:[{value:1,duration:180},{value:1,duration:520},{value:0,duration:300}],easing:"easeOutBack",duration:1000})}
    setTimeout(function(){made.forEach(function(m){m.remove()});rest()},1300);
  }
  /* the run: dash in, dance, boom, dash out */
  function dash(force){
    if(busy||isOff()||document.hidden)return;
    if(!force&&Date.now()-last<GAP)return;
    if(document.querySelector("#agent.on,.sheet.on,.modal.on"))return;
    build();busy=true;last=Date.now();show();
    var s=mob()?52:72,W=innerWidth,H=innerHeight;stage.style.setProperty("--sbs",s+"px");
    var ltr=Math.random()<.7,y=Math.round(H*(.28+Math.random()*.4)),mid=Math.round(W*(.32+Math.random()*.3)),
        start=ltr?-s-60:W+60,end=ltr?W+60:-s-60,lean=ltr?14:-14,dir=ltr?1:-1;
    P={x:start,y:y,hop:0,lean:0,spin:0,scale:1};hist=[];
    var tl=A.timeline({targets:P,update:draw,complete:function(){busy=false;ghosts.forEach(function(g){g.style.opacity=0});rest()}});
    tl.add({x:mid,lean:[0,lean],duration:620,easing:"easeOutExpo",begin:function(){streaks(start,mid,y,s)}})
      .add({lean:[lean,0],hop:[0,-42,0,-22,0],spin:[0,360],duration:900,easing:"easeInOutSine"})
      .add({scale:[1,1.18,1],lean:[0,-8*dir,8*dir,0],duration:420,easing:"easeOutElastic(1,.6)",begin:function(){boom(P.x+s/2,P.y+s/2,true)}})
      .add({x:end,lean:[0,lean*1.3],duration:520,easing:"easeInExpo",begin:function(){streaks(mid,end,y,s)}});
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
  function toggleBtn(){
    var host=document.querySelector(".sbfoot>div");if(!host||RM.matches)return;
    var b=document.createElement("button");b.type="button";b.className="sbmotion";
    var label=function(){b.textContent=store.get()==="off"?"Turn SonikBoom animation on":"Turn SonikBoom animation off"};label();
    b.addEventListener("click",function(){var was=store.get()==="off";store.set(was?"on":"off");label();if(was)setTimeout(function(){dash(true)},150);else if(stage)stage.style.display="none"});
    host.appendChild(document.createElement("br"));host.appendChild(b);
  }
  function credit(){var c=document.getElementById("credits");if(!c||c.querySelector(".sbcred"))return;
    var s=document.createElement("span");s.className="sbcred";s.innerHTML=' SonikBoom animation made with <a href="https://github.com/juliangarnier/anime" target="_blank" rel="noopener">anime.js</a> by Julian Garnier (MIT licence).';c.appendChild(s)}

  function start(){
    toggleBtn();credit();
    setTimeout(function(){dash(true)},2500);
    window.addEventListener("hashchange",function(){setTimeout(dash,700)});
    setInterval(function(){dash()},IDLE);
    document.addEventListener("visibilitychange",function(){if(document.hidden&&stage&&!busy)stage.style.display="none"});
  }
  window.SonikBoom={dash:function(){dash(true)},boom:function(x,y){boom(x,y,true)},isOff:isOff};
  if(document.readyState==="complete")start();else window.addEventListener("load",start);
})();
