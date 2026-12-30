# python3 social/today.py [YYYY-MM-DD]   -> what to make today: two talking videos, two different kinds, colours and tunes
import json,os,sys,datetime
from zoneinfo import ZoneInfo
d=datetime.date.fromisoformat(sys.argv[1]) if len(sys.argv)>1 else datetime.datetime.now(ZoneInfo('Europe/London')).date()
I=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'funny/video-ideas.json')));n=(d-datetime.date(2026,12,30)).days;N=len(I['study'])
K=['mug','means','bars','chat','mug','search','means','guess'];C=['green','cream','night','brick'];c1=n%4;c2=(n+n//4+2)%4;c2=(n+1)%4 if c2==c1 else c2
k1,k2=K[n%8],K[(n+2)%8];g=lambda k,c:'green' if k=='guess' and C[c]=='cream' else C[c]
t1,t2=g(k1,c1),g(k2,c2)
if t1==t2:t2='brick' if t1!='brick' else 'night'
print(d.strftime('%A %d %B %Y'),'| day',n)
print('VIDEO 1, STUDY | kind:',k1,'| theme:',t1,'| tune:',(n//2)%4,'| idea:',(I['study'][n] if n<N else 'think of a completely new one'))
print('VIDEO 2, VIRAL | kind:',k2,'| theme:',t2,'| tune:',(n//2+2)%4,'| idea:',(I['fun'][n] if n<N else 'think of a completely new one'))
if n>=N:print('WARNING: every idea on the list has been used once. Think of two completely new ideas, and tell Sabbir to ask for a new idea list in his main chat.')
elif N-n<=7:print('NOTE: only',N-n,'days of ideas left, counting today. Tell Sabbir to ask for a new idea list in his main chat.')
print('ACTING: Sabbir wants real energy and expression in the voices. Write an "act" list with a feeling for every spoken line, build up, and turn on the last line. Then check the words with social/listen.py. See ACTING in social/README.md.')
