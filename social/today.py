# python3 social/today.py [YYYY-MM-DD]   -> what to make today: two videos, two different kinds, colours and tunes
import json,sys,os,datetime
try:
    from zoneinfo import ZoneInfo;now=datetime.datetime.now(ZoneInfo('Europe/London')).date()
except Exception:now=datetime.date.today()
d=datetime.date.fromisoformat(sys.argv[1]) if len(sys.argv)>1 else now
I=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'funny/video-ideas.json')));n=(d-datetime.date(2026,12,30)).days
K=['mug','chat','bars','guess','means','pause','search','board'];C=['green','cream','night','brick']
print(d.strftime('%A %d %B %Y'),'| day',n)
print('VIDEO 1, STUDY | type:',K[(n+4)%8],'| theme:',C[n%4],'| tune:',(n//2)%4,'| idea:',I['study'][n%len(I['study'])])
print('VIDEO 2, FUN   | type:',K[n%8],'| theme:',C[(n+n//4+2)%4] if (n+n//4+2)%4!=n%4 else C[(n+1)%4],'| tune:',(n//2+2)%4,'| idea:',I['fun'][n%len(I['fun'])])
print('If a kind of video does not suit its idea, choose another kind, but the two must be different kinds with different colours. guess and board need green, night or brick.')
