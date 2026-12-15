import * as T from 'three';
import {shape,Batch,facade,random,Y} from './base.js';
import {mat,uniformsGLSL} from './material.js';
let r;
const pick=a=>a[Math.floor(r()*a.length)];
const tin=0xc6bfb0,iron=0x2c352e,wood=0x9e5f2e,red=0xaa2819,cream=0xffe6ae;
export const steamOutlets=[];
const black=0x10161a;
const lathe=(name,profile,steps=32)=>shape(name,new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),steps));

// Small prints need to bend with the crockery and the folds of the fabric.
// One local atlas, drawn once, under the same shop lamps as the rest of the set.
function printedMaterial(){
  const canvas=document.createElement('canvas'),s=384,rng=random(8739);
  canvas.width=4*s;canvas.height=2*s;
  const c=canvas.getContext('2d',{willReadFrequently:true}),redInk='#8a2619',cobalt='#164163',leaf='#315c38';
  const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
  const oval=(x,y,w,h,tilt,color)=>{
    c.beginPath();c.ellipse(x,y,w,h,tilt,0,Math.PI*2);c.fillStyle=color;c.fill();
  };
  const line=(color,w,...pts)=>{
    c.beginPath();c.moveTo(pts[0],pts[1]);
    for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);
    c.strokeStyle=color;c.lineWidth=w;c.stroke();
  };
  const glyph=(text,x,y,h,col)=>{
    c.font='bold '+h+'px "KaiTi","Microsoft JhengHei","Microsoft YaHei",sans-serif';
    c.textAlign='center';c.textBaseline='middle';c.fillStyle=col;c.fillText(text,x,y);
  };
  const tile=(i,w,h,bg,paint)=>{
    c.save();c.translate(i%4*s,Math.floor(i/4)*s);c.scale(s/w,s/h);
    c.beginPath();c.rect(0,0,w,h);c.clip();rect(0,0,w,h,bg);
    paint();
    for(let j=0;j<980;j++)rect(rng()*w,rng()*h,w*(.002+rng()*.006),h*(.003+rng()**5*.041),'rgba(46,18,4,'+rng()*.19+')');
    c.restore();
  };
  // The outside of each bowl unwraps to a long strip. Paint the rooster
  // twice around it, with uneven black brush strokes and a vermilion comb.
  tile(0,1000,126,'#fff4dc',()=>{
    rect(0,3,1000,4,'#5d4236');rect(0,12,1000,2,'#ac7245');
    rect(0,98,1000,28,'#d3c1a2');rect(0,108,1000,4,'#5b6053');
    for(const x of [0,500,1000]){
      c.save();c.translate(x,0);
      for(let n=0;n<2;n++)line('#62401f',4,2+n*17,70,6+n*16,88,18+n*17,87);
      for(let i=0;i<5;i++){
        const y=17+i*7;
        c.beginPath();c.moveTo(-9,60);c.bezierCurveTo(-50,y-12,-67,y,-89-i*3,71+i*3);
        c.lineWidth=7-i*.7;c.strokeStyle=i%2?'#15352a':'#241b19';c.stroke();
      }
      oval(0,60,41,21,-.14,'#251917');oval(32,51,18,27,.29,'#a12210');
      oval(44,33,14,12,.2,'#c43514');
      for(let i=0;i<3;i++)oval(33+i*8,i===1?18:21,6,6,0,redInk);
      line('#be8431',4,53,33,70,35,54,37);
      oval(46,31,3,3,0,'#15110d');oval(51,46,5,8,0,redInk);
      for(let j=0;j<4;j++)oval(-7+j*4,50+j*5,24-j*2,3,-.36,'#946334');
      line('#32634d',4,103,86,146,63,184,24);
      for(let j=0;j<5;j++)oval(131+j*13,59-j*5,23,7,j%2?-.12:1.08,leaf);
      c.restore();
    }
  });
  tile(1,820,112,'#e9efe1',()=>{
    for(const y of [4,12,63,69,98])rect(0,y,820,y===12?6:3,cobalt);
    for(let j=0;j<18;j++){
      const x=46*j;
      for(let i=0;i<5;i++){
        let a=i*1.257;
        oval(x+Math.cos(a)*11,41+Math.sin(a)*11,8,4,a,cobalt);
      }
      oval(x+23,42,3,4,0,cobalt);
    }
  });
  tile(2,240,424,'#ddcca3',()=>{
    for(const x of [13,20,29,206,212,224])rect(x,0,x===20||x===212?5:2,424,'#47685f');
    for(const y of [52,62,79,328,337,350,366,379,406]){
      rect(0,y,240,y===350||y===62?11:3,y===350||y===62?'#993728':'#6a5140');
    }
    for(let x=0;x<240;x+=4)rect(x,0,1.4,424,'#3e33252b');
    for(let y=0;y<424;y+=3)rect(0,y,240,1.5,'#fffcd02e');
    for(let j=0;j<54;j++)oval(49+rng()*164,140+rng()*270,11*rng(),24*rng(),rng(), '#74421017');
  });
  // The lower copy is still on the spring clip by the serving hatch.
  tile(3,216,314,'#f6deac',()=>{
    glyph('成 記 粥 麵',108,39,28,redInk);
    glyph('No. 03748',138,68,17,redInk);
    for(let i=0;i<8;i++)rect(9,85+i*29,198,1.7,'#b46142');
    for(const x of [9,42,149,205])rect(x,85,1.5,205,'#b46142');
    for(const [i,text,val] of [[0,'雲吞麵','7'],[1,'油條','2'],[3,'白粥','3']]){
      c.save();c.translate(3,100+i*29);c.rotate(-.05);
      glyph('一',23,0,22,'#152443');glyph(text,91,2,25,'#172958');glyph(val,165,3,25,cobalt);
      c.restore();
    }
    line(cobalt,3,146,221,194,211);glyph('12',178,242,31,cobalt);
    line(cobalt,3,54,273,86,222,68,259,117,234,96,262,153,246);
  });
  tile(4,300,260,'#a32616',()=>{
    rect(10,12,280,234,'#d3903d');rect(15,17,270,224,'#6d150e');
    oval(150,132,129,83,0,'#ecd38a');
    glyph('上 等',150,33,24,'#ffdd83');glyph('豉油',150,130,96,'#4d2112');glyph('香 港  製 造',150,229,19,'#e3c064');
    for(let j=0;j<42;j++)rect(rng()*300,rng()*247,2,8+17*rng(),'#c6875b55');
  });
  tile(5,640,210,'#912618',()=>{
    for(let i of [8,18,177,191])rect(0,i,640,4,'#dfb66d');
    for(let x of [0,160,320,480,640]){
      oval(x,97,67,66,0,'#dab670');oval(x,97,60,59,0,'#982115');
      glyph(x%320?'壽':'囍',x,102,87,'#ecc779');
    }
  });
  tile(6,230,304,'#9a3722',()=>{
    rect(0,19,230,9,'#e3b96f');rect(0,262,230,13,'#edb94f');
    oval(82,135,143,107,-.29,'#e7be67');
    glyph('南洋',112,90,38,'#793318');glyph('花生',115,158,77,'#702118');
    glyph('香 脆 可 口',115,243,21,'#fce19c');
  });
  tile(7,284,234,'#356754',()=>{
    rect(0,22,284,153,'#ecd692');glyph('金菠蘿',108,92,55,'#af3115');
    glyph('PINEAPPLE',99,144,21,'#1b493d');
    oval(230,110,34,48,-.34,'#dc8115');
    for(let j=-1;j<=1;j++)oval(212+j*16,52,8,25,-.36+j*.51,leaf);
    glyph('糖 水 罐 頭',144,201,27,'#e5c797');
  });
  const atlas=new T.CanvasTexture(canvas);atlas.anisotropy=4;
  // The irradiance volume and shadow maps are bound later by the scene.
  const uniforms=Object.create(mat.uniforms);uniforms.shopPrint={value:atlas};
  return new T.ShaderMaterial({
    uniforms,vertexShader:mat.vertexShader,
    defines:{SHOP_PRINT:1},fragmentShader:mat.fragmentShader
  });
}

