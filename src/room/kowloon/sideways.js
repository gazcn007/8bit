import {Batch,facade,group,random,Y} from './base.js';
import {mat} from './material.js';
export const lamps=[];
const steel=0x4a5b5b,rust=0x79503e,wood=0x714631,metal=0x8a9690;
function mill(b){
  // Small noodle works recessed into the north side of the lateral lane.
  const a=facade(b,6.91,-.72,0),r=random(7531);
  a.box(0,1.36,-3.2,4.73,2.72,.12,0x716247,6);
  a.box(0,2.45,-.028,4.752,.624,.148,steel,5);
  a.plate(.0,2.441,.056,1.91,.472,0xffffff,4,0,27);
  a.box(0,.501,-.282,4.71,1.012,.55,0xb99668,6);
  a.box(0,1.037,-.279,4.72,.068,.643,wood,7);
  for(let u of [-2.36,-.59,1.17,2.36])a.box(u,1.07,-.04,.079,2.14,.114,steel);
  for(let s of [-1,1]){
    a.box(s*2.354,1.345,-1.588,.152,2.69,3.18,0x726353,6);
    a.rod([s-.713,2.32,-1.42],[s+.713,2.32,-1.42],.046,0xffdea1,3);
    a.box(s,2.366,-1.42,1.525,.068,.19,metal);
    for(let m of [-.53,.53])a.tube(s+m,2.559,-1.42,.019,.389,.018,steel);
    lamps.push([6.91+s,2.18,-2.14,0xffbd68,3.55,395]);
  }
  // Bamboo drying poles, irregular bunches of fine hanging strands.
  for(let k=0;k<3;k++){
    let z=-2.89+k*.717;
    a.rod([-2.399,1.968,z],[2.399,1.968,z],.05,0xb39150);
    for(let bunch=0;bunch<8;bunch++){
      let u=-2.08+bunch*.546+r()*.123;
      if(r()<.225)continue;
      const H=.38+r()*.67;
      for(let j=0;j<16;j++){
        const x=u+j*.014;
        a.rod([x,1.986,z+.029],[x+r()*.02,1.988-H-r()*.074,z+.029+r()*.026],.009,0xddbc80,0,'box');
      }
    }
  }
  for(let i=0;i<2;i++){
    const u=-1.886+i*3.68;
    a.box(u,1.22,-.234,.65,.31,.491,0x445f56);
    for(let s of [-1,1])a.box(u+s*.298,1.441,-.234,.058,.465,.497,steel);
    for(let j=0;j<2;j++)a.rod([u-.255,1.486,-.107-j*.188],[u+.255,1.486,-.107-j*.188],.17,metal,16);
  }
  for(let i=0;i<3;i++){
    const u=.437*i-.38,v=-.198+r()*.112;
    b.add('round',...a.pt(u,1.153,v),.361,.154,.361,i%2?wood:metal,16);
    b.add('round',...a.pt(u,1.231,v),.375,.016,.375,metal,16);
    b.add('round',...a.pt(u,1.242,v),.34,.013,.34,0x695d48);
    for(let k=0;k<12;k++){
      const ang=k*2.4;const radius=r()*.129;
      b.add('ball',...a.pt(u+radius*Math.sin(ang),1.253+r()*.029,v+radius*Math.cos(ang)),.093,.074,.083,i===1?0xc59765:0xe1d6aa);
    }
    a.plate(u,1.15,v+.184,.117,.062,0xffffff,18,0,48+i);
  }
}
export function branches(scene){
  lamps.length=0;
  const r=random(54534),parts=[];
  function run(x,z,yaw,len,offset){
    const root=group(scene),b=new Batch(root,mat),a=facade(b,x,z,yaw);
    for(let i=0;i<len;i+=3.6){
      const w=Math.min(3.6,len-i),u=i+w*.5-len*.5;
      if(w<.2)continue;
      const open=x<0&&Math.abs(x+u+26.5)<2.4&&yaw===0;
      if(!open&&r()>.24)a.box(u,3.252,0,w,.24,1.46,0x5b5d55,1);
      for(let j=0;j<5;j++){
        const h=2.64+j*.103,v=(j-2)*.215;
        a.rod([u-w/2,h,v],[u+w/2,h,v],j===0?.078:.032,j%2?steel:rust);
      }
      a.box(u,2.59,0,.058,.054,1.46,steel);
      if(r()>.29){
        const warm=r()<.31,hex=warm?0xffab59:0x8cdec7;
        a.rod([u,2.532,-.385],[u,2.532,.385],.037,hex,14,'tube',1.328);
        lamps.push([...a.pt(u,2.44,0),hex,3.26,256]);
      }
      if(open)continue;
      for(let s of [-1,1]){
        const x=u+(r()-.5)*.24;
        if(z===0&&s<0&&x+offset>=3.45&&x+offset<=10.46)continue;
        a.box(x,1.105,.697*s,w*.61,2.21,.083,r()>.5?0x2c4a46:0x704736,r()<.56?5:7);
        a.box(x,2.219,.629*s,w*.668,.141,.184,steel);
        for(let q of [-1,1])a.box(x+q*w*.302,1.083,.639*s,.057,2.17,.14,steel);
        a.tube(x+w*.355,1.52,.601*s,.092,3.046,.092,rust);
        if(r()<.5)a.plate(x-.15,1.49,.637*s,.303,.402,0xffffff,18,[0,s<0?0:Math.PI,.12*r()-.06],16+Math.floor(r()*4));
        if(r()<.33)a.plate(x,2.364,.69*s,1.275,.249,0xffffff,18,s<0?0:Math.PI,35+Math.floor(r()*9));
      }
    }
    b.finish();
    parts.push({root,x,z,len,yaw});
  }
  for(const z of [-12,0,12]){
    for(let s of [-1,1]){
      const start=s>0?35:4,end=88,center=(end+start)/2*s;
      run(center,z,0,end-start,center);
    }
    const start=z===0?1.1:3.2;
    run((11+start)*.5,z,0,11-start,(11+start)*.5)
  }
  for(let s of [-1,1]){
    run(0,s*43.39,Y,37.8,0);
    run(-26.5,s*6,Y,10.5,0)
  }
  const workshop=group(scene),b=new Batch(workshop,mat);
  mill(b);b.finish();
  return ({x,y,z})=>{
    for(const p of parts){
      const dx=Math.abs(x-p.x),dz=Math.abs(z-p.z);
      p.root.visible=y<26&&(p.yaw?dx<18&&dz<p.len/2+23:dz<18&&dx<p.len/2+23);
    }
    workshop.visible=y<13&&Math.abs(z)<17&&Math.abs(x)<21
  }
}
