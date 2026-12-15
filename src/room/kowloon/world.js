import {group,Batch,Y,random,facade} from './base.js';
import {yamen} from './yamen.js';
import {mat} from './material.js';
export const floorH=2.75;
export const stone=[0x786f60,0x5a635d,0x72665a,0x8b7961,0x636967,0x918878,0x656258];
export const glass=[0xffaa57,0xffd491,0xff8440,0xffffd1,0x9be6ea,0x64a6ff,0xa9e5ce];
export function layout(scene){
  const r=random(1994),setback=random(1974),pick=a=>a[Math.floor(r()*a.length)];
  const main=group(scene),lane=group(scene);
  const buildings=[],blocks=[],faces=[];
  let b=new Batch(main,mat);
  const add=(x1,z1,x2,z2,n,entry=false)=>{
    const w=x2-x1,d=z2-z1,x=(x1+x2)*.5,z=(z1+z2)*.5,h=n*floorH;
    const base=entry?3.04:0;
    const finish=pick(stone);
    const mill=x1===.75&&z1===-9;
    const tunnel=x1< -25.8&&x2> -27.2&&Math.abs(z)<12;
    if(mill){
      b.box(x,(h+2.73)*.5,z,w,h-2.73,d,finish,1);
      b.box(x,1.365,-6.51,w,2.73,4.98,finish,1);
      b.box(2.65,1.365,-2.37,3.8,2.73,3.3,finish,1);
      b.box(10.135,1.365,-2.37,1.73,2.73,3.3,finish,1);
    }else if(tunnel){
      b.box(x,(h+2.87)*.5,z,w,h-2.87,d,finish,1);
      for(let [l,e] of [[x1,-27.2],[-25.8,x2]])if(e>l){
        b.box((l+e)*.5,1.435,z,e-l,2.87,d,finish,1);
        blocks.push([l,e,z1,z2]);
      }
    }else b.box(x,(h+base)*.5,z,w,h-base,d,finish,1);
    if(entry)b.box((x1-5.46)/2,1.52,z,-5.46-x1,3.04,d,0x635446,1);
    buildings.push({x1,z1,x2,z2,x,z,w,d,h,n,entry,bottom:base});
    if(!tunnel)blocks.push([x1,x2,z1,z2]);
    return buildings.at(-1)
  };
  // The adjoining lots follow two stepped street fronts. Cross lanes remain open.
  const rows=[-65,-52,-40,-32,-23,-15,-12.72,-11.28,-9,-.72,.72,9,11.28,12.72,15,23,32,40,51,64];
  for(let j=0;j<rows.length-1;j++){
    if([6,9,12].includes(j))continue;
    const z1=rows[j],z2=rows[j+1],z=(z1+z2)*.5;
    const well=Math.abs(Math.abs(z)-12)<3;
    for(let side of [-1,1]){
      let x1=well?3.1:.75;
      const limit=94+Math.round((z/11)*side+r()*3)-(Math.abs(z)>50?4:0);
      for(let i=0;x1<limit-1;i++){
        const court=side===1&&Math.abs(z)<15;
        if(court&&x1===11)x1=35;
        let x2=court&&i===0?11:Math.min(limit,x1+6+r()*4);
        if(x2>limit-4)x2=limit;
        let n=10+Math.floor(r()*5);
        if(i===0&&z>15&&z<42)n=z<32?14:13;
        if(court&&x1===35)n=Math.max(n,12);
        const entry=i===0&&well&&z<0&&side<0;
        const lo=z1===-65?z1+setback()*3.28:z1,hi=z2===64?z2-setback()*2.74:z2;
        const lot=add(side>0?x1:-x2,lo,side>0?x2:-x1,hi,n,entry);
        const face=(x,z,yaw,w,lo,style)=>faces.push({x,z,yaw,w,lo,n,style,lot});
        if(!i)face(side*x1,lot.z,-side*Y,lot.d,1,well?'well':'lane');
        if(court&&x2===11)face(x2,z,Y,z2-z1,0,'court');
        if(court&&x1===35)face(x1,z,-Y,z2-z1,0,'court');
        if(x2===limit)face(side*x2,lot.z,side*Y,lot.d,0,'outer');
        for(let sign of [-1,1]){
          const end=sign>0?hi:lo,street=Math.abs(end)>55;
          const yard=side>0&&Math.abs(z)>15&&Math.abs(end)===15&&lot.x>=10&&lot.x<35;
          const exposed=street||yard||[.72,11.28,12.72].includes(Math.abs(end));
          face(lot.x,end,sign>0?0:Math.PI,lot.w,exposed?0:10,street?'outer':yard?'court':exposed?'cross':'high');
          if(!i&&!well&&[9,15].includes(Math.abs(end)))
            face(side*1.925,end,sign>0?0:Math.PI,2.35,1,'well');
        }
        x1=x2;
      }
    }
  }
  // Instanced glazing. Interior party walls are hidden except the projecting floors.
  const windows=[];
  for(const f of faces){
    const {x,z,yaw,w,lo,n,style}=f;
    const a=facade(b,x,z,yaw),offset=style==='outer'?(setback()-.5)*.51:0;
    const count=Math.max(1,Math.floor(w/(1.5+r()*.7)));
    for(let l=f.lot.entry?Math.max(1,lo):lo;l<n;l++){
      let warm=pick(glass);
      for(let i=0;i<count;i++){
        if(r()<.125)continue;
        const u=(i+.5)*w/count-w*.5+(r()-.5)*.14,y=(l+.53)*floorH+offset;
        const width=w/count*(.58+r()*.31),h=1.03+r()*.72;
        const c=r()>.5?(r()<.64?warm:pick(glass)):0x132328;
        const seed=r();
        if(style==='cross'&&!l)continue;
        if(style==='high'){
          const [X,,Z]=a.pt(u,y,.08);
          if(Math.abs(X)<3.1&&[9,15].includes(Math.abs(z)))continue;
          if(buildings.some(b=>X>b.x1&&X<b.x2&&Z>b.z1&&Z<b.z2&&y<b.h))continue;
        }
        a.plate(u,y,.025,width,h,c,2,0,seed);
        windows.push({f,u,y,width,h,c,l});
      }
    }
  }
  b.plane(0,-.009,0,1540,1540,0x273533,22,[-Y,0,0]);
  b.finish();
  yamen(group(scene),blocks);
  blocks.push([-5.55,-2.78,-15.06,-8.94]);
  const props=[];
  function allowed(x,z){
    return Math.abs(x)<89&&Math.abs(z)<63&&!props.some(([l,h,f,g])=>x>l-.17&&x<h+.17&&z>f-.17&&z<g+.17)&&!blocks.some(([l,h,f,g])=>x>l-.27&&x<h+.27&&z>f-.27&&z<g+.27)
  }
  return {buildings,faces,windows,main,lane,allowed,blocks,props}
}