// These two emitters share the scene clock.
// Bending the display in 3D keeps the reflections and bezel in register off axis.
function emitters(group){
  const display=new T.PlaneGeometry(1,1,24,16),p=display.attributes.position;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i);
    p.setXYZ(i,x*(1-.19*y*y),y*(1-.21*x*x),.024-.069*x*x-.063*y*y);
  }
  display.computeVertexNormals();
  shape('crtGlass',display);
  const flame=new T.ConeGeometry(.5,1,7,4,true);
  const vertices=flame.attributes.position;
  for(let i=0;i<vertices.count;i++){
    const q=vertices.getY(i)+.5,f=.8+.54*Math.sin(q*Math.PI);
    vertices.setXYZ(i,vertices.getX(i)*f+.18*q*q,q-.5,vertices.getZ(i)*f);
  }
  shape('jetFlame',flame);
  return new Batch(group,new T.ShaderMaterial({
    uniforms:mat.uniforms,transparent:true,depthWrite:false,
    defines:{SHOP_FLAME:1},vertexShader:mat.vertexShader,
    fragmentShader:uniformsGLSL+`
      varying vec4 pigment;
      varying vec3 P,N;
      varying vec2 U;
      varying float seed;
      uniform sampler2D grit;
      void main(){
        vec3 c;float alpha=1.;
        if(pigment.a==12.){
          vec2 st=U*2.-1.;
          float rim=1.-smoothstep(.84,1.02,max(abs(st.x)+.16*pow(st.y*st.y,3.),abs(st.y)+.18*pow(st.x*st.x,3.)));
          float roll=fract(.5*st.y+.21*time);
          vec2 q=U+vec2(.007*sin(time*19.+st.y*11.),0.);
          float v=texture2D(grit,vec2(q.x*.45,q.y*1.4+.021*time)).r;
          float snow=texture2D(grit,q*.63+vec2(floor(time*22.)*.153,0.)).g;
          float sync=.88+.14*sin(time*23.)+.17*sin(6.*time+.3)+.084*sin(time*77.);
          float signal=(.18+v*.63+snow*.18)*sync*(.87+.13*sin(q.y*334.))*(1.-.53*exp(-abs(roll-.7)*19.));
          c=vec3(.127,.591,1.29)*signal*rim;
          vec3 reflected=reflect(normalize(P-cameraPosition),normalize(N));
          float bar=1.-smoothstep(.014,.064,abs(reflected.y-.174-.035*reflected.x));
          c+=vec3(.165,.145,.092)*bar*(1.-smoothstep(.57,.82,U.x))+vec3(.012,.024,.034);
        }else{
          float heat=.94+.14*sin(seed+time*21.)+.1*sin(time*34.+seed*4.);
          float core=smoothstep(.0,.41,U.y)*(1.-smoothstep(.46,1.1,U.y));
          c=mix(vec3(.041,.144,.412),vec3(.19,.85,1.74),core)*heat;
          alpha=.78*(.25+.75*core)*smoothstep(.0,.137,U.y);
        }
        gl_FragColor=vec4(c,alpha);
      }`
  }));
}
// Tight occlusion at the feet of small props, inside the broader lamp shadow.
function counterShadows(a,group){
  const contact=new Batch(group,new T.ShaderMaterial({
    uniforms:mat.uniforms,transparent:true,depthWrite:false,vertexShader:mat.vertexShader,
    fragmentShader:uniformsGLSL+`
      varying vec2 U;
      varying float seed;
      void main(){
        float d=length(U*2.-1.);
        float alpha=(1.-smoothstep(.22,.98,d))*seed;
        gl_FragColor=vec4(.009,.009,.006,alpha);
      }`
  }));
  const shadow=(x,z,w,d,gain=.65)=>contact.plane(...a.pt(x,1.0895,z),w,d,0x000000,0,[-Y,Y,0],gain);
  shadow(-1.53,-.162,.99,.78);
  shadow(-.218,-.1,.96,.73);
  for(const [x,z,w,d] of [
    [.377,.086,.31,.246],[.373,-.16,.264,.236],[.745,-.05,.231,.216],
    [-.807,.049,.164,.17],[-.682,-.075,.14,.139],[-.661,.14,.178,.159],
    [1.637,.127,.201,.194],[2.274,.077,.193,.189]
  ])shadow(x,z,w,d,.818);
  for(const x of [1.383,1.976,2.572])shadow(x,-.051,.621,.55);
  contact.finish();
}
function television(a,lights,x){
  const cx=x+.47;
  for(const u of [-.29,.29])a.box(cx+u,1.101,-.122,.074,.028,.287,black);
  a.box(cx,1.373,-.251,.742,.524,.504,0x64391e,7);
  a.box(cx,1.373,.004,.712,.493,.047,0x242526);
  a.box(cx-.066,1.373,.032,.543,.429,.021,0x54504a,16);
  a.box(cx-.066,1.373,.046,.529,.414,.019,black);
  lights.add('crtGlass',...a.pt(cx-.066,1.373,.063),.51,.396,1,0xffffff,12,Y);
  a.box(cx+.276,1.374,.031,.12,.444,.016,0x101319);
  for(let j=0;j<2;j++){
    const u=cx+.277,h=1.51-j*.112;
    a.rod([u,h,.039],[u,h,.045],.084,0x858278,16,'round');
    a.rod([u,h,.045],[u,h,.074],.071,0x07080b,0,'round');
    a.rod([u,h,.074],[u,h,.076],.052,0x232120,0,'round');
    const angle=j?-.77:.49;
    a.rod([u,h,.078],[u+Math.sin(angle)*.029,h+Math.cos(angle)*.029,.078],.005,cream);
    for(let k=-3;k<=3;k++){
      const w=k*.48;
      a.rod([u+.046*Math.sin(w),h+.046*Math.cos(w),.041],[u+.051*Math.sin(w),h+.051*Math.cos(w),.041],.0028,tin);
    }
  }
  for(let k=0;k<9;k++)a.box(cx+.275,1.187+k*.012,.043,.094,.004,.011,0x46443d);
  a.box(cx+.264,1.318,.042,.061,.018,.015,black);
  a.box(cx+.312,1.318,.045,.009,.009,.01,0xf5210d,14,0,.87);
  a.box(cx+.028,1.642,-.24,.097,.023,.065,black);
  for(let s of [-1,1]){
    a.rod([cx+.027,1.645,-.24],[cx+.027+s*.165,1.823,-.278],.011,iron);
    a.rod([cx+.027+s*.165,1.823,-.278],[cx+.027+s*.318,1.988,-.313],.006,tin,16);
  }
}

