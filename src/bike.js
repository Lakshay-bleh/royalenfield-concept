/* An original classic single: long lacquered tank, solo sprung saddle, bare round lamp. Not a copy of any production model.
   Same units and origin as the engine. Ground is y = -3.7. */
import * as T from 'three'
import {M,bag,V,PI,poly,ext,disc,loft,lerp} from './kit.js'
export const GROUND=-3.7,WR=3.3,AX=[-5.7,8.2],TAIL=V(-7.6,-1.35,1.75)
function wheel(front){const b=bag();b.add(M.rubber,new T.TorusGeometry(2.84,.46,14,64));for(let i=0;i<60;i++){const a=i/60*PI*2;for(const z of[-.2,.2])b.add(M.rubber,new T.BoxGeometry(.12,.05,.26),Math.cos(a+z*.12)*3.27,Math.sin(a+z*.12)*3.27,z,0,0,a+PI/2)}
  b.add(M.chrome,new T.LatheGeometry([[2.42,-.3],[2.34,-.22],[2.3,0],[2.34,.22],[2.42,.3],[2.47,.24],[2.4,0],[2.47,-.24],[2.42,-.3]].map(p=>new T.Vector2(...p)),64),0,0,0,PI/2)
  const w=front?.42:.5;b.add(M.alu,new T.CylinderGeometry(.78,.78,w,36),0,0,0,PI/2).add(M.alu,new T.CylinderGeometry(.5,.62,.2,30),0,0,w/2+.1,PI/2).add(M.alu,new T.CylinderGeometry(.62,.5,.2,30),0,0,-w/2-.1,PI/2).add(M.dark,new T.CylinderGeometry(.14,.14,2.1,14),0,0,0,PI/2)
  for(let i=0;i<36;i++){const a=i/36*PI*2,s=i%2?1:-1,t=(i%4<2?1:-1)*.42;b.rod(M.steel,V(Math.cos(a+t)*.72,Math.sin(a+t)*.72,s*w*.52),V(Math.cos(a)*2.36,Math.sin(a)*2.36,0),.028,.028,5)}
  if(!front){const p=[];for(let i=0;i<36;i++)for(const[f,r]of[[-.3,.92],[-.1,1.06],[.1,1.06],[.3,.92]]){const a=(i+f)/36*PI*2;p.push([Math.cos(a)*r,Math.sin(a)*r])}b.add(M.dark,ext(poly(p),.07),0,0,-.8)}
  return b.group()}
function guard(r,a0,a1,w,mat){const pr=[],n=9;for(let i=0;i<=n;i++){const t=i/n*2-1;pr.push([r-.3*t*t*t*t-.06*t*t,t*w])}const pos=[],idx=[],m=40;for(let j=0;j<=m;j++){const a=lerp(a0,a1,j/m);for(const[q,z]of pr)pos.push(Math.cos(a)*q,Math.sin(a)*q,z)}
  const k=n+1;for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=j*k+i;idx.push(a,a+1,a+k,a+1,a+k+1,a+k)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));const o=idx.slice();for(let i=0;i<idx.length;i+=3)o.push(idx[i],idx[i+2],idx[i+1]);g.setIndex(idx);g.computeVertexNormals();return g}
