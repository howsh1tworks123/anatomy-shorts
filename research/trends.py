import json,time,os
from pytrends.request import TrendReq
from candidates import C
ANCHOR="toilet work"
terms=[c[1] for c in C if c[1]!=ANCHOR]
res=json.load(open("trends.json")) if os.path.exists("trends.json") else {}
pt=TrendReq(hl='en-US',tz=0,timeout=(10,30))
todo=[t for t in terms if t not in res]
for i in range(0,len(todo),4):
    batch=todo[i:i+4]
    for attempt in range(5):
        try:
            pt.build_payload([ANCHOR]+batch,timeframe='today 12-m',gprop='youtube')
            m=pt.interest_over_time().mean(numeric_only=True)
            a=m[ANCHOR]
            for t in batch: res[t]= round(100*m[t]/a,1) if a>0 else None
            print(batch,[res[t] for t in batch],"anchor",round(a,1),flush=True)
            break
        except Exception as e:
            print("retry",attempt,type(e).__name__,str(e)[:80],flush=True); time.sleep(30*(attempt+1))
    json.dump(res,open("trends.json","w"))
    time.sleep(8)
res[ANCHOR]=100.0; json.dump(res,open("trends.json","w"))
print("done",len(res))
