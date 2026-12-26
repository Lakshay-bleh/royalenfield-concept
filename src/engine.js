/* An original overhead-cam single, sectioned like a museum cutaway. Units are decimetres, crank centre at 0,0,0,
   cylinder up +y, bike forward +x, section plane z = 0. Everything that moves is driven by one crank angle. */
import * as T from 'three'
import {M,bag,V,PI,clamp,lerp,ss,poly,ext,disc,inset,rnd} from './kit.js'
export const A=.5,L=1.9,CROWN=.36,BORE=.46,TAU=PI*2
/* cycle angle in degrees, 0 = top dead centre, start of intake */
export const pin=th=>A*Math.cos(th)+Math.sqrt(L*L-(A*Math.sin(th))**2)
const TOP=A+L,ROOF=2.84
export const volume=deg=>{const y=pin(deg*PI/180);return(TOP-y)/(2*A)} // 0 at the top, 1 at the bottom
const bump=(deg,mid,half)=>{let d=((deg-mid)%720+1080)%720-360;return Math.abs(d)<half?Math.cos(d/half*PI/2)**2:0}
export const IN={mid:107,half:122},EX={mid:613,half:122},LIFT=.13,SPARK=352
export const lift=(deg,v)=>bump(deg,v.mid,v.half)*LIFT
const VT=22*PI/180,VX=.25,VY=3.1,STEM=.8,PIV=[.34,4.03],ARM=.26

