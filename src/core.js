/* Shared by every page: menu, chat, scroll effects and the home countdown. */
function $(x){return document.getElementById(x)}
/* Phones only show a pressed state when the page listens for touches. */
document.addEventListener("touchstart",function(){},{passive:true});
var calm=matchMedia("(prefers-reduced-motion:reduce)");
/* Lets a panel leave before it is hidden. Opening it again at once cancels that. */
function leave(x,ms){if(x.hidden||x._t)return;if(calm.matches){x.hidden=true;return}x.classList.add("out");x._t=setTimeout(function(){x.hidden=true;stay(x)},ms)}
function stay(x){clearTimeout(x._t);x._t=0;x.classList.remove("out")}
/* Menu: a drawer on phones. The keyboard stays inside it, Escape closes it, and focus goes back to the button. */
(function(){var n=$("mn"),b=$("mb"),x=n.querySelector(".mx"),small=matchMedia("(max-width:899px)");
function says(open){b.setAttribute("aria-expanded",String(open));b.setAttribute("aria-label",open?"Close navigation menu":"Open navigation menu")}
function shut(back){leave(n,200);says(false);if(back)b.focus({preventScroll:true})}
b.onclick=function(){if(n.hidden||n._t){stay(n);n.hidden=false;says(true);x.focus()}else shut(true)};
x.onclick=function(){shut(true)};
n.querySelectorAll("a").forEach(function(a){a.addEventListener("click",function(e){if(e.metaKey||e.ctrlKey)return;stay(n);n.hidden=true;says(false)})});
document.addEventListener("click",function(e){if(!n.hidden&&small.matches&&!n.contains(e.target)&&!b.contains(e.target)){e.preventDefault();e.stopPropagation();shut()}},true);
document.addEventListener("keydown",function(e){if(n.hidden||!small.matches)return;if(e.key==="Escape")shut(true);else if(e.key==="Tab"){var L=[].filter.call(n.querySelectorAll("a,button"),function(q){return q.offsetParent}),f=L[0],l=L[L.length-1];if(e.shiftKey&&document.activeElement===f){e.preventDefault();l.focus()}else if(!e.shiftKey&&document.activeElement===l){e.preventDefault();f.focus()}}})})();
/* Course list: opens on hover, click, Enter or the down arrow. Arrows move through it, Escape closes it. */
(function(){var d=document.querySelector(".dd"),b=$("dt");if(!d||!b)return;var L=[].slice.call(d.querySelectorAll(".ddm a"));
function set(x){d.classList.toggle("open",x);if(x)d.classList.remove("esc");b.setAttribute("aria-expanded",x)}
b.onclick=function(e){e.stopPropagation();set(!d.classList.contains("open"))};
document.addEventListener("click",function(e){if(!d.contains(e.target))set(false)});
d.addEventListener("focusout",function(e){if(matchMedia("(min-width:900px)").matches&&e.relatedTarget&&!d.contains(e.relatedTarget))set(false)});
d.addEventListener("pointerleave",function(){d.classList.remove("esc")});
L.forEach(function(a){a.addEventListener("click",function(){set(false)})});
d.addEventListener("keydown",function(e){var i=L.indexOf(document.activeElement),k=e.key;if(k==="ArrowDown"||k==="ArrowUp"){e.preventDefault();if(!d.classList.contains("open"))set(true);var t=k==="ArrowDown"?i+1:i-1;if(i<0)t=k==="ArrowDown"?0:L.length-1;if(t<0)b.focus();else L[Math.min(t,L.length-1)].focus()}else if(k==="Home"&&i>=0){e.preventDefault();L[0].focus()}else if(k==="End"&&i>=0){e.preventDefault();L[L.length-1].focus()}});
document.addEventListener("keydown",function(e){if(e.key!=="Escape")return;if(d.contains(document.activeElement)&&d.classList.contains("open"))b.focus();if(d.matches(":hover"))d.classList.add("esc");set(false)})})();
/* A box marked as needing attention clears as soon as the person starts to correct it. */
document.addEventListener("input",function(e){if(e.target.getAttribute("aria-invalid"))e.target.removeAttribute("aria-invalid")});
/* Leaving with the menu open and coming back should show it closed. */
window.addEventListener("pageshow",function(e){if(e.persisted){stay($("mn"));$("mn").hidden=true;$("mb").setAttribute("aria-expanded","false")}});

