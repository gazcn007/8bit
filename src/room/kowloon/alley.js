import * as T from 'three';
import {Batch,group,facade,random,shape,Y} from './base.js';
import {mat} from './material.js';
const iron=0x3a4242,black=0x171f25,tin=0xa1a99e,rust=0x8c4a32,brass=0xcf883c;
let r;
const pick=a=>a[Math.floor(r()*a.length)];
const cables=[0x151c1d,0x2c2720,0x111214,0x1f302c,0x483425];
const paint=[0x455b55,0x8f8d7a,0x795846,0x284e4d,0x47716e,0x555757];
export const signs=[
  [-1,8.3,8,2.14],[1,6.32,0,2.24],[1,2.58,1,2.19],[-1,1.14,3,2.26],
  [-1,-2.86,5,2.23],[1,-4.83,6,2.17],[-1,-7.37,9,2.24],
  [1,-10.52,10,2.08],[1,-13.186,11,2.18],[-1,-16.2,30,2.27]
];
export const tubes=[];

// One small atlas for close-range printed details. It shares the city program
// and all its light fields, including textures baked after the alley is built.
function lettering(){
  const canvas=document.createElement('canvas'),c=canvas.getContext('2d',{willReadFrequently:true}),s=256,next=random(1991);
  canvas.width=s*4;canvas.height=s*16;
  const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
  const text=(x,y,str,size,col,max=244,kai=false)=>{
    c.font='bold '+size+'px '+(kai?'"KaiTi",':'')+'"Microsoft JhengHei","Microsoft YaHei",sans-serif';
    c.textAlign='center';c.textBaseline='middle';c.fillStyle=col;
    c.fillText(str,x,y,max);
  };
  const forms=[
    ['通　告','暫停供水','請各住戶預早儲水','街坊福利會'],
    ['二樓出租','水電齊備','有意者請往樓上','面　洽'],
    ['代客修理','電視機','收音機　電風扇','歡迎賜顧'],
    ['街坊注意','通道','請勿堆放雜物','多謝合作'],
    ['專業通渠','全日服務','水喉安裝　修理','即傳即到'],
    ['本店','逢週二','休　息','敬　啟']
  ];
  for(let id=0;id<24;id++){
    c.save();c.translate((id%4)*s,Math.floor(id/4)*s);
    c.beginPath();c.rect(0,0,s,s);c.clip();
    if(id<4){
      rect(0,0,s,s,'#242627');rect(12,16,232,222,'#d8ceb0');
      text(128,38,'單 相 電 度 表',20,'#282822');
      rect(25,59,206,53,'#211e1b');
      const digits=['023891','130749','046132','071463'][id];
      for(let j=0;j<6;j++){
        if(j===5)rect(197,62,31,47,'#9d2e1a');
        rect(28+j*34,62,2,47,'#6d6351');
        text(44+j*34,86,digits[j],37,'#fffde6');
      }
      text(128,132,'kW·h',24,'#291e1c');
      for(let x of [66,128,190]){
        c.save();c.translate(x,179);
        for(let j=0;j<20;j++){rect(-1,-27,2,j%2?4:8,'#1f1a16');c.rotate(Math.PI*.1)}
        c.rotate(next()*6.28);rect(-2,-22,4,26,'#7a130d');c.restore();
      }
      text(128,221,'200V   50Hz    10(40)A',13,'#242326');
    }else if(id<10){
      const [a,b,d,e]=forms[id-4],ink=id%3===0?'#232a39':'#501a10';
      rect(0,0,s,s,['#d3c08c','#ddb77e','#bad3bc','#dfc487','#a6bfc8','#efcc9b'][id-4]);
      c.strokeStyle=ink;c.lineWidth=2;c.strokeRect(12,13,232,228);
      text(128,44,a,32,ink,208,true);rect(30,66,196,3,ink);
      text(128,110,b,58,ink,206,true);text(128,170,d,24,ink,199);
      text(167,213,e,19,ink,130,true);
      for(let x of [71,178])rect(x,0,2,s,'#fffde34a');
      rect(0,134,s,3,'#73481d32');rect(0,137,s,1,'#ffeedc99');
    }else if(id<14){
      // Mail with a franking mark and a pair of handwritten address lines.
      rect(0,0,s,s,id%2?'#dbc799':'#e8dfc6');
      for(let j=0;j<4;j++)rect(20,28+j*12,42+next()*62,4,'#504539');
      rect(191,20,46,60,id%2?'#a14830':'#456a60');
      rect(197,29,34,42,'#d3b783');
      c.strokeStyle='#34302d';c.lineWidth=3;c.beginPath();c.arc(185,65,32,0,6.29);c.stroke();
      text(120,124,'香港九龍城寨',22,'#353235',157,true);
      text(165,171,['龍津路三樓','二樓甲座','五樓右座','四樓乙座'][id-10],21,'#353235',142,true);
      rect(27,202,198,2,'#6b5144');
    }else if(id<20){
      // Slats, abraded edges, old screw holes and oxide running from each rail.
      rect(0,0,s,s,['#857565','#476660','#754833','#878674','#515960','#637065'][id-14]);
      for(let j=0;j<39;j++){
        let x=next()*256;
        rect(x,0,2+next()*5,s,'rgba(45,26,18,'+next()*.18+')');
      }
      for(let j=0;j<32;j++){
        let y=j*8;
        rect(0,y,s,2,'#171a1ab0');rect(0,y+2,s,1,'#f7e5bb61');
        rect(0,y+6,s,2,'#1e1b172b');
        for(let x of [10,245])rect(x,y+2,3,2,'#19171699');
      }
      for(let j=0;j<185;j++){
        const x=next()*256,y=next()*256;
        rect(x,y,next()*8,1,next()>.63?'#b7a3849c':'#48291c9e');
        rect(x,y,.38+next(),next()**3*71,'#3e110a58');
      }
      const g=c.createLinearGradient(0,0,0,s);
      for(let [v,h] of [[0,'#11131888'],[.09,'#3e312111'],[.7,'#30221111'],[1,'#19161399']])g.addColorStop(v,h);
      rect(0,0,s,s,g);
    }else if(id===20){
      rect(0,0,s,s,'#1a413c');
      c.lineWidth=5;c.strokeStyle='#daa956';c.strokeRect(6,12,244,231);
      text(128,97,'光 明 電 器',131,'#ffe3a6',223,true);
      rect(19,173,218,3,'#cb9d54');
      text(128,205,'KWONG MING RADIO',35,'#eddbb0',200);
    }else if(id===21){
      rect(0,0,s,s,'#ae854b');
      text(128,90,'東昇製麵',113,'#691d11',223,true);
      text(128,200,'全 蛋 竹 昇 麵',43,'#351911',169);
    }else if(id===22){
      rect(0,0,s,s,'#244455');c.strokeStyle='#e4dfc7';c.lineWidth=6;c.strokeRect(8,13,240,229);
      text(128,99,'龍 津 路',115,'#efe5be',201,true);
      text(128,196,'LUNG TSUN ROAD',40,'#ede5c6',191);
    }else{
      rect(0,0,s,s,'#b4ac90');
      for(let x=11;x<246;x+=13)for(let y=26;y<232;y+=6)
        rect(x,y,5+next()*4,2+next()*2,'rgba(38,30,21,'+(.19+next()*.66)+')');
      rect(68,45,52,85,'#615a50');
    }
    for(let n=0;n<1250;n++)rect(next()*s,next()*s,next()*3,.62+next()**6*6,'rgba(41,23,11,'+next()*.31+')');
    c.restore();
  }
  const board=new T.CanvasTexture(canvas);board.anisotropy=4;
  const uniforms=Object.assign(Object.create(mat.uniforms),{board:{value:board}});
  return new T.ShaderMaterial({uniforms,vertexShader:mat.vertexShader,fragmentShader:mat.fragmentShader});
}
function frontage(b,x,z,yaw){
  const a=facade(b,x,z,yaw),print=facade(b.print,x,z,yaw);
  a.print=(u,y,v,w,h,id,rot=0)=>print.plate(u,y,v,w,h,0xffffff,18,rot,id);
  return a;
}
function cable(b,p,q,sag,radius,color,bend=0,n=11){
  let prev=p;
  for(let i=1;i<=n;i++){
    const u=i/n,f=4*u*(1-u),pt=p.map((x,j)=>x*(1-u)+q[j]*u+f*(j===1?-sag:j===0?bend:0));
    b.rod(prev,pt,radius,color,0,'laneCable');prev=pt;
  }
}
function lines(b){
  const mounts=random(64141);
  for(let [start,end] of [[-32,-15],[-9,-.72],[.72,9],[15,30]]){
    const near=Math.abs(start)<10;
    for(let i=0;i<(near?35:12);i++){
      const x=(r()-.5)*1.37,y=3.36+r()*1.52;
      const dz=2.2+r()*3;
      for(let z of [start,end]){
        const wall=(x>0?1:-1)*(mounts()>.82?-1:1);
        const anchor=[.797*wall,y+.67*mounts()-.314,z+(z===start?1:-1)*(.136+.298*mounts())];
        cable(b,[x,y,z],anchor,.053+.207*mounts(),.017+.016*mounts(),black,.052,5);
      }
      for(let j=start;j<end;j+=dz){
        cable(b,[x,y,j],[x,y,Math.min(end,j+dz)],r()*.45+.074,.012+r()**2*.042,pick(cables),r()*.18-.09,8)
      }
    }
    for(let j=start+.17;j<end;j+=(near?.16:.38)+r()*.25){
      const y=3.49+r()*2.75,z=Math.min(end,j+r()*1.9),sag=.13+r()*.56;
      for(let k=0;k<1+r()*3;k++){
        cable(b,[-.765,y+k*.032,j],[.765,y+r()*.52,z+k*.026],sag+r()*.125,.017+r()*.034,pick(cables))
      }
    }
    for(let j=start+.39;j<end;j+=2.24){
      b.box(0,3.01,j,1.55,.056,.058,rust);
      for(let s of [-1,1])b.rod([s*.72,2.73,j],[s*.48,3.01,j],.043,iron);
    }
    for(let i=0;i<6;i++){
      const x=(i%2?1:-1)*(.346+(i>>1)*.132),h=3.08+(i>>1)*.136;
      const dia=.066+i*.011,col=pick([tin,iron,rust,0x215544]);
      // Leave room for the elbow before the building corner. Both horizontal
      // stubs end inside solid masonry, not out in the light well.
      b.rod([x,h,start+.196],[x,h,end-.196],dia,col);
      for(let d of [-1,1]){
        const s=Math.sign(x),z=d>0?start+.196:end-.196;
        let p=[x,h,z];
        for(let k=1;k<=5;k++){
          const t=Y*k/5,v=[x+s*.118*(1-Math.cos(t)),h,z-d*.118*Math.sin(t)];
          b.rod(p,v,dia+.007,iron);p=v;
        }
        b.rod(p,[s*.823,h,p[2]],dia,col);
        b.rod([x,h,z],[x,h,z+d*.064],dia+.028,rust);
      }
      for(let j=start+.56+r();j<end-.293;j+=1.6+r()*.78){
        b.rod([x,h,j],[x,h,j+.081],dia+.023,iron);
        for(let k of [j,j+.066])b.rod([x,h,k],[x,h,k+.014],dia+.041,rust);
      }
    }
  }
  // Local bundles drape between the telephone brackets in front of the
  // mains. Keep the lower arc above the view from one sign to the next.
  for(let [z,slant,low] of [[7.61,-.32,2.843],[4.14,-.49,2.785],[3.25,.359,2.886],[2.94,.112,2.947],[-1.21,-.49,2.953],[-4.191,.437,2.924],[-6.851,.231,2.923]]){
    for(let i=0;i<5;i++){
      const y=low+.053*i,off=i*.033;
      cable(b,[-.789,y+.526,z+off],[.789,y+.347,z+slant+off],.418+i*.023,.019+(i%3)*.006,cables[i],.052,14);
    }
  }
  for(let s of [-1,1]){
    for(let j=0;j<22;j++){
      const y=3.39+r()*3.37;
      cable(b,[s*.79,y,-.74],[s*.78,y+.19,.74],.2+r()*.39,.019+r()*.043,pick(cables));
    }
    for(let center of [-12,12])for(let i=0;i<30;i++){
      const h=Math.max(s>0&&center<0?6.29:3.3,3.3+r()*27);
      cable(b,[s*.86,h,center-3.062],[s*3.11,h+r()*1.4,center+2.6],r()+.4,.017+r()*.04,pick(cables),s*.21);
    }
  }
}

