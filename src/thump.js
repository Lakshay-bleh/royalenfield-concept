import * as T from 'three'
import {makeEngine,SPARK,volume} from './engine.js'
import {makeBike,makeRider,GROUND} from './bike.js'
import {light} from './light.js'
import {M} from './kit.js'
import {Letter,justify,adv} from './type.js'
import {makeWorld,elev,slope,ROUTE} from './world.js'
import {sound,toggle,thump,cough} from './sound.js'
const $=q=>document.querySelector(q),$$=q=>[...document.querySelectorAll(q)],root=document.documentElement
const PI=Math.PI,clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,t)=>a+(b-a)*t,seg=(x,a,b)=>clamp((x-a)/(b-a)),ease=t=>t*t*(3-2*t),sm=(x,a,b)=>ease(seg(x,a,b)),rad=PI/180

export function start(gl){
const coarse=matchMedia('(pointer: coarse)').matches,small=coarse||innerWidth<700,dev=/[?&]dev/.test(location.search)
let dpr=Math.min(devicePixelRatio,1.5)
/* Draw into our own multisampled buffer and copy it across: the browser's built-in one drops draws on some NVIDIA + OpenGL setups. */
const buf=new T.WebGLRenderTarget(4,4,{samples:4,colorSpace:T.SRGBColorSpace,internalFormat:'RGBA8'});buf.isXRRenderTarget=true
const cp=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:{t:{value:buf.texture}},depthTest:false,depthWrite:false,toneMapped:false,vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'uniform sampler2D t;varying vec2 q;void main(){gl_FragColor=vec4(texture2D(t,q).rgb+(fract(sin(dot(gl_FragCoord.xy,vec2(12.9,78.2)))*43758.5)-.5)*.026,1.);}'})),cpS=new T.Scene();cp.frustumCulled=false;cpS.add(cp)
const scene=new T.Scene(),cam=new T.PerspectiveCamera(30,1,.5,7000);scene.add(cam)
const draw=()=>{gl.setRenderTarget(buf);gl.render(scene,cam);gl.setRenderTarget(null);gl.render(cpS,cam)}
gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFShadowMap;gl.toneMapping=T.NeutralToneMapping
let w=1,h=1,portrait=false,navB=80,tilt=1.05

/* backdrop: oil-dark studio that opens into sky */
const bgU={A:{value:new T.Color()},B:{value:new T.Color()},G:{value:new T.Color('#f5c518')},g:{value:.0},p:{value:new T.Vector2(.66,.5)},as:{value:1}}
const bg=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:bgU,depthTest:false,depthWrite:false,toneMapped:false,vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,1.,1.);}',
 fragmentShader:'uniform vec3 A,B,G;uniform float g,as;uniform vec2 p;varying vec2 q;void main(){vec3 c=mix(B,A,smoothstep(.0,1.,q.y));vec2 d=(q-p)*vec2(as,1.);c+=G*g*exp(-dot(d,d)*5.);gl_FragColor=vec4(c,1.);}'}));bg.frustumCulled=false;bg.renderOrder=-10;scene.add(bg)
const sun=light(gl,scene);sun.shadow.mapSize.setScalar(small?1024:2048);Object.assign(sun.shadow.camera,{left:-17,right:17,top:15,bottom:-12,near:1,far:90});sun.shadow.bias=-.0004;sun.shadow.normalBias=.02
const fill=new T.HemisphereLight('#fff3e0','#3a2c20',.5);scene.add(fill)
scene.fog=new T.Fog('#000',1e4,2e4)

/* the cast */
const VEH=new T.Group();scene.add(VEH);const E=makeEngine(),B=makeBike(),R=makeRider();VEH.add(E.group,B.group,R);for(const k in M)M[k].fog=false
const Wd=makeWorld(small);scene.add(Wd)
const BP=Object.values(B.parts)