/* Chat. The conversation is kept for this visit, so it survives moving between pages. */
(function(){
var ab=$("ab"),ap=$("ap"),am=$("am"),ai=$("ai"),log=[];
$("as").textContent="Automatic replies, not a person";
function add(c,t,fresh){var r=document.createElement("div");r.className="r "+c+(fresh?" new":"");if(c==="b"){var a=document.createElement("span");a.className="av";a.textContent="H";r.appendChild(a)}var d=document.createElement("div");d.className="m "+c;d.textContent=t;r.appendChild(d);am.appendChild(r);am.scrollTop=am.scrollHeight}
function save(open){try{sessionStorage.setItem("hh_chat",JSON.stringify({open:open,log:log.slice(-30)}))}catch(e){}}
function say(c,t){log.push([c,t]);add(c,t,true)}
function kb(q){q=q.toLowerCase();
if(/friend|refer|bring|£20|20 off/.test(q))return "Yes. When a new student joins any course and writes your name on the enrolment form, you get £20 off your course.";
var of=window.OFF&&OFF.on();
if(/offer|discount|sale|new year|january/.test(q))return (of?"We have New Year prices until 31 January: B1 English is £149, B2 English for ILR is £187 and Life in the UK is £111. ":"")+"If you bring a new student, you get £20 off your course.";
if(of&&/price|cost|fee|how much|pay|£/.test(q))return "Until 31 January, B1 English is £149, B2 English for ILR is £187 and Life in the UK is £111. From 1 February they are £199, £250 and £149. You do not pay on the website. We email payment details after you enrol.";
if(/price|cost|fee|how much|pay|£/.test(q))return "B1 English is £199 (20 live classes), B2 English for ILR is £250 (20 live classes), and the Life in the UK Test course is £149 (10 live classes). You do not pay on the website. We email payment details after you enrol.";
if(/b2|ilr|2027|march|settle/.test(q))return "Many people who apply to settle from 26 March 2027 will need B2 speaking and listening. Some routes stay at B1, so check GOV.UK for yours. Our B2 course is 20 live classes. The free B2 test will show you where you stand.";
if(/b1|citizen/.test(q))return "B1 is for British citizenship and for most ILR applications made before 26 March 2027. Our course is 20 live classes of speaking, listening and mock interviews. Check GOV.UK for your own route.";
if(/life in the uk|handbook|mock|history/.test(q))return "Our Life in the UK course is 10 live classes. We cover all 5 handbook chapters and do timed mock tests. You book the official test yourself on GOV.UK.";
if(/which|choose|level|need|start|begin|how do i/.test(q))return "Start with the free level test. It is 10 questions and you see your result straight away. If you are not sure which course you need, try the course finder on the Study tools page.";
if(/test|quiz/.test(q))return "Each course has a free 10-question test with an instant result. Find it on the Free level test page.";
if(/zoom|teams|online|platform|class|group|tutor|teacher/.test(q))return "Classes are live on Zoom or Microsoft Teams with a live teacher. You receive the link by email.";
if(/miss|cancel|resched|late/.test(q))return "Tell us at least 24 hours before and we will arrange another time wherever possible.";
if(/contact|email|phone|whatsapp|talk/.test(q))return "You can email info@handhacademy.com and we will reply as soon as we can.";
return "Sorry, I do not have an answer for that one. Email info@handhacademy.com and a person will reply.";}
function ask(q){q=q.trim();if(!q)return;say("u",q);say("b",kb(q));save(true)}
function greet(){if(!log.length)say("b","Hi! These are automatic answers about our courses, prices and the free test. For anything else, email us and a person will reply.")}
function shut(){leave(ap,150);ab.setAttribute("aria-expanded","false");save(false);ab.focus({preventScroll:true})}
ab.onclick=function(){if(ap.hidden||ap._t){stay(ap);ap.hidden=false;ab.setAttribute("aria-expanded","true");greet();am.scrollTop=am.scrollHeight;ai.focus();save(true)}else shut()};
$("ax").onclick=shut;ap.addEventListener("keydown",function(e){if(e.key==="Escape"){e.stopPropagation();shut()}});ab.setAttribute("aria-expanded","false");ab.setAttribute("aria-controls","ap");
$("af").onsubmit=function(e){e.preventDefault();var v=ai.value;ai.value="";ask(v)};
document.querySelectorAll(".c2").forEach(function(c){c.onclick=function(){ask(c.textContent)}});
try{var s=JSON.parse(sessionStorage.getItem("hh_chat")||"null");if(s&&Array.isArray(s.log)){log=s.log;log.forEach(function(m){add(m[0]==="u"?"u":"b",String(m[1]))});if(s.open&&matchMedia("(min-width:900px)").matches){ap.hidden=false;am.scrollTop=am.scrollHeight}}}catch(e){}
/* The question button is sand on plain areas and white as soon as it touches a coloured one. */
var hue=".scene picture,.band,.ptop,.scn,.note,.ob a,.crs picture,.tph,#fc,.ans,.gov,.why,.strip,.fin",ct=0;
function chk(){ct=0;var a=ab.getBoundingClientRect(),g=6,on=[].some.call(document.querySelectorAll(hue),function(b){var r=b.getBoundingClientRect();return r.width&&a.right-g>r.left&&a.left+g<r.right&&a.bottom-g>r.top&&a.top+g<r.bottom});var k=document.querySelector(".scn+.qs,.fcard"),q=k&&k.getBoundingClientRect(),y=(a.top+a.bottom)/2;if(q&&y>q.top&&y<q.bottom)on=false;ab.classList.toggle("inv",on)}
function chq(){if(!ct)ct=requestAnimationFrame(chk)}
document.addEventListener("scroll",chq,{passive:true,capture:true});window.addEventListener("resize",chq);window.addEventListener("load",chq);chk();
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

/* Home on phones: the course cards slide sideways and turn as they move */
(function(){var u=document.querySelector(".ob");if(!u)return;var L=[].slice.call(u.children),cur=0,tick=0,small=matchMedia("(max-width:599px)"),still=matchMedia("(prefers-reduced-motion: reduce)").matches;
var n=document.createElement("div");n.className="obn";n.innerHTML='<button type="button" aria-label="Previous course"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M12.500 4L6.500 10L12.500 16"/></svg></button><span aria-hidden="true"><i></i><i></i><i></i></span><button type="button" aria-label="Next course"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M7.500 4L13.500 10L7.500 16"/></svg></button>';u.after(n);var b=n.querySelectorAll("button"),d=n.querySelectorAll("i");
function turn(){tick=0;if(!small.matches){L.forEach(function(c){c.style.removeProperty("--r");c.style.removeProperty("--a")});return}var m=u.scrollLeft+u.clientWidth/2,best=1e9;L.forEach(function(c,i){var r=Math.max(-1.2,Math.min(1.2,(c.offsetLeft-u.offsetLeft*(c.offsetParent!==u)+c.offsetWidth/2-m)/c.offsetWidth));if(!still){c.style.setProperty("--r",r.toFixed(3));c.style.setProperty("--a",Math.abs(r).toFixed(3))}if(Math.abs(r)<best){best=Math.abs(r);cur=i}});[].forEach.call(d,function(e,i){e.className=i===cur?"on":""});b[0].disabled=cur===0;b[1].disabled=cur===L.length-1}
function to(i,how){var c=L[Math.max(0,Math.min(L.length-1,i))];u.scrollTo({left:c.offsetLeft+c.offsetWidth/2-u.clientWidth/2,behavior:how||(still?"auto":"smooth")})}
u.addEventListener("scroll",function(){if(!tick)tick=requestAnimationFrame(turn)},{passive:true});addEventListener("resize",turn);b[0].onclick=function(){to(cur-1)};b[1].onclick=function(){to(cur+1)};
if(small.matches)to(1,"instant");turn();
if(matchMedia("(hover:hover)").matches&&!still)L.forEach(function(c){c.onpointermove=function(e){if(small.matches)return;var r=c.getBoundingClientRect();c.style.setProperty("--ty",((e.clientX-r.left)/r.width-.5)*12+"deg");c.style.setProperty("--tx",(.5-(e.clientY-r.top)/r.height)*9+"deg")};c.onpointerleave=function(){c.style.setProperty("--ty","0deg");c.style.setProperty("--tx","0deg")}})})();

/* Test day checklist: two lists, and ticks that stay on this device */
(function(){var L=document.querySelectorAll(".ckl");if(!L.length)return;var B=document.querySelectorAll("[data-k]"),S={};try{S=JSON.parse(localStorage.getItem("hhp_check")||"{}")||{}}catch(e){}
function go(k){L.forEach(function(x){x.hidden=x.getAttribute("data-for")!=k});B.forEach(function(x){x.setAttribute("aria-pressed",x.getAttribute("data-k")==k)})}
B.forEach(function(x){x.onclick=function(){go(x.getAttribute("data-k"))}});document.querySelectorAll(".ckl input").forEach(function(x){var c=x.getAttribute("data-c");x.checked=!!S[c];x.onchange=function(){if(x.checked)S[c]=1;else delete S[c];try{localStorage.setItem("hhp_check",JSON.stringify(S))}catch(e){}}});go(new URLSearchParams(location.search).get("for")=="uk"?"uk":"english")})();

document.querySelectorAll("[data-share]").forEach(function(b){b.onclick=function(){var u=location.origin+location.pathname,t=document.querySelector("h1").textContent,s=b.parentNode.querySelector("[role=status]");if(navigator.share&&matchMedia("(pointer:coarse)").matches){navigator.share({title:t,text:t,url:u}).catch(function(){})}else if(navigator.clipboard){navigator.clipboard.writeText(u).then(function(){s.textContent="Link copied. Paste it into WhatsApp or any message."},function(){s.textContent=u})}else s.textContent=u}});

/* Home: the little bus drives along the road once, when it comes into view. Without scripts it is parked at the end. */
(function(){var r=document.querySelector(".rt");if(!r||!("IntersectionObserver" in window)||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
r.classList.add("wait");var o=new IntersectionObserver(function(e){if(!e[0].isIntersecting)return;o.disconnect();r.classList.remove("wait");r.classList.add("go")},{threshold:1});o.observe(r)})();
