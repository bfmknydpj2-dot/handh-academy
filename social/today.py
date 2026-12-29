# python3 social/today.py [YYYY-MM-DD]   -> today's two ideas and which picture and video type to make
import json,sys,os,datetime
try:
    from zoneinfo import ZoneInfo;now=datetime.datetime.now(ZoneInfo('Europe/London')).date()
except Exception:now=datetime.date.today()
d=datetime.date.fromisoformat(sys.argv[1]) if len(sys.argv)>1 else now
I=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'funny/ideas.json')));n=(d-datetime.date(2026,12,30)).days
F=I['funny'][n%len(I['funny'])];U=I['useful'][n%len(I['useful'])];pic=['bingo','chat','board','sign','fill','receipt','dictionary','quiz'][n%8];vid=['guess','pause','board'][n%3]
if pic==vid:vid='guess'
print(d.strftime('%A %d %B %Y'),'| day',n)
if n%2:print('PICTURE  type',pic,'| USEFUL idea:',U);print('VIDEO    type',vid,'| FUNNY idea:',F)
else:print('PICTURE  type',pic,'| FUNNY idea:',F);print('VIDEO    type',vid,'| USEFUL idea:',U)
print('If a type does not suit its idea, use another type, but never the same type for both.')