export function makeBike(){
  const B=new T.Group(),P={},put=(n,g,from,at)=>{g.name=n;g.from=V(...from);g.home=g.position.clone();g.at=at;P[n]=g;B.add(g)}
  M.paint2=M.paint.clone();M.paint2.side=T.DoubleSide
  const ay=GROUND+WR
  /* wheels */
  {const f=wheel(true),r=wheel(false);f.position.set(AX[1],ay,0);r.position.set(AX[0],ay,0);put('fw',f,[14,0,0],1);put('rw',r,[-14,0,0],1)}
  /* frame */
  {const b=bag(),K=M.black;b.tube(K,[V(4.75,5.75,0),V(2,5.35,0),V(-1.4,4.85,0)],.2).tube(K,[V(4.95,5.1,0),V(3.5,2.4,0),V(2.15,-.5,0),V(1.7,-1.45,0)],.18).rod(K,V(4.62,6.35,0),V(5.2,5.0,0),.32)
    for(const z of[-.75,.75]){b.tube(K,[V(1.75,-1.4,0),V(1.2,-1.62,z*.7),V(-1.2,-1.62,z),V(-3.1,-1.45,z),V(-3.55,-.4,z),V(-2.6,2.4,z),V(-1.6,4.7,z*.5)],.13).tube(K,[V(-1.4,4.75,z*.5),V(-3.5,4.75,z*1.15),V(-5.6,4.55,z*1.2),V(-6.7,4.3,z*1.1)],.13).rod(K,V(-3.1,.9,z),V(-5.0,4.55,z*1.18),.09).rod(K,V(-3.4,-.35,z*1.05),V(AX[0]-.3,ay,z*1.15),.16,.13)
      b.rod(M.chrome,V(-5.5,ay+.1,z*1.45),V(-4.75,4.3,z*1.45),.13);for(let i=0;i<11;i++)b.add(M.black,new T.TorusGeometry(.24,.045,6,18),-5.36+i*.052,.65+i*.24,z*1.45,PI/2-.1,.0,.0);b.add(M.black,new T.CylinderGeometry(.29,.29,.9,18),-4.83,3.5,z*1.45,0,0,-.17);b.add(M.steel,new T.CylinderGeometry(.09,.09,.16,8),-5.7,ay,z*1.6,PI/2)}
    b.rod(M.rubber,V(-.7,-1.2,-1.95),V(-.7,-1.2,1.95),.16).rod(M.rubber,V(-3.6,-.6,-1.9),V(-3.6,-.6,1.9),.13)
    /* chain run, far side */
    b.rod(M.dark,V(-2.2,.55,-.78),V(AX[0]+.1,ay+1.02,-.78),.05,.05,6).rod(M.dark,V(-2.2,-.9,-.78),V(AX[0]+.1,ay-1.02,-.78),.05,.05,6)
    put('frame',b.group(),[0,13,0],1)}
  /* fork, bars and lamp */
  {const b=bag(),d=V(-.44,.9,0).normalize(),at=(k,z)=>V(AX[1],ay,z).addScaledVector(d,k)
    for(const z of[-.82,.82]){b.rod(M.alu,at(-.25,z),at(3.1,z),.27,.25,18).rod(M.chrome,at(3.0,z),at(7.7,z),.17,.17,16).rod(M.black,at(4.6,z),at(6.7,z),.27,.27,18)}
    for(const k of[5.0,7.5])b.add(M.alu,new T.BoxGeometry(.75,.24,2.2),...at(k,0).toArray(),0,0,-.455)
    const h=at(8.0,0);b.tube(M.chrome,[V(3.15,8.05,-3.45),V(3.5,8.15,-2.7),V(4.4,8.3,-1.4),V(h.x,h.y,-.6),V(h.x,h.y,.6),V(4.4,8.3,1.4),V(3.5,8.15,2.7),V(3.15,8.05,3.45)],.1,60)
    for(const z of[-1,1]){b.rod(M.rubber,V(3.6,8.17,z*2.55),V(3.1,8.03,z*3.6),.16,.17).tube(M.steel,[V(3.9,8.15,z*2.4),V(4.15,8.05,z*2.8),V(3.75,7.95,z*3.6)],.05,12,6).rod(M.steel,V(4.0,8.3,z*2.1),V(4.1,9.5,z*2.7),.045)
      b.add(M.black,new T.SphereGeometry(.52,20,12),4.12,9.7,z*2.85,0,0,0,[.3,1,1]).add(M.chrome,new T.CircleGeometry(.44,24),3.95,9.7,z*2.85,0,-PI/2)}
    b.add(M.black,new T.SphereGeometry(.92,28,20,0,PI*2,0,PI/2),6.35,6.35,0,0,0,PI/2,[1,1.15,1]).add(M.chrome,new T.TorusGeometry(.92,.1,12,40),6.36,6.35,0,0,PI/2).add(M.glass,new T.SphereGeometry(.9,28,12,0,PI*2,0,PI/2),6.38,6.35,0,0,0,-PI/2,[1,.32,1])
    for(const z of[-.9,.9])b.rod(M.black,V(5.4,6.2,z),V(6.2,6.35,z),.09)
    b.add(M.black,new T.CylinderGeometry(.5,.42,.5,26),5.15,7.85,0,0,0,.35).add(M.chrome,new T.TorusGeometry(.5,.05,8,30),5.07,8.1,0,PI/2,.0+.35,0).add(M.white,new T.CircleGeometry(.45,28),5.06,8.12,0,-PI/2,-.35+.0,0)
    const g=guard(3.62,.05*PI,.93*PI,.62,M.paint2);b.add(M.paint2,g,AX[1],ay,0);for(const z of[-.6,.6])b.rod(M.chrome,V(AX[1],ay,z*1.3),V(AX[1]-3.35,ay+1.0,z),.05).rod(M.chrome,V(AX[1],ay,z*1.3),V(AX[1]+3.3,ay+1.1,z),.05)
    put('fork',b.group(),[13,9,0],2)}
  /* rear guard and tail lamp */
  {const b=bag();b.add(M.paint2,guard(3.66,.02*PI+.35,1.06*PI,.72,M.paint2),AX[0],ay,0);for(const z of[-.7,.7])b.rod(M.chrome,V(AX[0],ay,z*1.4),V(AX[0]-3.5,ay+.9,z),.05).rod(M.chrome,V(AX[0],ay,z*1.4),V(AX[0]-2.2,ay+2.9,z),.05)
    b.add(M.black,new T.BoxGeometry(.5,.3,.6),-8.35,2.6,0,0,0,.5).add(M.red,new T.SphereGeometry(.34,20,12),-8.75,2.75,0,0,0,0,[.8,1,1]).add(M.white,new T.BoxGeometry(.06,.9,1.6),-9.15,1.6,0,0,0,-.18)
    put('tail',b.group(),[-14,6,0],2)}
  /* tank */
  {const b=bag();const S=[[-1.35,5.72,.5,.28],[-1.2,5.78,.72,.42],[-.4,6.0,1.0,.62],[.7,6.22,1.3,.86],[1.9,6.35,1.46,1.0],[3.0,6.38,1.42,1.0],[3.9,6.36,1.2,.88],[4.45,6.3,.85,.62],[4.62,6.26,.5,.36]].map(([x,y,w,h])=>[x,y,w,h,2.35,1.05]);b.add(M.paint,loft(S,44))
    /* hand-lined coach stripe following the flank */
    for(const z of[-1,1])for(const o of[0,.17]){const p=[];for(let i=1;i<S.length-1;i++){const[x,y,w,h]=S[i],a=.3+o,c=Math.cos(a),s=Math.sin(a),f=v=>v**(2/2.35);p.push(V(x,y+f(s)*h,z*(f(c)*w+.012)))}b.tube(M.gold,p,o?.018:.042,50,6)}
    for(const z of[-1,1])b.add(M.rubber,new T.SphereGeometry(.62,20,14),.15,5.92,z*1.12,0,z*-.2,.1,[1.25,.62,.16])
    b.add(M.chrome,new T.CylinderGeometry(.42,.46,.18,28),2.7,7.42,0).add(M.chrome,new T.CylinderGeometry(.3,.36,.1,28),2.7,7.54,0);put('tank',b.group(),[0,14,0],3)}
  /* saddle */
  {const b=bag();b.add(M.leather,loft([[-5.0,5.95,.9,.22],[-4.7,6.1,1.45,.4],[-3.9,6.05,1.6,.42],[-3.0,5.95,1.35,.36],[-2.2,5.92,.85,.32],[-1.55,5.95,.5,.26],[-1.4,5.95,.3,.14]].map(q=>[...q,2.5]),32));for(const z of[-.95,.95]){for(let i=0;i<6;i++)b.add(M.chrome,new T.TorusGeometry(.26,.05,6,18),-4.4,4.8+i*.16,z,PI/2);b.rod(M.black,V(-4.4,4.7,z),V(-4.4,5.75,z),.06)}
    b.rod(M.black,V(-1.6,4.9,0),V(-1.7,5.8,0),.1);for(let i=0;i<9;i++)b.add(M.gold,new T.SphereGeometry(.035,6,5),-4.6+i*.33,6.46-Math.abs(i-2)*.012,0)
    put('seat',b.group(),[-6,13,0],3)}
  /* carburettor, filter, side case */
  {const b=bag();b.rod(M.alu,V(-1.05,3.42,0),V(-1.7,3.42,0),.24,.24,20).add(M.alu,new T.CylinderGeometry(.3,.3,.9,20),-1.75,3.4,0).rod(M.black,V(-1.75,3.42,0),V(-2.3,3.4,0),.3,.34,20).add(M.alu,new T.CylinderGeometry(.24,.2,.4,18),-1.75,2.85,0).tube(M.black,[V(-1.75,3.85,0),V(-1.6,4.7,.2),V(0,5.2,.4)],.04,20,6)
    const s=loft([[-3.75,3.1,.95,.5],[-3.6,3.1,1.12,.85],[-3.0,3.1,1.2,1.0],[-2.4,3.1,1.12,.85],[-2.25,3.1,.95,.5]].map(q=>[...q,3]),28);b.add(M.paint,s);for(const z of[-1.21,1.21])b.add(M.gold,new T.TorusGeometry(.62,.03,6,36),-3.0,3.1,z,0,0,0,[1,.9,1])
    put('carb',b.group(),[-14,2,0],2)}
  /* pipe and silencer */
  {const b=bag();b.add(M.dark,new T.CylinderGeometry(.27,.27,.12,8),1.12,3.33,0,0,0,PI/2).tube(M.chrome,[V(1.0,3.35,0),V(1.7,3.22,.15),V(2.35,2.2,.75),V(2.4,.4,1.35),V(1.6,-1.0,1.62),V(0,-1.35,1.7),V(-2,-1.37,1.75),V(-3.2,-1.36,1.75)],.2,80,16)
    b.add(M.chrome,new T.LatheGeometry([[.2,0],[.25,.2],[.44,.9],[.46,1.2],[.46,3.4],[.42,3.7],[.26,4.5],[.24,4.62],[.17,4.62],[.17,4.2]].map(p=>new T.Vector2(...p)),32),-3.0,-1.36,1.75,0,0,PI/2);b.rod(M.black,V(-4.6,-1.0,1.6),V(-4.4,-.2,1.1),.06);put('pipe',b.group(),[4,-1,12],3)}
  /* kick-starter: its own pivot */
  {const g=new T.Group(),b=bag();b.add(M.steel,new T.CylinderGeometry(.16,.16,.3,16),0,0,.1,PI/2).tube(M.steel,[V(0,0,.2),V(-.5,.95,.35),V(-.75,1.9,.5)],.1,20,10).rod(M.rubber,V(-.75,1.9,.42),V(-.75,1.9,1.25),.17);g.add(b.group());g.position.set(-2.15,-.1,1.25);put('kick',g,[0,0,10],3)}
  return{group:B,parts:P}}