/* the lettering lives with the camera, always behind the engine */
const face=new T.MeshStandardMaterial({color:'#f5c518',roughness:.42,metalness:0,emissive:'#5a3c00',emissiveIntensity:.35,fog:false}),side=new T.MeshStandardMaterial({color:'#9a5c00',roughness:.6,fog:false})
const TG=new T.Group();cam.add(TG);const words={}
const word=s=>{if(words[s])return words[s];const L=[...s].map(ch=>{const l=new Letter(ch,[face,side]);l.castShadow=false;TG.add(l);return l});return words[s]={L,a:0,s}}
let cur=null
const NAMES=['SUCK','SQUEEZE','BANG','BLOW']
const kickType=(v=7)=>{if(cur)cur.L.forEach((l,i)=>setTimeout(()=>l.kick(v*(.8+.4*Math.sin(i*2.3)),(Math.sin(i*5.1))*v*.03),i*28))}

/* shots: s, target x y z (on the bike), azimuth, elevation, box w h, lens, screen x y landscape, portrait x y */
const K=[
[0,  -.55,1.45,0,  -6,4,   5,6.5, 30, .66,.55, .5,.34],
[.7, -.55,1.45,0,   0,3,   5,6.5, 28, .68,.55, .5,.34],
[1,  -.55,1.45,0,   0,2,   5,6.5, 28, .7,.55, .5,.34],
[1.95,-.55,1.45,0,  0,2,   5,6.5, 28, .7,.55, .5,.34],
[2.3,0,1.5,0,   38,14,  5.2,6.8, 30, .7,.5, .5,.38],
[2.85,0,1.5,0,  50,18,  5.2,6.8, 30, .7,.5, .5,.38],
[3.25,0,4.3,0,  34,16,  6,14.5,  32, .7,.53, .5,.4],
[3.6,0,4.3,0,   22,14,  6,14.5,  32, .7,.53, .5,.4],
[4.15,0,3.0,0,  32,12,  22,14.5, 32, .7,.5, .5,.38],
[4.75,1.1,5.2,0,  22,7,   23,19,   32, .7,.52, .5,.38],
[5.2,1.1,5.6,0,  12,4,   23,19.5, 30, .71,.58, .5,.4],
[5.85,1.1,5.6,0,  6,3,   23,19.5, 30, .71,.58, .5,.4],
[6.2,1.1,5.6,0, -24,10,  23,21.5, 32, .7,.56, .5,.42],
[6.85,1.1,5.6,0,-32,12,  23,21.5, 32, .7,.56, .5,.42],
[7.2,1.1,5.6,0,  26,5,   56,40,   34, .7,.68, .5,.5],
[7.85,1.1,5.6,0, 34,6,   56,40,   34, .7,.68, .5,.5],
[8.2,0,2.6,0,   10,5,   22,15, 30, .7,.52, .5,.36],
[9.5,0,2.6,0,   10,5,   22,15, 30, .7,.52, .5,.36]]
/* lettering: s, word, landscape x0 x1 mid-y max-height, portrait x0 x1 mid-y */
const TY=[[0,'THUMP',.04,.96,.5,.36,.04,.96,.6],[2.05,null],[5.05,'PLAINS',.3,.98,.3,.24,.04,.96,.2],[5.9,null],[6.05,'CLIMB',.3,.98,.3,.24,.04,.96,.2],[6.92,null],[8.05,'KICK',.52,.98,.32,.3,.04,.96,.3]]
const shot=s=>{let i=0;while(i<K.length-2&&s>=K[i+1][0])i++;const a=K[i],b=K[i+1],f=ease(seg(s,a[0],b[0]));return a.map((v,k)=>lerp(v,b[k],f))}
const v1=new T.Vector3(),v2=new T.Vector3(),tg=new T.Vector3(),up=new T.Vector3(0,1,0)
let D=20
function aim(k,shake){const[,tx,ty,tz,az,el,bw,bh,fov,sx,sy,px,py]=k,X=portrait?px:sx,Y=portrait?py:sy,top=navB/h
 cam.fov=fov;cam.aspect=w/h;cam.updateProjectionMatrix();const t=Math.tan(fov*rad/2),fw=2*Math.min(X,1-X)*.92,fh=2*Math.min(Y-top,1-Y)*.9
 D=Math.max(bh/(2*t*fh),bw/(2*t*cam.aspect*fw))
 tg.set(tx,ty,tz).applyMatrix4(VEH.matrixWorld);v1.set(Math.sin(az*rad)*Math.cos(el*rad),Math.sin(el*rad),Math.cos(az*rad)*Math.cos(el*rad)).multiplyScalar(D);cam.position.copy(tg).add(v1)
 cam.up.copy(up);cam.lookAt(tg);cam.updateMatrixWorld()
 /* slide the frame so the subject lands on (X,Y) */
 const hx=t*cam.aspect*D,hy=t*D;v2.set(-(X-.5)*2*hx,(Y-.5)*2*hy,0).applyQuaternion(cam.quaternion);cam.position.add(v2)
 if(shake){cam.position.x+=shake[0]*D*.004;cam.position.y+=shake[1]*D*.004}
 cam.updateMatrixWorld()}
