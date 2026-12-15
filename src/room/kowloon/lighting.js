import * as T from 'three';
import {signs,tubes} from './alley.js';
import {common} from './material.js';
import {rgb} from './base.js';
const colors=[0xff1741,0xff490d,0x15ffce,0xff0f50,0xffce92,0xff3112,0x1cfadc,0xff7917,0xd5fff6,0xff411c,0xff6388,0xf7f095];
// Static local light field: filterable directly in world space, independent of view.
// Bake spill from the tubes, paper lanterns, shops, signs and light wells.
export function lightVolume(){
  const nx=64,ny=64,nz=240,s=5;
  const data=new Float32Array(nx*ny*nz*4);
  function lamp(x,y,z,color,intensity,radius,ax=1,ay=1,az=1){
    const [R,G,B]=rgb(color);
    const cx=x*s+nx/2-.5,cy=y*s-.5,cz=z*s+nz/2-.5;
    const r=radius*s;
    for(let k=Math.max(0,Math.floor(cz-r*az));k<=Math.min(nz-1,cz+r*az);k++)
    for(let j=Math.max(0,Math.floor(cy-r*ay));j<=Math.min(ny-1,cy+r*ay);j++)
    for(let i=Math.max(0,Math.floor(cx-r*ax));i<=Math.min(nx-1,cx+r*ax);i++){
      const f=(((i-cx)/ax)**2+((j-cy)/ay)**2+((k-cz)/az)**2)/(r*r);
      if(f>=1)continue;
      const power=intensity*(1-f)**2/(1+f*10);
      const o=4*((k*ny+j)*nx+i);
      data[o]+=R*power;data[o+1]+=G*power;data[o+2]+=B*power;
    }
  }
  for(let [x,y,z] of tubes)lamp(x,y,z,0x8ff5de,1.36,2.56,1.24,1.2,.77);
  lamp(0,3.46,9.44,0x21e7e9,1.28,2.35,1.21,.84,.93);
  for(let [s,z,id,y] of signs){
    const wide=Math.abs(z)>9&&Math.abs(z)<15;
    lamp(s*(wide?2.76:.415),Math.max(2.44,y+.145),z,colors[id%12],2.12,2.05,.88,1.32,1);
  }
  for(let z of [-12,12]){
    lamp(.0,4,z,0x6adbec,1.31,3.64,1,3,1);
    for(let side of [-1,1])for(let i of [-1,1])lamp(i*1.89,2.57,z+side*2.64,0xffab55,1.59,2.7,1,1,.74)
  }
  for(let i=0;i<3;i++){
    const z=-10-i*2;
    lamp(-4,1.95,z,0xff9b44,1.82,2.28,1.16,1,.78);
    lamp(-3.12,2.26,z,0xffad57,1.27,2.05,1.26,.97,.9);
    lamp(-2.7,.3,z,0xff8035,.47,2);
    lamp(-2.62,2.88,z,i===2?0x7affc4:0xff9840,1.12,1.92,1,1.08,.89);
  }
  lamp(-2.96,1.38,-10.44,0x318fff,1.49,1.22);
  const packed=new Uint8Array(data.length);
  for(let i=0;i<data.length;i++)packed[i]=Math.min(255,Math.round(data[i]*57));
  const tex=new T.Data3DTexture(packed,nx,ny,nz);
  tex.magFilter=tex.minFilter=T.LinearFilter;tex.needsUpdate=true;
  common.irradiance={value:tex};
}
