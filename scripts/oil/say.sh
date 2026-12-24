#!/bin/bash
# Spoken spelling for every chapter: numbers become words, and names the voice would trip over get a helping hand.
cd "$(dirname "$0")"; mkdir -p say
for f in [0-9]*.md; do python3 - "$f" <<'P'
import sys, re
sys.path.insert(0, "../../voice"); import saynum
f = sys.argv[1]; s = open(f).read()
PRE = [("23rd", "{23rd|twenty-third}"), ("In 1839", "In {1839|eighteen thirty-nine}"), ("Then, in 1839", "Then, in {1839|eighteen thirty-nine}")]
POST = [("Mongstad", "Mong-stad"), ("Dangote", "Dan-goh-tay"), ("Midgley", "Midj-lee"), ("Lead destroys", "Led destroys"), ("stop the knocking. Lead.", "stop the knocking. Led."), ("that lead was", "that led was"), ("Baton Rouge", "Batten Roozh"), ("naphtha", "naf-tha"), ("Naphtha", "Naf-tha"), ("Ethylene", "Eth-il-een"), ("polyethylene", "polly-eth-il-een")]
out = []
for l in s.split("\n"):
    if not l.startswith("#"):
        for a, b in PRE:
            if "eighteen thirty" not in l or a == "23rd": l = l.replace(a, b)
        for a, b in POST:
            if a in l:
                w = 0
                aw, bw = a.split(" "), b.split(" ")
                l = l.replace(a, " ".join(x if x == y else "{" + x + "|" + y + "}" for x, y in zip(aw, bw)))
    out.append(saynum.line(l))
open("say/" + f, "w").write("\n".join(out))
P
done; grep -oh '{[^}]*}' say/*.md | sort | uniq -c