// Hardware dimensions are in metres. Box-front offsets leave real shadows in
// the corners and keep door signs from floating in front of louvres.
function padlock(a,x,y,v){
  for(let s of [-1,1])a.tube(x+s*.019,y+.022,v,.009,.043,.009,tin,16);
  a.rod([x-.019,y+.041,v],[x+.019,y+.041,v],.009,tin,16);
  a.box(x,y-.012,v,.061,.044,.03,brass);
  a.tube(x,y-.012,v+.017,.012,.006,.012,black,0,[Y,0,0]);
}
function notice(a,u,y,v,id,w=.22,rot=0){
  const h=w*(1.24+r()*.31);
  a.print(u,y,v,w,h,id,[0,0,rot]);
  for(let j of [-1,1]){
    const du=j*w*.34,dy=h*.47;
    a.box(u+du*Math.cos(rot)-dy*Math.sin(rot),y+dy*Math.cos(rot)+du*Math.sin(rot),v+.002,.043,.016,.003,0xa3926c,7,[0,0,rot+j*r()*.5]);
  }
}
function downpipe(a,x,dia,color,near){
  const v=.042+dia*.54;
  a.tube(x,1.46,v,dia,2.92,dia,color);
  for(let y of [.225+r()*.14,1.38+r()*.44,2.57]){
    a.tube(x,y,v,dia+.027,.044,dia+.027,iron);
    a.box(x,y,v*.5,dia+.008,.034,v,iron);
    if(near){
      a.tube(x,y+.029,v,dia+.018,.011,dia+.018,tin);
      a.box(x+dia*.47,y,v+dia*.37,.038,.025,.035,rust);
    }
  }
  if(!near)return;
  const h=.64+r()*.62;
  a.tube(x,h,v,dia+.022,.094,dia+.022,color);
  for(let k of [-.051,.051])a.tube(x,h+k,v,dia+.032,.016,dia+.032,iron);
  if(dia>.078){
    a.rod([x,h,v],[x,h,v+dia*.82],dia*.72,rust);
    a.tube(x,h,v+dia*.86,dia*.85,.027,dia*.85,tin,0,[Y,0,0]);
    a.box(x,h,v+dia*.86+.021,.023,.023,.017,iron,0,[0,0,.55]);
  }
  a.rod([x,2.9,v],[x,2.992,.027],dia,color);
  a.rod([x,2.992,.032],[x,2.992,-.018],dia,color);
}
function mailboxes(a,x,count){
  const base=.73+r()*.18,step=.177;
  a.box(x,base+(count-1)*step/2,.053,.348,count*step+.04,.069,0x654634,7);
  for(let i=0;i<count;i++){
    const h=base+i*step,u=x+(r()-.5)*.015,v=.183+r()*.018;
    const col=pick([0x316451,0x7e3421,0x978e70,0x406471,0x8d4332]);
    a.box(u,h,(v+.068)*.5,.32,.16,v-.068,iron);
    a.box(u,h-.006,v,.307,.147,.019,col);
    a.box(u,h+.031,v+.011,.228,.018,.004,0x080e0d);
    a.box(u,h+.052,v+.024,.256,.011,.047,tin,0,[.264,0,0]);
    a.box(u+.039,h-.023,v+.011,.132,.053,.008,iron);
    a.plate(u+.039,h-.023,v+.017,.122,.044,0xffffff,18,[0,0,.055*r()-.03],35+i);
    for(let sign of [-1,1])a.tube(u-.151,h+sign*.041,v+.011,.011,.034,.011,tin);
    a.tube(u-.091,h-.025,v+.017,.031,.022,.031,tin,16,[Y,0,0]);
    a.box(u-.091,h-.025,v+.029,.004,.017,.004,black,0,[0,0,i*.59]);
    if(i===1||i===count-1){
      a.print(u-.012,h+.012,v+.044,.171,.075,10+i%4,[.61,-.053,-.111]);
    }else if(i===2)padlock(a,u-.088,h-.045,v+.046);
  }
}
function meter(b,a,x,y,id){
  const bakelite=0x252320,glass=0x789c8e;
  a.box(x,y,.061,.369,.587,.084,0x573d2a,7);
  a.box(x,y+.011,.122,.31,.516,.063,0x675f4e,1);
  for(let i of [-1,1])for(let j of [-1,1])
    a.tube(x+i*.139,y+j*.221,.157,.015,.011,.015,tin,16,[Y,0,0]);
  a.box(x,y+.051,.181,.244,.316,.061,bakelite);
  a.box(x,y+.063,.216,.219,.241,.048,iron);
  a.box(x,y+.073,.241,.204,.215,.01,glass);
  a.print(x,y+.073,.248,.194,.199,id);
  a.box(x,y-.081,.222,.201,.043,.05,bakelite);
  for(let i=0;i<5;i++)a.box(x+(i-2)*.034,y-.081,.248,.019,.008,.006,tin);
  a.plate(x,y-.174,.159,.185,.062,0xffffff,18,[0,0,.035],id%2?43:42);
  for(let j=-1;j<=1;j++){
    const u=x+j*.07;
    a.tube(u,(y+2.8)*.5,.071,.023,2.8-y,.023,j?black:tin);
    a.tube(u,y+.325,.071,.035,.05,.035,iron);
    cable(b,a.pt(u,y-.274,.069),a.pt(u+.143,.63+j*.134,.053),.18,.018,black,.041,8);
  }
  a.box(x+.14,.625,.062,.119,.389,.091,iron);
  a.box(x+.14,.635,.112,.106,.351,.029,0x938d7a);
  for(let j=0;j<4;j++)a.box(x+.14,.709+j*.019,.129,.073,.007,.005,black);
  a.box(x+.14,.579,.131,.05,.071,.017,black);
  a.box(x+.14,.586,.149,.032,.026,.034,rust,0,[.32,0,0]);
  a.box(x,2.255,.07,.231,.19,.109,0x959384,1);
  for(let i of [-1,1])a.tube(x+.087*i,2.255,.128,.016,.016,.016,tin,0,[Y,0,0]);
}
function rollingDoor(a,w,base,h,slot,near){
  const mid=(base+h)*.5;
  a.box(0,mid,.054,w,h-base,.065,pick(paint),5);
  if(near)a.print(0,mid,.089,w-.023,h-base,slot);
  for(let d of [-1,1]){
    a.box(d*w*.5,(h+.04)*.5,.071,.052,h+.04,.128,iron);
    if(near)a.box(d*(w*.5-.013),(h+.04)*.5,.14,.023,h+.04,.014,tin);
  }
  a.box(0,h+.044,.108,w+.101,.145,.219,slot%2?iron:0x564136);
  a.box(0,h-.017,.222,w+.115,.024,.027,rust);
  a.box(0,base+.028,.096,w,.056,.041,tin);
  if(!near)return;
  for(let i of [-1,1]){
    const u=i*w*.281;
    a.box(u,base+.135,.093,.128,.046,.018,iron);
    for(let j of [-1,1])a.rod([u+j*.05,base+.133,.101],[u+j*.05,base+.133,.14],.013,tin);
    a.rod([u-.054,base+.133,.14],[u+.054,base+.133,.14],.014,tin,16);
  }
  if(base<.2){
    const x=.5*w-.166;
    a.box(x+.019,.291,.114,.28,.058,.046,iron);
    a.box(x,.291,.148,.127,.024,.035,tin);
    padlock(a,x-.026,.254,.174);
  }
}
function tenementDoor(a,w,h,near,lit){
  a.box(0,h*.5,.048,w,h,.069,pick(paint),7);
  for(let i of [-1,1]){
    a.box(i*w*.5,h*.5,.072,.056,h,.091,iron);
    a.box(0,h-.048+i*.059,.079,w+.106,.053,.127,i===1?iron:rust);
  }
  a.box(-w*.031,1.549,.089,w*.69,.676,.019,iron);
  a.plate(-w*.031,1.549,.101,w*.639,.623,lit?pick([0xdda662,0x8cafad,0xcb8853]):0x172526,2,0,r());
  for(let j=0;j<8;j++)a.box(w*(-.351+j*.091),1.549,.126,.014,.673,.018,black);
  a.box(0,.596,.093,w*.777,.581,.019,0x392f25,7);
  a.box(0,.596,.108,w*.73,.529,.02,pick(paint),7);
  if(!near)return;
  a.box(w*.354,1.06,.095,.067,.194,.031,iron);
  a.tube(w*.354,1.095,.127,.041,.046,.041,brass,0,[Y,0,0]);
  a.rod([w*.354,1.095,.144],[w*.354-.096,1.095,.144],.021,tin,16);
  a.box(w*.354,1.022,.113,.008,.028,.006,black);
  for(let yi of [.29,1.08,1.95])a.tube(-w*.477,yi,.126,.024,.124,.024,iron);
  if(r()<.51){
    a.box(-.031,.649,.122,.233,.233,.006,0x912216,7,[0,0,.786]);
    a.plate(-.031,.649,.129,.162,.162,0xffffff,18,0,23);
  }
  if(r()<.6)a.plate(-w*.344,2.018,.091,.181,.073,0xffffff,18,0,pick([35,36,37,38]));
}
function wall(b,s,start,end){
  const len=end-start,z=(start+end)*.5,a=frontage(b,s*.75,z,-s*Y);
  const near=Math.abs(z)<10,count=s<0?3:4,span=len/count;
  a.box(0,1.367,.004,len,2.734,.021,pick([0x95a291,0x937d6e,0x718c7e]),6);
  a.box(0,.14,.019,len,.242,.03,0x4c4a3e,1);
  a.box(0,2.465,.019,len,.489,.03,0x907d62,1);
  for(let i=0;i<count;i++){
    const top=start+span*(i+1),x=(top-.127-z)*s;
    const service=(s<0?[2,0,1]:[0,1,0,2])[i];
    const zone=service?.74:.44;
    const center=top-(span+zone)*.5,w=(span-zone)*(.76+r()*.149),h=2.063+r()*.162;
    const door=frontage(b,s*.75,center,-s*Y);
    if((i+(s<0?0:1)+(z>0?0:1))%3!==1){
      rollingDoor(door,w,.092,h,14+Math.floor(r()*6),near);
      if(near&&r()<.56)notice(door,w*(r()-.5)*.504,1.26+r()*.41,.094,4+Math.floor(r()*6),.18+r()*.088,.163*r()-.082);
    }else tenementDoor(door,w,h,near,r()>.21);
    door.box(0,.053,.096,w+.101,.105,.197,0x76756d,1);
    downpipe(a,x,.081+r()*.044,pick([tin,iron,rust,0x355a4e]),near);
    if(!near)continue;
    if(!service||span>2.46)downpipe(a,x-s*.121,.044,pick([tin,rust,iron]),true);
    // A mounting wedge makes the covers and labels legible from the approach.
    if(service){
      const X=top-(span>2.46?.502:.441),d=frontage(b,s*.744,X,-s*(Y-.17));
      a.box((X-z)*s,1.437,.042,.276,service===2?.57:.96,.059,0x736d56,7);
      if(service===1)mailboxes(d,0,s>0?6:5);
      else meter(b,d,0,1.48+r()*.149,(z<0?2:0)+(s>0?1:0));
    }else if(s>0){
      const u=x-.21;
      a.plate(u,1.47,.019,.177,.264,0xffffff,18,[0,0,r()*.23-.12],pick([16,17,18,19]));
    }
    // Patches where the lower tiles have chipped free.
    for(let j=0;j<6;j++){
      const u=x-s*(.086+r()*(zone-.114)),y=.271+r()*.61;
      a.box(u,y,.02,.018+r()*.059,.023+r()*.055,.007,pick([0x604734,0x827262,0x423c33]),1,[0,0,r()*.59]);
    }
  }
  for(let i=0;i<3;i++)a.rod([-len/2,2.48+i*.072,.067],[len/2,2.48+i*.072,.067],.043,pick(cables));
}

