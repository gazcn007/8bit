import * as T from 'three';
export const V=(...args)=>new T.Vector3(...args);
export function random(seed){
  return ()=>{
    let t=seed+=0x6D2B79F5;
    t=Math.imul(t^t>>>15,t|1);
    t^=t+Math.imul(t^t>>>7,t|61);
    return ((t^t>>>14)>>>0)/4294967296;
  }
}
const up=V(0,1,0),dir=V(),p=V(),size=V(),q=new T.Quaternion(),m=new T.Matrix4(),e=new T.Euler();
const geo={box:new T.BoxGeometry(),plane:new T.PlaneGeometry(),tube:new T.CylinderGeometry(.5,.5,1,10),round:new T.CylinderGeometry(.5,.5,1,28),ball:new T.SphereGeometry(.5,24,16)};
export function shape(name,g){geo[name]=g}
export const rgb=c=>[(c>>16)/255,(c>>8&255)/255,(c&255)/255];
export class Batch{
  constructor(group,mat){
    this.group=group;this.mat=mat;this.parts=new Map();
  }
  add(name,x,y,z,w,h,d,color,kind=0,rot=0,param=0){
    if(!this.parts.has(name))this.parts.set(name,{matrices:[],data:[]});
    const {matrices,data}=this.parts.get(name);
    const rotation=rot?.isQuaternion?rot:q.setFromEuler(Array.isArray(rot)?e.set(...rot,'YXZ'):e.set(0,rot,0));
    m.compose(p.set(x,y,z),rotation,size.set(w,h,d)).toArray(matrices,matrices.length);
    const [r,g,b]=typeof color==='number'?rgb(color):color;
    data.push(r,g,b,kind,param);
  }
  box(...args){this.add('box',...args)}
  tube(...args){this.add('tube',...args)}
  plane(x,y,z,w,h,c,k,rot,param){this.add('plane',x,y,z,w,h,1,c,k,rot,param)}
  rod(a,b,r,c,k=0,s='tube',param=0){
    dir.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
    const h=dir.length();if(h<.0001)return;
    this.add(s,(a[0]+b[0])*.5,(a[1]+b[1])*.5,(a[2]+b[2])*.5,r,h,r,c,k,q.setFromUnitVectors(up,dir.normalize()),param);
  }
  finish(){
    for(const [name,{matrices,data}] of this.parts){
      const geom=geo[name].clone(),count=data.length/5;
      const buf=new T.InstancedInterleavedBuffer(new Float32Array(data),5);
      geom.setAttribute('ink',new T.InterleavedBufferAttribute(buf,4,0));
      geom.setAttribute('param',new T.InterleavedBufferAttribute(buf,1,4));
      const mesh=new T.InstancedMesh(geom,this.mat,count);
      mesh.instanceMatrix.array.set(matrices);mesh.computeBoundingSphere();
      this.group.add(mesh);
    }
    this.parts.clear();
  }
}
export function group(parent){let g=new T.Group(); parent.add(g);return g}
export const Y=Math.PI/2;
// Coordinates in metres. Local +z points out of a facade.
export function facade(b,x,z,yaw){
  const cs=Math.cos(yaw),sn=Math.sin(yaw);
  const pt=(u,y,v)=>[x+u*cs+v*sn,y,z-u*sn+v*cs];
  const rot=r=>Array.isArray(r)?[r[0],r[1]+yaw,r[2]]:yaw+(r||0);
  return {
    pt,box:(u,y,v,w,h,d,c,k,r,a)=>b.box(...pt(u,y,v),w,h,d,c,k,rot(r),a),
    plate:(u,y,v,w,h,c,k,r,a)=>b.plane(...pt(u,y,v),w,h,c,k,rot(r),a),
    tube:(u,y,v,w,h,d,c,k,r,a)=>b.tube(...pt(u,y,v),w,h,d,c,k,rot(r),a),
    rod:(p1,p2,...args)=>b.rod(pt(...p1),pt(...p2),...args)
  };
}