function cooker(a,b,lights){
  const u=-.218,v=-.087;
  a.box(u,1.107,v,.67,.037,.55,black);
  a.box(u,1.148,v,.709,.076,.59,0x7f7660,16);
  a.box(u,1.183,v,.716,.012,.593,0x4f5350,16);
  a.box(u,1.145,.212,.686,.065,.012,0x343939);
  for(let j=0;j<8;j++)a.box(u-.289+.021*j,1.144,.22,.009,.035,.006,0x0c0b0a);
  a.rod([u+.135,1.145,.215],[u+.135,1.145,.223],.073,tin,16,'round');
  a.rod([u+.135,1.145,.223],[u+.135,1.145,.24],.063,black,0,'round');
  a.box(u+.135,1.145,.245,.018,.057,.013,0x2a2726,0,[0,0,-.55]);
  a.box(u+.147,1.164,.252,.009,.009,.003,cream);
  a.tube(u,1.192,v,.358,.021,.358,black);
  for(let j=0;j<50;j++){
    const t=j*2*Math.PI/50,rx=Math.cos(t),rz=Math.sin(t);
    if(j%10===0){
      a.rod([u+.164*rx,1.204,v+.164*rz],[u+.287*rx,1.204,v+.287*rz],.025,black);
      a.box(u+.272*rx,1.218,v+.272*rz,.036,.06,.021,black,0,-t);
      continue;
    }
    const h=.025+r()*.019;
    lights.add('jetFlame',...a.pt(u+.187*rx,1.201+h*.5,v+.187*rz),.028,h,.028,0xffffff,3,[.32*rx,0,.32*rz],r()*15);
  }
  lathe('stockPot',[[0,0],[.264,0],[.282,.004],[.292,.014],[.296,.031],[.296,.246],[.304,.255],[.306,.262],[.302,.267],[.297,.268],[.291,.264],[.287,.254],[.288,.03],[.278,.019],[0,.019]],48);
  b.add('stockPot',...a.pt(u,1.247,v),1,1,1,0xc4bfb3,16);
  b.add('round',...a.pt(u,1.495,v),.572,.004,.572,0x6a421e);
  for(const s of [-1,1]){
    const x=u+s*.294;
    for(const j of [-1,1]){
      a.box(x+s*.052,1.44,v+j*.068,.13,.023,.017,tin,16);
      a.box(x,1.44,v+j*.068,.023,.052,.031,0x9b8775,16);
    }
    a.rod([x+s*.115,1.44,v-.079],[x+s*.115,1.44,v+.079],.035,black,0,'round');
  }
  a.rod([-.225,1.495,-.141],[-.493,1.814,-.185],.021,tin,16);
  a.rod([-.473,1.79,-.18],[-.571,1.905,-.197],.031,wood,7);
  steamOutlets.push(a.pt(-.204,1.504,-.155));
}
// The counter is 1.088 m above the floor. In local coordinates +v faces the street.
function crockery(){
  const profile=[[0,0],[.041,0],[.044,.004],[.044,.012],[.061,.019],[.076,.029],
    [.092,.045],[.103,.061],[.111,.077],[.114,.082],[.111,.086],[.107,.083],
    [.102,.071],[.086,.049],[.067,.033],[.047,.024],[0,.023]];
  const g=new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),32,-Math.PI);
  const {uv}=g.attributes;
  for(let i=0;i<uv.count;i++){
    const j=i%profile.length;
    uv.setY(i,j>10?.958:profile[j][1]/.086);
  }
  shape('soupBowl',g);
  lathe('soupSpoon',[[0,0],[.014,.001],[.023,.009],[.028,.019],[.027,.022],[.023,.021],[.019,.014],[.012,.008],[0,.006]],16);
}

