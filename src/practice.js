/* Free level test, enquiry form and study tools. Loaded only on the pages that use them. */
var MAIL="info@handhacademy.com";
var ENQUIRY_ENDPOINT="/api/enquiry"; 
var Z={b1:{n:"B1 English",t:"B1 · Intermediate",p:"£199",c:"20 classes"},b2:{n:"B2 English for ILR",t:"B2 · Upper-intermediate",p:"£250",c:"20 classes"},uk:{n:"Life in the UK Test",t:"Citizenship · Settlement",p:"£149",c:"10 classes"}};
/* The January offer: the prices and dates are in src/offer.json. */
function px(c){return window.OFF&&OFF.on()?OFF.p[Z[c].p]||Z[c].p:Z[c].p}
function pt(c){return px(c)!=Z[c].p?px(c)+" ("+OFF.tag+")":Z[c].p}
var cur="b2",Qs=[],i=0,sc=0,U={},lvl="";
function sh(a){a=a.slice();for(var k=a.length-1;k>0;k--){var j=Math.floor(Math.random()*(k+1)),t=a[k];a[k]=a[j];a[j]=t}return a}
/* The question bank (BANK) comes from src/bank. Every question has a kind, and each browser remembers what it has shown,
   so nothing comes back until that kind has run out. The Life in the UK quiz and mock share one memory. */
