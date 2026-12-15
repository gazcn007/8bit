import * as T from 'three';
import {Batch,facade,group,random,shape,Y} from './base.js';
import {mat} from './material.js';

// Survey points of individual shopfronts in alley.js. Local u runs along a
// facade, v points out into the lane. Dimensions and offsets are in metres.
const shutters=[
  [-1, 7.25,1.8020,2.0931,0x775544],
  [ 1,3.455,1.0501,2.0966,0x8b5942],
  [-1, 1.73,1.5898,2.1149,0x586363],
  [-1,-2.47,1.8091,2.0934,0x86826b],
  [ 1,-2.125,1.1537,2.1162,0x7b7465],
  [-1,-5.08,1.8110,2.2186,0x446560]
];
const oxide=0x7a4226,wire=0x171a18,steel=0x635f50,zinc=0x969986;
const {sin,cos,PI}=Math;

// The printed surfaces use the existing city program and lighting.
// Each sheet occupies eight vertically adjacent atlas tiles. The last column
// holds small prints. Streaks are continuous across the rolled metal joints.
function paintwork(){
  const next=random(59428),w=320,h=1024,canvas=document.createElement('canvas');
  canvas.width=4*w;canvas.height=2*h;
  const c=canvas.getContext('2d',{willReadFrequently:true});
  const rect=(x,y,W,H,color)=>{c.fillStyle=color;c.fillRect(x,y,W,H)};
  function text(x,y,t,size,width,color){
    c.font='bold '+size+'px "KaiTi","Microsoft JhengHei","Microsoft YaHei",sans-serif';
    c.textAlign='center';c.textBaseline='middle';c.fillStyle=color;c.fillText(t,x,y,width);
  }
  function panel(x,y,W,H,draw){
    c.save();c.translate(x,y);c.beginPath();c.rect(0,0,W,H);c.clip();draw();c.restore();
  }
  const field=Float32Array.from({length:128*128},next);
  function noise(x,y){
    const i=x|0,j=y|0,u=x-i,v=y-j,t=i&127,s=(i+1)&127,a=(j&127)*128,b=((j+1)&127)*128;
    return (field[a+t]*(1-u)+field[a+s]*u)*(1-v)+(field[b+t]*(1-u)+field[b+s]*u)*v;
  }
  // Old enamel, oxidized rivets, abrasion at the guides and rising damp.
  shutters.forEach(([side,z,width,top,col],index)=>{
    const ox=index%3*w,oy=(index>2?h:0),image=c.createImageData(w,h),data=image.data;
    const R=col>>16,G=(col>>8)&255,B=col&255;
    const lath=Array.from({length:32},()=>.946+.103*next());
    const patch=5+Math.floor(next()*18);
    lath[patch]=index%2?.79:1.14;
    for(let y=0;y<h;y++){
      const v=y/h,m=y>>5;
      for(let x=0;x<w;x++){
        const p=(x+y*w)*4,u=x/w,d=Math.min(u,1-u);
        const pool=noise(ox*.271+x*.027,oy*.021+y*.01+19*index);
        const streak=noise(x*.32+index*19,y*.005);
        const flake=noise(x*.46,y*.183+index*9);
        const grit=next()-.5,lip=(y+pool*2+sin(13*u+m)*.54)&31;
        const shade=lip<2?.36:lip<5?.66:lip<8?1.18:lip<26?1.045-(lip-8)*.006:.84-(lip-26)*.04;
        const foot=Math.max(0,v-.713+.091*(pool-.5))*1.04;
        const edges=Math.max(0,1-15*d);
        const a=(.67+.217*pool+.14*streak+.105*flake+.125*grit-foot-.36*edges-.31*Math.max(0,1-8*v))*shade*lath[m];
        const b=Math.min(1,Math.max(0,(pool*.22+streak*.33+flake*.45+grit*.19+.24*edges+foot*.58+(lip<4?.081:0)-.788)*8));
        data[p]=(R*(1-b)+132*b)*a;data[p+1]=(G*(1-b)+61*b)*a;
        data[p+2]=(B*(1-b)+28*b)*a;data[p+3]=255;
      }
    }
    c.putImageData(image,ox,oy);
    panel(ox,oy,w,h,()=>{
      // Faded brush marks disappear below later rust and scoring.
      if(index===2||index===4){
        const msg=index===2?'請勿靠閘':'請勿堆物';
        c.save();c.globalAlpha=index===2?.39:.275;
        [...msg].forEach((ch,j)=>text(index===2?93:222,306+j*64+next()*4,ch,63,
          w*.12/width,index===2?'#cec59e':'#4a140c'));
        c.restore();
      }
      for(let j=0;j<32;j++){
        for(let side of [-1,1]){
          const x=side<0?8+next():w-10-next(),y=j*32+12;
          rect(x-1,y-2,4,4,'#d3b48462');rect(x,y-2,2,3,'#18130ecf');
          if(next()>.37)continue;
          const l=26+next()*192;
          const wash=c.createLinearGradient(0,y,0,y+l);
          wash.addColorStop(0,'#481907ac');wash.addColorStop(1,'#49201300');
          rect(x-.4,y,1.6,l,wash);
        }
      }
      for(let j=0;j<132;j++){
        const x=next()*w,y=32*Math.floor(next()*32)+2+next()*7,L=9+next()**4*290;
        const wash=c.createLinearGradient(0,y,0,y+L);
        wash.addColorStop(0,'#55230eb0');wash.addColorStop(.17,'#5c260c5c');wash.addColorStop(1,'#50220a00');
        rect(x,y,.45+next()*1.3,L,wash);rect(x-next()*3,y,1+next()*5,.8+next()*2,'#57240f97');
        if(L>70)rect(x-2,y+3,6,L*.74,'#58270d19');
      }
      for(let j=0;j<2200;j++){
        const x=next()*w,y=next()*h;
        rect(x,y,.3+next()**4*6,.4+next()*1.7,next()<.36?'#cfba8770':'#27190d74');
      }
    });
  });
  function print(i,fn){
    panel(3*w,i*128,w,128,()=>{
      fn();
      for(let j=0;j<520;j++)rect(next()*w,next()*128,next()*4,.7+next(),next()<.84?'#3a230b32':'#efd48f58');
    });
  }
  // A folded local paper, seen edge-on under the post boxes.
  print(0,()=>{
    rect(0,0,w,128,'#bdb397');
    for(let x=8;x<300;x+=15){
      for(let y=32;y<124;y+=5)rect(x,y,6+next()*7,2+next(),'#4b4740');
    }
    rect(172,31,62,46,'#796f59');rect(9,26,304,2,'#39362a');
    text(165,14,'街 坊 消 息',23,246,'#44291c');
    rect(0,73,w,3,'#79684355');rect(0,76,w,1,'#f4dfb6');
    rect(24,78,134,42,'#ad9c80');text(94,97,'頂讓',25,117,'#7c2e19');
  });
  print(1,()=>{
    rect(0,0,w,128,'#ae875a');rect(13,0,4,128,'#722616');rect(0,7,w,3,'#722616');
    text(158,38,'水喉工程',43,253,'#6c2117');rect(35,61,251,2,'#722616');
    text(146,83,'專修水掣　代客通渠',24,220,'#392b21');
  });
  print(2,()=>{
    rect(0,0,w,128,'#bdb68e');rect(0,9,w,4,'#453e2c');
    text(154,36,'租　盤',47,238,'#4e4736');rect(47,61,219,3,'#635338');
    text(163,84,'二樓分租',27,200,'#433e31');
  });
  // Woven plastic. The bands follow the sag and pleats of the empty bag.
  print(3,()=>{
    for(let i=0;i<9;i++)rect(i*36,0,36,128,['#244562','#afaaa0','#8c3930','#beb4a3'][i%4]);
    for(let x=2;x<w;x+=4)rect(x,0,1.3,128,'#1c231b52');
    for(let y=1;y<128;y+=3)rect(0,y,w,.7,'#d8c89956');
    for(let x of [4,311])rect(x,0,5,128,'#171e24aa');
    rect(0,0,w,5,'#222428b2');rect(0,7,w,1,'#f4d7a879');
    rect(0,121,w,6,'#222428a0');
  });
  const board=new T.CanvasTexture(canvas);board.anisotropy=4;
  const uniforms=Object.assign(Object.create(mat.uniforms),{board:{value:board}});
  return new T.ShaderMaterial({uniforms,vertexShader:mat.vertexShader,fragmentShader:mat.fragmentShader});
}

