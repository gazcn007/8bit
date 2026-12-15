import * as T from 'three';
import {Batch,Y,random,shape} from './base.js';
import {mat} from './material.js';

// The three halls still stood inside the high-rise block. The western lane
// enters the first court from the side, leaving the old south gate intact.
const sides=[-1,1],cx=23,brick=0x828981,granite=0xb8b2a0;
const wood=0x553b30,red=0x843c29,iron=0x3d494b,tin=0x829597;
shape('yamenGable',new T.ShapeGeometry(new T.Shape([
  new T.Vector2(-.5,0),new T.Vector2(.5,0),new T.Vector2(0,1)
])));
shape('yamenTile',new T.CylinderGeometry(.5,.5,1,6,1,true,-Y,Math.PI));

// Dark cut lettering on the stone lintel from the building's time as an almshouse.
function lintel(b,z){
  b.box(cx,2.54,z,3.22,.42,.29,granite,1);
  const letters={
    A:[[0,0,2,6,4,0],[1,2,3,2]],L:[[0,6,0,0,4,0]],
    M:[[0,0,0,6,2,3,4,6,4,0]],S:[[4,6,0,6,0,3,4,3,4,0,0,0]],
    H:[[0,0,0,6],[0,3,4,3],[4,0,4,6]],O:[[0,0,0,6,4,6,4,0,0,0]],
    U:[[0,6,0,0,4,0,4,6]],E:[[4,6,0,6,0,0,4,0],[0,3,3,3]]
  };
  [...'ALMSHOUSE'].forEach((ch,i)=>{
    for(const line of letters[ch])for(let j=2;j<line.length;j+=2){
      const x=line[j-2],y=line[j-1],dx=line[j]-x,dy=line[j+1]-y;
      b.box(cx+(i-4)*.275+(x+dx*.5-2)*.044,2.54+(y+dy*.5-3)*.043,z+.148,
        Math.hypot(dx*.044,dy*.043)+.018,.024,.011,0x272824,0,[0,0,Math.atan2(dy*.043,dx*.044)]);
    }
  });
}

