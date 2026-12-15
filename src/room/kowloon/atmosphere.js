import * as T from 'three';
import {common} from './material.js';
import {random} from './base.js';
import {steamOutlets} from './shops.js';

function instancedCards(group,rows,vert,frag,order=2,additive=true){
  const geo=new T.PlaneGeometry();
  const data=new T.InstancedInterleavedBuffer(new Float32Array(rows.flat()),8);
  geo.setAttribute('a',new T.InterleavedBufferAttribute(data,4,0));
  geo.setAttribute('b',new T.InterleavedBufferAttribute(data,4,4));
  const program=new T.ShaderMaterial({uniforms:common,transparent:true,depthWrite:false,side:T.DoubleSide,
    forceSinglePass:true,blending:additive?T.AdditiveBlending:T.NormalBlending,
    vertexShader:`
      attribute vec4 a,b;
      varying vec2 U;varying vec4 C;
      uniform float time;
      void main(){U=uv; `+vert+'}',
    fragmentShader:`
      varying vec2 U;varying vec4 C;
      uniform sampler2D grit;uniform float time;
      void main(){
        float opacity=C.a;
        `+frag+`
      }`
  });
  const mesh=new T.InstancedMesh(geo,program,rows.length);
  mesh.frustumCulled=false;mesh.renderOrder=order;
  group.add(mesh);return mesh;
}
export function atmosphere(scene){
  const r=random(327);
  const drops=[],rain=[],steam=[];
  for(let i=0;i<17600;i++)rain.push([r(),r(),r(),r(),r(),r(),r(),r()]);
  for(let z of [-12,12])for(let i=0;i<1180;i++)rain.push([r(),r(),r(),r(),r(),r(),r(),z]);
  // Rain is a world-aligned repeating field centered on the lens. Wrapping occurs outside the frustum's near rain volume.
  const shower=instancedCards(scene,rain,`
    vec3 velocity=vec3(2.49+a.x*1.4,-13.-a.w*6.,1.135);
    bool deep=abs(b.w)>1.;
    vec3 domain=vec3(51.,38.,51.);
    if(deep)velocity=vec3(.31+a.x*.41,-11.-a.w*4.,.18);
    vec3 relative=mod(a.xyz*domain+velocity*time-cameraPosition+domain*.5,domain)-domain*.5;
    vec3 world=cameraPosition+relative;
    if(deep){
      world=vec3(mod(a.x*5.+time*velocity.x,5.)-2.5,mod(a.y*38.+time*velocity.y,38.),b.w+mod(a.z*5.+time*velocity.z,5.)-2.5);
      relative=world-cameraPosition;
    }
    float d=length(relative);
    float shaft=1.-smoothstep(2.1,3.,max(abs(world.x),abs(abs(world.z)-12.)));
    float yard=step(11.,world.x)*step(world.x,35.)*step(abs(world.z),15.)*step(4.9,world.y);
    float weight=max(max(smoothstep(34.,39.,world.y),shaft),yard);
    float fade=1.-smoothstep(.24,.5,max(max(abs(relative.x)/domain.x,abs(relative.y)/domain.y),abs(relative.z)/domain.z));
    if(deep)fade=(1.-smoothstep(24.,38.,world.y))*smoothstep(.0,.45,world.y);
    float len=deep?.014:mix(.007,.019,b.w);
    vec4 mv=viewMatrix*vec4(world+velocity*position.y*len,1.);
    vec2 dr=(viewMatrix*vec4(velocity,0.)).xy;
    mv.xy+=normalize(vec2(dr.y,-dr.x)+.0001)*position.x*(.003+.013*b.x+.00072*d);
    float alpha=(.067+b.y*.265)*weight*fade*smoothstep(.77,2.34,d)*(deep?.47:1.);
    C=vec4(.63,.86,.937,alpha);
    gl_Position=projectionMatrix*mv;
  `,`
    vec2 p=abs(2.*U-1.);
    gl_FragColor=vec4(C.rgb,opacity*(1.-p.x)*(1.-p.y*p.y));
  `,5);
  for(let i=0;i<123;i++){
    const s=r()>.5?1:-1;
    let z=r()*18-9;
    if(Math.abs(z)<.84)z+=Math.sign(z);
    drops.push([s*(.32+r()*.28),2.92+r()*.36,z,r(),r(),r(),r(),r()]);
  }
  for(let z of [-12,12])for(let i=0;i<64;i++)drops.push([(r()>.5?1:-1)*(1+r()*1.87),4.1+r()*.61,z+(r()-.5)*5,r(),r(),r(),r(),r()]);
  const drip=instancedCards(scene,drops,`
    float age=fract(time*(.43+b.x*.66)+a.w);
    float tau=min(age*1.44,1.);
    vec3 world=a.xyz;
    world.y-=tau*tau*a.y;
    vec4 mv=viewMatrix*vec4(world,1.);
    mv.xy+=position.xy*vec2(.005+.005*b.y,.011+tau*.107);
    C=vec4(.65,.92,1.,(.25+.41*b.w)*(1.-step(.999,tau))*smoothstep(.29,.84,-mv.z));
    gl_Position=projectionMatrix*mv;
  `,`
    gl_FragColor=vec4(C.rgb,opacity*max(0.,1.-length(U*2.-1.)));
  `,4);
  for(let outlet of steamOutlets)for(let i=0;i<42;i++)steam.push([...outlet,r(),r(),r(),r(),r()]);
  const vapor=instancedCards(scene,steam,`
    float age=fract(a.w+time*(.45+.35*b.z));
    float wisp=floor(b.x*3.);
    float pressure=.71+.29*sin(time*3.96+wisp*4.41-age*4.);
    vec3 world=a.xyz+vec3((b.x-.39)*.35+sin(time*3.1+b.y*7.)*.04+age*age*.124,age*.86,(b.y-.5)*.37+age*.224*sin(time*2.1+age*4.8+wisp)+age*age*.22);
    vec4 mv=viewMatrix*vec4(world,1.);
    mv.xy+=position.xy*(.145+age*.468)*vec2(1.,1.52);
    C=vec4(b.xy,age,.134*pressure*smoothstep(.0,.13,age)*(1.-smoothstep(.31,1.,age)));
    gl_Position=projectionMatrix*mv;
  `,`
    float n=texture2D(grit,C.xy+U*.28+vec2(.01*time,-.12*C.z)).r;
    float fog=smoothstep(.21,.75,n)*(1.-smoothstep(.01,.5,length(U-.5)));
    gl_FragColor=vec4(vec3(1.,.886,.674),opacity*fog);
  `,3);
  return ({x,y,z},day)=>{
    shower.visible=!day&&(Math.abs(Math.abs(z)-12)<9||x>10);
    drip.visible=!day&&y<8&&Math.abs(x)<9;
    vapor.visible=Math.abs(x)<9&&z<6;
  }
}
