/* Display letters. One variable font baked at three widths with matching points, so a word can be squeezed
   like the charge in the cylinder: the outline is redrawn, never just stretched. */
import * as T from 'three'
import G from './glyphs.json'
const area=p=>{let a=0;for(let i=0,j=p.length-1;i<p.length;j=i++)a+=(p[j].x-p[i].x)*(p[j].y+p[i].y);return a/2}
const inside=(q,p)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i].y>q.y)!=(p[j].y>q.y)&&q.x<(p[j].x-p[i].x)*(q.y-p[i].y)/(p[j].y-p[i].y)+p[i].x)c=!c;return c}
const base={}
function build(ch){if(base[ch])return base[ch];const g=G[ch],pts=k=>g.c.map(c=>{const o=[];for(let i=0;i<c[k].length;i+=2)o.push(new T.Vector2(c[k][i],c[k][i+1]));return o})
  const P=[0,1,2].map(pts),mid=P[1],A=mid.map(area),big=A.reduce((m,a)=>Math.abs(a)>Math.abs(m)?a:m,0),off=[];let n=0;mid.forEach((c,i)=>{off[i]=n;n+=c.length})
  const idx=[];mid.forEach((c,i)=>{if(Math.sign(A[i])!=Math.sign(big))return;const H=mid.map((h,j)=>j).filter(j=>Math.sign(A[j])!=Math.sign(big)&&inside(mid[j][0],c));const map=[...c.keys()].map(k=>off[i]+k).concat(...H.map(j=>[...mid[j].keys()].map(k=>off[j]+k)))
    for(const t of T.ShapeUtils.triangulateShape(c.slice(),H.map(j=>mid[j].slice()))){let[a,b,d]=t.map(k=>map[k]);const p=[a,b,d].map(k=>{let i=mid.length-1;while(off[i]>k)i--;return mid[i][k-off[i]]});if((p[1].x-p[0].x)*(p[2].y-p[0].y)-(p[2].x-p[0].x)*(p[1].y-p[0].y)<0)[b,d]=[d,b];idx.push(a,b,d)}})
  const side=[];mid.forEach((c,i)=>{const o=off[i],m=c.length;for(let k=0;k<m;k++){const a=o+k,b=o+(k+1)%m;A[0]&&(big>0?side.push(b,a,a+n,b,a+n,b+n):side.push(a,b,a+n,b,b+n,a+n))}})
  const flat=P.map(p=>Float32Array.from(p.flat().flatMap(v=>[v.x,v.y])))
  return base[ch]={n,idx,side,flat,a:g.a}}
export const adv=(ch,t)=>{const a=build(ch).a;return t<1?a[0]+(a[1]-a[0])*t:a[1]+(a[2]-a[1])*(t-1)}
export class Letter extends T.Mesh{
  constructor(ch,mats){const b=build(ch),g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(b.n*6),3).setUsage(T.DynamicDrawUsage));g.setIndex([...b.idx,...b.side]);g.addGroup(0,b.idx.length,0);g.addGroup(b.idx.length,b.side.length,1);super(g,mats);this.b=b;this.ch=ch;this.t=-1;this.frustumCulled=false;this.k=0;this.kv=0;this.r=0;this.rv=0;this.morph(0)}
  morph(t){if(Math.abs(t-this.t)<.002)return;this.t=t;const{n,flat}=this.b,p=this.geometry.attributes.position,A=p.array,i=t<1?0:1,f=t-i,a=flat[i],b=flat[i+1];for(let k=0;k<n;k++){const x=a[2*k]+(b[2*k]-a[2*k])*f,y=a[2*k+1]+(b[2*k+1]-a[2*k+1])*f,q=3*(n+k);A[3*k]=x;A[3*k+1]=y;A[3*k+2]=0;A[q]=x;A[q+1]=y;A[q+2]=-1}p.needsUpdate=true}
  kick(v,r=0){this.kv+=v;this.rv+=r}
  step(dt){this.kv+=(-this.k*230-this.kv*13)*dt;this.k+=this.kv*dt;this.rv+=(-this.r*200-this.rv*11)*dt;this.r+=this.rv*dt}}
/* set letters flush between x0 and x1 at cap height H by choosing the width of the drawing, then a small stretch if it runs out */
export function justify(L,x0,x1,y,H,z=0,depth=.5){const W=x1-x0,sum=t=>L.reduce((s,l)=>s+adv(l.ch,t),0)*H;let t,sx=1;if(sum(0)>=W){t=0;sx=W/sum(0)}else if(sum(2)<=W){t=2;sx=W/sum(2)}else{let a=0,b=2;for(let i=0;i<14;i++){t=(a+b)/2;sum(t)<W?a=t:b=t}}
  let x=x0;for(const l of L){l.morph(t);const w=adv(l.ch,t)*H*sx;l.scale.set(H*sx,H*(1+l.k*.35),depth);l.position.set(x,y+l.k*H*.12,z);l.rotation.z=l.r;x+=w}}
