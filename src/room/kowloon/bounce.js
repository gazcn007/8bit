import * as T from 'three';
import {random,rgb} from './base.js';
import {lamps} from './sideways.js';
import {common} from './material.js';

// Bake light leaking from inhabited rooms and occlusion by roof parapets into a 3D grid.
// Foreground alleys use a second, much finer field. Neither depends on the camera.
export function bakeCity(scene,world){
  const nx=224,ny=48,nz=160,scale=1,n=nx*ny*nz;
  const data=new Uint8Array(n*4),height=new Float32Array(nx*nz);
  const r=random(846);
  const m=new T.Matrix4(),box=new T.Box3();
  function stamp(min,max){
    const x0=Math.max(0,Math.floor(min.x*scale+nx/2)),x1=Math.min(nx-1,Math.floor(max.x*scale+nx/2));
    const z0=Math.max(0,Math.floor(min.z*scale+nz/2)),z1=Math.min(nz-1,Math.floor(max.z*scale+nz/2));
    for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){
      let j=z*nx+x;
      if(height[j]<max.y)height[j]=max.y
    }
  }
  scene.traverse(mesh=>{
    if(!mesh.isInstancedMesh||mesh.geometry.type!=='BoxGeometry')return;
    mesh.geometry.computeBoundingBox();
    for(let i=0;i<mesh.count;i++){
      mesh.getMatrixAt(i,m);
      if(m.elements[13]<9||Math.abs(m.elements[12])>104||Math.abs(m.elements[14])>70)continue;
      box.copy(mesh.geometry.boundingBox).applyMatrix4(m);
      if(box.max.x-box.min.x>.48&&box.max.z-box.min.z>.48)stamp(box.min,box.max)
    }
  });
  for(let z=0;z<nz;z++)for(let x=0;x<nx;x++){
    const index=x+z*nx;
    const top=height[index];
    const base=4*((z*ny)*nx+x);
    const neighbours=[];
    for(let j of [2,7,16]){
      for(let k of [j,-j,j*nx,-j*nx])neighbours.push(height[index+k]||0);
    }
    for(let y=Math.max(0,Math.floor(top*scale)-2);y<ny;y++){
      let h=(y+.5)/scale,occ=0;
      for(let a=0;a<12;a++){
        const delta=neighbours[a]-h;
        if(delta>0)occ+=Math.min(1,delta*(a<4?.46:a<8?.18:.08));
      }
      data[base+4*nx*y+3]=255-Math.min(190,occ*19);
    }
  }
  function light(X,Y,Z,c,radius,energy){
    let u=X*scale+nx*.5-.5,v=Y*scale-.5,w=Z*scale+nz*.5-.5;
    const a=radius*scale,[R,G,B]=rgb(c);
    for(let k=Math.max(0,Math.ceil(w-a));k<=Math.min(nz-1,w+a);k++)
    for(let j=Math.max(0,Math.ceil(v-a));j<=Math.min(ny-1,v+a);j++)
    for(let i=Math.max(0,Math.ceil(u-a));i<=Math.min(nx-1,u+a);i++){
      const f=((i-u)**2+(j-v)**2+(k-w)**2)/(a*a);if(f>=1)continue;
      const q=energy*(1-f)**2/(1+7*f);
      const index=4*(i+nx*(j+ny*k));
      data[index]=Math.min(255,data[index]+q*R);
      data[index+1]=Math.min(255,data[index+1]+q*G);
      data[index+2]=Math.min(255,data[index+2]+q*B);
    }
  }
  for(const {f,u,y,c} of world.windows){
    if(c===0x132328)continue;
    const co=Math.cos(f.yaw),si=Math.sin(f.yaw);
    light(f.x+u*co+.46*si,y,f.z-u*si+.46*co,c,2.64,68+r()*116);
  }
  for(let x=-87;x<95;x+=13)light(x,5.22,67,0xff923a,9.7,194);
  for(let x=-91;x<94;x+=8.3)light(x,2.81,-66,0xff913d,7.4,157);
  for(const lot of world.buildings){
    if(r()<.34)light(lot.x,lot.h+1.41,lot.z,r()<.67?0xf6813c:0x77e6c2,3.8+r()*3.4,124);
  }
  for(let lamp of lamps)light(...lamp);
  light(15.9,2.33,0,0x93eccd,3.73,229);
  for(let z of [-7.5,3.3,10.6])light(23,2.38,z,0xffbf69,6.21,288);
  const tex=new T.Data3DTexture(data,nx,ny,nz);
  tex.minFilter=tex.magFilter=T.LinearFilter;tex.needsUpdate=true;
  common.bounce={value:tex}
}