const comb=(sx,y0,y1,rin,rout,fin,n)=>{const p=[[rin,y0],[rout,y0]],st=(y1-y0)/n;for(let i=0;i<n;i++){const y=y0+i*st+st*.3;p.push([rout,y],[fin,y],[fin,y+st*.38],[rout,y+st*.38])}p.push([rout,y1],[rin,y1]);return poly(p.map(q=>[q[0]*sx,q[1]]))}
/* half a cooling fin, seen from above, behind the section plane */
const finShape=(x0,x1,d,r,hole)=>{const s=new T.Shape();s.moveTo(x0,0);s.lineTo(x0,d-r);s.quadraticCurveTo(x0,d,x0+r,d);s.lineTo(x1-r,d);s.quadraticCurveTo(x1,d,x1,d-r);s.lineTo(x1,0);s.lineTo(hole,0);s.absarc(0,0,hole,0,PI,false);s.lineTo(x0,0);return s}
const halfTube=(p,r)=>{const c=new T.CatmullRomCurve3(p),n=16,k=10,pos=[],idx=[];for(let i=0;i<=n;i++){const q=c.getPoint(i/n),t=c.getTangent(i/n),nx=-t.y,ny=t.x;for(let j=0;j<=k;j++){const a=j/k*PI;pos.push(q.x+nx*Math.cos(a)*r,q.y+ny*Math.cos(a)*r,-Math.sin(a)*r)}}
  for(let i=0;i<n;i++)for(let j=0;j<k;j++){const a=i*(k+1)+j;idx.push(a,a+k+1,a+1,a+1,a+k+1,a+k+2)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return g}
const half=(pts,seg=24)=>{const g=new T.LatheGeometry(pts.map(p=>new T.Vector2(...p)),seg,PI/2,PI);return g} // z < 0 half
function gear(r,n,depth,hole=.12){const p=[],d=.055;for(let i=0;i<n;i++)for(const[f,k]of[[-.27,-d],[-.15,d],[.15,d],[.27,-d]]){const a=(i+f)/n*TAU;p.push([(r+k)*Math.cos(a),(r+k)*Math.sin(a)])}const s=poly(p);s.holes.push(new T.Path().absarc(0,0,hole,0,TAU,true));if(r>.35)for(let i=0;i<5;i++){const a=i/5*TAU;s.holes.push(new T.Path().absarc(Math.cos(a)*r*.58,Math.sin(a)*r*.58,r*.17,0,TAU,true))}return ext(s,depth,.012,8)}
/* crankcase and gearbox outline */
const CASE=(()=>{const s=new T.Shape();s.moveTo(.66,1.42);s.lineTo(.86,1.0);s.absarc(0,0,1.27,.86,-PI/2,true);s.lineTo(-2.35,-1.27);s.bezierCurveTo(-3.0,-1.27,-3.15,-.6,-3.0,.1);s.bezierCurveTo(-2.9,.75,-2.3,1.02,-1.7,1.05);s.lineTo(-.86,1.12);s.lineTo(-.66,1.42);const p=s.getSpacedPoints(120).map(v=>[v.x,v.y]);p.pop();let a=0;p.forEach((q,i)=>{const n=p[(i+1)%p.length];a+=q[0]*n[1]-n[0]*q[1]});return a>0?p:p.reverse()})()
const IN_=inset(CASE,.11)
const A1=[-1.68,.22],B1=[-2.22,-.6],GD=Math.hypot(A1[0]-B1[0],A1[1]-B1[1])

export function makeEngine(){
  const E=new T.Group(),P={},part=(n,g,ex=[0,0,0],par=E)=>{g.name=n;g.ex=V(...ex);P[n]=g;par.add(g);return g}
  /* ---- back halves ---- */
  const shell=b=>{const ring=poly(CASE);ring.holes.push(new T.Path(IN_.map(q=>new T.Vector2(...q))));b.add(M.cast,ext(ring,.82),0,0,-.82).add(M.cast,ext(poly(CASE),.1,.04),0,0,-.9)
    for(const[x,y,r]of[[0,0,.34],[...A1,.22],[...B1,.22]])b.add(M.alu,ext(disc(r,.12),.16,.03),x,y,-.86);return b}
  const barrel=b=>{for(let i=0;i<9;i++)b.add(M.alu,ext(finShape(-1.02,1.02,.98,.22,BORE+.03),.055),0,1.46+i*.1511+.046,0,-PI/2);b.add(M.dark,half([[BORE,2.82],[BORE,1.05]]));b.add(M.cast,half([[.62,1.42],[.62,2.82]]));b.add(M.cast,half([[.5,1.05],[.5,1.44]]));return b}
  const head=b=>{for(let i=0;i<5;i++)b.add(M.alu,ext(finShape(-1.12,1.12,1.06,.24,.5),.06),0,2.9+i*.155,0,-PI/2);b.add(M.cast,half([[.8,2.86],[.82,3.64],[.02,3.64]]))
    const d=[];for(let i=0;i<=10;i++){const a=i/10*PI/2;d.push([Math.cos(a)*.5,ROOF+Math.sin(a)*.34])}b.add(M.dark,half(d))
    b.add(M.inside,halfTube(PT.i,.15)).add(M.inside,halfTube(PT.e,.145));return b}
  const PT={i:[V(-.33,3.22),V(-.5,3.36),V(-.8,3.42),V(-1.3,3.42)],e:[V(.33,3.22),V(.5,3.34),V(.8,3.36),V(1.3,3.32)]}
  const cover=b=>{b.add(M.alu,ext(cs(COV),.9,.09,10),0,0,-.9);for(const x of[-.62,0,.62])b.add(M.steel,new T.CylinderGeometry(.07,.07,.12,6),x,4.5,-.45);return b}
  const COV=[[-.98,3.68],[.98,3.68],[.98,4.12],[.72,4.46],[-.72,4.46],[-.98,4.12]],COVi=[[-.89,3.68],[.89,3.68],[.89,4.08],[.68,4.37],[-.68,4.37],[-.89,4.08]]
  function cs(p){const s=poly(p);return s}
  const cut=(b,s,z=.002)=>b.add(M.cut,new T.ShapeGeometry(s,16),0,0,z)
  /* crankcase */
  {const b=shell(bag()),r=poly(CASE);r.holes.push(new T.Path(IN_.map(q=>new T.Vector2(...q))));cut(b,r);b.add(M.dark,new T.ShapeGeometry(poly(IN_)),0,0,-.79)
   b.add(M.copper,new T.CylinderGeometry(.13,.13,.06,6),-.9,-1.3,-.4);part('case',b.group(),[0,-1.7,-.6])}
  /* barrel */
  {const b=barrel(bag());for(const s of[-1,1])cut(b,comb(s,1.42,2.82,BORE,.62,1.02,9));for(const s of[-1,1])cut(b,poly([[s*BORE,1.05],[s*.52,1.05],[s*.52,1.43],[s*BORE,1.43]]));b.add(M.copper,half([[.5,2.83],[.8,2.83]]));part('barrel',b.group(),[0,3.1,0])}
  /* head, with both ports and the chamber */
  {const b=head(bag()),p=[[-1.12,2.86]];for(let i=0;i<=20;i++){const a=PI-i/20*PI;p.push([Math.cos(a)*.5,ROOF+Math.sin(a)*.34])}
   const right=[],y0=2.86;for(let i=0;i<5;i++){const y=2.9+i*.155;right.push([.82,y],[1.12,y],[1.12,y+.06],[.82,y+.06])}const s=poly([...p.slice(1),[.82,y0],...right,[.82,3.66],[-.82,3.66],...right.map(q=>[-q[0],q[1]]).reverse(),[-.82,y0]])
   for(const k of['i','e']){const c=new T.CatmullRomCurve3(PT[k]),u=[],v=[],r=k=='i'?.15:.145;for(let i=0;i<=14;i++){const q=c.getPoint(i/14*(k=='i'?.72:.72)),t=c.getTangent(i/14*.72);u.push([q.x-t.y*r,q.y+t.x*r]);v.unshift([q.x+t.y*r,q.y-t.x*r])}s.holes.push(new T.Path([...u,...v].map(q=>new T.Vector2(...q))))}
   cut(b,s)
   /* spark plug from behind, its tip in the crown of the chamber */
   b.rod(M.white,V(0,3.3,-.55),V(0,3.62,-1.25),.1,.08).rod(M.steel,V(0,3.18,-.3),V(0,3.3,-.55),.11,.11,6).rod(M.steel,V(0,3.02,-.02),V(0,3.2,-.3),.05).rod(M.copper,V(0,2.99,.02),V(0,3.05,-.06),.018).tube(M.steel,[V(.05,3.1,-.05),V(.055,3.0,0),V(.0,2.955,.02)],.014,8,6)
   part('head',b.group(),[0,5.2,0])}
  /* cam cover */
  {const b=bag(),s=poly(COV);b.add(M.alu,ext((()=>{const q=poly(COV);q.holes.push(new T.Path(COVi.map(c=>new T.Vector2(...c))));return q})(),.85),0,0,-.85).add(M.alu,ext(s,.08,.03),0,0,-.92);const q=poly(COV);q.holes.push(new T.Path([[-.89,3.72],...COVi.slice(1).map((c,i)=>i==0?[.89,3.72]:c)].slice(0,6).map(c=>new T.Vector2(...c))));cut(b,q);for(const x of[-.5,.5])b.add(M.steel,new T.CylinderGeometry(.07,.07,.1,6),x,4.5,-.45);part('cover',b.group(),[0,9.4,0])}
  /* crank: far flywheel, crank pin, main shaft */
  const web=()=>{const s=disc(.93,.1);for(const a of[-.62,.62]){const h=new T.Path();h.absarc(Math.sin(a)*.62,Math.cos(a)*.62,.17,0,TAU,true);s.holes.push(h)}for(const a of[2.2,PI,-2.2]){const h=new T.Path();h.absarc(Math.sin(a)*.7,Math.cos(a)*.7,.06,0,TAU,true);s.holes.push(h)}return ext(s,.24,.03,28)}
  {const g=part('crank',new T.Group(),[0,.3,0]),b=bag();b.add(M.steel,web(),0,0,-.42).add(M.dark,new T.CylinderGeometry(.13,.13,.9,20),0,0,-.75,PI/2).add(M.steel,new T.CylinderGeometry(.12,.12,.6,20),0,A,0,PI/2).add(M.dark,new T.CylinderGeometry(.06,.06,.02,16),0,A,.305,PI/2);g.add(b.group())
   const f=bag().add(M.steel,web(),0,0,.18).add(M.dark,new T.CylinderGeometry(.13,.13,.7,20),0,0,.65,PI/2).group();f.name='front';g.add(f);P.web=f}
  /* rod */
  {const s=poly([[-.075,-.1],[-.12,-L+.2],[.12,-L+.2],[.075,-.1]]),b=bag();b.add(M.steel,ext(disc(.27,.12),.2,.02,24),0,-L,-.1).add(M.steel,ext(disc(.16,.085),.18,.02,20),0,0,-.09).add(M.steel,ext(s,.13,.02),0,0,-.065).add(M.dark,ext(poly([[-.028,-.25],[-.05,-L+.38],[.05,-L+.38],[.028,-.25]]),.14),0,0,-.07)
   for(const x of[-.24,.24])b.add(M.dark,new T.CylinderGeometry(.045,.045,.26,8),x,-L,0);part('rod',b.group(),[0,.95,0])}
  /* piston: whole, not sectioned */
  {const r=BORE-.008,pr=[[0,CROWN],[r-.02,CROWN],[r,CROWN-.02]];for(const y of[.27,.2,.13])pr.push([r,y+.035],[r-.03,y+.034],[r-.03,y+.002],[r,y]);pr.push([r,-.3],[r-.05,-.34],[r-.08,-.34],[r-.08,.05],[0,.05]);const b=bag();b.add(M.alu,new T.LatheGeometry(pr.map(p=>new T.Vector2(...p)).reverse(),40));for(const y of[.27,.2,.13])b.add(M.dark,new T.TorusGeometry(r-.012,.014,6,40),0,y+.018,0,PI/2);b.add(M.dark,ext(disc(.13,.085),.03),0,0,r-.02).add(M.steel,new T.CylinderGeometry(.08,.08,.88,20),0,0,0,PI/2);part('piston',b.group(),[0,1.9,0])}
  /* valves, springs, rockers */
  const coil=(r,h,n)=>{const p=[];for(let i=0;i<=n*10;i++){const a=i/10*TAU;p.push(V(Math.cos(a)*r,i/(n*10)*h,Math.sin(a)*r))}return new T.TubeGeometry(new T.CatmullRomCurve3(p),n*12,.017,6)}
  const SPR=.36
  for(const[k,sx]of[['iv',-1],['ev',1]]){const g=part(k,new T.Group(),[sx*.5,6.6,0]);g.position.set(sx*VX,VY,0);g.rotation.z=-sx*VT;const v=new T.Group(),b=bag();b.add(sx<0?M.steel:M.copper,new T.LatheGeometry([[0,-.035],[.19,-.035],[.2,0],[.07,.07],[.035,.16],[.035,STEM],[0,STEM]].map(p=>new T.Vector2(...p)),24)).add(M.dark,new T.CylinderGeometry(.12,.1,.05,18),0,STEM-.07);v.add(b.group());g.add(v);const sp=bag().add(M.steel,coil(.095,1,5)).group();sp.position.y=STEM-.1-SPR;g.add(sp);g.v=v;g.s=sp;g.sx=sx}
  const cx=.098,cy=3.895
  for(const[k,sx]of[['ir',-1],['er',1]]){const X=x=>x*sx,g=part(k,new T.Group(),[sx*.7,7.6,0]);g.position.set(X(PIV[0]),PIV[1],sx*.09);const q=(x,y)=>[X(x-PIV[0]),y-PIV[1]],tip=[VX+Math.sin(VT)*STEM,VY+Math.cos(VT)*STEM+.015]
    let pts=[q(cx-.03,cy+.0),q(cx+.07,cy-.01),q(PIV[0],PIV[1]-.085),q(tip[0]-.05,tip[1]),q(tip[0]+.05,tip[1]+.02),q(tip[0]+.03,tip[1]+.1),q(PIV[0]+.02,PIV[1]+.1),q(cx,cy+.1)];const s=poly(sx>0?pts:pts.reverse());const b=bag().add(M.dark,ext(s,.13,.015),0,0,-.065).add(M.steel,new T.CylinderGeometry(.055,.055,.2,16),0,0,0,PI/2);g.add(b.group());g.sx=sx}
  /* camshaft: each lobe is the lift curve wrapped round a circle, so it really pushes its rocker */
  {const g=part('cam',new T.Group(),[0,8.4,0]);g.position.y=3.78;const b=bag(),R=.15;for(const[v,sx,z]of[[IN,-1,-.15],[EX,1,.03]]){const p=[],fol=Math.atan2(cx*sx,cy-3.78);for(let i=0;i<72;i++){const be=i/72*TAU,r=R+bump(be*180/PI*2,0,v.half)*.14,an=fol-v.mid/2*PI/180+be;p.push([Math.sin(an)*r,Math.cos(an)*r])}b.add(M.steel,ext(poly(p.reverse()),.12,.012),0,0,z)}
   b.add(M.dark,new T.CylinderGeometry(.075,.075,1.0,18),0,0,-.3,PI/2);b.add(M.dark,gear(.32,24,.07,.07),0,0,-.78);g.add(b.group())}
  /* timing chain, two to one */
  const NC=46,chain=new T.InstancedMesh(new T.BoxGeometry(.1,.055,.05),M.black,NC);{const g=part('chain',new T.Group(),[0,1.2,-1.4]);g.add(chain);const b=bag().add(M.dark,gear(.16,12,.07,.05),0,0,-.78);const s=b.group();g.add(s);g.s=s}
  /* gears */
  const gr=(n,c,r,t,z,d,m,ex)=>{const g=part(n,new T.Group(),ex);g.position.set(c[0],c[1],0);const b=bag();b.add(m,gear(r,t,d),0,0,z).add(M.dark,new T.CylinderGeometry(.12,.12,.8,16),0,0,-.42,PI/2);g.add(b.group());return g}
  const ra=GD*.56,rb=GD*.44;gr('ga',A1,ra,28,-.28,.2,M.steel,[-1.2,-.4,.3]);gr('gb',B1,rb,22,-.28,.2,M.copper,[-1.6,-1.2,.3])
  /* ---- the near halves, for when it is closed up ---- */
  {const F=new T.Group();part('front',F);const b=bag();shell(b);barrel(b);head(b);b.add(M.alu,ext(poly(COV),.9,.09),0,0,-.9);for(const x of[-.5,.5])b.add(M.steel,new T.CylinderGeometry(.07,.07,.1,6),x,4.5,-.45);b.mirror()
   const c1=disc(1.0),pear=new T.Shape();pear.absarc(-1.75,-.1,.98,PI/2+.1,-PI/2-.1,false);pear.lineTo(-.4,-1.02);pear.lineTo(-.4,.95);b.add(M.alu,ext(pear,.34,.12,20),0,0,.86).add(M.alu,ext(c1,.4,.14,36),0,0,.86).add(M.cast,ext(disc(.62),.06,.02,30),0,0,1.26).add(M.steel,ext(disc(.2),.08,.03,6),0,0,1.3).add(M.cast,ext(disc(.44),.06,.02,24),-1.85,-.12,1.18)
   for(let i=0;i<8;i++){const a=i/8*TAU+.2;b.add(M.dark,new T.CylinderGeometry(.045,.045,.05,8),Math.cos(a)*.82,Math.sin(a)*.82,1.26,PI/2)}
   for(const[x,y]of[[-1.2,-.88],[-2.3,-.78],[-2.55,.1],[-1.9,.78],[-1.2,.74]])b.add(M.dark,new T.CylinderGeometry(.045,.045,.05,8),x,y,1.2,PI/2)
   b.add(M.black,new T.CylinderGeometry(.03,.03,.3,6),0,0,0);F.add(b.group())}
  /* ---- the gas: a hundred beads that arrive, get crushed, go off and leave ---- */
  const N=110,gas=new T.InstancedMesh(new T.IcosahedronGeometry(.034,1),new T.MeshBasicMaterial({color:'#fff'}),N),gr_=[];gas.frustumCulled=false;for(let i=0;i<N;i++)gr_.push([rnd()*2-1,rnd(),rnd(),rnd()*.8+.1,rnd()*TAU]);gas.instanceMatrix.setUsage(T.DynamicDrawUsage);E.add(gas)
  const pi=new T.CatmullRomCurve3([V(-2.1,3.44),V(-1.3,3.42),V(-.8,3.42),V(-.5,3.34),V(-.36,3.12),V(-.2,2.95)]),pe=new T.CatmullRomCurve3([V(.2,2.95),V(.36,3.12),V(.5,3.34),V(.8,3.36),V(1.3,3.32),V(2.3,3.1),V(3.4,2.7)])
  const spark=new T.Mesh(new T.IcosahedronGeometry(.2,0),new T.MeshBasicMaterial({color:'#fff7d0'}));spark.position.set(0,2.98,.06);E.add(spark)
  const lamp=new T.PointLight('#ff7a1a',0,9,1.6);lamp.position.set(0,2.6,.7);E.add(lamp)
  const m4=new T.Matrix4(),c=new T.Color(),cool=new T.Color('#1c6fd6'),tight=new T.Color('#ffb21c'),hot=new T.Color('#fff2a8'),fire=new T.Color('#ff5a10'),ash=new T.Color('#5c5552'),tmp=V()
  /* deg: crank angle over the four-stroke cycle; ex: 0 together, 1 floating apart; near: 0 open, 1 closed */
  function set(deg,ex=0,near=0){const d=((deg%720)+720)%720,th=deg*PI/180,y=pin(th),O=p=>p.ex.clone().multiplyScalar(ex),put=(p,x,yy,z=0)=>{const o=p.ex;p.position.set(x+o.x*ex,yy+o.y*ex,z+o.z*ex)}
    for(const n of['case','barrel','head','cover'])put(P[n],0,0);put(P.crank,0,0);P.crank.rotation.z=-th;put(P.rod,0,y);P.rod.rotation.z=Math.asin(A*Math.sin(th)/L);put(P.piston,0,y);P.web.visible=near>.02
    const li=lift(d,IN),le=lift(d,EX);for(const[k,r,l]of[['iv','ir',li],['ev','er',le]]){const v=P[k],sx=v.sx;put(v,sx*VX,VY);v.v.position.y=-l;v.s.scale.y=SPR-l;put(P[r],sx*PIV[0],PIV[1],sx*.09);P[r].rotation.z=-sx*l/ARM}
    put(P.cam,0,3.78);P.cam.rotation.z=-th/2;put(P.chain,0,0);P.chain.s.rotation.z=-th
    const R1=.16,R2=.32,D=3.78,run=Math.sqrt(D*D-(R2-R1)**2),al=Math.asin((R2-R1)/D),l1=R1*(PI-2*al),l2=R2*(PI+2*al),tot=2*run+l1+l2,shift=((th*R1)%tot+tot)%tot
    for(let i=0;i<NC;i++){let u=(i/NC*tot+shift)%tot,x,yy,a;if(u<run){const f=u/run;x=-lerp(R1,R2,f)*Math.cos(al);yy=lerp(0,D,f);a=PI/2}else if((u-=run)<l2){const t=PI+al-u/R2;x=R2*Math.cos(t);yy=D+R2*Math.sin(t);a=t+PI/2}else if((u-=l2)<run){const f=1-u/run;x=lerp(R1,R2,f)*Math.cos(al);yy=lerp(0,D,f);a=PI/2}else{u-=run;const t=-al-u/R1;x=R1*Math.cos(t);yy=R1*Math.sin(t);a=t+PI/2}m4.makeRotationZ(a);m4.setPosition(x,yy,-.745);chain.setMatrixAt(i,m4)}chain.instanceMatrix.needsUpdate=true
    put(P.ga,...A1);put(P.gb,...B1);P.ga.rotation.z=th/2;P.gb.rotation.z=-th/2*28/22+PI/22
    P.front.position.set(0,0,(1-near)*0);P.front.visible=near>.02
    /* gas */
    const crown=y+CROWN+.05,sh=ex<.03&&near<.98;gas.visible=sh;if(sh){for(let i=0;i<N;i++){const[a,b,t,z,w]=gr_[i];let s=1;const ch=(q)=>{const rx=(BORE-.06)*a,roof=ROOF+.3*Math.sqrt(1-(a*.86)**2);return q.set(rx+.02*Math.sin(w+deg*.05),lerp(crown,Math.max(roof,crown+.03),b),-z*.36)}
      const ti=20+t*165,te=520+t*175;if(d<ti){const k=(d-ti+70)/70;if(k<=0){s=0}else pi.getPoint(k*.98,tmp),tmp.y+=a*.07,tmp.z=-.1*z;s*=clamp(k*4)}else if(d>te){const k=(d-te)/90;if(k>=1)s=0;else{pe.getPoint(k,tmp);tmp.y+=a*.08;tmp.z=-.1*z;s*=1+k*.8}}else{ch(tmp);const k=ss(ti,ti+26,d);if(k<1){const q=pi.getPoint(.98);tmp.lerp(q,1-k)}}
      if(d>SPARK&&d<540)s*=1+1.5*(1-ss(SPARK,500,d));c.copy(cool).lerp(tight,ss(250,SPARK,d));if(d>SPARK)c.lerp(hot,ss(SPARK,366,d)).lerp(fire,ss(372,470,d)).lerp(ash,ss(480,600,d));m4.makeScale(s,s,s);m4.setPosition(tmp);gas.setMatrixAt(i,m4);gas.setColorAt(i,c)}gas.instanceMatrix.needsUpdate=true;gas.instanceColor.needsUpdate=true}
    const f=d>SPARK&&d<520?1-ss(SPARK+8,520,d):0;spark.visible=sh&&f>.72;spark.scale.setScalar(.35+(1-f)*6);spark.rotation.z=deg*.3;lamp.intensity=sh?f*26:0
    return{d,fire:f,li,le}}
  return{group:E,parts:P,set}}
