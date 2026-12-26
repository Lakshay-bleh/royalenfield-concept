"""Share image and the still pictures for the no-motion page: python tools/stills.py DEV_URL"""
import sys,os,io
sys.path.append("/usr/lib/python3/dist-packages")
from PIL import Image
from playwright.sync_api import sync_playwright
U=sys.argv[1];R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',headless=True,args=['--use-angle=gl-egl','--ignore-gpu-blocklist'],env={**os.environ,'__EGL_VENDOR_LIBRARY_FILENAMES':'/usr/share/glvnd/egl_vendor.d/10_nvidia.json'})
    def grab(W,H,v,js,hide,scale=1):
        c=b.new_context(viewport={'width':W,'height':H},device_scale_factor=scale);g=c.new_page();g.goto(U);g.wait_for_function('window.__d',timeout=30000)
        g.add_style_tag(content=hide);g.evaluate(f'__d.set({v})')
        if js:g.evaluate(js)
        g.wait_for_timeout(1200);im=Image.open(io.BytesIO(g.screenshot())).convert('RGB');c.close();return im
    caps='.cap{visibility:hidden!important}'
    im=grab(1200,630,0.05,'for(let i=0;i<200;i++){__d.run(.02);if(__d.fire()>.55)break}',caps+'.top nav{display:none}');im.save(R+'/share.jpg',quality=86)
    im=grab(1100,820,1.33,None,caps+'.banner,.top{display:none}');im.resize((880,656),Image.LANCZOS).save(R+'/src/public/engine.webp',quality=78)
    im=grab(1300,760,7.3,None,caps+'.banner,.top{display:none}');im.resize((880,515),Image.LANCZOS).save(R+'/src/public/road.webp',quality=78)
    b.close()
for f in('share.jpg','src/public/engine.webp','src/public/road.webp'):print(f,os.path.getsize(R+'/'+f)//1024,'KB')