function sauceSet(a,b){
  // One returnable bottle, a vinegar cruet and a squat pot of chilli oil.
  lathe('darkSoy',[[0,0],[.034,0],[.042,.005],[.043,.013],[.042,.023],[.042,.145],
    [.043,.154],[.042,.163],[.037,.175],[.024,.186],[.016,.204],[.015,.258],
    [.019,.261],[.019,.269],[.015,.273],[0,.273]],24);
  shape('sauceLabel',new T.CylinderGeometry(.0429,.0429,.089,20,1,true,-1.22,2.44));
  const x=-.807,z=.049;
  b.add('darkSoy',...a.pt(x,1.089,z),1,1,1,0x361505,16);
  b.add('sauceLabel',...a.pt(x,1.172,z),1,1,1,0xf7e7cc,30,[0,Y-.54,.022],4);
  b.add('round',...a.pt(x,1.342,z),.033,.011,.033,0xba9b55);
  a.tube(x,1.363,z,.04,.022,.04,0xa3311c);
  a.tube(x,1.379,z,.023,.015,.023,cream);
  const bx=-.682,bz=-.075;
  b.add('darkSoy',...a.pt(bx,1.089,bz),1.05,.754,1.05,0x683213,16);
  a.tube(bx,1.296,bz,.036,.02,.036,0x6d3016);
  a.rod([bx,1.304,bz],[bx+.025,1.33,bz+.009],.011,tin,16);
  lathe('chilliCrock',[[0,0],[.046,0],[.055,.007],[.064,.027],[.065,.071],[.059,.093],
    [.054,.096],[.058,.103],[.058,.11],[.049,.11],[.048,.093],[.05,.022],[0,.014]],24);
  const cx=-.661,cz=.14;
  b.add('chilliCrock',...a.pt(cx,1.089,cz),1,1,1,0x9c4422);
  b.add('round',...a.pt(cx,1.182,cz),.099,.004,.099,0x581408);
  shape('chilliRim',new T.TorusGeometry(.054,.004,5,24));
  b.add('chilliRim',...a.pt(cx,1.198,cz),1,1,1,0x4d291e,0,[Y,0,0]);
  // Small spoon resting across the lip rather than another identical cap.
  a.rod([cx-.013,1.185,cz+.005],[cx+.055,1.264,cz+.023],.009,tin,16);
  a.rod([cx+.032,1.237,cz+.017],[cx+.065,1.276,cz+.026],.016,0x99401c);
}

function dryingTowel(a,b){
  // A single continuous surface goes from the wet worktop around the rolled
  // metal lip. The two corners hang to different lengths under gravity.
  const cloth=new T.PlaneGeometry(1,1,28,28),p=cloth.attributes.position;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),t=.5-p.getY(i),d=Math.max(0,t-.39)/.61;
    const fold=.009*Math.sin(x*18+2*t)+.006*Math.cos(31*x-1.1*t)+.002*Math.cos(53*x);
    const turn=Math.max(0,Math.min(1,(t-.315)/.075))*Y;
    const lip=.243+.035*Math.sin(turn);
    const v=t<.315?.098+.145*t/.315:lip+fold*d+.009*d*d;
    const height=1.098+.035*(Math.cos(turn)-1)-d*(.196+.077*x+.018*Math.sin(5*x)+.012*Math.sin(18*x));
    p.setXYZ(i,.219+x*(.142+d*.067)-.036*d*d+.008*Math.sin(8*x)*d,
      height+(1-d)*(.001+.335*fold),v);
  }
  cloth.computeVertexNormals();shape('dishcloth',cloth);
  b.add('dishcloth',...a.pt(0,0,0),1,1,1,0xfff4df,30,Y,2);
}

function orderClip(a,b){
  const x=.724;
  for(let j=0;j<3;j++){
    a.box(x+.007*j,.956,.258+.004*j,.125,.187,.004,[0x81482a,0xb7805c,0xeadcb0][j],7,[0,0,.078-j*.061]);
  }
  const slip=new T.PlaneGeometry(.122,.178,8,8),p=slip.attributes.position;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),d=(.089-p.getY(i))/.178;
    p.setZ(i,.004*Math.sin(x*66)*d+.026*d**5*(.78+6*x));
  }
  slip.computeVertexNormals();shape('orderSlip',slip);
  b.add('orderSlip',...a.pt(x+.006,.962,.273),1,1,1,0xfff1e4,30,[0,Y,.05],3);
  a.box(x,1.052,.269,.061,.025,.021,0x322921);
  a.rod([x-.032,1.059,.282],[x+.032,1.059,.282],.009,tin,16);
  for(const u of [-1,1])a.rod([x+u*.025,1.057,.283],[x+u*.012,1.091,.267],.004,tin,16);
  a.rod([x-.012,1.091,.267],[x+.012,1.091,.267],.004,tin,16);
  // A short painted pencil hooked through the same clip.
  a.rod([x-.079,.903,.29],[x-.026,1.056,.286],.013,0x8c2917);
  a.rod([x-.079,.903,.29],[x-.084,.891,.29],.009,0xd0a568);
  a.rod([x-.084,.891,.29],[x-.086,.885,.29],.004,black);
  a.rod([x-.033,1.035,.286],[x-.029,1.046,.286],.014,tin,16);
}

