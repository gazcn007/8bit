import * as T from 'three';
import {random} from './base.js';
// One weather map, shared by walls, metal, fabric and standing water.
export function weather(){
  const r=random(9068),n=512,data=new Uint8Array(n*n*4);
  const vals=new Float32Array(n*n);
  const smooth=t=>t*t*(3-2*t);
  for(let scale=4;scale<=n;scale*=2){
    const a=Float32Array.from({length:scale*scale},()=>r()-.5);
    for(let y=0;y<n;y++)for(let x=0;x<n;x++){
      let u=x*scale/n,v=y*scale/n,i=u|0,j=v|0,s=smooth(u-i),t=smooth(v-j);
      const h=k=>a[k*scale+i]*(1-s)+a[k*scale+(i+1)%scale]*s;
      vals[x+y*n]+=(h(j)*(1-t)+h((j+1)%scale)*t)*Math.pow(4/scale,.45);
      if(scale===16)data[4*(x+n*y)+2]=Math.max(0,Math.min(255,128+vals[x+y*n]*108));
    }
  }
  for(let i=0;i<vals.length;i++){
    data[i*4]=Math.max(0,Math.min(255,128+vals[i]*154));
    data[i*4+1]=r()*255;data[i*4+3]=255
  }
  const tex=new T.DataTexture(data,n,n);
  tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.generateMipmaps=true;
  tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;
  tex.needsUpdate=true;return tex;
}
const signs=[
  ['牙科','#ff4474'],['魚蛋','#ff541c'],['診所','#56fbe5'],['士多','#ff377c'],
  ['理髮','#fce8bd'],['當舖','#ff3219'],['涼茶','#2efedc'],['麵家','#ff9017'],
  ['西醫','#e7fffc',1],['電器','#e64827',1],['冰室','#fd959d'],['藥房','#fff587'],
  ['永興士多','#ebcc8a',2,'WING HING STORE'],['成記粥麵','#ffe1a0',2,'正 宗 廣 東 生 滾 粥'],['新華涼茶','#8be4c8',2,'SUN WAH HERBAL TEA'],['大眾理髮','#ffffe2',2,'上 海 手 藝'],
  ['嚴禁張貼','#dfc692',3,'違者送官'],['招租','#cbb49a',3,'二樓　有水電'],['通渠','#c2d2c8',3,'即傳即到'],['跌打','#f6dd9d',3,'祖傳膏藥'],
  ['魚蛋粉　$ 6','#ffe8bf',4,'牛腩麵　$ 8|白粥　　$ 3|油條　　$ 2|雲吞麵　$ 7'],['凍飲','#ffd581',3,'汽水　豆漿'],['可口','#e84c3a',3,'橙汁'],['福','#a51110',3,''],
  ['九龍城寨','#ffd98a',2,'KOWLOON WALLED CITY'],['龍津路','#eeeecc',2,'LUNG TSUN ROAD'],['光明電器','#fed99b',2,'KWONG MING'],['東昇製麵','#ffe4b5',2,'TUNG SING NOODLES'],
  ['茶','#ff451c'],['押','#fa4075'],['德記','#49fcff'],['海鮮','#ff7237'],
  ...['廿四味','五花茶','夏枯草','二樓甲','三樓乙','地下','四樓','五樓丙','六樓','三樓','電錶','小心漏電','往大井街','龍津道','清水','暫停供水'].map((s,i)=>[s,i===11?'#f3cb56':i>11?'#bcd8d1':'#e6d9b3',5]),
  ...['陳皮','薑糖','話梅','香茶','蝦條','蜜餞','花生','酥餅','汽水','豉油','麥芽','醬油','米酒','香醋','豆漿','凍茶'].map((s,i)=>[s,['#9c1f17','#28574c','#c76220','#ccae5b'][i%4],6])
];
export function atlas(){
  const canvas=document.createElement('canvas'),s=256;
  canvas.width=s*4;canvas.height=s*16;
  const c=canvas.getContext('2d',{willReadFrequently:true}),r=random(3842);
  const font=(px,kai=false)=>'bold '+px+'px '+(kai?'"KaiTi","STKaiti",':'')+'"Microsoft JhengHei","Microsoft Yahei",sans-serif';
  signs.forEach(([text,hue,style,sub],i)=>{
    c.save();c.translate(s*(i%4),s*Math.floor(i/4));c.scale(.5,.5);
    c.beginPath();c.rect(0,0,512,512);c.clip();
    c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
    c.fillStyle=style?hue:['#190f1c','#230b09','#051d20','#240919'][i%4];
    c.fillRect(0,0,512,512);

    if(i===29){
      c.fillStyle='#371009';c.fillRect(0,0,512,512);
      c.strokeStyle='#ff4218';c.shadowColor='#ff391b';c.shadowBlur=13;
      c.font=font(444,true);c.lineWidth=16;
      c.strokeText('押',246,284);c.strokeText('押',246,284);
      c.lineWidth=6;c.strokeStyle='#ffe2ab';c.strokeText('押',246,284);
    }else if(!style||style===1){
      c.scale(1,.41);
      c.strokeStyle=style?'#32130a':hue;
      c.lineWidth=12;c.shadowColor=hue;c.shadowBlur=26;
      c.strokeRect(26,26,460,1195);
      c.lineWidth=3;c.strokeRect(43,44,426,1159);
      c.font=font(text.length===1?402:365,i%3!==0);
      [...text].forEach((ch,j)=>{
        const y=text.length===1?640:365+j*535;
        if(style){c.fillStyle='#79110d';c.fillText(ch,256,y);return}
        c.lineWidth=18;c.strokeStyle=hue;c.strokeText(ch,256,y);
        c.shadowBlur=10;c.strokeText(ch,256,y);
        c.fillStyle='#180b102f';c.fillText(ch,256,y);
        c.shadowBlur=3;c.lineWidth=5;c.strokeStyle='#fff0db';c.strokeText(ch,256,y);
      });
    }else if(style===2){
      c.scale(.305,1);
      c.strokeStyle=i===14?'#074440':'#861514';c.lineWidth=13;c.strokeRect(22,22,1634,468);
      c.font=font(337,true);c.fillStyle=i===14?'#104137':'#a5130e';
      [...text].forEach((ch,j)=>c.fillText(ch,278+371*j,206));
      c.font=font(64);c.fillStyle='#351d18';c.fillText(sub,840,433);
      for(let x of [66,1606])for(let y of [66,446]){c.beginPath();c.arc(x,y,12,0,7);c.fill()}
    }else if(style===5){
      c.strokeStyle='#5e1514';c.lineWidth=9;c.strokeRect(12,12,488,488);
      c.fillStyle='#381509';
      c.save();c.scale(1,1.46);c.font=font(text.length===4?115:146,true);
      c.fillText(text,256,177);c.restore();
    }else if(style===6){
      c.fillStyle='#f5e2b1';c.fillRect(0,58,512,19);c.fillRect(0,444,512,16);
      c.fillStyle='#f5e9ca';c.beginPath();c.ellipse(256,247,232,149,0,0,6.29);c.fill();
      c.fillStyle='#9c140f';c.font=font(175,true);c.fillText(text,256,256);
      c.fillStyle='#ffedb8';c.font=font(34);c.fillText('香 港 製 造',256,416);
    }else{
      c.strokeStyle='#7a130e';c.lineWidth=7;c.strokeRect(14,14,484,484);
      c.fillStyle=i===22?'#ffebc9':'#241014';
      if(style===4){
        c.font=font(53,true);[text,...sub.split('|')].forEach((str,j)=>{c.fillText(str,255,78+j*88);c.fillRect(40,116+j*88,432,2)});
      }else{
        c.font=font(text.length===1?385:text.length===2?210:110,true);c.fillText(text,256,sub?190:252);
        c.font=font(70);c.fillText(sub,256,382);
      }
    }
    c.restore();c.save();c.translate(s*(i%4),s*Math.floor(i/4));c.beginPath();c.rect(0,0,s,s);c.clip();
    for(let j=0;j<1380;j++){
      c.fillStyle='rgba(13,6,2,'+r()*.24+')';c.fillRect(r()*s,r()*s,1+r()*4,1+r()**7*31)
    }
    c.restore();
  });
  const tex=new T.CanvasTexture(canvas);
  tex.anisotropy=4;return tex;
}