// Parametric sheet going from the upper-left corner to the lower-right.
// The supplied UV can differ from the grid spacing along folded edges.
function sheet(name,nx,ny,point,reverse=false){
  const xyz=[],uv=[],index=[];
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
    const u=i/nx,t=j/ny,[x,y,z,U=u,V=1-t]=point(u,t,i,j);
    xyz.push(x,y,z);uv.push(U,V);
    if(i<nx&&j<ny){
      const p=i+j*(nx+1),q=p+nx+1;
      if(reverse)index.push(p,p+1,q,q,p+1,q+1);
      else index.push(p,q,p+1,q,q+1,p+1);
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(index);g.computeVertexNormals();shape(name,g);
}
function makeShapes(){
  shape('serviceLead',new T.CylinderGeometry(.5,.5,1.069,6,1,true));
  // Fit the raised lips between the existing metal and its taped notices.
  const folds=[[0,0],[.091,.0004],[.19,.00225],[.69,.0028],[.91,.0018]];
  sheet('pressedSteel',6,20,(u,t,i,j)=>{
    const [fraction,rise]=folds[j%5],a=(Math.floor(j/5)+fraction)/4;
    return [(u-.5)*1.4,(.5-a)*.25,rise*(.88+.12*sin(u*10+j)),u,1-a];
  });
  const next=random(721),end=Array.from({length:29},(_,i)=>.22+.56*(i/28)+.13*sin(i*.51)+next()*.15);
  sheet('tornSlip',28,6,(u,t,i)=>{
    const a=t*end[i];
    return [u-.5,-a,.002+.014*t**4*(.5+.5*sin(u*6))+.003*t**3*sin(18*u),u,1-a];
  });
  sheet('newspaper',16,12,(u,t)=>{
    const b=.027*sin(6*u+.4)*(.85-.35*t);
    return [(u-.5)*.236,(.5-t)*.289+b*.34,.012*sin(5*u)+.027*(1-t)+.006*sin(10*u+5*t)];
  });
}

function path(a,list,dia,col,k=0){
  for(let i=1;i<list.length;i++)a.rod(list[i-1],list[i],dia,col,k,'serviceLead');
}
function curve(a,list,dia,col,n=21){
  const spline=new T.CatmullRomCurve3(list.map(p=>new T.Vector3(...p)));
  path(a,spline.getPoints(n).map(p=>p.toArray()),dia,col);
}

function rollerWear(at){
  shutters.forEach(([s,z,w,h],i)=>{
    const a=at(s,z),step=(h-.092)/8;
    for(let j=0;j<8;j++)a.print('pressedSteel',0,h-(j+.5)*step,.0901,(w-.032)/1.4,step/.25,1,
      (i%3)+(i>2?32:0)+4*j);
  });
  // Torn top edges remain behind two small strips of old yellow tape.
  for(let [s,z,u,y,w,h,angle,slot] of [
    [1,3.455,-.283,1.385,.193,.156,-.078,7],[-1,-2.47,-.377,1.378,.149,.121,.082,11],
    [-1,7.25,-.449,1.679,.196,.151,.028,11]
  ]){
    const a=at(s,z);
    a.print('tornSlip',u,y,.0932,w,h,1,slot,angle);
    for(let side of [-1,1])a.box(u+side*w*.36,y+side*w*.36*angle,.097,.043,.017,.003,
      0xb2996a,7,[0,0,angle+.27*side]);
  }
  // One patched guide and a replacement strike plate on the opposite side.
  for(let [s,z,u,y,H] of [[-1,1.73,-.792,.431,.393],[1,-2.125,.574,.873,.252],[-1,-2.47,-.904,.287,.342]]){
    const a=at(s,z);
    a.box(u,y,.152,.057,H,.012,steel,0,[0,0,-.012]);
    for(let j of [-1,1]){
      a.tube(u,y+j*(H*.5-.028),.161,.019,.009,.019,oxide,0,[Y,0,0]);
      a.box(u,y+j*(H*.5-.028),.167,.011,.003,.002,wire,0,[0,0,j*.49]);
    }
  }
}

function mail(at){
  // A bent rain hood just inside the first light well. The returns have
  // unequal lengths and only the right-hand bracket still has its gusset.
  const porch=at(-1,8.498,true);
  porch.box(0,1.628,.151,.422,.016,.294,0x646f61,0,[.148,0,-.036]);
  porch.box(0,1.587,.294,.424,.043,.013,oxide,0,[.04,0,-.036]);
  porch.box(0,1.573,.302,.428,.008,.007,zinc,16,[0,0,-.036]);
  for(let side of [-1,1]){
    const u=side*.18;
    porch.box(u,1.57,.054,.028,.179,.044,steel);
    porch.rod([u,1.524,.061],[u,1.606,.258],.012,oxide,0,'box');
    porch.tube(u,1.607,.08,.018,.014,.018,zinc,0,[Y,0,0]);
  }
  porch.box(.179,1.604,.151,.023,.029,.213,steel,0,[.13,0,0]);

  // Newspapers are collected in a wire rack under the shared mailboxes.
  // Two sheets overlap at different angles, supported by the lower return.
  const a=at(-1,-1.222,true);
  a.box(0,.568,.043,.274,.389,.042,0x503622,7);
  for(let side of [-1,1]){
    const u=side*.13;
    a.box(u,.543,.068,.021,.348,.019,steel);
    a.tube(u,.683,.081,.016,.009,.016,oxide,0,[Y,0,0]);
    path(a,[[u,.43,.07],[u,.43,.211],[u,.591,.23],[u,.628,.077]],.009,steel);
  }
  for(let j=0;j<6;j++){
    const u=-.103+j*.041;
    path(a,[[u,.43,.072],[u,.43,.211],[u,.593,.23]],.0055,steel);
  }
  for(let [y,v] of [[.43,.211],[.591,.23]])a.rod([-.134,y,v],[.134,y,v],.009,zinc);
  a.box(.002,.559,.117,.227,.257,.078,0x907f60,7,[.025,0,-.028]);
  a.print('newspaper',-.002,.604,.165,.91,1.07,1,3,-.071);
  a.print('newspaper',-.003,.579,.183,.98,1,1,3,.043);
  // Taped-over labels, an old latch and a folded corner in just one stack.
  a.box(-.035,1.427,.212,.112,.014,.007,0x111515);
  a.box(-.044,1.406,.234,.132,.068,.004,0xa69979,7,[.51,.085,.094]);
  a.box(-.063,1.402,.24,.008,.066,.007,0x80422a,7,[.51,.085,.094]);
  a.box(.104,.871,.206,.051,.091,.011,0x6f402c,0,[0,0,.068]);
  for(let j of [-1,1])a.tube(.104,.871+j*.028,.214,.014,.009,.014,zinc,0,[Y,0,0]);
  const c=at(1,-5.301,true);
  c.box(-.003,1.734,.094,.35,.026,.174,0x544e34,7,[-.038,0,.033]);
  c.box(-.041,1.777,.104,.226,.053,.149,0x8a7c65,7,[.04,-.098,.08]);
  for(let j=0;j<4;j++)c.box(-.038,1.757+.013*j,.179,.213,.003,.005,0x4e493b,7,[0,-.098,.08]);
  c.box(-.067,1.779,.102,.013,.061,.165,0x785335,7,[.04,-.098,.04]);
}

function wiring(at){
  // A loop of spare insulated flex hanging off a saddle above the meter.
  const a=at(1,-1.161,true),turns=[];
  a.box(-.018,2.072,.093,.148,.061,.043,0x584636,7);
  a.rod([-.031,2.072,.103],[-.031,2.072,.193],.02,steel);
  a.tube(-.031,2.08,.191,.018,.043,.018,oxide);
  for(let j=0;j<=60;j++){
    const t=j*PI/10;
    turns.push([-.031+.092*sin(t)+.005*sin(t*1.34),1.954+.131*cos(t)-.004*sin(t*.64),
      .126+.00083*j+.007*sin(t+.6)]);
  }
  path(a,turns,.0105,wire);
  curve(a,[[.026,2.21,.119],[.065,2.147,.16],[.039,2.078,.137],turns[0]],.0105,wire,10);
  curve(a,[turns[60],[-.106,2.036,.183],[-.147,1.89,.158],[-.137,1.72,.141]],.0105,wire,15);
  a.box(.054,1.916,.153,.022,.019,.069,0x9c693e,7,[.03,0,.27]);
  // Leads snake past the shutter boxes and are pinned to the wall by
  // ceramic cleats. They pass behind the illuminated projecting signs.
  for(let [s,z,end,startY,sag] of [[-1,2.978,1.283,2.283,.087],[1,-1.161,-2.989,2.338,.102],[-1,-6.742,-7.946,2.351,.111]]){
    const d=at(s,z),u=(end-z)*s;
    const anchors=[[0,startY,.116],[u*.17,2.366,.112],[u*.42,2.372,.1],[u*.87,2.357,.121],[u,2.43,.108]];
    for(let [x,y,v] of anchors.slice(1)){
      d.box(x,y,.052,.047,.068,.084,0x685642,7);
      d.tube(x,y,v,.034,.063,.034,0xafa688,0,[Y,0,0]);
      d.tube(x,y,v+.033,.021,.012,.021,oxide,0,[Y,0,0]);
    }
    for(let j=0;j<2;j++){
      const line=[];
      for(let i=1;i<anchors.length;i++){
        const p=anchors[i-1],q=anchors[i],drop=sag*(.35+Math.abs(p[0]-q[0]))*(1+j*.24);
        for(let n=0;n<9;n++){
          const t=n/9,b=4*t*(1-t);
          line.push([p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1])-b*drop+j*.014,p[2]+t*(q[2]-p[2])+.019*b+j*.022]);
        }
      }
      const [x,y,v]=anchors[4];line.push([x,y+j*.014,v+j*.022],[x,2.48,.067]);
      path(d,line,j?.009:.014,j?0x493624:wire);
    }
  }
  // A repair in a pale drainpipe, secured with two oxidized jubilee clips.
  for(let [s,z,d,y,L] of [[-1,3.353,.1195,2.018,.193],[1,-.847,.0832,1.327,.151],[-1,-3.607,.1151,.527,.136]]){
    const p=at(s,z),v=.042+d*.54;
    p.tube(0,y,v,d+.01,L,d+.01,0x313932,7);
    for(let side of [-1,1]){
      const h=y+side*(L/2-.022);
      p.tube(0,h,v,d+.019,.014,d+.019,side===1?zinc:oxide);
      p.box(.023*side,h,v+d*.501,.04,.019,.019,steel,0,[0,.32*side,-.04]);
      p.rod([.023*side-.016,h,v+.009+d*.5],[.023*side+.016,h,v+.009+d*.5],.009,zinc,16);
    }
    p.tube(0,y-.017,v,d+.013,.033,d+.013,0x48433b,7,[.035,0,-.151]);
  }
}

