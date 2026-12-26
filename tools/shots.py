"""contact sheet: python tools/shots.py URL OUT.jpg W H beats|s1,s2@js,... [cell]"""
import sys,os,io
sys.path.append("/usr/lib/python3/dist-packages")
from PIL import Image
from playwright.sync_api import sync_playwright
url,out,w,h,ss=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]),sys.argv[5]
cell=int(sys.argv[6]) if len(sys.argv)>6 else 480
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',headless=True,args=['--use-angle=gl-egl','--ignore-gpu-blocklist'],env={**os.environ,'__EGL_VENDOR_LIBRARY_FILENAMES':'/usr/share/glvnd/egl_vendor.d/10_nvidia.json'})
    m=w<700 or h<480
    c=b.new_context(viewport={'width':w,'height':h},has_touch=m,is_mobile=m,device_scale_factor=2 if m else 1);pg=c.new_page();E=[]
    pg.on('console',lambda m:m.type in('error','warning') and 'ReadPixels' not in m.text and E.append(m.text[:500]));pg.on('pageerror',lambda e:E.append(str(e)[:500]))
    pg.goto(url);pg.wait_for_function('window.__d',timeout=30000);pg.wait_for_timeout(1500);im=[]
    if E:print(E[:3])
    L=pg.evaluate('__d.beats()') if ss=='beats' else ss.split(',')
    for x in L:
        x=str(x);wd=None
        if '@' in x:x,wd=x.split('@')
        pg.evaluate(f'__d.set({float(x)})')
        if wd:pg.evaluate(wd)
        pg.wait_for_timeout(250);im.append(Image.open(io.BytesIO(pg.screenshot())).convert('RGB'))
    print(E[:4],pg.evaluate('JSON.stringify(__d.info())'));b.close()
ch=round(cell*h/w);n=max(1,1920//cell) if w>700 else 10;s=Image.new('RGB',(min(n,len(im))*cell,-(-len(im)//n)*ch))
for i,x in enumerate(im):s.paste(x.resize((cell,ch),Image.LANCZOS),(i%n*cell,i//n*ch))
s.save(out,quality=84)
