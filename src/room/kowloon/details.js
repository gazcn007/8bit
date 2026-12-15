import * as T from 'three';
import {Y,random,Batch,group,facade,shape} from './base.js';
import {mat} from './material.js';

const iron=0x344448,rust=0x82492d,tin=0x759197,dark=0x253030;
const metals=[iron,tin,rust,dark],sheet=[0x497477,0x42565e,0x86533d,0x777774,0x3b6064,0x72634d];
const clothes=[0xb4473a,0xe3dbbb,0xa58754,0x426e8e,0x707971,0xa46660,0x2f4c5f];
const pick=(r,a)=>a[Math.floor(r()*a.length)];
// Local seeds keep the other roofs stable when a building changes.
const stream=(x,z,s)=>random(Math.imul(Math.round(x*100),65837)^Math.imul(Math.round(z*100),88129)^s);

function fabric(){
  const pts=[[-.23,.5],[-.36,.46],[-.71,.26],[-.59,.016],[-.37,.105],[-.39,-.48],[-.1,-.45],[.38,-.49],[.36,.105],[.58,.016],[.72,.26],[.36,.46],[.23,.5],[.12,.4],[-.12,.4]];
  shape('shirt',new T.ExtrudeGeometry(new T.Shape(pts.map(p=>new T.Vector2(...p))),{depth:.018,bevelEnabled:false}));
  // A folded sheet has two faces and a loose hem. Its upper edge rests on the rail.
  const g=new T.PlaneGeometry(1,1,14,5),p=g.attributes.position;
  for(let j=0;j<p.count;j++){
    const u=p.getX(j),t=.5-p.getY(j);
    p.setXYZ(j,u+.028*t*t,.5-t-.092*(.5+Math.cos(7.96*u)*.5)-.024*t*Math.sin(10*u),.029*Math.sin(23*u+13*u*u+.84*t)*t+.121*t*t+.017*t*Math.cos(u*8));
  }
  const idx=Array.from(g.index.array);
  g.computeVertexNormals();
  g.setIndex([...idx,...idx.reverse()]);
  shape('sheet',g);
}
function laundry(a,b,u,y,v,w,yaw,r,bedding){
  for(let s of [-1,1]){
    a.rod([u+s*w/2,y,0],[u+s*w/2,y,v],.033,rust);
    a.rod([u+s*w/2,y-.24,0],[u+s*w/2,y,v*.74],.022,iron);
  }
  a.rod([u-w*.54,y,v],[u+w*.54,y,v],.03,0xb59060);
  if(bedding){
    const h=.96+.41*r(),c=pick(r,[0xe3dac2,0xc58a79,0x9ab3b3,0xd5b590,0x9fa299]);
    b.add('sheet',...a.pt(u,y-h*.5,v),w*.96,h,1,c,9,yaw);
    for(let s of [-1,1])a.box(u+s*w*.39,y-.012,v,.03,.106,.043,dark);
    return;
  }
  for(let i=-1;i<2;i++){
    const h=.48+.32*r(),x=u+i*w*.33;
    a.rod([x,y,v],[x,y-.1,v],.013,iron);
    if(r()<.47)b.add('sheet',...a.pt(x,y-h*.5-.078,v),w*.276,h,.5,pick(r,clothes),9,yaw);
    else b.add('shirt',...a.pt(x,y-h*.5-.075,v),w*.217,h,1,pick(r,clothes),9,[.05+r()*.09,yaw-.15+r()*.3,r()*.11-.055]);
  }
}

function services(a,f,near,base,r){
  const top=f.lot.h,tight=f.style==='lane';
  const pair=near&&!tight&&f.w>2&&r()<.69;
  for(let i=0;i<(pair?3:2);i++){
    const x=i===2?f.w/2-.242:(i?1:-1)*(f.w/2-.083);
    const dia=tight?.054:.069+r()*.066,v=tight?.046:.091;
    const c=pick(r,metals);
    a.tube(x,(top+base)/2,v,dia,top-base,dia,c);
    if(near){
      for(let y=base+.52+r();y<top-.08;y+=1.63+r()*.61){
        a.tube(x,y,v,dia+.026,.047,dia+.026,tin);
        a.box(x,y,v*.42,dia+.019,.045,v,iron);
      }
      // Turn both ends back into the structure, including the raised shop fronts.
      for(let y of [base+.079,top-.075])a.rod([x,y,v],[x,y,-.04],dia,c);
    }
  }
  for(let j=1;j<f.n;j++){
    if(j*2.75<base||r()>.78)continue;
    a.box(0,j*2.75,.025,f.w,.11+r()*.084,tight?.106:.138,0x5c655d,1);
  }
}

