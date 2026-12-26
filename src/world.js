/* One Indian road, plains to a mountain pass. Low-poly, faceted, coloured once on the CPU.
   Bike forward is +x, the camera sits on the +z side, India keeps left so the road opens towards the camera. */
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {clamp,lerp,ss,PI} from './kit.js'
export const ROUTE=1400,TOP=150
export const elev=x=>TOP*ss(380,1130,x)
export const slope=x=>(elev(x+2)-elev(x-2))/4
const H=(a,b=0)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5;return s-Math.floor(s)}
const N1=x=>{const i=Math.floor(x),f=x-i,u=f*f*(3-2*f);return lerp(H(i),H(i+1),u)}
const C=c=>new T.Color(c)
const MUST=C('#e5b92c'),WHEAT=C('#c9a24a'),GREEN=C('#6f8a34'),EARTH=C('#9a6a3e'),VERGE=C('#b6915c'),ROCK=C('#7d7068'),ROCK2=C('#5f5650'),SNOW=C('#f2f4f6'),c=new T.Color()

/* height of the land away from the road: fields stay flat, the mountain side rises behind and falls away in front */
const land=(x,z)=>{const m=ss(300,820,x)*(1-.55*ss(1080,1220,x)),e=elev(x);if(z<-12){const d=-12-z,q=Math.max(0,d-26);return e-m*(q*.55-N1(x*.05+d*.03)*Math.min(d,60)*.3)+(1-m)*N1(x*.02+z*.01)*3}
  if(z>62){const d=z-62;return e-m*Math.min(d,40)*.08+(1-m)*N1(x*.02+z*.02)*1.5}return e-.4}