function umbrella(at){
  // The crook sits over a pin on the last window bar. Asymmetric ribs and
  // the cinched strap give the closed canopy a different outline per side.
  const a=at(-1,4.64),u=.503,v=.196;
  a.rod([.563,1.613,.123],[.563,1.613,.218],.021,steel);
  a.tube(.563,1.621,.218,.018,.033,.018,oxide);
  const hook=[[u,1.438,v]];
  for(let j=0;j<=16;j++)hook.push([u+.059*(1-cos(j*PI/16)),1.576+.059*sin(j*PI/16),v]);
  hook.push([u+.118,1.549,v]);
  path(a,hook,.021,0x824321);
  a.tube(u,1.447,v,.024,.029,.024,0xb09363,16);
  a.tube(u,1.383,v,.012,.106,.012,zinc,16);
  const hem=[.0,.026,.116,.186,.215,.24,.393,.543,.602],radii=[.057,.061,.049,.036,.034,.039,.032,.018,.011];
  const point=(i,j)=>{
    const phi=i*2*PI/48+j*.088;
    const r=radii[j]*(.93+.155*cos(i*PI/3)+.103*sin(phi*3+.3)+.04*cos(phi*5+j));
    return [r*sin(phi)-.0025*j,-hem[j]-(j===0?.016*(1-cos(i*PI/3))+.008*sin(3*phi):0),r*cos(phi)];
  };
  sheet('closedUmbrella',48,8,(_u,_t,i,j)=>point(i,j));
  a.part('closedUmbrella',u,1.349,v,1,1,1,0x68272a,7);
  a.tube(u,1.345,v,.089,.016,.089,0x2c1717,7);
  const hemline=[];
  for(let i=0;i<=48;i++){
    const [x,y,z]=point(i,0);
    hemline.push([x+u,1.349+y,z+v]);
    if(i%6===0)a.tube(u+x,1.351+y,v+z,.006,.023,.006,0xbb996a);
  }
  path(a,hemline,.0038,0xc78e69,7);
  a.tube(u-.01,1.146,v,.077,.034,.077,0x371b1c);
  a.tube(u-.013,1.145,v+.039,.012,.006,.012,0xb49255,16,[Y,0,0]);
  a.tube(u-.02,.741,v,.027,.031,.027,0x2c2925);
  a.tube(u-.02,.684,v,.009,.089,.009,0x9b926f,16);
}

