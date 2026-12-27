/* Speaking and listening practice. TALK is written in front of this file by the build. Recordings of the visitor's voice never leave the page. */
(function(){
function mk(t,c,x,p){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;if(p)p.appendChild(e);return e}
function btn(c,x,p,f){var b=mk("button",c,x,p);b.type="button";b.onclick=f;return b}
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
function load(k){try{return JSON.parse(localStorage.getItem(k)||"{}")||{}}catch(e){return{}}}
function save(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
var playing=null;function hush(){if(playing)playing.pause()}
function clock(s){s=Math.max(0,Math.floor(s||0));return Math.floor(s/60)+":"+("0"+s%60).slice(-2)}
/* One play button with a bar. It says what it plays, for people who use a screen reader. */
function player(p,src,label,name){var w=mk("div","ply","",p),a=new Audio();a.preload="none";a.src=src;a.setAttribute("playsinline","");
var b=btn("pb","",w,function(){if(a.paused){hush();playing=a;a.play().catch(function(){t.textContent="The sound could not play. Please try again."})}else a.pause()}),m=mk("div","pm","",w),t=mk("span","pt",label,m),r=mk("input","","",m);
r.type="range";r.min=0;r.max=1000;r.value=0;r.setAttribute("aria-label","Move through "+name);b.setAttribute("aria-label","Play "+name);
r.oninput=function(){if(isFinite(a.duration))a.currentTime=r.value/1000*a.duration};
function face(on){b.classList.toggle("on",on);b.setAttribute("aria-label",(on?"Pause ":"Play ")+name)}
a.onplay=function(){face(true)};a.onpause=function(){face(false)};a.onended=function(){face(false);r.value=0;r.style.setProperty("--v","0%")};
a.ontimeupdate=function(){if(!isFinite(a.duration)||!a.duration)return;var v=a.currentTime/a.duration;r.value=v*1000;r.style.setProperty("--v",v*100+"%")};w.audio=a;return w}
var lv=new URLSearchParams(location.search).get("level")=="b2"?"b2":"b1";
function levels(draw){var L=document.querySelectorAll("[data-l]");function mark(){L.forEach(function(x){x.setAttribute("aria-pressed",x.getAttribute("data-l")==lv)})}L.forEach(function(x){x.onclick=function(){lv=x.getAttribute("data-l");mark();draw()}});mark();draw()}

/* Listening */
var li=document.getElementById("lis");
if(li)levels(function start(n){hush();var A=TALK.listening[lv],S=load("hhp_lis");if(typeof n!="number"){n=A.findIndex(function(_,i){return S[lv+i]==null});if(n<0)n=0}var c=A[n];li.innerHTML="";
mk("p","tag","Conversation "+(n+1)+" of "+A.length,li);var h=mk("h2","",c[0],li);h.tabIndex=-1;h.style.outline=0;
var p=player(li,c.src,"Listen, then answer the questions",c[0]);
var sl=btn("sl","Play it slower",li,function(){var on=p.audio.playbackRate==1;p.audio.playbackRate=p.audio.defaultPlaybackRate=on?.8:1;sl.setAttribute("aria-pressed",on);sl.textContent=on?"Back to normal speed":"Play it slower"});sl.setAttribute("aria-pressed","false");
var pick=[],go;c[3].forEach(function(q,i){var f=mk("fieldset","lq","",li);mk("legend","",(i+1)+". "+q[0],f);shuffle(q.slice(1)).forEach(function(t){var b=btn("o2",t,f,function(){pick[i]=t;f.querySelectorAll(".o2").forEach(function(x){var on=x===b;x.classList.toggle("sel",on);x.setAttribute("aria-pressed",on)});go.disabled=pick.filter(Boolean).length<c[3].length});b.setAttribute("aria-pressed","false")})});
go=btn("btn","Check my answers",li,function(){hush();var s=0;li.querySelectorAll(".lq").forEach(function(f,i){if(pick[i]==c[3][i][1])s++;f.querySelectorAll(".o2").forEach(function(x){x.disabled=true;x.classList.remove("sel");if(x.textContent==c[3][i][1])x.classList.add("right");else if(x.textContent==pick[i])x.classList.add("wrong")})});go.remove();S[lv+n]=s;save("hhp_lis",S);HHP.add("l"+lv,s,c[3].length,{Listening:[s,c[3].length]});
var r=mk("p","lr","You got "+s+" out of "+c[3].length+".",li);r.setAttribute("role","status");
var d=mk("details","tr","",li);mk("summary","","Read what they said",d);var one=c[2].every(function(x){return x[0]==c[2][0][0]});c[2].forEach(function(x){var q=mk("p","",null,d);if(!one)mk("b","",x[0]=="A"?"Man: ":"Woman: ",q);q.appendChild(document.createTextNode(x[1]))});
btn("btn",n+1<A.length?"Next conversation":"Start again",li,function(){start((n+1)%A.length);li.scrollIntoView({block:"start"});li.querySelector("h2").focus({preventScroll:true})})});go.disabled=true});

/* Speaking */
var sp=document.getElementById("spk");
if(sp){var rec=null,url=null,tick=null,stream=null;
var quiet=function(){clearInterval(tick);if(rec&&rec.state!="inactive"){rec.onstop=null;rec.stop()}rec=null;if(stream){stream.getTracks().forEach(function(t){t.stop()});stream=null}if(url){URL.revokeObjectURL(url);url=null}};
levels(function start(n){hush();quiet();var A=TALK.speaking[lv],S=load("hhp_spk"),k=S[lv]||[];if(typeof n!="number"){var L=A.map(function(_,i){return i}),F=L.filter(function(i){return k.indexOf(i)<0});if(!F.length){k=[];F=L}n=F[Math.floor(Math.random()*F.length)]}
k=k.filter(function(i){return i!=n}).concat(n);S[lv]=k;save("hhp_spk",S);var c=A[n],ask=c[0]=="Ask the examiner";sp.innerHTML="";
mk("p","tag",c[0],sp);var h=mk("h2","",ask?"The examiner tells you something":"The examiner asks you a question",sp);h.tabIndex=-1;h.style.outline=0;
player(sp,c.q,"Listen to the examiner","the examiner’s question");
var d=mk("details","tr","",sp);mk("summary","","Show the words",d);mk("p","",c[1],d);
mk("p","aim",ask?"Ask two or three questions and give some advice. Aim for about 30 seconds.":lv=="b1"?"Now answer out loud. Aim for 20 to 40 seconds, and give a reason or an example.":"Now answer out loud. Aim for 30 to 60 seconds. Give your opinion, a reason and an example.",sp);
var box=mk("div","rec","",sp),msg=mk("p","rm","",sp);msg.setAttribute("role","status");
function idle(x){box.innerHTML="";btn("btn rb",x||"Record my answer",box,begin)}
function begin(){hush();msg.textContent="";if(!navigator.mediaDevices||!window.MediaRecorder){msg.textContent="This browser cannot record. You can still answer out loud and compare with the example.";return}
navigator.mediaDevices.getUserMedia({audio:true}).then(function(s){if(!document.body.contains(box)){s.getTracks().forEach(function(t){t.stop()});return}
stream=s;var parts=[],t0=Date.now();rec=new MediaRecorder(s);rec.ondataavailable=function(e){if(e.data.size)parts.push(e.data)};var type=rec.mimeType;
rec.onstop=function(){clearInterval(tick);s.getTracks().forEach(function(t){t.stop()});stream=null;var sec=Math.round((Date.now()-t0)/1000);if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(new Blob(parts,{type:rec&&rec.mimeType||type}));box.innerHTML="";player(box,url,"Your answer, "+sec+" seconds","your answer");btn("btn o","Record again",box,begin);msg.textContent=sec<(lv=="b1"?15:20)?"Good start. Try to say a little more next time: add a reason or an example.":"Well done for speaking. Now listen back, then compare it with the example."};
rec.start();box.innerHTML="";var w=mk("div","rlv","",box);mk("i","","",w).setAttribute("aria-hidden","true");var t=mk("b","","0:00",w);mk("span","","Recording",w);btn("btn","Stop",box,function(){if(rec&&rec.state!="inactive")rec.stop()}).focus();
tick=setInterval(function(){var s=(Date.now()-t0)/1000;t.textContent=clock(s);if(s>=120&&rec&&rec.state!="inactive")rec.stop()},250)})
.catch(function(){msg.textContent="We could not use your microphone. Allow it in your browser and try again, or answer out loud and compare with the example."})}
idle();
var e=mk("details","tr ex","",sp);mk("summary","","See an example answer",e);mk("p","",c[2],e);player(e,c.a,"Listen to the example","the example answer");mk("p","hint","This is one way to answer. Yours should be about your own life.",e);
var u=mk("ul","chk","",sp);(ask?["Did I ask real questions?","Did I react to what the examiner said?","Did I give advice politely?"]:lv=="b1"?["Did I answer the question?","Did I give a reason or an example?","Did I use the right tense?"]:["Did I give a clear opinion?","Did I explain it and give an example?","Did I link my ideas, for example with “however” or “although”?"]).forEach(function(x){mk("li","",x,u)});
btn("btn o","Next question",sp,function(){start();sp.scrollIntoView({block:"start"});sp.querySelector("h2").focus({preventScroll:true})})});
window.addEventListener("pagehide",function(){hush();quiet()})}
})();
