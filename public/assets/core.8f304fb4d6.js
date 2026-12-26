/* Shared by every page: menu, chat, scroll effects and the home countdown. */
function $(x){return document.getElementById(x)}
$("mb").onclick=function(){var open=$("mn").hidden;$("mn").hidden=!open;$("mb").setAttribute("aria-expanded",String(open));$("mb").setAttribute("aria-label",open?"Close navigation menu":"Open navigation menu")};
document.querySelectorAll("#mn a").forEach(function(a){a.onclick=function(){$("mn").hidden=true;$("mb").setAttribute("aria-expanded","false")}});
(function(){var d=document.querySelector(".dd"),b=document.getElementById("dt");if(!d||!b)return;function set(x){d.classList.toggle("open",x);b.setAttribute("aria-expanded",x)}
b.onclick=function(e){e.stopPropagation();set(!d.classList.contains("open"))};document.addEventListener("click",function(e){if(!d.contains(e.target))set(false)});
d.querySelectorAll("a").forEach(function(a){a.addEventListener("click",function(){set(false)})});document.addEventListener("keydown",function(e){if(e.key==="Escape")set(false)})})();
(function(){var n=document.getElementById("mn"),b=document.getElementById("mb"),x=n.querySelector(".mx");function c(){n.hidden=true;b.setAttribute("aria-expanded","false");b.setAttribute("aria-label","Open navigation menu")}x.onclick=function(){c();b.focus()};b.addEventListener("click",function(){if(!n.hidden)x.focus()});document.addEventListener("click",function(e){if(!n.hidden&&matchMedia("(max-width:899px)").matches&&!n.contains(e.target)&&!b.contains(e.target)){e.preventDefault();e.stopPropagation();c()}},true);document.addEventListener("keydown",function(e){if(e.key==="Escape"&&!n.hidden&&matchMedia("(max-width:899px)").matches){c();b.focus()}})})();
/* Leaving with the menu open and coming back should show it closed. */
window.addEventListener("pageshow",function(e){if(e.persisted){$("mn").hidden=true;$("mb").setAttribute("aria-expanded","false")}});

/* Chat. The conversation is kept for this visit, so it survives moving between pages. */
(function(){
var ab=$("ab"),ap=$("ap"),am=$("am"),ai=$("ai"),log=[];
$("as").textContent="Quick answers about our courses.";
function add(c,t){var r=document.createElement("div");r.className="r "+c;if(c==="b"){var a=document.createElement("span");a.className="av";a.textContent="H";r.appendChild(a)}var d=document.createElement("div");d.className="m "+c;d.textContent=t;r.appendChild(d);am.appendChild(r);am.scrollTop=am.scrollHeight}
function save(open){try{sessionStorage.setItem("hh_chat",JSON.stringify({open:open,log:log.slice(-30)}))}catch(e){}}
function say(c,t){log.push([c,t]);add(c,t)}
function kb(q){q=q.toLowerCase();
if(/price|cost|fee|how much|pay|£/.test(q))return "B1 English is £199 (20 live classes), B2 English for ILR is £250 (20 live classes), and the Life in the UK Test course is £149 (10 live classes). After you enrol we email payment details. See the Prices page for more.";
if(/b2|ilr|2027|march|settle/.test(q))return "From 26 March 2027, many settlement routes need B2 speaking and listening, subject to route-specific rules and exemptions. Our B2 English for ILR course has 20 live classes and covers B2 SELT preparation. Please check gov.uk for your own route, or take our free B2 level test to see where you stand.";
if(/b1|citizen/.test(q))return "Our B1 English course (20 live classes) suits ILR applications made before 26 March 2027, visa extensions and British citizenship. It covers everyday speaking, listening and mock exam interviews.";
if(/life in the uk|handbook|mock|history/.test(q))return "Our Life in the UK Test course has 10 live classes covering all 5 handbook chapters, memory techniques and 24-question timed mock tests. You book the official test separately with the UK government.";
if(/which|choose|level|need|start|begin|how do i/.test(q))return "The best start is the free level test: 10 questions, a fresh set each time, instant result. Open the Free level test page, pick B1, B2 or Life in the UK, and then you can enrol if it suits you.";
if(/test|quiz/.test(q))return "Each course has a free 10-question test with an instant result. Find it on the Free level test page.";
if(/zoom|teams|online|platform|class|group|tutor|teacher/.test(q))return "Classes are live on Zoom or Microsoft Teams with a live tutor, in small groups. You receive the link by email.";
if(/miss|cancel|resched|late/.test(q))return "Tell us at least 24 hours before and we will arrange another time.";
if(/contact|email|phone|whatsapp|talk/.test(q))return "You can email info@handhacademy.com and we will reply as soon as we can.";
return "I am not sure about that. You can ask about our courses, prices, the free level test or class times, or email info@handhacademy.com.";}
function ask(q){q=q.trim();if(!q)return;say("u",q);say("b",kb(q));save(true)}
function greet(){if(!log.length)say("b","Hello! Ask me about our courses, prices or the free level test.")}
ab.onclick=function(){ap.hidden=!ap.hidden;if(!ap.hidden){greet();am.scrollTop=am.scrollHeight;ai.focus()}save(!ap.hidden)};
$("ax").onclick=function(){ap.hidden=true;save(false);ab.focus()};
$("af").onsubmit=function(e){e.preventDefault();var v=ai.value;ai.value="";ask(v)};
document.querySelectorAll(".c2").forEach(function(c){c.onclick=function(){ask(c.textContent)}});
try{var s=JSON.parse(sessionStorage.getItem("hh_chat")||"null");if(s&&Array.isArray(s.log)){log=s.log;log.forEach(function(m){add(m[0]==="u"?"u":"b",String(m[1]))});if(s.open&&matchMedia("(min-width:900px)").matches){ap.hidden=false;am.scrollTop=am.scrollHeight}}}catch(e){}
function chk(){var a=ab.getBoundingClientRect(),y=a.top+a.height/2,x=a.left+a.width/2,on=false;document.querySelectorAll(".band,.note,.tband").forEach(function(b){var r=b.getBoundingClientRect();if(y>=r.top&&y<=r.bottom&&x>=r.left&&x<=r.right)on=true});ab.classList.toggle("inv",on)}
window.addEventListener("scroll",chk,{passive:true});window.addEventListener("resize",chk);chk();
})();