function servingWare(a,b){
  const px=.378,pz=.086;
  // Mismatched bowls, one at the back drying upside down.
  b.add('soupBowl',...a.pt(.378,1.165,-.162),.852,.89,.852,0xddd8c7,30,[Math.PI,Y+.32,0],1);
  b.add('soupBowl',...a.pt(px,1.089,pz),1,1,1,0xeae2ce,30,Y+.03,1);
  b.add('soupBowl',...a.pt(px+.009,1.122,pz-.005),1.031,1.058,1.031,0xfff6ef,30,[.012,Y-.27,-.039],0);
  b.add('soupSpoon',...a.pt(px+.024,1.15,pz+.002),1.67,1.15,1,0xfef4ce,0,[0,Y-.07,.135]);
  a.rod([px+.051,1.169,pz],[px+.113,1.226,pz+.009],.019,0xfdebc0);
  a.rod([px+.111,1.224,pz+.009],[px+.161,1.255,pz+.016],.023,0xeadbb0);
  a.rod([px+.142,1.243,pz+.013],[px+.15,1.248,pz+.015],.0235,0x264f6a);
  const ux=.745,uz=-.054;
  lathe('chopstickJar',[[0,0],[.062,0],[.068,.006],[.069,.151],[.074,.155],[.074,.165],
    [.063,.165],[.061,.026],[0,.02]],24);
  shape('jarPrint',new T.CylinderGeometry(.0698,.0698,.145,24,1,true,-Math.PI,Math.PI*2));
  b.add('chopstickJar',...a.pt(ux,1.089,uz),1,1,1,0x562117);
  b.add('jarPrint',...a.pt(ux,1.17,uz),1,1,1,0xeecaa4,30,Y-.36,5);
  b.add('round',...a.pt(ux,1.217,uz),.122,.003,.122,0x1e140e);
  for(let j=0;j<26;j++){
    const angle=j*2.39996,d=.047*Math.sqrt((j+.5)/26);
    const dx=Math.cos(angle)*d,dz=Math.sin(angle)*d;
    const p=[ux+dx*.6,1.199,uz+dz*.6],h=1.306+.052*r()+.014*(j%3);
    const q=[ux+dx*1.48+.014,h,uz+dz*1.38];
    const color=pick([0xedd18d,0xc18c4f,0xe5b56b,0x844525,0x482613]);
    a.rod(p,q,.0075,color,0,'box');
    if(j%6===0)a.rod([q[0]-.005,h-.022,q[2]],q,.0085,0xa9361d);
  }
}

function counter(a,b){
  // Enamel menu on two wire loops. Leave the prices clear of the bowl stack.
  const mx=.557,my=1.75,mv=-.285;
  a.box(mx,my,mv,.581,.774,.031,0x8c4024,7);
  a.plate(mx,my,mv+.017,.56,.749,0xab9673,4,0,20);
  for(const s of [-1,1]){
    const u=mx+s*.216;
    a.rod([u,2.104,mv+.024],[u+s*.027,2.95,-.259],.005,iron);
    a.rod([u,2.104,mv+.016],[u,2.104,mv+.027],.019,0x5d3b22,16);
  }
  sauceSet(a,b);
  dryingTowel(a,b);
  servingWare(a,b);
  orderClip(a,b);
  // A rolled steel lip, held on with a few mismatched screws.
  a.box(0,1.081,.25,1.882,.013,.01,0xbab5a1,16);
  a.box(0,1.022,.252,1.878,.012,.015,0x373f39);
  for(const x of [-.823,-.414,.005,.415,.863])
    a.rod([x,1.052,.25],[x,1.052,.255],.013,0x837957,16);
}

function utensils(a,b){
  // The deeper shelf is for dishes. One pan, a wire strainer and a ladle
  // hang to the left so there is dark tile behind the steam.
  a.rod([-.963,2.164,-.748],[.963,2.164,-.748],.024,tin,16);
  shape('wireRim',new T.TorusGeometry(.127,.005,6,32));
  lathe('pan',[[0,0],[.096,0],[.115,.013],[.134,.05],[.136,.062],[.128,.063],[.106,.02],[0,.011]]);
  for(let i=0;i<3;i++){
    const x=[-.749,-.361,.196][i],y=[1.806,2.006,1.819][i],v=-.735;
    a.rod([x,2.176,-.775],[x,2.191,v+.02],.008,iron);
    a.rod([x,2.191,v+.02],[x,2.124,v+.018],.008,iron);
    a.rod([x,2.135,v+.017],[x,y+.043,v],i===0?.032:.015,i===0?0x442c19:tin,i===0?7:16);
    if(i===0)b.add('pan',...a.pt(x,y,v),1,1,1,0x1e2220,0,[Y-.09,Y+.22,0]);
    if(i===1){
      b.add('wireRim',...a.pt(x,y,v),.84,.84,.84,tin,16,Y);
      for(let j=-5;j<=5;j++){
        const d=j*.018,L=Math.sqrt(.106*.106-d*d);
        a.rod([x+d,y-L,v],[x+d,y+L,v],.0029,tin,16);
        a.rod([x-L,y+d,v],[x+L,y+d,v],.0029,tin,16);
      }
    }
    if(i===2)b.add('bowl',...a.pt(x,y,v),.63,.86,.63,0x959892,16,[Y,Y+.53,0]);
  }
}
function groceries(){
  // Tins and glass bottles have their own profiles. One shared, crimped bag
  // mesh replaces the flat boards on the strings outside the provisions shop.
  shape('tinWrap',new T.CylinderGeometry(.502,.502,1,12,1,true,-1.405,2.81));
  const pack=new T.PlaneGeometry(1,1,12,14),p=pack.attributes.position;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i);
    const puff=Math.max(0,Math.sin((x+.5)*Math.PI)*Math.sin((y+.5)*Math.PI));
    const crease=.025*Math.sin(41*x+2*y)+.009*Math.sin(92*x);
    p.setXYZ(i,x*(.9+.39*y*y),y+.015*Math.sin(x*13)*y+.019*x,
      Math.max(0,.239*puff**.52+crease+.04));
  }
  pack.computeVertexNormals();shape('snackBag',pack);
}

