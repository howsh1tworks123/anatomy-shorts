import json, time, string, urllib.request, urllib.parse, concurrent.futures as cf, sys
PREFIXES = ["how does a ","how does an ","how does the ","how do ","how a ","how an ",
            "what's inside a ","inside a ","how is a ","how are ","how it works ","mechanism of "]
letters = [""] + list(string.ascii_lowercase)
qs = [p+l for p in PREFIXES for l in letters]
# second level for the richest prefixes
for p in ["how does a ","how do ","how does an "]:
    qs += [p+a+b for a in string.ascii_lowercase for b in "aeioulrnst"]
def get(q):
    url="https://suggestqueries.google.com/complete/search?client=firefox&ds=yt&hl=en&gl=us&q="+urllib.parse.quote(q)
    for t in range(4):
        try:
            with urllib.request.urlopen(url, timeout=15) as r:
                return q, json.loads(r.read().decode("utf-8","replace"))[1]
        except Exception as e:
            time.sleep(2*(t+1))
    return q, None
out={}
with cf.ThreadPoolExecutor(6) as ex:
    for q,s in ex.map(get, qs):
        out[q]=s
fails=sum(1 for v in out.values() if v is None)
json.dump(out, open("raw_suggestions.json","w"), indent=0)
print(len(qs),"queries,",fails,"failed")
