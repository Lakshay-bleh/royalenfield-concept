import * as T from 'three'
export function light(gl,scene){const s=new T.Scene(),q=(c,i,x,y,z,a,b)=>{const m=new T.Mesh(new T.PlaneGeometry(a,b),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)}
 s.background=new T.Color('#5c676a');q('#ffffff',9,-5,8,4,3,6);q('#fff1dc',6,6,5,7,1.6,8);q('#ffffff',5,0,10,-2,12,1.6);q('#dfeaf2',3,-9,1,3,2.2,9);q('#15181a',1,0,-7,0,30,12);q('#15181a',1,2,1,10,2.4,14);q('#ffe2c0',2,9,0,-4,3,8)
 const p=new T.PMREMGenerator(gl);scene.environment=p.fromScene(s,.02).texture;scene.environmentIntensity=.8;p.dispose()
 const sun=new T.DirectionalLight('#fff4e4',2.4);sun.position.set(-9,22,20);sun.castShadow=true;scene.add(sun,sun.target);return sun}