function stockShelf(a,b,x,y,z,w,row){
  // Deliberate empty bays, low dry goods at eye height, back stock in cartons.
  // Each letter allocates one cluster. No label is pasted flat over a bottle.
  const scheme=['kt .k','bcc k','bb  kt','t k bb','cc. tb','k  bc','bct. k','kt  c','bc .t'][row];
  const bay=w/scheme.length;
  for(let j=0;j<scheme.length;j++){
    const type=scheme[j],cx=x-w/2+bay*(j+.5),v=z+(r()-.5)*.064;
    if(type===' '||type==='.')continue;
    if(type==='k'){
      const width=bay*(.78+r()*.12),h=.143+.094*r(),d=.17;
      const yaw=(r()-.5)*.21;
      const box=facade(b,a.pt(cx,0,v)[0],a.pt(cx,0,v)[2],Y+yaw);
      box.box(0,y+h*.5,0,width,h,d,pick([0xb5884a,0x8a613b,0x735331]),7);
      box.box(0,y+h*.76,.086,width,.005,.004,0x52361f);
      box.box(-width*.19,y+h*.835,.089,.036,h*.33,.004,0xc5ab74,7);
      box.box(-width*.19,y+h+.002,0,.036,.004,d,0xc5ab74,7);
      if(r()>.44)box.plate(width*.143,y+h*.43,.089,width*.402,h*.454,0xffffff,18,0,48+Math.floor(r()*5));
      continue;
    }
    const n=type==='b'?3:2;
    for(let m=0;m<n;m++){
      if(m&&r()<.16)continue;
      const dx=cx+bay*.89*((m+.5)/n-.5),dz=v+(r()-.5)*.065;
      const d=Math.min(.116,bay*.823/n),h=.12+r()*.07,yaw=(r()-.5)*1.45;
      if(type==='b'){
        const H=h+.018;
        const glass=pick([0x281407,0x0d2822,0x412109,0x193921]);
        a.tube(dx,y+H*.5,dz,d,H,d,glass,16);
        a.tube(dx,y+H+.009,dz,d*.78,.02,d*.78,glass,16);
        a.tube(dx,y+H+.036,dz,d*.43,.054,d*.43,glass,16);
        a.tube(dx,y+H+.067,dz,d*.49,.013,d*.49,pick([tin,red,0xaf8846]));
        if(r()>.38)b.add('tinWrap',...a.pt(dx,y+H*.46,dz),d*1.018,H*.48,d*1.018,0xffffff,18,Y+yaw,pick([56,57,60,62]));
      }else{
        const h=type==='t'?.098:.115+r()*.024;
        for(let k=0;k<(type==='t'&&r()>.29?2:1);k++){
          const u=dx+k*.003,H=y+h*k;
          a.tube(u,H+h*.5,dz,d,h,d,type==='t'?0x8f4327:0xb0844e,7);
          for(const dy of [.005,h-.005])a.tube(u,H+dy,dz,d*1.033,.009,d*1.033,tin,16);
          if(type==='t')b.add('tinWrap',...a.pt(u,H+h*.5,dz),d*1.016,h*.81,d*1.016,0xe6ead8,30,Y+yaw+.38*k,7);
          else if(r()>.49)b.add('tinWrap',...a.pt(u,H+h*.5,dz),d*1.016,h*.63,d*1.016,0xffffff,18,Y+yaw,54);
        }
      }
    }
  }
}

function shopfront(a,b,lights,x){
  for(let u of [-.889,.065])a.box(x+u,1.385,-.178,.04,.58,.041,wood);
  for(let j=0;j<2;j++){
    a.box(x-.417,1.372+.296*j,-.037,.932,.022,.51,tin);
    stockShelf(a,b,x-.411,1.089+.294*j,.042,.878,7+j);
  }
  a.rod([x-.91,1.914,.163],[x+.025,1.914,.163],.014,iron);
  for(let j=0;j<3;j++){
    let u=x+[-.767,-.526,-.188][j],y=[1.891,1.82,1.9][j],v=.254+r()*.026;
    a.rod([u,1.915,.163],[u,y,v],.006,iron);
    for(let k=0;k<[2,1,3][j];k++){
      const h=.167+r()*.033,w=.143+r()*.018,turn=(r()-.5)*.236;
      const slip=h*.5*Math.sin(turn),cx=u+slip;
      const snack=k===0&&j===0||j===2&&k!==1;
      b.add('snackBag',...a.pt(cx,y-h/2,v),w,h,w,snack?0xebd5b7:0xffffff,snack?30:18,
        [0,Y-.19+.11*j,turn],snack?6:[48,49,50][j]);
      a.box(u,y-.002,v+.009,.048,.016,.029,k===0?tin:0xa48656,16,[0,0,turn]);
      u+=slip*2;y-=h;
    }
  }
  television(a,lights,x);
}

