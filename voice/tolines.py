"""Merge sentence timing back into script lines, so stories can count lines: python tolines.py script.md audiodir
narrate.py records and times sentences (kept as sentences.json); timing.json and words.json end up per script line."""
import sys, json, re, pathlib
src, A = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2]); T = json.loads((A/'timing.json').read_text()); W = json.loads((A/'words.json').read_text())
if any('n' in t for t in T): sys.exit('already merged')
(A/'sentences.json').write_text(json.dumps(T, indent=1)); L, S, k = [], {}, 0
for i, l in enumerate(x.strip() for x in src.read_text().splitlines() if x.strip() and x[0] != '#'):
    n = len([x for x in re.split(r'(?<=[.!?])\s+', l) if x.strip()]); p = T[k:k+n]; assert ' '.join(t.get('raw', t['text']) for t in p) == re.sub(r'\s+', ' ', l), (i, l, p)
    L.append(dict(i=i, text=' '.join(t['text'] for t in p), start=p[0]['start'], end=p[-1]['end'], n=n)); S.update({j: i for j in range(k, k+n)}); k += n
assert k == len(T)
for w in W: w['line'] = S[w['line']]
(A/'timing.json').write_text(json.dumps(L, indent=1)); (A/'words.json').write_text(json.dumps(W)); print(len(T), 'sentences ->', len(L), 'lines')
