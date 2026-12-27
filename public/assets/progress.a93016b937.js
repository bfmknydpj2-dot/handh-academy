/* My progress and "Beat my score". Results stay in this browser. The save link carries them after a #, which browsers never send to a website. */
var HHP=(function(){
var T0=Date.UTC(2026,0,1),KEY="hhp_log",SITE="https://handhacademy.com";
/* code: [name, page, how many questions, course page, course name] */
var K={a:["B1 level test","/free-level-test?course=b1",10,"/b1-english","B1 English"],b:["B2 level test","/free-level-test?course=b2",10,"/b2-english-ilr","B2 English for ILR"],c:["Life in the UK quick test","/free-level-test?course=uk",10,"/life-in-the-uk","Life in the UK"],d:["Life in the UK mock test","/uk-mock",24,"/life-in-the-uk","Life in the UK"],
e:["History questions","/uk-mock?topic=H",10,"/life-in-the-uk","Life in the UK"],f:["Government and law questions","/uk-mock?topic=G",10,"/life-in-the-uk","Life in the UK"],g:["Culture and traditions questions","/uk-mock?topic=C",10,"/life-in-the-uk","Life in the UK"],h:["Places and society questions","/uk-mock?topic=S",10,"/life-in-the-uk","Life in the UK"],
i:["B1 listening","/listening-practice?level=b1",3,"/b1-english","B1 English"],j:["B2 listening","/listening-practice?level=b2",3,"/b2-english-ilr","B2 English for ILR"]};
var CODE={b1:"a",b2:"b",uk:"c",mock:"d",H:"e",G:"f",C:"g",S:"h",lb1:"i",lb2:"j"};
var TOP={h:"History",g:"Government and law",c:"Culture and traditions",s:"Places and society",r:"Grammar",v:"Vocabulary",n:"Conversation",d:"Reading",m:"Spot the correct sentence",l:"Listening"};
function get(k){try{return localStorage.getItem(k)}catch(e){return null}}
function put(k,v){try{localStorage.setItem(k,v);return true}catch(e){return false}}
function b36(n){return n.toString(36)}
/* one result is a short text: 5 characters of time, the kind, the score, the total, then topic, right, asked */
function read(t){var m=/^([0-9a-z]{5})([a-j])([0-9a-z])([0-9a-z])((?:[a-z][0-9a-z]{2})*)$/.exec(t);if(!m)return null;var r={id:t,t:T0+parseInt(m[1],36)*6e4,k:m[2],s:parseInt(m[3],36),n:parseInt(m[4],36),g:{}};
if(r.n!=K[r.k][2]||r.s>r.n||r.t>Date.now()+864e5)return null;for(var i=0;i<m[5].length;i+=3){var c=m[5][i],a=parseInt(m[5][i+1],36),b=parseInt(m[5][i+2],36);if(!TOP[c]||a>b||b>r.n)return null;r.g[c]=[a,b]}return r}
function parse(x){return String(x||"").split(".").slice(0,80).map(read).filter(Boolean)}
function log(){return parse(get(KEY))}
function keep(L){var s={};L=L.filter(function(r){return s[r.id]?0:s[r.id]=1}).sort(function(a,b){return a.t-b.t}).slice(-60);return put(KEY,L.map(function(r){return r.id}).join("."))}
function add(kind,score,total,by){var k=CODE[kind];if(!k)return;var g="";Object.keys(TOP).forEach(function(c){var v=by[TOP[c]];if(v)g+=c+b36(v[0])+b36(v[1])});var m=Math.floor((Date.now()-T0)/6e4),L=log(),id;
do{id=("00000"+b36(m++)).slice(-5)+k+b36(score)+b36(total)+g}while(L.some(function(r){return r.id==id}));var r=read(id);if(r)keep(L.concat(r))}
function mk(t,c,x,p){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;if(p)p.appendChild(e);return e}
function btn(c,x,p,f){var b=mk("button",c,x,p);b.type="button";b.onclick=f;return b}
function copy(text,say){function old(){var t=mk("textarea","",text,document.body);t.style.cssText="position:fixed;top:0;opacity:0";t.select();var ok=false;try{ok=document.execCommand("copy")}catch(e){}t.remove();say(ok)}if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(text).then(function(){say(true)},old);else old()}
/* Opens the phone's own share menu: WhatsApp, Messages, Facebook and so on. Without one, the message is copied instead. */
function send(label,p,text,url,done){var b=btn("btn",label,p,function(){function cp(){copy(text+" "+url,function(ok){if(ok&&done)done();b.textContent=ok?"Copied. Now paste it in a message":"Could not copy";setTimeout(function(){b.textContent=label},4000)})}
if(navigator.share)navigator.share({text:text,url:url}).then(function(){if(done)done()},function(e){if(!e||e.name!="AbortError")cp()});else cp()});return b}
/* Beat my score */
var P=new URLSearchParams(location.search),rival=/^\d{1,2}$/.test(P.get("beat")||"")?+P.get("beat"):null;
function here(){var c=P.get("course");return location.pathname.indexOf("uk-mock")>0?(CODE[P.get("topic")]||"d"):CODE[c]||"b"}
function dare(kind){return rival!==null&&here()==CODE[kind]&&rival<=K[CODE[kind]][2]?rival:null}
function banner(kind,p){var v=dare(kind);if(v===null)return;var d=mk("div","dare","",p);mk("b","","Beat my score!",d);mk("span","","Your friend got "+v+" out of "+K[CODE[kind]][2]+". You get the same kind of test, with different questions from our own practice bank.",d);p.prepend(d);var le=document.querySelector("#pg-uk-mock .lead");if(le)le.hidden=true}
function share(kind,score,total,p){var k=CODE[kind],v=dare(kind),d=mk("div","beat","",p);
mk("h3","",v===null?"Beat my score!":score>v?"You beat your friend, "+score+" to "+v:score==v?"It is a draw, "+score+" each":"Your friend is still ahead, "+v+" to "+score,d);
mk("p","",v===null?"You got "+score+" out of "+total+". Dare a friend and see who wins.":score>v?"Send your score back and see if they try again.":"Try again, or challenge someone else.",d);
var u=SITE+K[k][1]+(K[k][1].indexOf("?")>0?"&":"?")+"beat="+score,t="Beat my score! I got "+score+" out of "+total+" in the "+K[k][0].replace(/ questions$/,"")+(/questions$/.test(K[k][0])?" practice":"")+". Can you do better? It is free:";
var r=mk("div","br","",d);send("Send this to a friend",r,t,u);var s=btn("sl","Copy the message",r,function(){copy(t+" "+u,function(ok){s.textContent=ok?"Copied":"Could not copy"})});
var a=mk("a","pl","See my progress",d);a.href="/progress"}
/* My progress page */
function dayn(t){var d=new Date(t);return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5)}
function streak(L){var D={},n=0,x=dayn(Date.now());L.forEach(function(r){D[dayn(r.t)]=1});if(!D[x])x--;while(D[x]){n++;x--}return n}
function weak(L){var A={};L.forEach(function(r){var c=K[r.k][3];Object.keys(r.g).forEach(function(g){var o=A[c+g]=A[c+g]||{c:c,g:g,a:0,b:0,k:r.k};o.a+=r.g[g][0];o.b+=r.g[g][1];o.k=r.k})});
return Object.keys(A).map(function(x){return A[x]}).filter(function(o){return o.b>=5&&o.a<o.b}).sort(function(x,y){return x.a/x.b-y.a/y.b||y.b-x.b})[0]}
function link(L){return SITE+"/progress#s="+L.slice(-40).map(function(r){return r.id}).join(".")}
function page(h){var L=log(),inc=parse((/^#s=([0-9a-z.]+)$/.exec(location.hash)||[])[1]);h.innerHTML="";
if(inc.length){var have=L.map(function(r){return r.id}),nw=inc.filter(function(r){return have.indexOf(r.id)<0}),q=mk("section","sav","",h);var qt=mk("div","","",q);
var clear=function(){history.replaceState(null,"",location.pathname)};
if(nw.length){mk("h2","","We found your saved progress",qt);mk("p","",nw.length+(nw.length==1?" result":" results")+" in your link. Add "+(nw.length==1?"it":"them")+" to this device?",qt);var qb=mk("div","br","",q);btn("btn","Add my results",qb,function(){keep(L.concat(nw));clear();page(h);var n=mk("p","okm",log().length?"Your progress is back.":"This browser would not save your results. Check that private browsing is off.",null);n.setAttribute("role","status");h.prepend(n)});btn("sl","No, thank you",qb,function(){clear();page(h)})}
else clear()}
if(!L.length){if(inc.length)return;var z=mk("section","panel soft pz","",h);mk("h2","","Nothing here yet",z);mk("p","","Finish any test and your score appears here, with the topic to work on next.",z);var zb=mk("div","br","",z);[["Take a level test","/free-level-test"],["Life in the UK mock test","/uk-mock"]].forEach(function(x,i){mk("a","btn"+(i?" o":""),x[0],zb).href=x[1]});return}
var g=mk("div","pgd","",h),A=mk("div","pga","",g),B=mk("div","pgb","",g);
/* the week */
var W=mk("section","panel soft","",A),s=streak(L),today=dayn(Date.now()),D={};L.forEach(function(r){D[dayn(r.t)]=1});
mk("h2","",s>1?s+" days in a row":s==1?"You have started a streak":"Practise today to start a streak",W);var w=mk("ol","wk","",W);
for(var i=6;i>=0;i--){var dt=new Date();dt.setDate(dt.getDate()-i);var on=D[today-i],li=mk("li",on?"on":"","",w);mk("i","","",li).setAttribute("aria-hidden","true");mk("span","",i?dt.toLocaleDateString("en-GB",{weekday:"short"}):"Today",li);mk("span","vh",on?" practised":" no practice",li)}
/* the results */
var R=mk("section","panel soft","",A);mk("h2","","Your results",R);var by={};L.forEach(function(r){(by[r.k]=by[r.k]||[]).push(r)});
Object.keys(by).sort(function(x,y){return by[y][by[y].length-1].t-by[x][by[x].length-1].t}).forEach(function(k){var a=by[k],l=a[a.length-1],best=Math.max.apply(null,a.map(function(r){return r.s})),d=mk("div","rs","",R),t=mk("div","","",d);var n=mk("a","",K[k][0],mk("h3","","",t));n.href=K[k][1];
mk("p","","Last score "+l.s+" of "+l.n+(a.length>1?". Best "+best+", over "+a.length+" tries.":"."),t);if(a.length<2){d.className="rs one";return}var c=mk("div","ch","",d);c.setAttribute("aria-hidden","true");a.slice(-8).forEach(function(r,i,z){var b=mk("i",i==z.length-1?"now":"","",c);b.style.height=Math.max(8,r.s/r.n*100)+"%"})});
/* what next */
var o=weak(L);if(o){var N=mk("section","nxt","",B);mk("p","","Work on this next",N);mk("h2","",TOP[o.g],N);mk("p","","You got "+o.a+" of "+o.b+" questions right so far.",N);var uk={h:"H",g:"G",c:"C",s:"S"}[o.g],nb=mk("div","br","",N);mk("a","btn","Practise again",nb).href=uk?"/uk-mock?topic="+uk:K[o.k][1];
var tp=mk("p","tc","",N);tp.appendChild(document.createTextNode("Want a teacher to explain it? We cover this in our "));var ta=mk("a","",K[o.k][4]+" course",tp);ta.href=o.c;tp.appendChild(document.createTextNode("."))}
/* save */
var V=mk("section","sav","",B),lastId=L[L.length-1].id,sv=get("hhp_saved"),fresh=sv?L.filter(function(r){return r.t>(read(sv)||{t:0}).t}).length:0;mk("h2","","Save my progress",V);
mk("p","",sv?(fresh?"You have "+fresh+" new "+(fresh==1?"result":"results")+" since you last saved.":"Your latest results are in the link you saved."):"Send yourself a link. Open it on any phone or computer to get your scores back.",V);
var msg="My H&H Academy practice scores. Open this link to get them back:",vb=mk("div","br","",V),mark=function(){put("hhp_saved",lastId)};send("Send to myself",vb,msg,link(L),mark);var cb=btn("sl","Copy my link",vb,function(){copy(link(L),function(ok){if(ok)mark();cb.textContent=ok?"Copied":"Could not copy"})});
mk("p","sm","The link holds your scores and dates, not your name. Some phones clear saved scores after a week without a visit, so save after you practise.",V);
var del=btn("sl dl","Delete my progress from this device",h,function(){if(del.dataset.y){try{["hhp_log","hhp_saved"].forEach(function(k){localStorage.removeItem(k)})}catch(e){}page(h);return}del.dataset.y=1;del.textContent="Tap again to delete it. This cannot be undone."})}
var H=document.getElementById("prg");if(H){page(H);window.addEventListener("hashchange",function(){page(H)})}
return{add:add,share:share,banner:banner,dared:function(k){return dare(k)!==null}}
})();