// Outer rooms are attached to slab edges. Each claims a bay before the
// window pass, so cages, washing and air conditioners cannot occupy it too.
function additions(a,f,windows,base,r){
  const occupied=[],bottom=Math.max(Math.ceil(base/2.75),1);
  if(f.w<2.1||f.n-bottom<2)return occupied;
  for(let i=0;i<Math.ceil(f.w/3.65);i++){
    if(r()<.17)continue;
    const l=bottom+Math.floor(r()*(f.n-bottom-1));
    const count=Math.min(f.n-l,r()<.34?1:r()<.73?2:3);
    // Align the cladding to whole bays, avoiding half-covered lit windows.
    const column=windows.filter(q=>q.l>=l&&q.l<l+count);
    if(!column.length)continue;
    const centre=pick(r,column).u;
    const span=r()<.46&&f.style!=='court'?2.59:.47;
    const bays=column.filter(q=>q.u>centre-.47&&q.u<centre+span);
    const left=Math.max(.08-f.w/2,Math.min(...bays.map(q=>q.u-q.width/2))-.123);
    const right=Math.min(f.w/2-.08,Math.max(...bays.map(q=>q.u+q.width/2))+.123);
    const W=right-left,u=(left+right)*.5,depth=.68+r()*.68,lo=l*2.75,hi=lo+count*2.75;
    if(occupied.some(o=>o.l<l+count&&l<o.end&&Math.abs(o.u-u)<(W+o.w)/2+.24))continue;
    occupied.push({u,w:W,l,end:l+count});
    const cladding=pick(r,sheet);
    a.box(u,(lo+hi)/2,depth*.49,W,hi-lo-.07,depth,cladding,5);
    for(let s of [-1,1]){
      const v=u+s*(W/2-.068);
      a.box(v,(lo+hi)/2,depth,.063,hi-lo,.081,iron);
      a.rod([v,lo-.72,0],[v,lo,depth*.9],.089,rust,0,'box');
    }
    for(let j=0;j<count;j++){
      const y=lo+j*2.75,c=windows.find(q=>q.l===l+j&&Math.abs(q.u-u)<W*.61)?.c??0x243332;
      a.box(u,y,depth/2,W+.1,.145,depth+.13,0x636359,1);
      a.plate(u,y+1.51,depth+.018,W*.82,1.34,c,2,0,r());
      a.box(u,y+.824,depth+.021,W*.9,.086,.17,dark);
      if(W>2.89)a.box(u,y+1.51,depth+.045,.085,1.47,.085,iron);
    }
    a.box(u,hi+.018,depth/2,W+.25,.099,depth+.54,pick(r,sheet),0,[.043,0,0]);
  }
  return occupied;
}
function storefront(a,f,base,r){
  if(base>.01||f.w<1.9||f.style==='court')return;
  const width=f.w-.12;
  const depth=.82+r()*.85;
  a.box(0,2.55,depth*.45,width,.122,depth+.14,pick(r,sheet),5,[.16,0,0]);
  a.box(0,2.44,depth*.95,width,.143,.088,iron);
  if(f.w>4&&r()<.68){
    const w=Math.min(width*.82,3.57+r()*2.48);
    a.box(0,2.04,.235,w,.81,.49,iron);
    a.plate(0,2.04,.491,w-.1,.748,0xc2beab,4,0,pick(r,[12,13,14,15,26,27]));
  }
  if(f.w<3.3||r()<.28)return;
  const u=(r()<.5?1:-1)*(width*.32),w=1.19+r()*.63,h=3.09+r()*2.64;
  const y=2.85+h/2+(r()<.64?0:2.75),id=r()<.63?pick(r,[0,2,8,11]):pick(r,[1,3,4,5,6,7,9,10]);
  const blade=r()<.49,z=blade?1.62+w*.5:1.65;
  for(let s of [-1,1])a.rod([u,y+s*h*.38,0],[u,y+s*h*.38,z],.12,iron,0,'box');
  a.box(u,y,z,w+.11,h+.14,.26,iron,0,blade?Y:0);
  if(blade)for(let s of [-1,1])a.plate(u+s*.138,y,z,w,h,0xffedcd,4,s*Y,id);
  else a.plate(u,y,z+.138,w,h,0xffedd5,4,0,id);
}
function compressor(a,x,y,w,r,near){
  const h=w*.58,d=w*.66,face=d+.026,c=pick(r,[0xc5ba9e,0x8d9d95,0x94948a,0xb8aa8b]);
  a.box(x,y,d*.5+.025,w,h,d,c);
  a.plate(x-w*.139,y,face+.004,h*.9,h*.9,0x697373,8);
  if(!near)return;
  for(let j=0;j<6;j++)a.box(x+w*.316,y+h*(j-2.5)*.133,face+.006,w*.199,.014,.013,dark);
  const edge=w*.5,bot=y-h/2;
  // Two triangle brackets and a short insulated line returning into the wall.
  for(let s of [-1,1]){
    const u=x+s*w*.34;
    a.box(u,bot-.019,d*.5,.045,.046,d+.071,iron);
    a.box(u,bot-.094,.02,.053,.31,.05,iron);
    a.rod([u,bot-.228,.025],[u,bot-.029,d*.82],.032,iron,0,'box');
  }
  a.rod([x+edge-.015,y-.021,.21],[x+edge+.077,y-.066,.143],.035,dark);
  a.rod([x+edge+.077,y-.066,.143],[x+edge+.077,y-.14,-.017],.035,dark);
}
function windowDetails(a,b,win,r,near,base){
  const {f,u,y,width:w,h,l}=win,lo=y-h/2,hi=y+h/2;
  const tight=f.style==='lane',well=f.style==='well',cross=f.style==='cross';
  const tint=pick(r,metals),cage=r()<(near?.6:.4);
  const depth=tight?.074:cross?.21+r()*.13:.31+r()*.255;
  const span=Math.min(w+.061,f.w-2*Math.abs(u)-.21);
  if(near||r()<.7)a.box(u,lo-.038,tight?.035:.074,w+.069,.074,tight?.104:.236,0x868276,1);
  if(near){
    for(let s of [-1,1]){
      a.box(u+s*w*.5,y,.036,.052,h+.09,.072,tint);
      a.box(u,y+s*h*.5,.036,w,.056,.076,tint);
    }
  }
  if(cage){
    for(let yy of [lo,hi])a.box(u,yy,.5*depth,w,.048,depth,tint);
    a.box(u,lo+h*.38,depth,w,.028,.028,tint);
    const n=near?Math.ceil(w/(.113+.041*r())):4;
    for(let j=0;j<=n;j++)a.box(u+w*(j/n-.5),y,depth,.021,h,.021,tint);
    if(near&&!tight){
      for(let s of [-1,1])for(let dy of [-.34,0,.34])a.box(u+s*w/2,y+dy*h,depth/2,.025,.023,depth,tint);
      if(r()<.32)a.box(u+w*.19,lo+.152,depth*.53,w*.31,.265,depth*.68,pick(r,sheet));
    }
  }
  if(tight||span<.49)return;
  const usable=lo-Math.max(base,l*2.75-.104);
  if(r()<(near?.48:.33)&&usable>.518&&(!f.lot.entry||l>1)){
    const W=Math.min(.64+r()*.194,w*.86,(usable-.162)/.58);
    if(W>.53)compressor(a,u+(r()-.5)*(w-W)*.71,lo-.094-W*.29,W,r,near);
  }
  if(r()<.235){
    const dep=depth+.192,width=Math.min(span+.178,f.w-2*Math.abs(u)-.045);
    a.box(u,hi+.137,dep/2,width,.05,dep+.02,pick(r,sheet),5,[.143,0,0]);
    if(near){
      for(let s of [-1,1])a.rod([u+s*width*.47,hi-.248,0],[u+s*width*.47,hi+.098,dep*.82],.023,tint);
      a.box(u,hi+.137-dep*.071,dep,width,.054,.035,tint);
    }
  }
  if(cross||!l||f.lot.entry&&l===1)return;
  const bed=well&&(l+Math.round(Math.abs(f.z*2))+(f.x>0?1:3))%5===0;
  if(bed||r()<(well?.265:.116))laundry(a,b,u,hi-.21,depth+(well?.41:.24),span*.91,f.yaw,r,bed);
}
function exterior(world,scene){
  const outside=group(scene),wells=group(scene),b1=new Batch(outside,mat),b2=new Batch(wells,mat);
  const byFace=new Map();
  fabric();
  for(const win of world.windows){
    if(!byFace.has(win.f))byFace.set(win.f,[]);
    byFace.get(win.f).push(win);
  }
  for(const f of world.faces){
    const near=f.style==='well'||f.style==='lane'||f.style==='cross'&&Math.abs(f.x)<10.5;
    if(near?Math.abs(f.z)>24:f.style!=='court')continue;
    const b=near?b2:b1,a=facade(b,f.x,f.z,f.yaw);
    const base=Math.max(f.lot.bottom||0,f.lot.entry?3.04:0),r=stream(f.x,f.z,13168);
    if(f.lot.h<=base)continue;
    services(a,f,near,base,r);
    const windows=byFace.get(f)||[];
    const occupied=near?[]:additions(a,f,windows,base,r);
    if(!near)storefront(a,f,base,r);
    for(const win of windows){
      if(near&&!win.l||win.y-win.h/2<base)continue;
      if(occupied.some(o=>win.l>=o.l&&win.l<o.end&&Math.abs(o.u-win.u)<(o.w+win.width)*.5+.12))continue;
      windowDetails(a,b,win,r,near,base);
    }
  }
  b1.finish();b2.finish();return {outside,wells};
}


export function details(world,scene){
  const {outside,wells}=exterior(world,scene);
  return ({x,z})=>{
    outside.visible=Math.abs(x)>9;
    wells.visible=Math.abs(x)<24&&Math.abs(z)<49;
  };
}
