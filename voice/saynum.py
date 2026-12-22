"""Puts {shown|spoken} braces around numbers in the script lines, so captions show digits and the voice reads words.
usage: python saynum.py in.md out.md   (lines that already have braces keep theirs)"""
import re, sys
from num2words import num2words as n2w
W = lambda n: n2w(n).replace(" and ", " and ").replace(",", "")
SPECIAL = {"235": "two thirty-five", "238": "two thirty-eight", "131": "one thirty-one", "137": "one thirty-seven", "239": "two thirty-nine"}
def one(m):
    s = m.group(0); pct = s.endswith("%"); s0 = s.rstrip("%"); n = s0.replace(",", ""); before = m.string[:m.start()].lower()
    if re.search(r"(uranium|iodine|caesium|plutonium) $", before) and n in SPECIAL: say = SPECIAL[n]
    elif re.fullmatch(r"\d:\d\d", n): h, mi = n.split(":"); say = W(int(h)) + " " + W(int(mi))
    elif re.fullmatch(r"(19|20)\d\d", n) and "," not in s0: y = int(n); say = n2w(y, to="year").replace(" and ", " ").replace("oh-", "oh ")
    elif re.fullmatch(r"\d+s", n): say = n2w(int(n[:-1]), to="year"); say = say[:-1] + "ies" if say.endswith("y") else say + "s"
    elif "." in n: a, b = n.split("."); say = W(int(a)) + " point " + " ".join(W(int(c)) for c in b)
    else: say = W(int(n))
    if n.isdigit() and int(n) < 32 and re.search(r"(April|March) $", m.string[:m.start()]): say = n2w(int(n), to="ordinal")
    if pct: say += " percent"
    return "{" + s + "|" + say + "}"
def line(l):
    if l.startswith("#"): return l
    parts = re.split(r"(\{[^}]*\})", l)
    l = "".join(p if p.startswith("{") else re.sub(r"\d+s\b|\d:\d\d|\d[\d,]*\.\d+%?|\d[\d,]*\d%?|\d%?", one, p) for p in parts)
    return l.replace("CO2", "{CO2|C O two}") if "CO2" in l else l.replace("CO{2|two}", "{CO2|C O two}")
if __name__ == "__main__":
    open(sys.argv[2], "w").write("\n".join(line(l) for l in open(sys.argv[1]).read().split("\n")))
