// Used on 30 December 2026. An example, never use this joke again.
module.exports={
name:"video-1-study-follow-brenda",tune:1,
// beat = when (there are 32, each about half a second), slot = how long it may last
lines:[
  {"beat": 0.4, "slot": 5.4, "who": "mug", "text": [["The next train will leave from platform nine. Sorry.", "calm"]]},
  {"beat": 6.4, "slot": 4.6, "who": "mug", "text": [["Excuse me! What did it SAY?", "confused"]]},
  {"beat": 11.3, "slot": 5.2, "who": "posh", "text": [["No idea! I've lived here for sixty years.", "happy"]]},
  {"beat": 17.0, "slot": 4.4, "who": "posh", "text": [["We all just follow Brenda.", "smug"]]},
  {"beat": 25.2, "slot": 5.6, "who": "friend", "text": [["I only came in for a sandwich.", "sweat"]]}
],
sounds:[[0.2, "low"], [6.4, "pop"], [11.3, "pop"], [17, "pop"], [21.2, "rise"], [25, "boom"]],
// radio: [from, to] in seconds sounds like a station loudspeaker
radio:[0.2,3.0],stills:[1,4,8,12.5,15,19.5,23,25.4,28,31],
show:(t,b)=>{const a=tk(t);
 if(b<6.2){const on=b>.3&&b<6?1:0,w=on?[0,1,2].map(i=>{const q=(t*1.5+i/3)%1;return `<path d="M${620-120-q*90} ${800+q*130}Q620 ${880+q*170} ${620+120+q*90} ${800+q*130}" fill="none" stroke="#A5463A" stroke-width="${16*(1-q)+3}" stroke-linecap="round" opacity="${1-q}"/>`}).join(''):'';
  return cam(station(t)+speaker(620,600,1.05,on?t:0)+w+learner({x:470,y:1290,s:1.05,t,mood:b<1.2?'calm':b<3.6?'confused':'sweat',look:[7,-15],tilt:8,armL:[18,-160],armR:[8,-14]}),540,960+(b/6)*14,1.01+b*.008)+title('Me in class: <b>100%</b><br>Me at the station:')+sub('“The <i>krrrsh</i> train <i>mmmf</i> leave <i>pshhh</i> form <i>kssh</i>. Sorry.”',b-.5,{c:'k',top:1370})}
 if(b<11.1){const d=b-6.2;return cam(station(t)+learner({x:290,y:1050,s:1.12,t,talk:a,mood:'confused',look:[12,-2],tilt:5,armL:[8,-10],armR:[50,72]})+lady({x:800,y:1120,s:1.02,t,mood:'calm',look:[-12,-4],armL:[20,-125],armR:[14,-120],itemR:`<g transform="translate(10 40)"><path d="M-70 0H70L58 120H-58Z" fill="#2B4C61" ${S()}/></g>`}),540,930,1.02+d*.008)+title('He asks a local.',0)+sub('“Excuse me! What did it SAY?”',d-.1)}
 if(b<16.8){const d=b-11.1;return cam(station(t)+lady({x:540,y:1010,s:1.6,t,talk:a,mood:b<13.2?'happy':'excited',look:[-8,0],tilt:Math.sin(t*5)*2*a,armL:[34,60+Math.sin(t*6)*9],armR:[34,60+Math.cos(t*6)*9]}),540,900,1.01+d*.012)+sub(b<13.3?'“No idea!”':'“I’ve lived here for <b>60 years</b>.”',b<13.3?d-.1:b-13.3)}
 if(b<21.2){const d=b-16.8;return cam(station(t)+learner({x:250,y:1090,s:1.06,t,mood:b>19?'confused':'calm',look:b>19?[13,0]:[11,-2],armL:[8,-10],armR:[8,-14]})+lady({x:660,y:1070,s:1.22,t,talk:a,mood:'smug',look:[13,0],tilt:-5,armL:[14,-120],armR:[mix(10,78,BK(d*.8)),mix(-20,14,BK(d*.8))]}),540+d*4,930,1.03+d*.01)+sub('“We all just follow <b>Brenda</b>.”',d-.2)}
 if(b<25){const d=b-21.2,p=d/3.8,X=1190-0*p,base=mix(330,1010,E(p*.9)*.35+p*.65),ph=t*9;let g='';[6,5,4,3,2,1].forEach(i=>{const x=base-i*158-20;g+=i===1?learner({x,y:1010,s:.68,t,legs:1,walk:ph+i,mood:'happy',look:[10,0],armL:[Math.sin(ph+i)*40,-20],armR:[-Math.sin(ph+i)*40,-20],trouser:'#22384A'}):i===2?lady({x,y:1020,s:.66,t,legs:1,walk:ph+i,mood:'smug',look:[10,0],armL:[Math.sin(ph+i)*40,-20],armR:[-Math.sin(ph+i)*40,-20],trouser:'#4A3A50'}):crowd(i-1,{x,y:1005+(i%2)*16,s:.68,t,legs:1,walk:ph+i,mood:['calm','happy','side','calm'][i%4],look:[10,0],armL:[Math.sin(ph+i)*40,-20],armR:[-Math.sin(ph+i)*40,-20]})});
  g+=brenda({x:base,y:1000,s:.76,t,legs:1,walk:ph,mood:'smug',look:[12,0],armL:[Math.sin(ph)*50,-30],armR:[-Math.sin(ph)*50,-30]});const cx=540;
  return cam(station(t)+g,cx,1010,1.04)+tag(Math.min(890,540+(base-cx)*1.04),640,'Brenda',"#A5463A",d-.5,-4)+sub(`Everybody follows Brenda.`,0)}
 const d=b-25,sh=d<1.3?16*Math.exp(-d*3.2):0;let g='';[[130,900,.8,0,'happy'],[940,890,.8,1,'calm'],[-10,1100,.95,2,'happy'],[1090,1110,.95,4,'calm']].forEach(([x,y,s,i,m])=>g+=crowd(i,{x,y,s,t,mood:m,look:[x<540?12:-12,0]}));
 return cam(station(t)+`<g transform="translate(540 560)"><rect x="-330" y="-90" width="660" height="150" rx="16" fill="#1B4A39" ${S(10)}/><text y="14" text-anchor="middle" font-family="Cab" font-weight="700" font-size="84" fill="#F1DCA8">SANDWICHES</text></g>`+learner({x:285,y:985,s:.86,t,mood:d>2.6?'sweat':'happy',look:[13,0]})+lady({x:800,y:985,s:.84,t,mood:d>2.6?'side':'smug',look:[-13,0]})+brenda({x:540,y:1080,s:1.36,t,talk:a,mood:d<.9?'smug':'sweat',look:d<.6?[0,0]:[Math.sin(t*3)*13,0],armL:[26,-150],armR:[26,-150],itemR:`<g transform="translate(-20 -40) rotate(-12)"><path d="M-80 30L0 -80L80 30Z" fill="#F6E3B4" ${S()}/><path d="M-80 30H80V56H-80Z" fill="#7FB069" ${S(7)}/><path d="M-80 56H80V84H-80Z" fill="#F6E3B4" ${S()}/></g>`}),540,930+d*2,1.0+.07*E(d/2)+d*.012,sh,b)+sub('“I only came in for a <b>sandwich</b>.”',d-.3)}
};