function carryBag(at){
  // Empty red-white-blue market bag on a door lever. The mouth wrinkles
  // inwards, the two sides close into a stitched gusset at the bottom.
  const a=at(1,-4.045),x=.402,y=.879,v=.192;
  for(let side of [-1,1]){
    const name=side<0?'bagReverse':'bagFace';
    sheet(name,24,13,(u,t)=>{
      const b=sin(PI*u),wave=sin(18*u+2*t)+.41*cos(42*u+t);
      const w=.308+.027*sin(PI*t)-.043*(1-t)**3;
      const fold=(.023+.019*sin(PI*t)+.011*wave)*b*(.48+.52*sin(PI*t));
      return [(u-.5)*w-.017*t,-.294*t-.024*b*(1-t)+.015*(u-.5)+.007*sin(17*u+t),.031*t+side*fold];
    },side<0);
    a.print(name,x,y,v,1,1,1,15);
    for(let d of [-1,1]){
      const start=[x+.08*d,y-.012,v+side*.013];
      curve(a,[start,[x+.059*d,.979,.182+side*.012],[x+.026*d,1.059,.157+side*.009],
        [x+.01*d,1.108,.146+side*.008],[x,1.11,.146+side*.008]],.011,0x303f4b,10);
    }
  }
  const mouth=[];
  for(let i=0;i<=24;i++){
    const u=i/24,b=sin(PI*u);
    mouth.push([x+(u-.5)*.265,y-.024*b+.015*(u-.5)+.007*sin(17*u),v+.011*b]);
  }
  path(a,mouth,.006,0x454a48);
  a.box(x-.016,y-.293,v+.031,.307,.009,.014,0x43454a,7,[0,0,.047]);
}