var KIND={G:"Grammar",V:"Vocabulary",R:"Conversation",D:"Reading",M:"Spot the correct sentence"},TN={H:"History",G:"Government and law",C:"Culture and traditions",S:"Places and society"};
var MIX={b1:{G:4,V:2,R:2,D:1,M:1},b2:{G:4,V:2,R:2,D:1,M:1},uk:{one:5,tf:2,two:2,pair:1},mock:{one:12,tf:5,two:5,pair:2}};
function seen(c){try{var s=JSON.parse(localStorage.getItem("hhq_"+c)||"[]");return Array.isArray(s)?s:[]}catch(e){return[]}}
function make(c,k,n){var r=BANK[c][k][n],q={id:k+n,k:k};
if(c!="uk"){var s=r[0].split("¶");q.t=s[1]?s[0]:"";q.q=s[1]||(k=="R"?r[0]+"¶Choose the best reply.":r[0]);if(k=="R"){q.t=r[0];q.q="Choose the best reply."}q.a=r[1];q.o=sh(r.slice(1));q.x="";q.g=KIND[k];return q}
q.g=TN[r[0]];q.x=r[r.length-1];
if(k=="one"){q.q=r[1];q.a=r[2];q.o=sh(r.slice(2,6))}
else if(k=="tf"){q.t="Is this statement true or false?";q.q=r[2];q.a=r[1]=="T"?"True":"False";q.o=["True","False"]}
else if(k=="two"){q.q=r[1];q.a=r[2].split(";");q.o=sh(q.a.concat(r[3].split(";")));q.two=true}
else{q.q="Which of these statements is correct?";q.a=r[1];q.o=sh([r[1],r[2]])}
return q}
function draw(mix){var c=mix=="mock"?"uk":mix,s=seen(c),out=[];Object.keys(MIX[mix]).forEach(function(k){var need=MIX[mix][k],all=BANK[c][k].map(function(_,n){return k+n}),fr=sh(all.filter(function(d){return s.indexOf(d)<0})).slice(0,need);
if(fr.length<need){var old=s.filter(function(d){return all.indexOf(d)>=0&&fr.indexOf(d)<0});s=s.filter(function(d){return all.indexOf(d)<0});fr=fr.concat(sh(old.slice(0,Math.ceil(old.length/2))).slice(0,need-fr.length))}
s=s.concat(fr);out=out.concat(fr.map(function(d){return make(c,k,+d.slice(k.length))}))});
try{localStorage.setItem("hhq_"+c,JSON.stringify(s));localStorage.removeItem("hh_"+c)}catch(e){}return sh(out)}
function build(){return draw(cur)}
function hit(q){return q.two?!!q.p&&q.p.length==2&&q.p.every(function(x){return q.a.indexOf(x)>=0}):q.p===q.a}
function txt(a){return Array.isArray(a)?a.join(" and "):a}
function panels(a){["s0","sq","sr","sf","sd"].forEach(function(x){$(x).hidden=x!=a})}
function pick(c){cur=c;$("tt").textContent=Z[c].t;$("tn").textContent="Free "+Z[c].n+" test";panels("s0")}
function start(){Qs=build();i=0;sc=0;panels("sq");show()}
/* Marks the boxes that still need something and moves to the first one. */
function mark(L){var f=0;L.forEach(function(p){var x=$(p[0]);if(p[1])x.removeAttribute("aria-invalid");else{x.setAttribute("aria-invalid","true");f=f||x}});if(f)f.focus()}
function emailErr(res,inp,out,btn){$(inp).setAttribute("aria-invalid","true");var X=$(out);X.textContent={email_typo:"Please check your email address. ",email_temporary:"Please use your own email address, such as Gmail or Outlook. Temporary email addresses cannot be used, because we need to reply to you.",email_domain:"We cannot find this email address. Please check the part after the @ sign.",email_invalid:"Please enter a complete email address, for example name@gmail.com."}[res.error]||"Please check your email address.";if(res.error==="email_typo"&&res.suggestion){var B=document.createElement("button");B.type="button";B.textContent="Use "+res.suggestion;B.style.cssText="font:inherit;font-weight:500;color:var(--g);background:none;border:0;padding:6px 0;text-decoration:underline;text-underline-offset:3px;cursor:pointer;display:block;text-align:left;overflow-wrap:anywhere";B.onclick=function(){$(inp).value=res.suggestion;X.textContent="";$(btn).focus()};X.appendChild(B)}$(inp).focus()}
async function emailProblem(e){try{var c=new AbortController(),k=setTimeout(function(){c.abort()},6000);var r=await fetch("/api/check-email",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({email:e}),signal:c.signal});clearTimeout(k);if(r.status!==400)return null;var j=await r.json();return j&&/^email_/.test(j.error)?j:null}catch(x){return null}}
var show;
function fin(){panels("sr");var d,s="Score "+sc+"/10. ";if(cur=="uk"){lvl=sc>=8?"Strong practice score":sc>=5?"Developing practice score":"More practice recommended";d=s+(sc>=8?"You answered most of these sample questions correctly. Continue practising across all handbook topics.":"Review the handbook topics and practise a wider range of questions before taking the official test.")}else if(cur=="b1"){lvl=sc>=8?"Strong written practice score":sc>=5?"Developing written practice score":"More practice recommended";d=s+(sc>=8?"You answered most of these written questions correctly. A teacher can help you check speaking and listening separately.":"Use the B1 course information to explore structured practice. This quiz cannot establish your CEFR level.")}else{lvl=sc>=8?"Strong written practice score":sc>=5?"Developing written practice score":"More practice recommended";d=s+(sc>=8?"You answered most of these written questions correctly. Speaking and listening need separate assessment.":"You may find it useful to review core grammar and vocabulary before progressing. This quiz cannot establish your CEFR level.")}$("lv").textContent=lvl;$("ld").textContent=d;$("oc").textContent=Z[cur].c+" for "+Z[cur].p+". Your practice result is included when you send an enquiry; it is not stored in an academy account by this page."}
async function sendEnquiry(d){
if(window.HH_AJAX){try{var f=new FormData();f.append("action","hh_enquiry");Object.keys(d).forEach(function(k){f.append(k,d[k])});var r=await fetch(window.HH_AJAX,{method:"POST",body:f,credentials:"same-origin"});var j=await r.json();return j&&j.success?"sent":"failed"}catch(e){return "failed"}}
if(ENQUIRY_ENDPOINT){try{var r2=await fetch(ENQUIRY_ENDPOINT,{method:"POST",headers:{"Content-Type":"application/json","Accept":"application/json"},body:JSON.stringify(d)});if(r2.ok)return "sent";try{var j2=await r2.json();if(j2&&/^email_/.test(j2.error))return j2}catch(e){}return "failed"}catch(e){return "failed"}}
try{var p=new URLSearchParams(d);p.append("form-name","enrolment");var r3=await fetch("/",{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:p.toString()});if(r3.ok)return "sent"}catch(e){}
return "draft"}