function letters(s,dt,vol){let i=0;while(i<TY.length-1&&s>=TY[i+1][0])i++;let q=TY[i],name=q[1]
 if(s>=1&&s<1.99)name=NAMES[strokeName];if(s>=8.05)name=toy.word
 const want=name?word(name):null;if(want!==cur){cur=want}
 for(const k in words){const W=words[k];W.a=clamp(W.a+(W==cur?dt*3:-dt*5));if(W.a<=0){W.L.forEach(l=>l.visible=false);continue}
  const qq=W==cur?q:(W.q||q);if(W==cur)W.q=q
  const z=D+(s>4.9&&(s<6||s>7)?260:9),hy=Math.tan(cam.fov*rad/2)*z,hx=hy*cam.aspect,X0=portrait?qq[6]:qq[2],X1=portrait?qq[7]:qq[3],MY=portrait?qq[8]:qq[4],x0=(X0*2-1)*hx,x1=(X1*2-1)*hx,full=x1-x0
  let H=Math.min((portrait?.3:qq[5]*clamp(h/770,.72,1))*2*hy,full/(W.L.reduce((a,l)=>a+adv(l.ch,1.4),0)));const wf=lerp(s<1?.72:.55,1,vol),xa=lerp(x0,x1,(1-wf)/2),xb=lerp(x1,x0,(1-wf)/2)
  W.L.forEach(l=>{l.visible=true;l.step(Math.min(dt,.033))});const Hp=H/(2*hy)*h,my=Math.max((!portrait?MY*clamp(h/770,.8,1):MY)*h,navB+6+Hp*.62)/h;justify(W.L,xa,xb,(1-my*2)*hy-H/2,H,-z,H*.32)
  W.L.forEach((l,j)=>{const a=ease(clamp(W.a*1.7-j*.1));l.scale.y*=Math.max(a,.001);l.position.y+=(1-a)*H*.5})}}

/* the engine's crank angle and everything that follows from it */
let deg=0,prev=0,base=0,mode='idle',strokeName=0,X=0,last=0,kick=0
const toy={mode:'off',rpm:0,hold:false,t:0,word:'KICK',zc:30,zw:34,anim:0,ok:false,spin:0}
const NOTCH=coarse?140:100;root.style.setProperty('--sh',8*NOTCH+'px')
const dial=$('.dial'),needle=$('.needle'),kb=$('#kickb'),rv=$('#rev'),big=$('#big'),sub=$('#sub'),toyEl=$('.toy')
const say=(a,b)=>{if(big.textContent!=a)big.textContent=a;if(sub.textContent!=b)sub.textContent=b}
const zone=()=>{toy.zc=Math.round((Math.random()*2-1)*48);dial.style.setProperty('--a0',toy.zc-toy.zw/2+'deg');dial.style.setProperty('--w',toy.zw+'deg')};zone()
const needleAt=t=>Math.sin(t*2.3)*78
function doKick(force){if(toy.mode=='run'){toy.mode='off';toy.word='KICK';kb.textContent='Kick';rv.hidden=true;release();say('Kick it.','Kick while the needle sits in the yellow. Miss it and it stalls.');return}
 if(toy.anim>0)return;const n=needleAt(toy.t);toy.ok=force!=null?force:Math.abs(n-toy.zc)<=toy.zw/2+4;toy.anim=1e-4;toy.spin=0;toyEl.classList.remove('miss')}
