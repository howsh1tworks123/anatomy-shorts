import re,glob,difflib,sys
SAY=re.compile(r"\{([^|}]*)\|([^}]*)\}")
V=sys.argv[1] if len(sys.argv)>1 else 'submarine'  # python worddiff.py oil
for f in sorted(glob.glob(f'../videos/{V}/audio/*/heard.txt')):
    c=f.split('/')[-2];h=open(f).read().split('heard: ',1)[-1]
    s=' '.join(l for l in open(glob.glob(f'../scripts/{V}/say/{c}-*.md')[0]) if l[0]!='#');s=SAY.sub(r'\1',s)
    n=lambda t:re.sub(r'[^a-z0-9 ]',' ',re.sub(r"[’'](?=\w)",'',re.sub(r' ([,.]\d)',r'\1',t).replace('%','percent')).lower().replace(',','')).split()
    n=lambda t:re.sub(r'[^a-z0-9 ]','',re.sub(r'-',' ',re.sub(r' ([,.\-]\w)',r'\1',t).replace(' %',' percent').replace('°c',' degrees')).lower()).split()
    a,b=n(s),n(h)
    for t,i1,i2,j1,j2 in difflib.SequenceMatcher(a=a,b=b,autojunk=False).get_opcodes():
        if t!='equal': print(c,t,'|',' '.join(a[max(0,i1-2):i1]),'[',' '.join(a[i1:i2]),'] ->[',' '.join(b[j1:j2]),']')