/* Free test page: connect the form, then open the course named in the address, e.g. ?course=b1 */
if($("box")){
$("go").onclick=async function(){var n=$("nm").value.trim(),e=$("em").value.trim();if(!n||!/^\S+@\S+\.\S+$/.test(e)){$("er").textContent="Please enter your name and a valid email.";mark([["nm",n],["em",/^\S+@\S+\.\S+$/.test(e)]]);return}var g=$("go"),lb=g.textContent;$("er").textContent="";g.disabled=true;g.textContent="Checking…";var bad=await emailProblem(e);g.disabled=false;g.textContent=lb;if(bad){emailErr(bad,"em","er","go");return}if($("s0").hidden)return;U={n:n,e:e};start()};
$("rt").onclick=function(e){e.preventDefault();start();$("box").scrollIntoView()};
$("en").onclick=function(){panels("sf");$("fh").textContent="Enrol: "+Z[cur].n+" ("+Z[cur].c+", "+Z[cur].p+")";$("fn").value=U.n;$("fe").value=U.e;$("box").scrollIntoView()};
$("fs").onclick=async function(){var n=$("fn").value.trim(),e=$("fe").value.trim(),p=$("fp").value.trim();if(!n||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)||!p){$("fx").textContent="Please complete your name, a valid email address and phone number.";mark([["fn",n],["fe",/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)],["fp",p]]);return}
if($("hp")&&$("hp").value)return;
var notes=$("fm").value.trim();var d={name:n,email:e,phone:p,notes:notes,course:Z[cur].n,classes:Z[cur].c,price:pt(cur),practiceResult:lvl,score:String(sc)};
var btn=$("fs");btn.disabled=true;btn.textContent="Sending…";$("fx").textContent="";
var res=await sendEnquiry(d);btn.disabled=false;btn.textContent="Send enquiry";
if(res==="sent"){panels("sd");$("sdg").textContent="Dear "+n+",";$("sdp").textContent="Thank you for your interest in H&H Academy. We have received your enquiry about our "+Z[cur].n+" course.";["fn","fe","fp","fm"].forEach(function(x){$(x).value=""});$("box").scrollIntoView({block:"center"});$("sdh").focus({preventScroll:true});return}
else if(res&&res.error){emailErr(res,"fe","fx","fs");return}
else if(res==="draft"){$("fx").textContent="This form can only send your enquiry when the website is live online. Please try again from the live website, or email "+MAIL+".";return}
else{$("fx").textContent="We could not send your enquiry just now. Please try again, or email "+MAIL+".";return}
$("box").scrollIntoView()};
document.querySelectorAll("[data-c]").forEach(function(x){x.onclick=function(){pick(x.getAttribute("data-c"))}});
var qc=new URLSearchParams(location.search).get("course");pick(Object.prototype.hasOwnProperty.call(Z,qc)?qc:"b2");
}

/* Enrol page: choose a course and send details, no test needed */
if($("ef")){
var ec=new URLSearchParams(location.search).get("course"),er=Object.prototype.hasOwnProperty.call(Z,ec)&&document.querySelector('input[name=ec][value="'+ec+'"]');if(er)er.checked=true;
$("ef").onsubmit=async function(v){v.preventDefault();var X=$("n7"),c=document.querySelector("input[name=ec]:checked"),n=$("n1").value.trim(),e=$("n2").value.trim(),p=$("n3").value.trim();X.textContent="";
if(!c){X.textContent="Please choose a course.";document.querySelector("input[name=ec]").focus();return}
if(!n||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)||!p){X.textContent="Please complete your name, a valid email address and phone number.";mark([["n1",n],["n2",/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)],["n3",p]]);return}
if($("n5").value)return;
var z=Z[c.value],b=$("n6");b.disabled=true;b.textContent="Sending…";var res=await sendEnquiry({name:n,email:e,phone:p,notes:($("n12").value.trim()?"Sent by: "+$("n12").value.trim().slice(0,100)+". ":"")+$("n4").value.trim(),course:z.n,classes:z.c,price:pt(c.value),practiceResult:"",score:""});b.disabled=false;b.textContent="Send my details";
if(res==="sent"){$("ef").hidden=true;$("n8").hidden=false;$("n10").textContent="Dear "+n+",";$("n11").textContent="Thank you for your interest in H&H Academy. We have received your enquiry about our "+z.n+" course.";$("ebox").scrollIntoView({block:"center"});$("n9").focus({preventScroll:true})}
else if(res&&res.error)emailErr(res,"n2","n7","n6");
else X.textContent="We could not send your details just now. Please try again, or email "+MAIL+"."};
}