kb.onclick=()=>doKick()
const press=()=>{if(toy.mode!='run')return;toy.hold=true;rv.classList.add('on')},release=()=>{toy.hold=false;rv.classList.remove('on')}
rv.addEventListener('pointerdown',e=>{e.preventDefault();press()});for(const ev of['pointerup','pointercancel','pointerleave'])rv.addEventListener(ev,release)
rv.addEventListener('keydown',e=>{if((e.key==' '||e.key=='Enter')&&!e.repeat){e.preventDefault();press()}});rv.addEventListener('keyup',e=>{if(e.key==' '||e.key=='Enter')release()});rv.addEventListener('contextmenu',e=>e.preventDefault())
const snd=$('#snd');snd.onclick=()=>{const on=toggle();snd.setAttribute('aria-pressed',on);snd.textContent=on?'Sound on':'Sound off';if(on)thump(.2)}
let shk=[0,0],shv=[0,0]
function fire(k){kickType(6+k*4);thump(k);if(s>8&&toy.mode=='run'){const a=lerp(5,16,toy.rpm);shv[0]+=(Math.random()-.5)*a*30;shv[1]+=a*22}}

function engine(dt){prev=deg
 if(s<.6)deg+=dt*380
 else if(s<2.02){if(mode!='notch'){mode='notch';base=720*Math.ceil((deg-1)/720)}const k=s<1?-1:Math.min(7,Math.floor(Math.max(0,scrollY-tops[1])/NOTCH));const target=base+180*(k+1);strokeName=((k%4)+4)%4
  deg=lerp(deg,target,1-Math.exp(-dt*(Math.abs(target-deg)>400?6:11)));if(Math.abs(target-deg)<.05)deg=target}
 else if(s<8.02){deg+=dt*lerp(900,2600,sm(s,4.8,5.2))}
 else{/* the toy */toy.t+=dt;if(toy.mode!='run')needle.style.setProperty('--n',needleAt(toy.t).toFixed(1)+'deg')
  if(toy.anim>0){toy.anim+=dt;const a=toy.anim,sw=a<.18?ease(a/.18):1-ease(seg(a,.18,.6));kick=sw;const v=toy.ok?2200:1500*(1-seg(a,.2,.9));deg+=dt*v
   if(a>.9){toy.anim=0;kick=0;if(toy.ok){toy.mode='run';toy.word='THUMP';toy.rpm=0;kb.textContent='Stop';rv.hidden=false;say('It lives.','Hold to rev. Let go and it settles to a thump.')}else{toy.mode='stall';toy.word='STALL';cough();toyEl.classList.add('miss');zone();say('Stalled.','Kick while the needle sits in the yellow. Try again.')}}}
  else if(toy.mode=='run'){toy.rpm=clamp(toy.rpm+(toy.hold?dt*.9:-dt*1.1));deg+=dt*720*lerp(4,15,toy.rpm*toy.rpm)}
  mode='run'}
 if(s>=2.02&&mode=='notch')mode='run'
 const n=Math.floor((deg-SPARK)/720)-Math.floor((prev-SPARK)/720);if(n>0&&!(s>8&&toy.mode!='run'&&!(toy.anim>0&&toy.ok)))fire(s>8?toy.rpm:s>4.8&&s<8?.35:0)}