function pawn(b,a,x,y,z,yaw){
  // Folded tin cut to the silhouette of a bat carrying a coin.
  const points=[[-.052,.172],[-.116,.199],[-.14,.246],[-.212,.258],[-.277,.371],[-.188,.341],[-.106,.346],[-.047,.317],[0,.355],[.047,.317],[.106,.346],[.188,.341],[.277,.371],[.212,.258],[.14,.246],[.116,.199],[.052,.172]];
  const geo=new T.ExtrudeGeometry(new T.Shape(points.map(p=>new T.Vector2(...p))),{depth:.067,bevelEnabled:true,bevelThickness:.008,bevelSize:.004,bevelSegments:2});
  shape('batSign',geo);
  b.add('batSign',...a.pt(0,y,-.0335),1,1,1,0x68291e,0,yaw);
  b.add('round',...a.pt(0,y-.092,0),.563,.09,.563,0x4a1d12,0,[Math.PI/2,yaw,0]);
  for(let side of [-1,1]){
    const v=side*.052;
    for(let i=1;i<points.length;i++){
      const p=points[i-1],q=points[i];
      a.rod([p[0],y+p[1],v],[q[0],y+q[1],v],.013,0xff4c24,14,'tube',1.67)
    }
    for(let j=0;j<48;j++){
      let ring=(theta,r)=>[Math.cos(theta)*r,y-.092+Math.sin(theta)*r,v];
      a.rod(ring(j*Math.PI/24,.257),ring((j+1)*Math.PI/24,.257),.014,0xff3914,14,'tube',1.62);
    }
    a.plate(0,y-.092,v,.359,.361,0xffffff,4,side<0?Math.PI:0,29);
    a.rod([side*.166,y+.222,0],[side*.166,y+.421,0],.018,rust);
    a.box(0,y+side*.194,0,.075,.064,.082,iron);
    b.rod([x,y+side*.132,z],a.pt(-.077,y+side*.138,0),.027,iron);
  }
  a.box(0,y+.437,0,.516,.041,.055,rust);
  a.rod([0,y+.435,0],[-.447,y+.435,0],.052,iron);
  cable(b,[x,y+.2,z+.077],a.pt(-.159,y+.38,.02),.22,.019,iron);
}
function streetLights(b){
  // Board proportions and bracket lengths differ from shop to shop.
  const sizes=[
    [.321,.789,.423,.018],[.302,.857,.443,-.118],[.401,.878,.344,.038],
    [.398,.756,.407,-.091],[.322,.773,.38,.072],[.285,.891,.41,-.077],
    [.366,.739,.423,.053],[.418,.886,2.733,-.04],[.264,.566,2.862,.053],[.368,.804,.416,.01]
  ];
  signs.forEach(([s,z,id,h],i)=>{
    const [W,H,pos,yaw]=sizes[i],x=s*(pos>1?3.1:.75),X=s*pos;
    const y=id===11?2.147:Math.max(2.44,h+.145,2.08+H*.5)+(i%3)*.029;
    const a=facade(b,X,z,yaw),depth=i%3===0?.128:.089;
    const col=[0x473b32,0x233133,0x6a4229,0x312821][i%4];
    if(id===5){pawn(b,a,x,y,z,yaw);return}
    a.box(0,y,0,W+.046,H+.041,depth,col);
    for(let j of [-1,1]){
      a.box(0,y+j*(H*.5+.015),0,W+.056,.019,depth+.031,j===1?iron:tin);
      a.plate(0,y,j*(depth*.5+.003),W,H,i===0?0xffefd4:0xffffff,4,j>0?0:Math.PI,id);
      const hy=y+j*H*.341;
      b.box(x-s*.026,hy,z,.056,.146,.083,iron);
      b.rod([x,hy,z],a.pt(s*W*.414,hy,0),.033,rust,0,'box');
      a.box(j*(W*.5+.008),y,0,.014,H+.029,depth+.018,col);
    }
    const tip=y+H*.5;
    cable(b,[x,tip+.134,z-.124],a.pt(s*W*.29,tip,0),.065,.016,black,0,6);
    if(i%2)b.rod([x,tip+.264,z],a.pt(-s*W*.399,tip+.01,0),.012,tin);
  });
  for(let [x,z,y] of [[-.13,8.82,2.963],[.109,5.37,2.845],[-.011,1.66,3.013],[.18,-1.61,2.961],[-.061,-5.13,2.98],[.12,-8.08,2.76],[0,-16,2.741],[0,-21,2.896]]){
    const a=facade(b,x,z,r()*.41-.21);
    a.box(0,y+.076,0,.842,.087,.18,iron);
    a.box(0,y+.035,0,.765,.014,.147,tin);
    for(let side of [-1,1]){
      a.box(.376*side,y,0,.043,.132,.135,tin);
      a.rod([.376*side,y,0],[.75*side-x,y+.44,0],.024,black);
    }
    a.rod([-.36,y,0],[.36,y,0],.039,0xbafff7,3,'tube',z);
    tubes.push([x,y,z]);
  }
}
function noodleWorks(a){
  rollingDoor(a,1.755,.107,2.09,14,true);
  a.box(0,.06,.135,1.847,.124,.279,0x776352,1);
  a.box(-.018,2.564,.111,1.859,.453,.174,0x502c1d,7);
  a.plate(-.018,2.564,.203,1.756,.391,0xffdbac,4,0,27);
  // Dented sheet-metal canopy with a scalloped cloth valance.
  a.box(.005,2.239,.328,1.974,.059,.631,0x3d554f,1,[.155,0,0]);
  a.box(.005,2.15,.647,1.994,.121,.048,0x774736,9);
  for(let i=0;i<16;i++){
    const u=(i-7.5)*.124;
    a.box(u,2.155,.675,.119,.119,.014,i%2?0xa79067:0x7d2f21,9);
    a.tube(u,2.112,.676,.119,.014,.119,i%2?0xa79067:0x7d2f21,9,[Y,0,0]);
  }
  for(let j of [-1,1])a.rod([.934*j,1.849,.11],[.934*j,2.162,.619],.029,rust);
  a.rod([-.584,2.128,.406],[.584,2.128,.406],.026,0xffd899,3);
  notice(a,.418,1.414,.095,9,.238,-.073);
  a.plate(-.718,1.746,.095,.189,.269,0xffffff,18,[0,0,.127],19);
  // Tied cartons on a battered wooden pallet.
  for(let j=0;j<5;j++)a.box(-.29,.108,.544+j*.139,1.08,.038,.107,0x855833,7);
  for(let j of [-1,1])a.box(-.29+j*.429,.044,.817,.072,.097,.656,0x694227,7);
  for(let i=0;i<2;i++)for(let j=0;j<(i?2:3);j++){
    const x=-.543+i*.529+(r()-.5)*.044,y=.232+.212*j,v=.808+(r()-.5)*.066;
    a.box(x,y,v,.478,.208,.501,pick([0xad824c,0xa77b4b,0x785738]),7);
    a.box(x,y+.079,v,.486,.056,.514,0x92623b,7);
    for(let k of [-1,1]){
      a.box(x+k*.135,y,v+.26,.013,.211,.008,0xc8b68d);
      a.box(x+k*.135,y+.108,v,.014,.006,.515,0xc8b68d);
    }
    a.print(x,y,v+.261,.196,.104,21);
  }
  a.rod([.656,.221,.477],[.911,1.45,.166],.026,0xa6653e);
  for(let i=0;i<18;i++)a.rod([.63+r()*.055,.301,.463],[.482+r()*.274,.013,.472+r()*.064],.019,pick([0x916943,0xb9925f,0x796049]));
  a.box(.659,.237,.465,.106,.045,.046,rust);
}
function radioRepair(a){
  // Closed scissor gate in front of the repair counter. The monitor is off.
  a.box(0,1.067,.041,1.794,2.132,.057,0x1d2726);
  a.box(0,.439,.119,1.769,.86,.166,0x43544a,7);
  a.box(0,.874,.151,1.793,.066,.314,0x6a4933,7);
  for(let j=0;j<2;j++){
    const x=j?.411:-.39,y=j?1.086:1.168;
    a.box(x,y,.156,.644,2*(y-.903),.187,j?0x47413a:0x713f29,7);
    a.box(x-.058,y,.253,.478,.39-j*.144,.03,0x272423);
    a.box(x-.058,y,.273,.431,.35-j*.144,.014,j?0x3e4238:0x617276,16);
    for(let i=0;i<2;i++)a.tube(x+.241,y+.081-i*.064,.263,.047,.041,.047,tin,0,[Y,0,0]);
    for(let i=0;i<6;i++)a.box(x+.241,y-.061-i*.014,.253,.082,.007,.011,black);
  }
  for(let i=0;i<=7;i++){
    const x=-.836+.239*i;
    a.box(x,.843,.318,.023,1.621,.026,iron);
    if(i===7)continue;
    for(let j=0;j<3;j++){
      const y=.132+j*.493;
      for(let k of [0,1])a.rod([x,y+k*.493,.332+k*.013],[x+.239,y+(1-k)*.493,.332+k*.013],.019,k?0x777468:0x605c52,0,'box');
      a.tube(x+.119,y+.246,.356,.029,.02,.029,iron,0,[Y,0,0]);
    }
  }
  for(let s of [-1,1])a.box(s*.886,1.111,.193,.063,2.213,.373,iron);
  a.box(0,1.918,.32,1.743,.597,.076,0x4b665b,5);
  a.box(0,1.618,.323,1.784,.054,.088,tin);
  a.box(.186,1.012,.365,.25,.043,.044,rust);
  padlock(a,.12,.969,.398);
  a.box(0,2.411,.174,1.943,.49,.344,0x29413a);
  a.print(0,2.411,.349,1.902,.456,20);
  a.box(0,2.694,.316,1.986,.078,.378,iron);
  a.rod([-.713,2.62,.431],[.711,2.62,.431],.028,0xffbc76,3);
  notice(a,.588,1.251,.369,6,.287,.058);
  notice(a,-.436,.59,.368,8,.17,-.135);
  a.box(-.639,.834,.369,.19,.016,.009,0xcbaca5,9);
}
function landing(b){
  // Two return flights fit entirely in the solid corner, beyond the east-west
  // passage at z=-12. Stone nosings and the sloped stringers follow each rise.
  const rise=2.75/16,going=.204,turn=-14.29;
  b.box(1.764,1.309,-14.616,1.616,.132,.672,0x807460,1);
  for(let x of [1.061,2.45])b.box(x,.663,-14.778,.141,1.326,.152,0x706350,1);
  for(let flight of [0,1]){
    const x=flight?2.166:1.354,s=flight?1:-1;
    const at=(j,dx=0,h=0)=>[x+dx,(j+1+flight*8)*rise+h,turn+s*(j+.5-7*(1-flight))*going];
    for(let j=0;j<7;j++){
      b.box(...at(j,0,-rise*.5),.741,rise,.206,0x827864,1);
      b.box(...at(j,-.002,-.017),.755,.034,.227,0xb3a88c);
    }
    for(let d of [-.339,.339]){
      b.rod(at(0,d,-.15),at(6.86,d,-.141),.106,iron,0,'box');
      for(let j of [0,2,4,6])b.rod(at(j,d),at(j,d,.87),.031,rust);
      b.rod(at(-.24,d,.871),at(7,d,.871),.047,tin);
      b.rod(at(0,d,.453),at(7,d,.453),.019,iron);
    }
  }
  // Above the alley the upper flight turns east to a steel gallery. The
  // landing clears both the compressor and the bars around the upper window.
  b.box(3.073,2.676,-12.362,2.625,.148,1.042,0x887f6e,1);
  b.box(3.073,2.591,-12.315,2.61,.083,.845,iron);
  for(let x of [1.809,2.263,2.718,3.17])b.tube(x,3.183,-11.858,.039,.901,.039,rust);
  for(let y of [3.146,3.636]){
    b.rod([1.809,y,-12.915],[1.809,y,-11.858],.039,iron);
    b.rod([1.809,y,-11.858],[3.249,y,-11.858],.039,iron);
  }
  const flat=frontage(b,3.755,-11.857,Math.PI);
  flat.box(0,3.828,-.301,1.248,2.156,.598,0x6c6957,1);
  flat.box(0,3.801,.036,.848,2.091,.073,0x3e554e,7);
  flat.plate(0,4.187,.079,.573,.587,0xb39657,2);
  for(let i=-2;i<=2;i++)flat.box(i*.121,4.189,.101,.016,.589,.018,iron);
  flat.plate(0,4.701,.079,.236,.098,0xffffff,18,0,35);
  flat.box(.294,3.721,.099,.046,.147,.061,brass);
  const dispensary=frontage(b,3.1,-13.93,-Y);
  dispensary.box(0,1.065,.03,1.29,2.13,.065,0x536357,5);
  dispensary.print(0,1.075,.065,1.257,2.029,15);
  for(let j of [-1,1])dispensary.box(.647*j,1.074,.055,.052,2.149,.109,iron);
  dispensary.box(0,2.159,.073,1.347,.112,.143,rust);
  dispensary.box(0,.065,.089,1.35,.13,.189,0x897b65,1);
  dispensary.plate(.341,1.565,.072,.191,.315,0xffffff,18,[0,0,-.062],19);
  const a=frontage(b,1.937,-15,0);
  a.box(.021,1.42,.023,1.951,2.841,.041,0x636956,6);
  a.print(-.209,2.384,.066,.909,.265,22);
  a.box(-.181,2.713,.148,1.101,.092,.261,iron);
  a.rod([-.606,2.649,.175],[.246,2.649,.175],.033,0xffbc77,3);
  a.plate(-.41,.967,.054,.291,.409,0xffffff,18,[0,0,.071],17);
}
function bucket(a,x,v){
  a.tube(x,.177,v,.335,.354,.335,0x5f775c);
  a.tube(x,.345,v,.363,.026,.363,tin,16);
  a.tube(x,.359,v,.32,.007,.32,0x263937);
  let p=[x+.17,.293,v];
  for(let i=1;i<=12;i++){
    const q=[x+.17*Math.cos(i*Math.PI/12),.293+.191*Math.sin(i*Math.PI/12),v+.056*Math.sin(i*Math.PI/12)];
    a.rod(p,q,.008,tin);p=q;
  }
}
function wells(b){
  for(let s of [-1,1])for(let z of [-12,12])for(let i of [-1,1]){
    const a=frontage(b,s*1.925,z+i*3,i<0?0:Math.PI);
    if(s>0&&z<0&&i<0){landing(b);continue}
    if(z>0&&i<0){
      if(s<0)noodleWorks(a);
      else {radioRepair(a);bucket(a,.521,.637)}
    }else if(s*i<0){
      rollingDoor(a,1.663,.079,2.181,z<0?18:15,true);
      a.box(0,.04,.157,1.768,.084,.306,0x646051,1);
      if(z<0){
        a.plate(-.506,2.519,.052,.692,.231,0xffffff,18,[0,0,.043],44);
        notice(a,.441,1.359,.093,5,.283,.094);
      }else{
        a.plate(-.431,1.583,.096,.223,.317,0xffffff,18,[0,0,.012],18);
        a.print(0,2.518,.054,.857,.239,22);
      }
    }else{
      a.box(0,1.381,.012,1.919,2.764,.023,0x817b64,6);
      tenementDoor(a,1.089,2.12,true,z>0);
      meter(b,a,.754,1.336,z<0?3:0);
      notice(a,-.735,1.681,.029,z>0?4:7,.243,-.066);
    }
    const outer=-s*i;
    downpipe(a,outer*1.011,.126,rust,true);
    // A feed loops down from the riser and lands in a surface-mounted fuse.
    a.box(-outer*.982,2.217,.104,.156,.218,.13,0x726450,1);
    cable(b,a.pt(outer*1.009,3.019,.114),a.pt(-outer*.982,2.31,.109),z<0&&s<0&&i>0?.384:.109,.024,black,0,10);
  }
  // Service wires at the sides leave both vertical camera paths open.
  for(let s of [-1,1])for(let z of [-22,-12,0,12,22]){
    const x=Math.abs(z)===12?3.1:.75;
    for(let j=0;j<8;j++){
      const y=(s>0&&z<0?5.58:3.49)+r()*7;
      cable(b,[s*x,y,z-.82],[s*x,y+.2,z+.82],.38,.036,black);
    }
  }
}
function crossovers(b){
  // A makeshift curtain across the far approach breaks the long sightline.
  // Its centre ends above head height. The flanking tails stay against the wall.
  b.rod([-.78,2.67,-17.28],[.78,2.67,-17.28],.041,rust);
  for(let i=0;i<13;i++){
    const x=(i-6)*.109,h=.483+(Math.abs(i-6)>4?.65:.014)+r()*.136;
    b.box(x,2.67-h*.5,-17.28+.04*Math.sin(i*2),.118,h,.025,i%4?0x3c5649:0x786b53,9,[.035,.381*Math.cos(i),0]);
  }
  b.box(0,2.823,-17.808,1.48,.062,1.32,0x524233,5,[-.139,0,0]);
  for(let [z,w,h] of [[-7,2.84,5.71],[-1.96,2.24,4.28],[3.29,2.42,5.04],[7.95,1.91,4.53],[-19,6,4.8],[17,3.6,5.6]]){
    b.box(0,h,z,1.54,.26,w,0x73706a,1);
    b.box(0,h+1.04,z,1.53,1.84,w-.17,0x716452,5);
    for(let side of [-1,1])b.plane(0,h+1.1,z+side*(w/2-.07),1.18,.97,0x9a8453,2,side>0?0:Math.PI);
  }
  for(let z of [-7.75,-5.63,-2.1,2.07,4.58,6.77,8.02]){
    let s=z>0?-1:1;
    // These drop from a longitudinal supply, above the blades' sight lines.
    const h=z===4.58?2.751:2.911;
    b.rod([s*.772,h,z],[s*.442,h,z],.055,iron);
    let p=[s*.442,h,z];
    for(let j=1;j<=4;j++){
      const t=Y*j/4,q=[s*(.442-.096*Math.sin(t)),h+.096*(1-Math.cos(t)),z];
      b.rod(p,q,.061,rust);p=q;
    }
    b.rod(p,[s*.346,3.08,z],.056,iron);
    b.tube(s*.346,3.08,z,.098,.097,.098,rust);
    for(let i=0;i<5;i++)cable(b,[s*.766,3.041,z+r()*.22],[-s*.771,3.271+r()*.64,z+r()*.79],.163+r()*.232,.009+r()*.018,black);
  }
}
function litter(b){
  for(let s of [-1,1])for(let start of [-9,.72]){
    for(let i=0;i<17;i++){
      const z=start+.24+i*.487;
      b.box(.621*s,.032,z,.242,.074,.471,pick(paint),1);
      if(r()<.56){
        const x=s*(.479+r()*.041);
        b.print.plane(x,.072,z,.072+.04*r(),.062+.059*r(),0xbbaf87,18,[-Y,r()*Y,0],23);
      }
      for(let j=0;j<2;j++){
        b.box(s*(.391+r()*.094),.007,z+r()*.138,.013+r()*.037,.008,.029+r()*.039,pick([0x8e6443,0x616a43,0x7c7761]),7,[0,r()*2,0]);
      }
    }
  }
  for(let z=-21;z<28;z+=3.54){
    const x=(r()-.5)*.43;
    b.box(x,.005,z,.41,.011,.29,iron);
    for(let i=0;i<9;i++)b.box(x+(i-4)*.043,.012,z,.021,.005,.213,black);
  }
}
export function alley(scene){
  r=random(775);tubes.length=0;
  const lane=group(scene),b=new Batch(lane,mat);
  // Adjacent spans overlap slightly. Hidden end caps cost more triangles
  // than the sheath itself on the thousands of short cable segments.
  shape('laneCable',new T.CylinderGeometry(.5,.5,1.057,6,1,true));
  b.print=new Batch(lane,lettering());
  lines(b);streetLights(b);
  for(let s of [-1,1])for(let pair of [[-24,-15],[-9,-.72],[.72,9],[15,24]])wall(b,s,...pair);
  wells(b);crossovers(b);litter(b);
  b.finish();b.print.finish();return lane;
}
