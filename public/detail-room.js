import * as T from './lib/three.module.min.js';
export async function detailedRoom(parent){
 const g=new T.Group();
 const meshes=await Promise.all(['room','trim','couch'].map(async key=>{
   const prefix='/art/detail-'+key;
   const [bin,map]=await Promise.all([fetch(prefix+'.bin').then(r=>{if(!r.ok)throw Error('asset');return r.arrayBuffer()}),new T.TextureLoader().loadAsync(prefix+'.webp')]);
   const [n,t]=new Uint32Array(bin,0,2),raw=new Int16Array(bin,8,n*5),ix=new Uint16Array(bin,8+n*10,t),xyz=new Float32Array(n*3),uv=new Float32Array(n*2);
   for(let i=0;i<n;i++){for(let j=0;j<3;j++)xyz[i*3+j]=raw[i*5+j]/4700;for(let j=0;j<2;j++)uv[i*2+j]=raw[i*5+j+3]/31000;}
   const geo=new T.BufferGeometry();geo.setIndex(new T.BufferAttribute(ix,1));geo.setAttribute('position',new T.BufferAttribute(xyz,3));geo.setAttribute('uv',new T.BufferAttribute(uv,2));geo.computeVertexNormals();
   map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
   return new T.Mesh(geo,new T.MeshBasicMaterial({side:T.DoubleSide,map}));
 }));
 g.add(...meshes);g.position.set(-13.08,.022,0);g.rotation.y=Math.PI/2;g.scale.set(.93,.97,1.02);parent.add(g);return g;
}
