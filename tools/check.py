"""Cut-off check at every settled beat: text on screen, clear of the nav and of the engine/bike/lettering, big enough; key objects in frame.
   python tools/check.py URL   (URL must carry ?dev)"""
import sys,os,json
from playwright.sync_api import sync_playwright
U=sys.argv[1]
TXT='''()=>{const o=[],vis=e=>{for(let q=e;q&&q!==document.body;q=q.parentElement){const c=getComputedStyle(q);if(c.visibility=='hidden'||c.display=='none'||+c.opacity<.5)return false}return true};
const w=document.createTreeWalker(document.body,4);while(w.nextNode()){const n=w.currentNode,e=n.parentElement;if(!n.data.trim()||e.closest('script,footer,.banner,.top,.live .hero h1')||!vis(e))continue;const r=document.createRange();r.selectNodeContents(n);const big=e.closest('h1,h2,.q');for(const b of r.getClientRects()){if(b.width<1)continue;o.push([n.data.trim().slice(0,24),b.left,b.top,b.right,b.bottom,parseFloat(getComputedStyle(e).fontSize),!!big])}}
for(const e of document.querySelectorAll('.sign')){if(!vis(e))continue;const b=e.getBoundingClientRect();o.push(['[sign]',b.left,b.top,b.right,b.bottom,99,true])}
return o}'''
hit=lambda a,b,p=0:a[0]<b[2]-p and b[0]<a[2]-p and a[1]<b[3]-p and b[1]<a[3]-p
bad=0
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',headless=True,args=['--use-angle=gl-egl','--ignore-gpu-blocklist'],env={**os.environ,'__EGL_VENDOR_LIBRARY_FILENAMES':'/usr/share/glvnd/egl_vendor.d/10_nvidia.json'})
    for W,H in [(1513,784),(1366,650),(1920,1080),(390,844),(844,390)]:
        m=min(W,H)<500;c=b.new_context(viewport={'width':W,'height':H},has_touch=m,is_mobile=m);g=c.new_page();er=[]
        g.on('console',lambda x:er.append(x.text[:300]) if x.type in('error','warning') and 'ReadPixels' not in x.text and 'GPU stall' not in x.text else None);g.on('pageerror',lambda e:er.append(str(e)[:300]))
        g.goto(U);g.wait_for_function('window.__d',timeout=30000);g.wait_for_timeout(800);out=[]
        J=[(v,None) for v in g.evaluate('__d.beats()')]+[(8.3,"__d.kick(true);__d.run(1.2)"),(8.3,"__d.press();__d.run(2)"),(8.3,"__d.kick();__d.run(.3);__d.kick(false);__d.run(1.2)")]
        for v,js in J:
            g.evaluate(f'__d.set({v})')
            if js:g.evaluate(js)
            g.wait_for_timeout(60);X=g.evaluate(TXT);O=g.evaluate('__d.things()');f=[]
            nav=g.evaluate("document.querySelector('.top').getBoundingClientRect().bottom")
            for o in O:
                r=o[1:]
                if r[0]<2 or r[2]>W-2 or r[1]<nav-4 or r[3]>H+2:f.append(('cut',o[0],[round(z) for z in r],round(nav)))
            for t in X:
                r=t[1:5]
                if r[0]<6 or r[2]>W-6 or r[1]<nav or r[3]>H-4:f.append(('text off',t[0],[round(z) for z in r]))
                if not t[6] and t[5]<(16 if m else 18)-.1:f.append(('small',t[0],t[5]))
                for o in O:
                    if hit(r,o[1:],6):f.append(('text on '+o[0],t[0],[round(z) for z in r],[round(z) for z in o[1:]]))
            if f:out.append((v,js and js[:14],f[:3]))
        sw=g.evaluate('document.documentElement.scrollWidth');bad+=len(out)+len(er)+(sw>W);print(f'{W}x{H}','PASS' if not out else '',er[:2],'' if sw<=W else 'SIDE SCROLL');[print('  ',json.dumps(o)[:300]) for o in out];c.close()
    b.close()
print('ALL PASS' if not bad else f'{bad} problems');sys.exit(bool(bad))