function wellies(at){
  // A pair of rubber boots drying on the kerb. The shafts are hollow and
  // the toe and heel are shaped separately below the ankle.
  const a=at(-1,-1.222);
  const sections=[
    [.186,.039,.046,0],[.249,.044,.052,0],[.249,.051,.059,0],
    [.23,.051,.059,0],[.16,.048,.054,0],[.117,.042,.049,.002],
    [.108,.045,.055,.006],[.096,.044,.061,.013],[.081,.046,.077,.024],
    [.066,.048,.106,.048],[.047,.048,.119,.06],[.018,.048,.122,.061]
  ];
  sheet('gumBoot',24,sections.length-1,(u,t,i,j)=>{
    const [y,w,l,shift]=sections[j],angle=u*2*PI;
    const toe=Math.max(0,cos(angle));
    return [w*sin(angle)*(1+.139*toe),y-(j>6&&j<11?.008*toe:0),cos(angle)*l+shift];
  });
  for(let s of [-1,1]){
    const u=s*.068,v=s>0?.153:.142;
    a.part('gumBoot',u,.069,v,1,1,1,0x334b40);
    a.tube(u,.079,v+.061,.106,.02,.248,0x71452e);
    a.tube(u,.093,v+.061,.102,.011,.244,0x93704d,7);
    a.tube(u,.277,v,.086,.004,.097,0x0d1112);
    // Open collar. A short strip is stitched to the rear as a pull loop.
    a.box(u,.307,v-.059,.024,.049,.007,0x463428,7,[.13,0,s*.04]);
  }
}

export function streetWear(parent){
  const lane=group(parent),b=new Batch(lane,mat),labels=new Batch(lane,paintwork());
  lane.name='Street wear';
  makeShapes();
  function at(s,z,tilted=false){
    const yaw=-s*(Y-(tilted?.17:0)),a=facade(b,s*(tilted?.744:.75),z,yaw);
    a.part=(name,u,y,v,w,h,d,color,k=0)=>b.add(name,...a.pt(u,y,v),w,h,d,color,k,yaw);
    a.print=(name,u,y,v,w,h,d,slot,angle=0)=>labels.add(name,...a.pt(u,y,v),w,h,d,0xffffff,18,[0,yaw,angle],slot);
    return a;
  }
  rollerWear(at);mail(at);wiring(at);umbrella(at);carryBag(at);wellies(at);
  b.finish();labels.finish();return lane;
}