(function(){
/* The daily question and the flashcards use the questions that make sense without a list of choices. */
var UK=BANK.uk.one.filter(function(r){return!/of these/.test(r[1])}),UKX=UK.map(function(r){return[r[0],r[6]||""]});UK=UK.map(function(r){return r.slice(1,6)});
function mk(t,c,x,p){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;if(p)p.appendChild(e);return e}
function ld(k){try{return JSON.parse(localStorage.getItem("hhp_"+k)||"{}")}catch(e){return{}}}
function put(k,v){try{localStorage.setItem("hhp_"+k,JSON.stringify(v))}catch(e){}}
function sv(k,s){var o=ld(k);o.n=(o.n||0)+1;o.b=Math.max(o.b||0,s);put(k,o);return o}
function rep(h,L){h.innerHTML="";var g={},w=[];L.forEach(function(q){var s=g[q.g]=g[q.g]||[0,0];s[1]++;if(hit(q))s[0]++;else w.push(q)});
mk("h3","","Results by topic",h);Object.keys(g).forEach(function(k){var r=mk("div","tb","",h);mk("span","",k,r);mk("b","",g[k][0]+" of "+g[k][1],r)});
mk("h3","",w.length?"Questions to review":"No mistakes to review",h).style.marginTop="18px";
var d=mk("div","rvw","",h);w.forEach(function(q){var r=mk("div","","",d);if(q.t)mk("p","",q.t,r).style.margin="0 0 4px";mk("b","",q.q,r);mk("span","no","Your answer: "+(q.p==null||!q.p.length?"No answer":txt(q.p)),r);mk("br","","",r);mk("span","ok","Correct answer: "+txt(q.a),r);if(q.x)mk("p","",q.x,r).style.cssText="margin:6px 0 0;color:var(--muted)"})}
function tops(L){var g={};L.forEach(function(q){var s=g[q.g]=g[q.g]||[0,0];s[1]++;if(hit(q))s[0]++});return g}
/* 4: instant feedback, topic results and review in the free test */
function head(q,h){if(q.t)mk("p",q.k=="D"?"psg":"",q.t,h);if(q.two)mk("p","tag","Choose two answers.",h)}
show=function(){var q=Qs[i];$("pb").style.width=(i/Qs.length*100)+"%";var o=$("qo"),c=$("qc");if(!c){c=mk("div");c.id="qc";$("qq").before(c)}c.innerHTML="";o.innerHTML="";head(q,c);$("qq").textContent=(i+1)+". "+q.q;var pk=[],go;
function mark(){q.p=q.two?pk.slice():pk[0];var ok=hit(q);if(ok)sc++;if(go)go.remove();
o.querySelectorAll(".o2").forEach(function(x){x.disabled=true;x.classList.remove("sel");var v=x.textContent;if(q.two?q.a.indexOf(v)>=0:v===q.a)x.classList.add("right");else if(pk.indexOf(v)>=0)x.classList.add("wrong")});
var n=mk("p","",(ok?"Correct. ":"Not quite. The correct answer is: "+txt(q.a)+". ")+q.x,o);n.setAttribute("role","status");n.style.color="var(--muted)";
var nx=mk("button","btn",i+1<Qs.length?"Next question":"See my result",o);nx.onclick=function(){i++;i<Qs.length?show():fin()};nx.focus()}
q.o.forEach(function(t){var b=mk("button","o2",t,o);b.type="button";if(q.two)b.setAttribute("aria-pressed","false");b.onclick=function(){if(q.p!=null)return;if(!q.two){pk=[t];mark();return}
var k=pk.indexOf(t);if(k>=0)pk.splice(k,1);else if(pk.length<2)pk.push(t);b.classList.toggle("sel",pk.indexOf(t)>=0);b.setAttribute("aria-pressed",pk.indexOf(t)>=0);go.disabled=pk.length!=2}});
if(q.two){go=mk("button","btn","Check my answers",o);go.disabled=true;go.onclick=mark}};
var f0=fin;fin=function(){f0();var h=$("rv");if(!h){h=mk("div");h.id="rv";h.style.margin="18px 0";$("ld").after(h)}rep(h,Qs);var r=sv("t_"+cur,sc);h.prepend(mk("p","tag","Your best on this device: "+r.b+"/10 over "+r.n+(r.n==1?" attempt":" attempts")));HHP.add(cur,sc,Qs.length,tops(Qs));var bt=$("bt2");if(!bt){bt=mk("div");bt.id="bt2";h.after(bt)}bt.innerHTML="";HHP.share(cur,sc,Qs.length,bt)};
var p0=pick;pick=function(c){p0(c);var o=$("s0").querySelector(".dare");if(o)o.remove();HHP.banner(c,$("s0"));$("go").textContent=HHP.dared(c)?"Beat this score":"Start the test"};if($("box"))pick(cur);
/* 1: course finder */
var CF=[["What are you preparing for?",["Settlement (ILR)","British citizenship","Visa extension","Not sure yet"]],["When will you apply?",["Before 26 March 2027","On or after 26 March 2027","I don’t know yet"]],["Have you passed the Life in the UK test?",["Yes","No","I think I don’t need it"]],["How is your spoken English today?",["I manage everyday conversations","I can discuss work and the news","I’m not sure"]]],cfa=[];
function cf(){var h=$("cfb"),n=cfa.length;h.innerHTML="";
if(n<CF.length){mk("i","","",mk("div","bar","",h)).style.width=(n/CF.length*100)+"%";mk("h2","",CF[n][0],h);CF[n][1].forEach(function(t,k){var b=mk("button","o2",t,h);b.type="button";b.onclick=function(){cfa.push(k);cf()}});if(n)mk("button","btn o","Back",h).onclick=function(){cfa.pop();cf()};return}
var g=cfa[0],t=cfa[1],u=cfa[2],sp=cfa[3],lv=g==0?(t==0?"b1":"b2"):g==3?(sp==1?"b2":sp==0?"b1":null):g==2?null:"b1",L=[];if(lv)L.push(lv);if(u==1&&g<2)L.push("uk");
var why=g==0?(t==0?"For settlement applications made before 26 March 2027, our B1 course is the level to prepare for.":"Many settlement routes need B2 speaking and listening from 26 March 2027, subject to route rules and exemptions. BN(O), HM Armed Forces and private household domestic worker routes stay at B1."):g==1?"British citizenship asks for B1 or higher, so our B1 course is the level to prepare for. If you already used a B1 test to get settlement (ILR), you may not need another one.":g==2?"The level depends on your visa. For example, many partner visa extensions need A2, and Skilled Worker extensions need B1 or B2. Check GOV.UK for your own visa, or email us before you choose a course.":lv?"Based on how you describe your speaking, this is a sensible place to start.":"A short written check can help you decide where to start.";
mk("p","tag",g==2?"Check your visa first":"Likely fit",h);mk("p","",why,h);
if(lv=="b1"&&sp==1)mk("p","","You sound confident. If your route needs B2, look at the B2 course too.",h);
if(lv=="b2"&&sp==0)mk("p","","B2 is a step up from everyday conversation. Try the free B2 test to see how it feels.",h);
if(!lv&&g!=2)["b1","b2"].forEach(function(c){mk("button","btn o","Take the free "+Z[c].n+" test",h).onclick=function(){location.href="/free-level-test?course="+c}});
L.forEach(function(c){var r=mk("div","row","",h);r.style.gridTemplateColumns="1fr auto";var d=mk("div","","",r);mk("h3","",Z[c].n,d);mk("p","",Z[c].c+", live online",d);var p=mk("div","","",r);p.style.textAlign="right";var pr=mk("p","price",px(c),p);if(px(c)!=Z[c].p){var o=document.createElement("small");o.textContent=Z[c].p+" "+OFF.after;pr.append(o)}mk("a","btn","Enrol",p).href="/enrolment-information?course="+c;mk("a","aft","or take the free test",p).href="/free-level-test?course="+c});L.length&&h.classList.add("done");
if(L.length==2)mk("p","","Both together: £"+(parseInt(Z[L[0]].p.slice(1))+parseInt(Z[L[1]].p.slice(1)))+".",h);
if((u==2&&g<2)||(g==3&&u>0))mk("p","","The Life in the UK test is often required for settlement and citizenship. Check GOV.UK for your route.",h);
mk("p","","General guidance, not immigration advice. Check GOV.UK for your own route. Prices may change.",h).style.color="var(--muted)";
mk("button","btn o","Start again",h).onclick=function(){cfa=[];cf()}}
/* 2: countdown and planner. A B2 course is 20 classes of 1.25 hours, so 25 hours of the total happen with a teacher. */
var LIVE=25;
function cd(){var N=new Date(),t0=new Date(N.getFullYear(),N.getMonth(),N.getDate()),d=Math.round((new Date(2027,2,26)-t0)/864e5),h=+$("ch").value,c=document.querySelector("input[name=lv]:checked");$("chv").textContent=h;
$("cdn").textContent=Math.max(d,0);$("cdw").textContent=d>0?"days until 26 March 2027":"days left. The date has passed, so check GOV.UK.";
var r=$("cr");r.innerHTML="";if(d<=0)return;
if(!c){mk("h2","","Your plan",r);mk("p","","Choose how your English is now, and your plan appears here.",r);return}
var g=+c.value,own=g-LIVE,need=Math.ceil(own/(d/7)),ok=h>=need,w=Math.ceil(own/h),f=new Date(t0.getTime()+w*7*864e5);
mk("h2","",ok?"This fits before 26 March":"You need a little more time each week",r);
if(!ok&&need>h*2)r.firstChild.textContent="This is a big step in the time left";
var b=mk("div","bar2","",r);b.setAttribute("aria-hidden","true");mk("i","","",b).style.flex=LIVE;mk("i","","",b).style.flex=own;
var k=mk("div","key","",r),a=mk("p","","",k);mk("b","",LIVE+" hours",a);mk("span","","with your teacher, in 20 live classes",a);a=mk("p","","",k);mk("b","",own+" hours",a);mk("span","","by yourself, at home",a);
mk("p","",ok?"At "+h+" hours a week by yourself, you would finish your own study around "+f.toLocaleDateString("en-GB",{day:"numeric",month:"long",year:"numeric"})+".":"To be ready by 26 March 2027, plan about "+need+" hours a week by yourself, as well as your classes. At "+h+" hours a week, you would finish around "+f.toLocaleDateString("en-GB",{day:"numeric",month:"long",year:"numeric"})+".",r);
var u=mk("div","cta","",r),x=mk("a","btn","See the B2 course",u);x.href="/b2-english-ilr"}
/* 3: Life in the UK mock */
var mq,mi,mx,tick;
function left(){return Math.max(0,Math.round((mx-Date.now())/1000))}
function mf(s){return Math.floor(s/60)+":"+("0"+s%60).slice(-2)}
function mhome(){clearInterval(tick);lock(false);var h=$("mkx");h.innerHTML="";mk("h2","","Ready when you are",h);var N=Object.keys(BANK.uk).reduce(function(a,k){return a+BANK.uk[k].length},0);mk("p","","You have 45 minutes and can go back to change answers before you finish. Every test picks new questions from a bank of "+N+", so you will not see the same one again until you have worked through them.",h);mk("button","btn",HHP.dared("mock")?"Beat this score":"Start mock test",h).onclick=mstart;var s=ld("mock");if(s.n)mk("p","tag","Your best: "+s.b+"/24 over "+s.n+(s.n==1?" attempt":" attempts"),h).style.marginTop="16px";HHP.banner("mock",h);var tq=new URLSearchParams(location.search).get("topic");if(TN[tq]&&!tdone){tdone=true;h.innerHTML="";mk("h2","",TN[tq],h);mk("p","","Ten questions, with the answer straight after each one.",h);HHP.banner(tq,h);var tb=mk("div","pick","",h);mk("button","btn",HHP.dared(tq)?"Beat this score":"Start",tb).onclick=function(){topic(tq)};mk("button","btn o","Full mock test",tb).onclick=mhome}}
var tdone=false;
function mstart(){lock(true);mq=draw("mock");mi=0;mx=Date.now()+27e5;clearInterval(tick);tick=setInterval(mtick,1000);mdraw()}
function mtick(){var s=left(),t=$("mtm");if(t)t.textContent=mf(s);if(!s)mfin()}
function mdraw(){var h=$("mkx"),q=mq[mi];h.innerHTML="";var top=mk("div","tb","",h);mk("span","","Question "+(mi+1)+" of 24",top);mk("b","tm",mf(left()),top).id="mtm";mk("i","","",mk("div","bar","",h)).style.width=((mi+1)/24*100)+"%";head(q,h);mk("h3","",q.q,h);
q.o.forEach(function(t){var on=q.two?!!q.p&&q.p.indexOf(t)>=0:q.p===t,b=mk("button","o2"+(on?" sel":""),t,h);b.type="button";b.setAttribute("aria-pressed",on);b.onclick=function(){if(q.two){var a=(q.p||[]).slice(),k=a.indexOf(t);if(k>=0)a.splice(k,1);else if(a.length<2)a.push(t);q.p=a.length?a:null}else q.p=t;mdraw()}});
var n=mk("div","pick","",h);if(mi>0)mk("button","btn o","Previous",n).onclick=function(){mi--;mdraw()};if(mi<23)mk("button","btn","Next",n).onclick=function(){mi++;mdraw()};
var u=mq.filter(function(x){return x.p==null||(x.two&&x.p.length<2)}).length;mk("button","btn o","Finish test"+(u?" ("+u+" unanswered)":""),n).onclick=mfin}
function mfin(){clearInterval(tick);lock(false);var h=$("mkx"),s=mq.filter(hit).length,used=Math.min(2700,Math.round((Date.now()-(mx-27e5))/1000));h.innerHTML="";
mk("p","","Your mock result",h);mk("div","lv",s+" / 24",h);mk("h2","",s>=18?"Pass mark reached (18 needed)":"Below the pass mark (18 needed)",h);mk("p","","Time used: "+mf(used)+". This is a practice score, not an official result.",h);
var r=sv("mock",s);mk("p","tag","Your best: "+r.b+"/24 over "+r.n+(r.n==1?" attempt":" attempts"),h);HHP.add("mock",s,24,tops(mq));HHP.share("mock",s,24,h);rep(mk("div","","",h),mq);var a=mk("button","btn","Try a new mock",h);a.style.marginTop="20px";a.onclick=mhome}
/* 3b: ten questions on one Life in the UK topic, with the same memory as the mock */
function lock(on){document.querySelectorAll(".tpk button").forEach(function(x){x.disabled=on})}
function topic(g){clearInterval(tick);var s=seen("uk"),all=[];Object.keys(BANK.uk).forEach(function(k){BANK.uk[k].forEach(function(r,n){if(r[0]==g)all.push([k,n])})});
var fr=sh(all.filter(function(d){return s.indexOf(d[0]+d[1])<0})).slice(0,10);if(fr.length<10){var id=function(d){return d[0]+d[1]},got=fr.map(id),mine=all.map(id);s=s.filter(function(d){return mine.indexOf(d)<0});fr=fr.concat(sh(all.filter(function(d){return got.indexOf(id(d))<0})).slice(0,10-fr.length))}
try{localStorage.setItem("hhq_uk",JSON.stringify(s.concat(fr.map(function(d){return d[0]+d[1]}))))}catch(e){}
Qs=sh(fr.map(function(d){return make("uk",d[0],d[1])}));i=0;sc=0;var h=$("mkx");h.innerHTML="";mk("p","tag",TN[g],h);mk("i","","",mk("div","bar","",h)).id="pb";mk("h3","","",h).id="qq";mk("div","","",h).id="qo";
fin=function(){h.innerHTML="";mk("p","tag",TN[g],h);mk("div","lv",sc+" / 10",h);mk("p","",sc>=8?"Very good. Try another topic, or a full mock test.":sc>=5?"Getting there. Look at the ones you missed, then try ten more.":"Read the revision sheet for this topic, then try again.",h);HHP.add(g,sc,Qs.length,tops(Qs));HHP.share(g,sc,Qs.length,h);rep(mk("div","","",h),Qs);var a=mk("div","pick","",h);a.style.marginTop="20px";mk("button","btn","Ten more questions",a).onclick=function(){topic(g);h.scrollIntoView({block:"start"})};mk("button","btn o","Full mock test",a).onclick=function(){mhome();h.scrollIntoView({block:"start"})};h.scrollIntoView({block:"start"})};
show();h.scrollIntoView({block:"start"})}
/* 7: question of the day and flashcards */
function dk(o){return o.getFullYear()+"-"+(o.getMonth()+1)+"-"+o.getDate()}
function qdq(){var h=$("qd"),N=new Date(),k=dk(N),y=dk(new Date(N.getFullYear(),N.getMonth(),N.getDate()-1)),S=ld("day"),i=Math.floor(Date.UTC(N.getFullYear(),N.getMonth(),N.getDate())/864e5)%UK.length,q=UK[i],a=q[1],done=S.d===k;
h.innerHTML="";mk("h2","","Question of the day",h);mk("h3","",q[0],h);
q.slice(1).sort().forEach(function(t){var b=mk("button","o2",t,h);b.type="button";if(done){b.disabled=true;if(t===a)b.classList.add("right");else if(t===S.p)b.classList.add("wrong")}b.onclick=function(){if(S.d===k)return;S.n=S.d===y?(S.n||0)+1:1;S.d=k;S.p=t;put("day",S);qdq()}});
if(done){mk("p","",(S.p===a?"Correct. ":"Not quite. The answer is "+a+". ")+UKX[i][1],h).setAttribute("role","status");mk("p","tag","Day streak: "+S.n+". Come back tomorrow for a new question.",h)}}
/* Flashcards: a pile you can turn over and swipe. Right means "I know this", left means "show it again". */
var fcur=null,lastc=null,fbusy=false;
function fpick(){var kn=ld("cards").k||[],L=UK.map(function(q,k){return k}).filter(function(k){return kn.indexOf(k)<0});if(!L.length)return null;var P=L.length>1?L.filter(function(k){return k!==lastc}):L;return P[Math.floor(Math.random()*P.length)]}
function fcs(focus){var h=$("fc"),still=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;h.innerHTML="";mk("h2","","Flashcards",h);var tg=mk("p","tag","",h);tg.setAttribute("role","status");
function count(){tg.textContent=(ld("cards").k||[]).length+" of "+UK.length+" cards learned"}count();fcur=fpick();
if(fcur===null){mk("p","","You have learned every card.",h);mk("button","btn","Reset cards",h).onclick=function(){put("cards",{k:[]});lastc=null;fcs(true)};if(focus)h.querySelector(".btn").focus();return}
mk("p","fh","Tap the card to turn it over. Swipe right if you know it, or left to see it again.",h);
var st=mk("div","fst","",h);mk("i","f2","",st);mk("i","f1","",st);var cd=mk("button","fc","",st);cd.type="button";var yes=mk("span","ft y","",cd),no=mk("span","ft n","",cd),inn=mk("span","fin3","",cd),q=mk("span","fq","",inn),a=mk("span","fa","",inn),ab=mk("b","","",a),as=mk("small","","",a);[yes,no,inn].forEach(function(e){e.setAttribute("aria-hidden","true")});
function face(){cd.classList.remove("f");q.textContent=UK[fcur][0];mk("small","","Tap to see the answer",q);ab.textContent=UK[fcur][1];as.textContent=UKX[fcur][1];cd.setAttribute("aria-label","Question: "+UK[fcur][0]+" Select to see the answer")}
function pos(x){cd.style.transform="translateX("+x+"px) rotateZ("+x/22+"deg) rotateY("+x/14+"deg)";yes.style.opacity=Math.max(0,Math.min(1,x/90));no.style.opacity=Math.max(0,Math.min(1,-x/90))}
function done(ok){if(fbusy)return;fbusy=true;cd.classList.add("go");if(!still)pos(ok?520:-520);var kn=ld("cards").k||[];if(ok&&kn.indexOf(fcur)<0)kn.push(fcur);put("cards",{k:kn});count();setTimeout(function(){lastc=fcur;fcur=fpick();fbusy=false;if(fcur===null){fcs(true);return}inn.style.transition="none";cd.classList.remove("go");face();cd.style.transform=still?"":"translateY(13px) scale(.95)";yes.style.opacity=no.style.opacity=0;void cd.offsetWidth;cd.classList.add("go");pos(0);inn.style.transition=""},still?0:300)}
var x0=null,dx=0,moved=false;
cd.onpointerdown=function(e){if(fbusy||e.button)return;x0=e.clientX;dx=0;moved=false;cd.classList.remove("go")};
cd.onpointermove=function(e){if(x0===null)return;dx=e.clientX-x0;if(!moved&&Math.abs(dx)>6){moved=true;cd.setPointerCapture(e.pointerId)}if(moved)pos(dx)};
cd.onpointerup=function(){if(x0===null)return;x0=null;cd.classList.add("go");if(Math.abs(dx)>85)done(dx>0);else pos(0)};
cd.onpointercancel=function(){x0=null;cd.classList.add("go");pos(0)};
cd.onclick=function(){if(moved){moved=false;return}if(fbusy)return;var o=cd.classList.toggle("f");cd.setAttribute("aria-label",o?"Answer: "+UK[fcur][1]+". "+UKX[fcur][1]:"Question: "+UK[fcur][0]+" Select to see the answer")};
var n=mk("div","pick","",h);mk("button","btn o","Show again",n).onclick=function(){done(false)};mk("button","btn","I know this",n).onclick=function(){done(true)};face();if(focus)cd.focus()}
if($("cfb"))cf();
if($("ch")){$("ch").oninput=cd;document.querySelectorAll("input[name=lv]").forEach(function(x){x.onchange=cd});cd()}
if($("mkx")){mhome();document.querySelectorAll(".tpk button").forEach(function(x){x.onclick=function(){topic(x.getAttribute("data-g"))}})}
if($("qd")){qdq();fcs()}
})();