/* Home page: days left until the B2 rule change, worked out from today's date. */
(function(){if(!$("hcn"))return;
function hc(){var N=new Date(),d=Math.round((new Date(2027,2,26)-new Date(N.getFullYear(),N.getMonth(),N.getDate()))/864e5),n=$("hcn"),s=$("hcs"),h=$("hcd"),t=$("cdt"),l=$("hcl");if(!n)return;
if(d<=0){l.textContent="Status";n.textContent="In effect";n.style.fontSize="1.7rem";s.textContent="since 26 March 2027";h.hidden=true;t.textContent="Since 26 March 2027, many settlement routes have a B2 English requirement.";return}
l.textContent=d==1?"Day to go":"Days to go";n.textContent=d;n.style.fontSize="";s.textContent="until 26 March 2027";h.hidden=false;var w=Math.min(17,Math.ceil(d/7)),k;if(!h.children.length)for(k=0;k<17;k++)h.appendChild(document.createElement("i"));for(k=0;k<17;k++)h.children[k].className=k<w?"on":""}
hc();setInterval(hc,60000);document.addEventListener("visibilitychange",hc)})();

(function(){if(!("IntersectionObserver" in window))return;if(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches)return;
document.documentElement.classList.add("js");
var sel=".pg .sec>h2,.pg>article>h2,.pg .row,.pg .cols>div,.pg .g>*,.pg details,.pg .two>div,.pg .tcard,.pg .panel,.pg dl,.pg .cta";
/* The home band is the river under the skyline, so it must show straight away. */
var fsel=".pg .band:not(.scene+.band),.pg .note";
var io=new IntersectionObserver(function(es){es.forEach(function(en){if(!en.isIntersecting)return;var t=en.target;t.classList.add("in");io.unobserve(t);setTimeout(function(){t.classList.remove("rv","rvf","in");t.style.removeProperty("--d");t.removeAttribute("data-rv")},1300)})},{threshold:.12,rootMargin:"0px 0px -6% 0px"});
function prep(q,c){document.querySelectorAll(q).forEach(function(e){if(e.closest(".hero")||e.hasAttribute("data-rv")||(e.parentElement&&e.parentElement.closest("[data-rv]")))return;
var i=Array.prototype.indexOf.call(e.parentNode.children,e);e.style.setProperty("--d",(Math.min(i,4)*0.08)+"s");e.setAttribute("data-rv","1");e.classList.add(c);io.observe(e)})}
prep(fsel,"rvf");prep(sel,"rv")})();