export function makeWorld(small){
  const W=new T.Group()
  /* ground */
  {const nx=small?220:340,nz=26,x0=-260,x1=ROUTE+700,z0=-230,z1=150,g=new T.PlaneGeometry(1,1,nx,nz),p=g.attributes.position,col=[]
    for(let i=0;i<p.count;i++){const u=p.getX(i)+.5,v=p.getY(i)+.5;let x=lerp(x0,x1,u),z=lerp(z0,z1,1-v);const zz=Math.abs(z+(-12+62)/2-25)>0?z:z;x+=(H(i,3)-.5)*3;const y=land(x,zz);p.setXYZ(i,x,y,zz)}
    g.computeVertexNormals();const f=g.toNonIndexed(),q=f.attributes.position
    for(let i=0;i<q.count;i+=3){const x=(q.getX(i)+q.getX(i+1)+q.getX(i+2))/3,z=(q.getZ(i)+q.getZ(i+1)+q.getZ(i+2))/3,y=(q.getY(i)+q.getY(i+1)+q.getY(i+2))/3,m=ss(280,760,x)
      const cell=H(Math.floor(x/46),Math.floor(z/38));c.copy(cell<.42?MUST:cell<.62?GREEN:cell<.8?WHEAT:EARTH);if(z>-14&&z<64)c.copy(VERGE)
      c.lerp(H(i,7)<.5?ROCK:ROCK2,m);const sn=ss(TOP+14,TOP+50,y+N1(x*.03)*14)+ss(1080,1220,x)*ss(.45,.6,N1(x*.045+3)*.6+N1(z*.05+x*.01)*.4)*.9;c.lerp(SNOW,clamp(sn));c.multiplyScalar(.92+H(i,5)*.14)
      for(let k=0;k<3;k++)col.push(c.r,c.g,c.b)}
    f.setAttribute('color',new T.Float32BufferAttribute(col,3));f.computeVertexNormals()
    const m=new T.Mesh(f,new T.MeshStandardMaterial({vertexColors:true,roughness:.95,flatShading:true}));m.receiveShadow=true;W.add(m)}
  /* road: painted asphalt ribbon, the unrolling start is driven from outside through W.road.scale */
  {const cv=document.createElement('canvas');cv.width=256;cv.height=128;const x=cv.getContext('2d');x.fillStyle='#3a3a3d';x.fillRect(0,0,256,128)
    for(let i=0;i<900;i++){x.fillStyle=`rgba(${i%2?255:0},${i%2?255:0},${i%2?255:0},${.03+H(i)*.05})`;x.fillRect(H(i,1)*256,H(i,2)*128,2,2)}
    x.fillStyle='#eeeae0';x.fillRect(0,3,256,3);x.fillRect(0,122,256,3);x.fillRect(0,62,150,4)
    const tx=new T.CanvasTexture(cv);tx.wrapS=T.RepeatWrapping;tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=4
    const n=420,x0=-20,x1=ROUTE+600,P=[],U=[],I=[];for(let i=0;i<=n;i++){const xx=lerp(x0,x1,i/n),y=elev(xx)+.04;for(const[z,v]of[[-6,0],[58,1]]){P.push(xx-x0,y,z);U.push((xx-x0)/34,v)}}
    for(let i=0;i<n;i++){const a=i*2;I.push(a,a+1,a+2,a+1,a+3,a+2)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals()
    const r=new T.Mesh(g,new T.MeshStandardMaterial({map:tx,roughness:.88}));r.receiveShadow=true;r.position.x=x0;W.add(r);W.road=r}
  const inst=(geo,mat,list,shadow=true)=>{const m=new T.InstancedMesh(geo,mat,list.length),o=new T.Object3D;list.forEach((t,i)=>{o.position.set(t[0],t[1],t[2]);o.rotation.set(t[4]||0,t[5]||0,t[6]||0);const s=t[3];o.scale.set(...(Array.isArray(s)?s:[s,s,s]));o.updateMatrix();m.setMatrixAt(i,o.matrix)});m.castShadow=shadow;m.receiveShadow=true;W.add(m);return m}
  const std=(c,r=.8,x={})=>new T.MeshStandardMaterial({color:c,roughness:r,flatShading:true,...x})
  /* trees of the plains: thick trunks, wide round crowns */
  {const tr=[],cr=[];for(let i=0;i<(small?44:70);i++){const x=-180+i*9.5+H(i,1)*9,z=-24-H(i,2)*150;if(x>520+H(i,3)*120)continue;const s=7+H(i,4)*7,y=land(x,z)
      tr.push([x,y+s*.45,z,[s*.09,s*.9,s*.09]]);cr.push([x,y+s*1.05,z,[s*.62,s*.42,s*.6],0,H(i,5)*3,0])}
    const cg=new T.IcosahedronGeometry(1,1);inst(new T.CylinderGeometry(.7,1,1,6),std('#4a3426'),tr);inst(cg,std('#466b2c',.9),cr)}
  /* painted milestones, white with a yellow head */
  {const b=[],t=[];for(let x=60;x<ROUTE+300;x+=160){const y=elev(x);b.push([x,y+1.6,-9,[1.6,3.2,.7]]);t.push([x,y+3.2,-9,[.8,.8,.7],PI/2,0,0])}
    inst(new T.BoxGeometry(1,1,1),std('#efece4',.6),b);inst(new T.CylinderGeometry(1,1,1,14,1,false,0,PI).rotateZ(PI/2).rotateY(PI/2),std('#f2c21b',.5),t)}
  /* poles and a sagging wire along the plains */
  {const p=[],wires=[];let prev=null;for(let x=-120;x<760;x+=64){const z=-20,y=land(x,z)-.4;p.push([x,y+8,z,[.35,16,.35]]);const top=new T.Vector3(x,y+15.6,z);if(prev){const pts=[];for(let k=0;k<=8;k++){const f=k/8;pts.push(prev.clone().lerp(top,f).add(new T.Vector3(0,-Math.sin(f*PI)*1.6,0)))}wires.push(new T.TubeGeometry(new T.CatmullRomCurve3(pts),12,.06,4))}prev=top}
    inst(new T.CylinderGeometry(1,1.2,1,6),std('#5b4a3c'),p);const w=new T.Mesh(mergeGeometries(wires),std('#222',.6));W.add(w)}
  /* boulders on the climb */
  {const r=[];for(let i=0;i<90;i++){const x=560+H(i,11)*900,z=-14-H(i,12)*90,s=1.5+H(i,13)**2*7;r.push([x,land(x,z)+s*.3,z,[s,s*.7,s*.9],H(i,14)*3,H(i,15)*3,0])}inst(new T.DodecahedronGeometry(1,0),std('#6e645c',.95),r)}
  /* prayer flags across the top */
  {const q=[],cols=['#2f6fd1','#f4f1ea','#d8352a','#2f9a4f','#f2c21b'],g=[],x0=1235,x1=1330,y0=elev(1300)+15;for(const xx of[x0,x1])q.push([xx,elev(xx)+7.5,-16,[.28,15,.28]])
    inst(new T.CylinderGeometry(1,1,1,6),std('#4b3b30'),q)
    for(let i=0;i<36;i++){const f=(i+.5)/36,x=lerp(x0,x1,f),y=y0-Math.sin(f*PI)*4.5,p=new T.PlaneGeometry(2.1,2.6).translate(0,-1.4,0);p.rotateZ((H(i,21)-.5)*.2);p.translate(x,y,-16);const cl=new T.Color(cols[i%5]),n=p.attributes.position.count,a=[];for(let k=0;k<n;k++)a.push(cl.r,cl.g,cl.b);p.setAttribute('color',new T.Float32BufferAttribute(a,3));p.deleteAttribute('uv');g.push(p)}
    const fl=new T.Mesh(mergeGeometries(g),new T.MeshStandardMaterial({vertexColors:true,roughness:.8,side:T.DoubleSide}));fl.castShadow=true;W.add(fl);W.flags=fl}
  /* far ranges: flat cut-outs, coloured by height, haze at the foot */
  const RU={haze:{value:C('#f3c48d')},snow:{value:1},tint:{value:C('#000')},fd:{value:0}},ranges=[]
  for(const[i,z,amp,base,sx,col]of[[0,-700,170,40,1.0,'#8a6a5a'],[1,-1500,420,40,1.3,'#7a7488'],[2,-2600,820,30,1.8,'#8c96ad']]){
    const pts=[],x0=-3000,x1=5200;for(let x=x0;x<=x1;x+=small?24:14){const k=ss(-200+i*150,1300+i*400,x),r=Math.abs(N1(x/(95*sx))*2-1),j=N1(x/(31*sx)+i*9)*.35+N1(x/(9*sx)+i*3)*.09;pts.push(new T.Vector2(x,base+elev(x*(1-i*.2))*1.05+lerp(25+i*20,amp,k)*(1-r*.75)*(.65+j)+N1(x/400+i)*40*k))}
    pts.push(new T.Vector2(x1,-600),new T.Vector2(x0,-600));const g=new T.ShapeGeometry(new T.Shape(pts))
    const m=new T.Mesh(g,new T.ShaderMaterial({uniforms:{...RU,col:{value:C(col)},top:{value:amp+base+TOP},k:{value:i}},toneMapped:false,fog:false,
      vertexShader:'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
      fragmentShader:`uniform vec3 haze,col,tint;uniform float snow,top,k,fd;varying vec3 w;float h(float n){return fract(sin(n)*43758.5);}
       void main(){float y=w.y,sl=top*.62+sin(w.x*.013+k)*top*.06+h(floor(w.x*.2))*top*.03;vec3 c=col;c=mix(c,vec3(.95,.96,.98),smoothstep(sl,sl+top*.04,y)*snow);
        float f=.25+.22*k;c=mix(c,haze,clamp(f+(1.-smoothstep(-40.,top*.5,y))*.55,0.,1.));c+=tint;c=mix(c,haze,fd);gl_FragColor=vec4(c,1.);}`}))
    m.position.z=z;m.renderOrder=-8+i;W.add(m);ranges.push(m)}
  W.ranges=ranges;W.RU=RU
  return W}