/* the floating parts, measured so the exploded view always fits */
const eb={c:new T.Vector3(),w:1,h:1},PB=[],q3=new T.Box3(),q4=new T.Box3();E.group.traverse(c=>{if(c.isMesh&&!c.isInstancedMesh){c.geometry.computeBoundingBox();PB.push(c)}})
function fitE(){E.group.updateMatrixWorld(true);q3.makeEmpty();for(const c of PB){let v=true;for(let p=c;p&&p!==E.group;p=p.parent)if(!p.visible){v=false;break}if(v)q3.union(q4.copy(c.geometry.boundingBox).applyMatrix4(c.matrixWorld))}
 q3.getCenter(eb.c);const z=q3.max.z-q3.min.z;const f=portrait?.72:1;eb.w=((q3.max.x-q3.min.x)*1.06+z*.5)*f;eb.h=((q3.max.y-q3.min.y)*1.06+z*.3)*f}
/* scroll */
const secs=$$('main section');let tops=[],st=0,s=0,idle=0,fz=null
const size=()=>{w=innerWidth;h=gl.domElement.clientHeight||innerHeight;portrait=w/h<.9;tilt=portrait?0:1.05;gl.setPixelRatio(dpr);gl.setSize(w,h,false);buf.setSize(w*dpr|0,h*dpr|0);bgU.as.value=w/h;tops=secs.map(q=>q.offsetTop);navB=$('.top').getBoundingClientRect().bottom+8;tops.push($('footer').offsetTop);read();if(ready)draw()} /* resizing the canvas wipes it: redraw at once or that frame shows blank */
const read=()=>{const y=scrollY;let i=0;while(i<secs.length-1&&y>=tops[i+1])i++;st=i+clamp((y-tops[i])/(tops[i+1]-tops[i]))}
const go=(v,smooth)=>{const i=Math.min(secs.length-1,Math.floor(v));scrollTo({top:tops[i]+(v-i)*(tops[i+1]-tops[i]),behavior:smooth?'smooth':'instant'})}
const caps=$$('.cap').map(e=>({e,a:+e.dataset.in,b:+e.dataset.out,on:-1})),lis=$$('.strokes li'),sn=$('#sn')
const C=c=>new T.Color(c),SKY=[[0,'#221d18','#0c0b0a',.06],[4.25,'#221d18','#0c0b0a',.06],[4.95,'#e9a35e','#fbe1b0',0],[5.8,'#e9a35e','#fbe1b0',0],[6.4,'#76a2cf','#f0dcbb',0],[6.9,'#76a2cf','#f0dcbb',0],[7.35,'#3d6aa8','#d6e4ef',0],[9.5,'#3d6aa8','#d6e4ef',0]].map(r=>[r[0],C(r[1]),C(r[2]),r[3]])
const ca=new T.Color(),cb=new T.Color(),RC=['#8a6a5a','#7a7488','#8c96ad'].map(C),RC2=['#6b6a74','#7b8199','#a3b0c8'].map(C)
const m1=new T.Matrix4()
let lastStroke=-1,lastFire=0;const css={x:'',y:'',l:-1}
function step(dt){
 /* sky */
 let i=0;while(i<SKY.length-2&&s>=SKY[i+1][0])i++;const a=SKY[i],b=SKY[i+1],f=ease(seg(s,a[0],b[0]));ca.copy(a[1]).lerp(b[1],f);cb.copy(a[2]).lerp(b[2],f);bgU.A.value.copy(ca);bgU.B.value.copy(cb);bgU.g.value=lerp(a[3],b[3],f)
 Wd.RU.haze.value.copy(cb);const mt=sm(s,6,7.3);Wd.ranges.forEach((r,j)=>r.material.uniforms.col.value.copy(RC[j]).lerp(RC2[j],mt))
 const world=s>4.4;Wd.visible=world;Wd.RU.fd.value=1-sm(s,4.55,5.05);scene.fog.color.copy(cb)
 /* ride */
 X=s<4.95?0:s<7.95?ROUTE*Math.sin(seg(s,4.95,7.95)*PI/2)**1.6:ROUTE
 const ride=s>4.9&&s<8;VEH.position.set(X,elev(X)-GROUND,0);VEH.rotation.z=Math.atan(slope(X))*.9
 Wd.road.scale.x=Math.max(.001,sm(s,4.45,4.95))
 /* engine */
 engine(dt);const ex=sm(s,2.75,3.2)*(1-sm(s,3.55,3.9));const r=E.set(deg,ex*(portrait?.62:1),0);lastFire=r.fire;bgU.g.value+=(s<2.1?r.fire*.12:0)
 if(s>=1&&s<2)for(let k=0;k<4;k++)lis[k].classList.toggle('on',k==strokeName);if(strokeName!=lastStroke){lastStroke=strokeName;sn.textContent=strokeName+1}
 /* the bike gathers round the engine */
 const bt=seg(s,3.75,4.72);for(const p of BP){const a0=(p.at-1)*.24,f=ease(seg(bt,a0,a0+.5));p.visible=f>.001;p.position.copy(p.home).addScaledVector(p.from,(1-f)*1.4);p.rotation.y=(1-f)*.9*(p.at%2?1:-1);if(p.name=='kick')p.rotation.z=-kick*1.25}
 const wheel=-X/3.3;B.parts.fw.rotation.z=wheel;B.parts.rw.rotation.z=wheel
 R.visible=s>4.6&&s<7.98;const rd=ease(seg(s,4.6,4.9));R.position.set(0,(1-rd)*16,0);if(R.visible)R.wave(idle,ride?1:.2,shk[1]*.02)
 /* light follows */
 const P=VEH.position;sun.target.position.set(P.x,P.y,0);sun.position.set(P.x-9,P.y+22,20);fill.intensity=world?.9:.5
 if(world){const e=sm(s,4.42,5.05);scene.fog.near=lerp(D*.5,D+14,e);scene.fog.far=lerp(D*.8,5200,e*e)}else{scene.fog.near=1e4;scene.fog.far=2e4}
 /* shake: a spring the power strokes hit */
 for(const k of[0,1]){shv[k]+=(-shk[k]*900-shv[k]*28)*Math.min(dt,.03);shk[k]+=shv[k]*Math.min(dt,.03)}
 const shaking=s>8&&(Math.abs(shk[0])+Math.abs(shk[1])>.3),sx_=shaking?shk[0].toFixed(1):'0',sy_=shaking?shk[1].toFixed(1):'0',lift=Math.max(0,innerHeight-(tops[tops.length-1]-scrollY))|0
 /* the footer pushes the stage up instead of covering it */
 if(sx_!=css.x){css.x=sx_;root.style.setProperty('--x',sx_+'px')}if(sy_!=css.y){css.y=sy_;root.style.setProperty('--y',sy_+'px')}if(lift!=css.l){css.l=lift;root.style.setProperty('--lift',lift+'px')}
 E.group.rotation.z=-ex*tilt;VEH.updateMatrixWorld();const k=shot(s);if(ex>0){fitE();k[1]=lerp(k[1],eb.c.x,ex);k[2]=lerp(k[2],eb.c.y-(portrait?2.1:0),ex);k[6]=lerp(k[6],eb.w,ex);k[7]=lerp(k[7],eb.h,ex)}aim(k,s>8?[shk[0]*.3,shk[1]*.3]:null);bgU.p.value.set(portrait?.5:.7,portrait?.6:.45)
 letters(s,dt,s<2.05||s>8?volume(((deg%720)+720)%720):1)
 /* toy state */
 if(s<7.9&&toy.mode!='off'){toy.mode='off';toy.word='KICK';toy.anim=0;kb.textContent='Kick';rv.hidden=true;release();toyEl.classList.remove('miss');say('Kick it.','Kick while the needle sits in the yellow. Miss it and it stalls.')}
 /* words */
 for(const q of caps){const v=seg(s,q.a,q.a+.03)*(1-seg(s,q.b-.03,q.b));if(v==q.on)continue;q.on=v;q.e.style.opacity=v;q.e.style.visibility=v>.01?'visible':'hidden';q.e.style.transform=`translateY(${((1-seg(s,q.a,q.a+.03))*24-seg(s,q.b-.03,q.b)*24).toFixed(1)}px)`}}