export function yamen(group,blocks){
  const b=new Batch(group,mat),r=random(1847);
  const foot=(x,z,w,d)=>blocks.push([x-w/2,x+w/2,z-d/2,z+d/2]);
  function solid(x,z,w,d,h,c,k=1){
    b.box(x,h/2,z,w,h,d,c,k);
    foot(x,z,w,d);
  }
  function pillar(x,z,h){
    solid(x,z,.36,.36,.21,granite);
    b.tube(x,.25,z,.32,.13,.32,brick,1);
    b.tube(x,(h+.31)/2,z,.216,h-.31,.216,red,7);
    b.box(x,h-.11,z,.32,.17,.34,wood,7);
  }
  function roof(z,w,d,h,rise){
    const run=d/2+.69,len=Math.hypot(run,rise),pitch=Math.atan2(rise,run);
    const width=w+.66,num=Math.round(width/.218);
    b.box(cx,h-.08,z,w+.06,.16,d+.36,wood,7);
    for(const s of sides){
      b.add('yamenGable',cx+s*w/2,h,z,2*run,rise,1,brick,6,s*Y);
      const rot=[s*pitch,0,0],mid=z+s*run/2;
      b.box(cx,h+rise/2,mid,width,.148,len,0x394442,1,rot);
      for(let j=0;j<num;j++){
        const x=cx+width*((j+.5)/num-.5);
        b.add('yamenTile',x,h+rise/2+.074,mid,.112,len+.063,.108,
          r()<.16?0x526466:0x66716a,1,[-Y+s*pitch,0,0]);
      }
      for(const edge of sides){
        b.box(cx+edge*(w/2-.038),h+rise/2+.081,mid,.188,.22,len+.11,brick,1,rot);
      }
      for(const u of [.39,.83]){
        const y=h+rise*(1-u)-.148;
        b.rod([cx-w/2-.27,y,z+s*run*u],[cx+w/2+.27,y,z+s*run*u],.173,wood,7);
      }
      b.box(cx+s*(w/2-.04),h+rise+.16,z,.33,.41,.36,brick,1);
    }
    b.box(cx,h+rise+.074,z,w+.28,.28,.288,brick,1);
    b.rod([cx-w/2-.21,h+rise+.237,z],[cx+w/2+.21,h+rise+.237,z],.166,0x637374,1);
  }
  function lattice(x,z,s){
    const t=r(),c=t<.37?0x203638:t<.77?0xffb769:0xd3ecc7;
    b.box(x,1.58,z+s*.028,1.56,1.43,.052,c,14,0,t<.37?.23:.31+r()*.43);
    for(let j=-3;j<=3;j++)b.box(x+j*.257,1.58,z+s*.071,j%3?.036:.083,1.46,.078,wood,7);
    for(const y of [.87,1.24,1.95,2.295])b.box(x,y,z+s*.091,1.62,.058,.072,wood,7);
    b.box(x,.797,z+s*.09,1.78,.105,.234,granite,1);
  }
  function hall(z,w,d,h,rise,rear=false){
    const half=w/2,gate=1.34,span=half-gate;
    if(rear)solid(cx,z,w,d,h,brick,6);
    else {
      for(const s of sides)solid(cx+s*(gate+span/2),z,span,d,h,brick,6);
      b.box(cx,(h+2.34)/2,z,2*gate,h-2.34,d,brick,6);
      b.box(cx,2.311,z,2.68,.06,d,wood,7);
      b.box(cx,2.262,z,.76,.043,.14,0xffda96,14,0,1.36);
    }
    for(const s of sides){
      const edge=z+s*d/2;
      b.box(cx,h-.29,edge+s*.423,w,.226,.207,wood,7);
      for(const a of sides){
        b.box(cx+a*(gate+span/2),.212,edge+s*.028,span-.018,.42,.084,0x555e59,1);
        for(const u of [3.05,5.82])lattice(cx+a*u,edge,s);
        for(const u of [1.57,half-.59]){
          const x=cx+a*u;
          pillar(x,edge+s*.423,h-.25);
          b.rod([x,h-.78,edge+s*.423],[x-a*.45,h-.35,edge+s*.423],.095,red,7,'box');
        }
        if(rear){
          b.box(cx+a*.59,1.16,edge+s*.061,1.161,2.32,.11,red,7);
          b.tube(cx+a*.157,1.17,edge+s*.135,.112,.052,.112,0xc79853,0,[Y,0,0]);
        }else b.box(cx+a*gate,1.16,edge+s*.075,.151,2.32,.16,wood,7);
      }
    }
    roof(z,w,d,h,rise);
  }

  b.box(cx,-.05,0,24,.1,30,0x566560,1);
  // Flagstones lead from the alley across the open yard and through both gates.
  for(let i=0;i<23;i++)b.box(12+i,.006,0,.978,.012,1.69,0x77827d,1);
  for(let i=-9;i<15;i++)if(i)b.box(cx,.005,i,2.21,.01,.972,0x6c7874,1);
  hall(5.22,15.24,3.64,3.21,1.09);
  lintel(b,7.17);
  hall(-3.85,15.82,4.12,3.67,1.34);
  hall(-11.58,15.36,4.08,3.32,1.18,true);

  // Covered side walks, drains and plain benches at the older people's centre.
  for(const s of sides){
    const x=cx+s*7.14;
    for(const [lo,hi] of [[-9.54,-5.91],[-1.79,3.4]]){
      const z=(lo+hi)/2,d=hi-lo;
      b.box(x,2.74,z,2.02,.113,d,0x5b6b67,1,[0,0,s*.137]);
      for(const e of sides){
        b.box(x+e*.85,2.58+s*e*.116,z,.14,.133,d,wood,7);
        for(const end of [lo+.52,hi-.52])pillar(x+e*.85,end,2.57+s*e*.116);
      }
      b.box(x-s*1.15,.014,z,.21,.026,d,iron);
      for(let j=0;j<d-.07;j+=.187)b.box(x-s*1.15,.034,lo+.047+j,.227,.018,.041,tin);
    }
    const u=cx+s*4.49;
    foot(u,2.54,2.17,.48);
    for(let j=-1;j<=1;j++)b.box(u,.432,2.54+j*.154,2.17,.067,.139,wood,7);
    for(const a of sides)b.box(u+a*.78,.2,2.54,.126,.4,.42,brick,1);
  }
  // Corrugated lean-tos, private water storage and repair fittings on the edges.
  function shed(x,z,w,d,c){
    solid(x,z,w,d,2.45,c);
    const front=z+d/2,pitch=.116;
    const underside=p=>2.62-(p-z-.62)*Math.tan(pitch)-.05/Math.cos(pitch);
    b.box(x,1.096,front+.052,w*.75,2.19,.097,0x526464,5);
    b.box(x,2.62,z+.62,w+.24,.1,d+1.69,c,7,[pitch,0,0]);
    for(let j=0;j<=16;j++)b.box(x+(j/16-.5)*w,2.68,z+.62,.047,.042,d+1.69,tin,0,[pitch,0,0]);
    for(const s of sides){
      const u=x+s*(w/2-.08);
      solid(u,front+1.28,.09,.09,underside(front+1.28)+.019,iron,0);
      b.box(u,2.61,z-d/2+.06,.114,.42,.117,wood,7);
    }
    b.box(x,2.29,front+.33,.89,.07,.116,0xb1e6d5,14,0,1.23);
    for(const s of sides)b.box(x+s*.39,2.29,front+.185,.036,.042,.323,iron);
  }
  shed(12.78,-6.6,2.91,3.86,0x58696b);
  shed(33.31,-4.9,2.94,3.16,0x875647);
  shed(33.08,7.73,3.22,3.93,0x53746e);
  for(const [x,z] of [[12.64,-2.42],[33.03,1.5],[33.86,1.42]]){
    foot(x,z,.704,.704);
    b.tube(x,.47,z,.662,.94,.662,0x447372,7);
    for(const y of [.066,.49,.917])b.tube(x,y,z,.697,.045,.697,iron);
    b.tube(x,.946,z,.593,.026,.593,0x253637);
  }
  for(const [x,z,n] of [[12.13,4.79,3],[12.94,4.77,2],[33.88,-1.83,2]]){
    foot(x,z,.712,.531);
    for(let j=0;j<n;j++){
      const y=.164+j*.328;
      b.box(x,y,z,.712,.328,.531,j%2?0x705736:0x396460,7);
      for(const s of sides){
        b.box(x,y+.055,z+s*.268,.177,.044,.013,0x1e2928);
        b.box(x,y+.137,z+s*.269,.716,.049,.032,wood,7);
      }
    }
  }
  b.box(15.86,2.614,0,.18,.156,1.02,iron);
  b.box(15.86,2.515,0,.116,.054,.937,0xc6f2eb,14,0,1.26);
  for(const s of sides){
    const x=cx+s*10.24,z=s<0?-6.6:-4.9;
    b.tube(x,3.187,z,.052,1.28,.052,iron);
    for(const end of [5.22,-3.85]){
      let p=[x,3.76,z];
      for(let j=1;j<=8;j++){
        const u=j/8;
        const next=[x-s*2.74*u,3.76-.4*u-u*(1-u)*(end>0?2.23:.69),z+u*(end-z)];
        b.rod(p,next,.026,iron);
        p=next;
      }
    }
  }
  b.finish();
}
