"""Bakes the display letters: every glyph at three widths of one variable font, with matching points, so the page can morph them.
   python tools/glyphs.py  (needs fonttools + brotli)"""
import json,os
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));F=R+'/node_modules/@fontsource-variable/anybody/files/anybody-latin-standard-normal.woff2'
CH="THUMPSCKQEZBANGLOWDIR0123456789";N=5;M=[]
print({a.axisTag:(a.minValue,a.defaultValue,a.maxValue) for a in TTFont(F)['fvar'].axes})
for w in(50,100,150):
    f=instantiateVariableFont(TTFont(F),{'wdth':w,'wght':900});gs=f.getGlyphSet();cm=f.getBestCmap();o={};cap=f['OS/2'].sCapHeight or 700
    for c in CH:
        p=DecomposingRecordingPen(gs);gs[cm[ord(c)]].draw(p);cs=[]
        for op,a in p.value:
            if op=='moveTo':cur=[a[0]];last=a[0]
            elif op=='lineTo':cur.append(a[0]);last=a[0]
            elif op=='qCurveTo':
                q=list(a);on=q.pop();segs=[]
                for i,k in enumerate(q):segs.append((k,on if i==len(q)-1 else((k[0]+q[i+1][0])/2,(k[1]+q[i+1][1])/2)))
                for k,e in segs:
                    for j in range(1,N+1):
                        t=j/N;cur.append(tuple((1-t)**2*last[i]+2*t*(1-t)*k[i]+t*t*e[i] for i in(0,1)))
                    last=e
            elif op=='curveTo':
                a=[last,*a]
                for j in range(1,8):
                    t=j/7;b=((1-t)**3,3*t*(1-t)**2,3*t*t*(1-t),t**3);cur.append(tuple(sum(b[z]*a[z][i] for z in range(4)) for i in(0,1)))
                last=a[3]
            elif op in('closePath','endPath'):cs.append(cur)
        o[c]={'a':round(gs[cm[ord(c)]].width/cap,4),'c':[[round(v/cap,3) for q in r for v in q] for r in cs]}
    M.append(o);print(w,cap,{c:o[c]['a'] for c in 'THUMP1'})
out={}
for c in CH:
    n=[[len(r) for r in m[c]['c']] for m in M];assert n[0]==n[1]==n[2],(c,n)
    out[c]={'a':[m[c]['a'] for m in M],'c':[[m[c]['c'][i] for m in M] for i in range(len(n[0]))]}
s=json.dumps(out,separators=(',',':')).replace('0.','.') if 0 else json.dumps(out,separators=(',',':'))
open(R+'/src/glyphs.json','w').write(s);print(len(s))