/* ---- a rider with no brand and no face ---- */
export function makeRider(){const R=new T.Group(),b=bag();const cap=(m,a,c,r,r2)=>b.rod(m,a,c,r,r2,18).ball(m,a,r).ball(m,c,r2)
  for(const z of[-1,1]){const hip=V(-2.7,6.95,z*.62),knee=V(1.05,5.6,z*1.85),ank=V(-.75,.05,z*1.95);cap(M.denim,hip,knee,.86,.6);cap(M.denim,knee,ank,.58,.38);b.add(M.leather,loft([[-1.25,-.55,.36,.42],[-.9,-.5,.42,.55],[-.2,-.68,.42,.42],[.55,-.85,.36,.26],[.75,-.9,.2,.12]].map(q=>[...q,2.6]),20),0,0,z*1.95).rod(M.leather,V(-.78,-.5,z*1.95),V(-.72,1.1,z*1.95),.45,.5)
    const sh=V(-1.75,11.35,z*1.5),el=V(.75,9.0,z*2.65),ha=V(3.1,8.35,z*3.05);cap(M.coat,sh,el,.62,.46);cap(M.coat,el,ha,.46,.3);b.ball(M.leather,V(3.3,8.25,z*3.08),.36,[1.2,.9,1.1])}
  /* torso as stacked ovals, tipped forward */
  const S=[[0,0,1.05,.8],[.5,0,1.2,.95],[1.6,0,1.2,.88],[2.8,.05,1.42,.95],[3.9,.05,1.62,.95],[4.7,0,1.45,.8],[5.2,0,.8,.5],[5.45,0,.45,.4]].map(q=>[...q,2.4]);b.add(M.coat,loft(S,30),-3.0,6.6,0,0,0,PI/2-.2).add(M.leather,new T.TorusGeometry(1.08,.1,8,30),-2.93,7.05,0,PI/2,-.2,0,[.86,1.12,1])
  b.rod(M.skin,V(-1.95,11.6,0),V(-1.6,12.6,0),.5).ball(M.skin,V(-1.1,13.2,0),.92,[1,1.1,.92]).add(M.helmet,new T.SphereGeometry(1.28,36,22,0,PI*2,0,PI*.62),-1.45,13.55,0,0,0,.42).add(M.black,new T.TorusGeometry(1.2,.09,8,40),-1.72,13.05,0,PI/2,-.42,0,[1,.98,1])
  b.add(M.gold,new T.TorusGeometry(1.29,.05,6,40,PI*1.1),-1.45,13.55,0,0,0,.2).add(M.black,new T.SphereGeometry(.5,18,12),-.42,13.4,-.42,0,0,0,[.6,.7,1]).add(M.black,new T.SphereGeometry(.5,18,12),-.42,13.4,.42,0,0,0,[.6,.7,1]).add(M.scarf,new T.TorusGeometry(.62,.24,10,24),-1.75,12.05,0,PI/2,-.25,0)
  R.add(b.group())
  /* scarf tail: rows of points that lag behind each beat */
  const n=14,g=new T.PlaneGeometry(1,1,n,1),tail=new T.Mesh(g,M.scarf);tail.castShadow=true;tail.frustumCulled=false;R.add(tail);R.wave=(t,sp,beat)=>{const p=g.attributes.position;for(let i=0;i<=n;i++){const f=i/n,w=(.42+.22*f),x=-2.2-f*4.6*(.35+.65*sp),y=12+(-3.2*f*(1-sp)*1.0)+Math.sin(f*7-t*9)*.34*f*(.25+sp)+beat*f*.7,z=Math.sin(f*5-t*7)*.35*f*sp-.25;p.setXYZ(i,x,y+w,z);p.setXYZ(i+n+1,x,y-w,z+.15)}p.needsUpdate=true;g.computeVertexNormals()}
  return R}
