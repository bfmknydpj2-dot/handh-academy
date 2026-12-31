# python3 social/today.py [YYYY-MM-DD]   -> what to make today: two talking videos, mostly cartoons, with different colours and tunes
import json,os,sys,datetime
from zoneinfo import ZoneInfo
d=datetime.date.fromisoformat(sys.argv[1]) if len(sys.argv)>1 else datetime.datetime.now(ZoneInfo('Europe/London')).date()
I=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'funny/video-ideas.json')));n=(d-datetime.date(2026,12,30)).days;N=len(I['study'])
# Sabbir, 30 December 2026: "mostly cartoon videos", mug videos only "here and there". Six days in eight have no mug at all, and it is never in both videos.
MUG=['mug','bars','mug','search'];C=['green','cream','night','brick'];c1=n%4;c2=(n+n//4+2)%4;c2=(n+1)%4 if c2==c1 else c2
k1=k2='cartoon'
if n%8==5:k1=MUG[n//8%4]
elif n%8==2:k2=MUG[(n//8+1)%4]
elif n%8==7:k2=['chat','means','guess'][n//8%3] # a talking video without the mug, for a change
g=lambda k,c:'green' if k=='guess' and C[c]=='cream' else C[c]
t1,t2=g(k1,c1),g(k2,c2)
if t1==t2:t2='brick' if t1!='brick' else 'night'
PL=['a train or bus','a shop till','a kitchen at home','a doctor\'s waiting room','a cafe','an office meeting','a park in the rain','an online class','a restaurant','a front door','a library','a hairdresser'] # places for the cartoons
print(d.strftime('%A %d %B %Y'),'| day',n)
for a,k,t,u,I2,p in(('1, STUDY',k1,t1,(n//2)%4,I['study'],PL[n%12]),('2, VIRAL',k2,t2,(n//2+2)%4,I['fun'],PL[(n*5+4)%12])):
    print('VIDEO',a,'| kind:',k,'| main colour:' if k=='cartoon' else '| theme:',t,'| tune:',u,'| idea:',(I2[n] if n<N else 'think of a completely new one'),*(['| a place you could use:',p] if k=='cartoon' else []))
if n>=N:print('WARNING: every idea on the list has been used once. Think of two completely new ideas, and tell Sabbir to ask for a new idea list in his main chat.')
elif N-n<=7:print('NOTE: only',N-n,'days of ideas left, counting today. Tell Sabbir to ask for a new idea list in his main chat.')
if 'cartoon' in (k1,k2):print('CARTOON: a little sketch with people, made with social/cartoon.js. Read CARTOONS in social/README.md, and use new people, new places and a new joke every day.')
print('ACTING: Sabbir wants real energy and expression in the voices. Write an "act" list with a feeling for every spoken line, build up, and turn on the last line. Then check the words with social/listen.py. See ACTING in social/README.md.')