function backShelf(a,b,x,y,shop,row){
  if(shop===0||shop===1&&row<2){
    stockShelf(a,b,x,y,-2.025,1.565,shop===0?row:row+5);
  }else if(shop===1){
    const dishes=[[0,2,0,4,3],[4,1,0,0,2],[2,0,3,1,0]][row-2];
    for(let k=0;k<5;k++){
      const u=x-.615+k*.303+.031*r(),v=-2.078+r()*.093;
      const s=.733+r()*.337,porcelain=pick([0xe9d5b5,0xa2bdaf,0xf8e9da]);
      for(let j=0;j<dishes[k];j++){
        b.add('bowl',...a.pt(u+.01*r(),y+j*.032,v+.013*r()),s,.78,s,porcelain);
      }
    }
    // Tall bamboo steamers break up the silhouette above the strainer.
    if(row===4)for(let j=0;j<3;j++){
      a.tube(x+.634,y+.045+j*.089,-2.063,.279,.089,.279,0xb58146,7);
      a.tube(x+.634,y+.067+j*.089,-2.063,.285,.012,.285,0x66431e,7);
    }
  }else{
    for(let k=0;k<6;k++){
      if(r()<.225)continue;
      const u=x-.64+k*.257,v=-2-.07*r(),h=.136+.098*r(),d=.164+.04*r();
      a.tube(u,y+h*.5,v,d,h,d,pick([0x452713,0x66523a,0x865737,0x30483e]));
      a.tube(u,y+h+.017,v,d+.009,.036,d+.009,pick([red,0x523514,tin]));
      if(r()<.61)a.box(u,y+h*.53,v+d*.5,.106,.075,.005,0xd8bf88,7);
    }
  }
}

function teaShop(a,b){
  lathe('teaLid',[[0,0],[.219,0],[.223,.004],[.223,.016],[.21,.019],[.204,.034],[.168,.048],[.068,.058],[0,.058]]);
  shape('teaTag',new T.CylinderGeometry(.212,.212,.104,15,1,true,-.51,1.02));
  for(let j=0;j<3;j++){
    const u=[1.383,1.976,2.572][j],v=[-.072,-.046,-.089][j];
    const h=[.377,.412,.35][j],lid=1.089+h,metal=[0xb79253,0xa27a3c,0xd2b381][j];
    b.add('round',...a.pt(u,1.089+h/2,v),.421,h,.421,metal,16);
    for(const y of [1.117,lid-.026])b.add('round',...a.pt(u,y,v),.431,.011,.431,0xcdab70,16);
    b.add('teaLid',...a.pt(u,lid,v),1,1,1,metal,16);
    b.add('round',...a.pt(u,lid+.065,v),.045,.034,.045,black);
    b.add('round',...a.pt(u,lid+.083,v),.077,.024,.077,0x241713);
    b.add('teaTag',...a.pt(u,1.089+h*.63,v),1,1,1,0x90805e,4,Y-[.47,.331,.558][j],32+j);
    a.rod([u,1.186,v+.201],[u,1.186,v+.34],.031,tin,16);
    a.rod([u,1.186,v+.198],[u,1.186,v+.225],.064,0xb3955b,16,'round');
    a.tube(u,1.17,v+.316,.037,.088,.037,tin,16);
    a.box(u,1.225,v+.316,.105,.021,.017,j===1?0x57211a:red,0,[.2,-.5+j*.48,0]);
    for(let sign of [-1,1]){
      const s=u+.206*sign;
      for(let dz of [-.059,.059]){
        a.rod([s,lid-.077,v+dz],[s+sign*.039,lid-.084,v+dz],.012,metal,16);
        a.rod([s+sign*.039,lid-.084,v+dz],[s+sign*.05,lid-.124,v+dz],.013,metal,16);
      }
      a.rod([s+sign*.05,lid-.124,v-.064],[s+sign*.05,lid-.124,v+.064],.019,0x4e3524,7);
    }
  }
  b.add('soupBowl',...a.pt(1.637,1.089,.127),.711,.77,.711,0xefe1c4,30,Y-.83,1);
  b.add('soupBowl',...a.pt(2.274,1.089,.077),.72,.716,.72,0xede6ca,30,Y-.05,0);
  // Last serving still in the cup. The little ring of tea catches the lamp.
  b.add('round',...a.pt(2.274,1.133,.077),.135,.004,.135,0x572507,16);
}