let lastT=performance.now(),slow=0,cnt=0,vis=true,ready=false
new IntersectionObserver(e=>{vis=e[0].isIntersecting},{}).observe($('main'))
let span=0
const frame=t=>{requestAnimationFrame(frame);const raw=(t-lastT)/1000,dt=Math.min(raw,.05);lastT=t;if(document.hidden||!vis||fz)return
 s=Math.abs(st-s)>2?st:lerp(s,st,1-Math.exp(-dt*8));idle+=dt;step(dt);draw();__stat.n++
 if(raw<.4){slow+=raw>.0215?1:0;cnt++;if((span+=raw)>=1.5&&cnt>=24){if(slow>cnt*.45&&dpr>.75){dpr=Math.max(.75,dpr*(span/cnt>.034?.7:.85));size()}cnt=slow=span=0}}}
size();s=st
let lw=innerWidth;addEventListener('resize',()=>{if(coarse&&innerWidth==lw)return;lw=innerWidth;const v=st;size();if(!coarse)go(v)})
addEventListener('scroll',read,{passive:true})
$$('.top a').forEach(a=>a.onclick=e=>{e.preventDefault();go(+a.dataset.s,true)})
if(location.hash){const a=$(`.top a[href="${location.hash}"]`);if(a)go(+a.dataset.s)}
gl.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();root.classList.remove('live','go');caps.forEach(q=>q.e.removeAttribute('style'))})
/* what the checks look at */
const bx=o=>{o.updateMatrixWorld(true);const r=[1e9,1e9,-1e9,-1e9];o.traverseVisible(c=>{if(!c.isMesh||c.isInstancedMesh)return;const p=c.geometry.attributes.position;for(let i=0;i<p.count;i+=2){v1.fromBufferAttribute(p,i).applyMatrix4(c.matrixWorld).project(cam);const x=(v1.x*.5+.5)*w,y=(.5-v1.y*.5)*h;r[0]=Math.min(r[0],x);r[1]=Math.min(r[1],y);r[2]=Math.max(r[2],x);r[3]=Math.max(r[3],y)}});return r}
window.__stat={n:0,get dpr(){return dpr}};window.__go=go
if(dev)window.__d={beats:()=>[0.05,.45,1.06,1.2,1.33,1.46,1.85,2.4,2.8,3.3,3.55,4.1,4.4,4.95,5.3,5.6,6.3,6.6,7.3,7.6,8.3],toy,kick:ok=>doKick(ok),press,release,set(v){go(v);read();fz=1;s=st;for(let i=0;i<70;i++){idle+=.02;step(.02)}draw()},run(sec){for(let i=0;i<sec*60;i++){idle+=1/60;step(1/60)}draw()},free(){fz=null},info:()=>({...gl.info.render,dpr}),fire:()=>lastFire,
 things(){const o=[];if(s>3.7&&s<4.7)return o;if(s<4.6){o.push(['engine',...bx(E.group)])}else if(s<8)o.push(['bike',...bx(VEH)]);else o.push(['engine',...bx(E.group)]);if(cur&&cur.a>.9)o.push(['type',...cur.L.map(bx).reduce((a,b)=>[Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[2],b[2]),Math.max(a[3],b[3])])]);return o}}
/* warm every shader before the first frame so nothing hitches mid-scroll */
for(const k of['THUMP','PLAINS','CLIMB','KICK','STALL',...NAMES])word(k)
step(.016);const keep=[];scene.traverse(o=>{keep.push([o,o.visible]);o.visible=true})
gl.setRenderTarget(buf);gl.compileAsync(scene,cam).catch(()=>{}).then(()=>{keep.forEach(([o,v])=>o.visible=v);step(.016);draw();lastT=performance.now();ready=true;root.classList.add('go');requestAnimationFrame(frame)})
}
