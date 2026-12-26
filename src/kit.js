import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
export const PI=Math.PI,clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x,lerp=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)},V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
export const back=(x,k=1.6)=>{x=clamp(x);return 1+(k+1)*(x-1)**3+k*(x-1)**2}
export const rnd=(s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296})(1901)
const std=(color,metalness,roughness,x={})=>new T.MeshStandardMaterial({color,metalness,roughness,...x})
export const M={
  alu:std('#d3d6d6',1,.36),cast:std('#a9adae',.9,.55),steel:std('#e4e6e8',1,.16),dark:std('#33383b',.85,.42),black:std('#121416',.3,.38),
  cut:std('#e2331d',0,.5,{emissive:'#e2331d',emissiveIntensity:.16}),inside:std('#2a2526',.5,.7,{side:T.DoubleSide}),copper:std('#c8713a',1,.3),chrome:std('#f3f5f6',1,.07),
  paint:std('#c8200f',.0,.2,{envMapIntensity:1.5}),gold:std('#f3b61f',.1,.35),rubber:std('#17181a',0,.82),leather:std('#5b2f19',0,.55),glass:std('#fff3cf',0,.08,{emissive:'#ffdf9a',emissiveIntensity:.5}),red:std('#ff3a1c',0,.3,{emissive:'#ff2a10',emissiveIntensity:.5}),
  denim:std('#2b3a4a',0,.85),coat:std('#3f4a2e',0,.8),helmet:std('#f2efe4',0,.22),skin:std('#9a6140',0,.6),scarf:std('#f3b61f',0,.75,{side:T.DoubleSide}),white:std('#eceae2',0,.6)}
/* gather many small shapes, merge them into one mesh per material */
export function bag(){const L=new Map(),m4=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler()
  const o={add(mat,g,x=0,y=0,z=0,rx=0,ry=0,rz=0,s=1){g=g.clone();for(const k in g.attributes)if(k!='position'&&k!='normal')g.deleteAttribute(k)
      if(!g.index)g.setIndex([...Array(g.attributes.position.count).keys()]);g.clearGroups()
      const S=Array.isArray(s)?V(...s):V(s,s,s);g.applyMatrix4(m4.compose(V(x,y,z),q.setFromEuler(e.set(rx,ry,rz)),S));if(S.x*S.y*S.z<0)flip(g);if(!L.has(mat))L.set(mat,[]);L.get(mat).push(g);return o},
    /* a rod between two points */
    rod(mat,a,b,r,r2=r,n=14){const d=b.clone().sub(a),g=new T.CylinderGeometry(r2,r,d.length(),n);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),d.clone().normalize()));return o.add(mat,g,...a.clone().add(b).multiplyScalar(.5).toArray())},
    tube(mat,p,r,n=40,k=12,closed=false){return o.add(mat,new T.TubeGeometry(new T.CatmullRomCurve3(p,closed,'catmullrom',.5),n,r,k,closed))},
    ball(mat,p,r,s=1){return o.add(mat,new T.SphereGeometry(r,20,14),p.x,p.y,p.z,0,0,0,s)},
    mirror(){for(const l of L.values())for(const g of l){g.scale(1,1,-1);flip(g)}return o},
    group(shadow=true){const G=new T.Group();for(const[mat,l]of L){const h=new T.Mesh(l.length>1?mergeGeometries(l):l[0],mat);h.castShadow=shadow&&mat!=M.glass;h.receiveShadow=true;G.add(h)}return G}};return o}
export function flip(g){const i=g.index.array;for(let k=0;k<i.length;k+=3){const t=i[k];i[k]=i[k+2];i[k+2]=t}}
export const poly=p=>new T.Shape(p.map(q=>new T.Vector2(q[0],q[1])))
export const ext=(shape,depth,bevel=0,seg=12)=>{const g=new T.ExtrudeGeometry(shape,{depth:depth-2*bevel,bevelEnabled:bevel>0,bevelSize:bevel,bevelThickness:bevel,bevelOffset:-bevel,bevelSegments:3,curveSegments:seg});g.translate(0,0,bevel);return g}
export const disc=(r,hole)=>{const s=new T.Shape();s.absarc(0,0,r,0,PI*2);if(hole)s.holes.push(new T.Path().absarc(0,0,hole,0,PI*2,true));return s}
/* push a closed outline inwards */
export function inset(p,d){const n=p.length,o=[];for(let i=0;i<n;i++){const a=p[(i+n-1)%n],b=p[(i+1)%n];let x=b[1]-a[1],y=a[0]-b[0];const l=Math.hypot(x,y)||1;o.push([p[i][0]-x/l*d,p[i][1]-y/l*d])}return o}
/* stack of rounded cross-sections: [x,y,halfWidth,halfHeight,(power)] along x */
export function loft(S,n=28,close=true){const pos=[],idx=[];S.forEach(([x,y,w,h,p=2.6,b=1])=>{for(let i=0;i<n;i++){const a=i/n*PI*2,c=Math.cos(a),s=Math.sin(a),f=v=>Math.sign(v)*Math.abs(v)**(2/p);pos.push(x,y+f(s)*h*(s<0?b:1),f(c)*w)}})
  for(let j=0;j<S.length-1;j++)for(let i=0;i<n;i++){const a=j*n+i,b=j*n+(i+1)%n,c=a+n,d=b+n;idx.push(a,c,b,b,c,d)}
  if(close)for(const[j,f]of[[0,0],[S.length-1,1]]){const c=pos.length/3;pos.push(S[j][0],S[j][1],0);for(let i=0;i<n;i++){const a=j*n+i,b=j*n+(i+1)%n;f?idx.push(a,c,b):idx.push(a,b,c)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return g}