function stools(a,b){
  for(const [x,v,yaw] of [[1.329,.524,.19],[2.224,.678,-.39]]){
    const [X,,Z]=a.pt(x,0,v);
    const st=facade(b,X,Z,Y+yaw);
    b.add('round',...st.pt(0,.472,0),.378,.073,.378,0x9a281b);
    b.add('round',...st.pt(0,.446,0),.385,.014,.385,0x551b13);
    b.add('round',...st.pt(0,.513,0),.35,.009,.35,0xae3722);
    for(const j of [-1,1])for(const k of [-1,1]){
      st.rod([j*.146,.013,k*.146],[j*.107,.44,k*.107],.026,tin,16);
      st.tube(j*.145,.015,k*.145,.036,.031,.036,black);
      st.rod([j*.132,.169,k*.132],[-k*.132,.169,j*.132],.015,tin,16);
    }
  }
}
export function shops(group){
  r=random(90723);steamOutlets.length=0;
  const b=new Batch(group,printedMaterial()),lights=emitters(group);
  crockery();groceries();
  shape('bowl',new T.LatheGeometry([[0,0],[.055,0],[.055,.009],[.074,.018],[.107,.067],[.109,.078],[.105,.08],[.096,.067],[.071,.031],[.05,.025],[0,.025]].map(p=>new T.Vector2(...p)),24));
  const a=facade(b,-3.1,-12,Y);
  a.box(0,1.5,-2.38,6.04,3,.12,0xb99b68,6);
  a.box(0,3.01,-1.04,6.04,.125,2.78,0x775636,1);
  a.box(0,.056,-1.04,6.04,.119,2.65,0x785e4e,6);
  for(let x of [-2.99,-1,1,2.99]){
    a.box(x,1.51,-1.123,.124,3,2.35,0xbcad8f,6);
    a.box(x,1.46,.073,.164,2.89,.187,iron);
    a.tube(x,1.45,.204,.051,2.9,.051,tin);
  }
  for(let i=0;i<3;i++){
    const x=(i-1)*2;
    const shutter=[.553,.24,.781][i];
    const mount=[.22,.44,.17][i],H=[.46,.578,.406][i];
    a.box(x,2.667,mount/2,1.976,H+.06,mount,iron);
    a.plate(x,2.667,mount+.004,1.884,H,0xffffff,4,0,12+i);
    for(const s of [-1,1]){
      const u=x+s*.816;
      a.box(u,2.919,mount*.48,.036,.18,mount+.022,0x613b22,16);
      a.box(x+s*.965,2.667,mount+.006,.018,H+.04,.019,tin,16);
      a.rod([u,2.91,-.043],[u,2.667-H*.5,mount-.025],.019,iron);
      a.box(u,2.349,.09,.037,.078,.225,0x5f503d,16);
    }
    a.box(x,2.45-shutter/2,.024,1.902,shutter,.081,0x958777,5);
    a.box(x,2.45-shutter,.024,1.9,.04,.104,tin);
    a.box(x,2.34,.188,1.756,.023,.242,iron);
    for(let s of [-1,1])a.box(x+s*.8,2.293,.221,.089,.109,.118,tin);
    a.rod([x-.8,2.304,.234],[x+.8,2.304,.234],.041,i?0xffbc67:0xb8e4d5,3);
    const h=i===1?2.415:2.28;
    a.box(x,h+.026,-1.24,1.41,.045,.127,0x5b564a);
    a.rod([x-.65,h-.012,-1.24],[x+.65,h-.012,-1.24],.039,i===1?0xffbc66:0xffc379,3);
    for(const s of [-1,1])a.rod([x+s*.573,h+.04,-1.24],[x+s*.573,2.95,-1.24],.014,iron);
    a.box(x,.553,-.14,1.865,.955,.69,[0x643427,0xb99469,0x214d4d][i],i===1?6:7);
    a.box(x,1.053,-.14,1.901,.07,.78,i===1?tin:wood,i===1?16:7);
    for(let v of [-.59,.24])a.box(x,1.009,v,1.91,.055,.039,iron);
    for(let j=0;j<5;j++){
      const y=.61+.346*j;
      a.box(x,y,-2.094,1.85,.035,.431,wood,7);
      backShelf(a,b,x,y+.018,i,j);
    }
    for(let j=0;j<2;j++){
      const u=x+(j===0?-.838:.838);
      a.box(u,1.356,-2.14,.076,2,.33,wood,7);
      a.box(u,1.33,-.362,.043,.558,.048,iron);
      a.rod([u,1.62,-.362],[u,1.62,-1.92],.047,tin);
    }
    a.plate(x,.558,.216,.465,.52,0xffffff,18,[0,0,-.038],i===0?22:i===1?23:21);
    if(i===1){
      utensils(a,b);
      cooker(a,b,lights);
      counter(a,b);
    }else if(i===0){
      shopfront(a,b,lights,x);
    }else{
      teaShop(a,b);
    }
  }
  stools(a,b);
  a.rod([-3,3.217,.296],[3,3.217,.296],.066,iron);
  for(let [x,y,w,d,col] of [[-2.36,3.491,.706,.373,0x958e78],[-1.54,3.46,.624,.362,0xb9ac91],[.25,3.52,.845,.439,0x847a61],[2.515,3.491,.725,.379,0x93937d]]){
    const h=w*.582;
    for(let s of [-1,1]){
      const u=x+s*w*.31;
      a.box(u,y-h*.5-.036,d/2,.044,.059,d+.067,iron);
      a.rod([u,y-h*.5-.281,0],[u,y-h*.5-.058,d-.04],.031,iron);
    }
    a.box(x,y,d/2,w,h,d,col,5);
    a.plate(x-w*.123,y,d+.006,h*.89,h*.89,0x596465,8);
    for(let j=0;j<9;j++)a.box(x+w*.316,y+h*(j/10-.42),d+.009,w*.208,.019,.016,0x383d37);
    a.rod([x+w*.5,y-.07,d*.52],[x+w*.56,y-.206,.156],.03,tin);
    a.rod([x+w*.56,y-.206,.156],[x+w*.56,3.216,.281],.033,tin);
  }
  for(let i=0;i<8;i++){
    let prev=[-2.92,3.7+i*.039,.316];
    for(let j=1;j<=21;j++){
      const u=j/21,p=[-2.92+5.87*u,3.7+i*.039-(.13+r()*.022+i*.023)*Math.sin(Math.PI*u),.478+Math.sin(i*5.1+u)*.076];
      a.rod(prev,p,.013+.009*r(),0x1b2021);prev=p;
    }
    a.rod(prev,[2.96,3.86,0],.019,0x1c2321);
  }
  a.box(1.576,3.316,.204,.585,.164,.446,0x566055);
  a.box(1.576,3.084,.116,.414,.378,.235,0x4c463b,5);
  for(let j=0;j<4;j++)a.box(1.576,3.249+.043*j,.431,.532,.015,.117,tin,0,[.36,0,0]);
  b.finish();lights.finish();counterShadows(a,group);
}
