import * as T from 'three';
export const common={
  board:{value:null},grit:{value:null},
  daylight:{value:false},time:{value:0},resolution:{value:new T.Vector2()}
};
export const uniformsGLSL=`
uniform bool daylight;
uniform float time;
uniform vec2 resolution;
`;
export const mat=new T.ShaderMaterial({uniforms:common,
  vertexShader:`
  attribute vec4 ink;attribute float param;
  varying vec4 pigment;
  varying vec3 P,N;varying vec2 U;varying float seed;
  uniform float time;
  void main(){
    mat4 m=modelMatrix*instanceMatrix;
    P=(m*vec4(position,1.)).xyz;
    if(ink.a==9.)P.z+=.044*sin(P.x*4.+P.z*.71+time*2.33)*pow(1.-uv.y,2.);
    #ifdef SHOP_FLAME
      if(ink.a==3.){
        float q=uv.y*uv.y;
        P.x+=sin(time*32.+param*11.)*.004*q;
        P.y+=q*(.007*sin(34.*time+param)+.006*sin(19.*time+param*3.));
        P.z+=.005*cos(time*29.+param)*q;
      }
    #endif
    N=normalize(mat3(m)*normal);
    U=uv;pigment=ink;seed=param;
    gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
  }`,
  fragmentShader:uniformsGLSL+`
  varying vec4 pigment;
  varying vec3 P,N;varying vec2 U;varying float seed;
  uniform sampler2D board,grit;
  #ifdef SHOP_PRINT
    uniform sampler2D shopPrint;
  #endif
  uniform highp sampler3D irradiance,bounce;
  uniform mat4 shopProj;
  uniform sampler2D shopMap;
  float visibility(sampler2D depthMap,mat4 proj,vec3 point,float width,float bias){
    vec4 clip=proj*vec4(point,1.);
    vec3 s=clip.xyz/clip.w*.5+.5;
    if(clip.w<=0.||any(greaterThan(s,vec3(1.)))||any(lessThan(s,vec3(0.))))return 1.;
    float sum=0.;
    for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){
      vec2 uv=s.xy+vec2(float(x),float(y))*width;
      sum+=step(s.z-bias,textureLod(depthMap,uv,0.).r);
    }
    return sum/9.;
  }
  float flutter(float t){
    float u=fract(t*.77);
    return 1.-.64*(1.-smoothstep(.003,.018,abs(u-.22)))-.42*(1.-smoothstep(.009,.038,abs(u-.31)));
  }
  float tv(float t){return .88+.14*sin(t*23.)+.17*sin(6.*t+.3)+.084*sin(t*77.);}
  void main(){
    vec3 n=normalize(N),v=cameraPosition-P;
    float d=length(v);v/=d;
    vec3 albedo=pigment.rgb;
    float k=pigment.a;
    vec2 uv=abs(n.y)>.65?P.xz:vec2(abs(n.x)>.55?P.z:P.x,P.y);
    vec3 gritA=texture2D(grit,uv*.42).rgb;
    vec3 gritB=texture2D(grit,uv*vec2(1.39,.089)).rgb;
    float f=gritA.r*.46+gritB.r*.38+gritA.g*.16;
    float worn=smoothstep(.32,.64,f);
    vec3 oxide=vec3(.34,.163,.08);
    if(k==1.||k==6.||k==17.){
      albedo*=.39+.73*worn+.21*gritA.g;
      albedo*=.54+.46*smoothstep(0.,.22,min(U.x,1.-U.x)*8.+f*.22);
      float drip=texture2D(grit,uv*vec2(3.8,.042)).r;
      if(n.y<.5){
        albedo*=.52+.52*smoothstep(.12,.52,drip*.5+gritB.r*.5);
        float damp=texture2D(grit,uv*vec2(.39,.054)+.17).r;
        float peel=step(.62,damp*.59+gritA.r*.32+gritA.g*.14);
        albedo=mix(albedo,vec3(.332,.274,.212)*(.52+gritA.g*.68),peel*.56);
      }else albedo*=.64+.31*texture2D(grit,uv*.081).r;
      albedo=mix(albedo,oxide*.56,.4*(1.-smoothstep(.18,.39,f)));
      if(k==6.){
        vec2 i=fract(uv*vec2(4.,7.));
        albedo*=.52+.48*smoothstep(.02,.055,min(i.x,i.y));
      }
    }
    if(k==0.||k==10.)albedo=mix(albedo,oxide,.61*(1.-smoothstep(.2,.35,f)))*(.71+.41*gritA.r);
    if((k==0.||k==5.)&&d<14.){
      float tarnish=texture2D(grit,uv*vec2(4.23,.726)+.431).r;
      float drip=texture2D(grit,uv*vec2(7.5,.165)).r;
      float flake=(1.-smoothstep(.287,.358,tarnish*.48+gritA.r*.28+drip*.24))*(1.-smoothstep(6.,14.,d));
      albedo=mix(albedo,vec3(.347,.177,.071)*(.46+gritA.g),flake*.79);
      albedo*=.941+.09*tarnish+.057*gritA.g;
    }
    if(k==5.){
      float v=fract(P.y*16.);
      albedo*=(.47+.56*smoothstep(.0,.31,v)-.29*smoothstep(.63,1.,v))*(.5+.6*worn);
    }
    if(k==7.)albedo*=.45+.7*gritB.r;
    if(k==8.){
      vec2 a=(U-.5)*2.;float radius=length(a);
      albedo*=radius<.86&&radius>.14?.15+.56*smoothstep(.83,.91,fract(radius*9.)):1.;
      if(radius<.87&&abs(a.y*a.x)<.009)albedo*=2.8;
    }
    if(k==9.)albedo*=.83+.14*sin(U.x*25.+U.y*1.5)+gritB.r*.26;
    if(k==11.){
      vec2 mesh=fract(vec2(uv.x+uv.y,uv.x-uv.y)*8.);
      if(min(mesh.x,mesh.y)>.083)discard;
    }
    #ifdef SHOP_PRINT
      if(k==30.){
        vec2 tc=(vec2(mod(seed,4.),1.-floor(seed/4.))+mix(vec2(.012),vec2(.988),U))/vec2(4.,2.);
        albedo*=texture2D(shopPrint,tc).rgb*(.83+.21*gritA.r+.115*gritA.g);
      }
    #endif
    float sky=.39+.52*max(n.y,0.)+.18*dot(n,normalize(vec3(.42,.6,-.76)));
    vec3 col=albedo*sky*vec3(.47,.76,.83);
    if(k==1.)col*=.69+.5*smoothstep(0.,33.,P.y);
    if(abs(P.x)<108.&&abs(P.z)<76.&&P.y<44.){
      vec3 grid=(P+vec3(112.,0.,80.)+n*.71)/vec3(224.,48.,160.);
      vec4 field=texture(bounce,grid);
      col*=.39+.65*field.a;
      col+=field.rgb*(albedo*.76+vec3(.041))*(.72+gritA.r*.64)*(P.y>23.&&n.y>.6?.19:1.);
      if(n.y>.6&&P.y>23.){
        float pool=smoothstep(.36,.49,texture2D(grit,P.xz*.149).r+gritA.r*.22);
        col*=.644+.241*pool;
        col+=vec3(.043,.079,.091)*pool*field.a*max(0.,1.-v.y);
      }
    }
    float local=(1.-smoothstep(4.9,6.3,abs(P.x)))*(1.-smoothstep(21.,24.,abs(P.z)))*(1.-smoothstep(8.,12.7,P.y));
    vec3 spill=vec3(0.);
    if(local>0.){
      vec3 volume=(P+vec3(6.4,0.,24.))/vec3(12.8,12.8,48.);
      vec3 lit=texture(irradiance,volume+n*vec3(.015,.015,.004)).rgb;
      vec3 shadow=texture(irradiance,volume-n*vec3(.022,.022,.006)).rgb;
      spill=max(lit*1.5-shadow*.5,lit*.32)*4.47*local;
      if(P.x< -2.53&&abs(P.z+12.)<3.24&&P.y<2.22){
        float bright=visibility(shopMap,shopProj,P+n*.007,.0027,.00063);
        float cover=1.-smoothstep(.53,1.24,abs(P.z+12.18));
        spill*=1.-.69*cover*(1.-bright);
      }
      vec3 vt=P-vec3(-3.,1.46,-10.45);
      spill+=vec3(.04,.36,1.5)*tv(time)*exp(-dot(vt,vt)*3.);
      spill*=1.-(1.-flutter(time))*exp(-abs(P.z-5.37)*1.3);
      float spec=pow(max(0.,1.-abs(dot(v,n))),3.)*(.12+.49*gritA.r);
      vec3 reflected=texture(irradiance,volume+reflect(-v,n)*vec3(.048,.048,.016)).rgb;
      vec3 gloss=reflected*2.*(.08+spec)*(.4+gritA.g)*local;
      if(k==5.||k==0.||k==6.){
        float rib=k==5.?smoothstep(.69,.93,1.-abs(fract(P.y*16.)-.19)*8.):.08;
        float wet=pow(max(0.,1.-abs(dot(v,n))),2.8);
        vec3 shine=texture(irradiance,volume+reflect(-v,n)*vec3(.105,.105,.028)).rgb;
        gloss+=(.037+.43*wet+rib*.51)*shine*(.26+gritA.g*.79+gritB.r*.18);
        gloss+=spill*wet*.068;
      }

      // Damped highlights catch chipped edges and slats without turning the whole wall metallic.
      if(k==0.||k==5.||k==6.||k==7.){
        vec2 edgePx=min(U,1.-U)/max(fwidth(U),vec2(.0001));
        float rim=1.-smoothstep(.05,1.85,min(edgePx.x,edgePx.y));
        float metal=k==0.||k==5.?1.:.34;
        float shineBand=exp(-12.*abs(dot(normalize(v+vec3(.021,.29,.041)),n)-.183));
        float height=texture2D(grit,uv*1.671).r;
        float bead=smoothstep(.65,.812,height*.54+gritA.r*.31+gritB.r*.15);
        gloss+=(vec3(.051,.14,.133)+.32*spill)*metal*(rim*.37+shineBand*(bead*.41+.143))*(.55+.73*gritA.g);
        albedo*=.776+.314*height+.16*gritA.g;
      }
      col=col*(1.-local*.205)+albedo*spill*.66+gloss;
      col*=.54+.46*smoothstep(0.,.33,P.y);
      col+=albedo*vec3(.038,.091,.099)*local;
    }
    if(P.y>24.&&P.y<43.){
      col+=vec3(.2,.48,.55)*pow(1.-abs(dot(v,n)),4.)*.29*gritB.r;
    }
    if(k==2.){
      vec2 st=U;
      vec3 windowReflection=col;
      float crossbar=step(.024,abs(st.x-mix(.5,.246,step(.686,seed))))*step(.028,abs(st.y-.642-.17*seed));
      float frame=smoothstep(.005,.026,min(min(st.x,1.-st.x),min(st.y,1.-st.y)));
      float curtain=sin(st.x*46.+seed*28.)*.1+gritA.r*.16;
      float shade=smoothstep(.04,.14,min(st.x,1.-st.x))*smoothstep(.0,.07,st.y);
      float blinds=mix(1.,.55+.4*smoothstep(.15,.53,fract(st.y*16.)),step(.71,seed));
      col=albedo*(.49+.65*st.y+curtain)*(.065+crossbar*.935)*(.4+.6*shade)*blinds;
      col*=1.-.55*step(st.x,.36*step(.38,seed))*step(seed,.7);
      float mullion=smoothstep(.008,.016,abs(st.x-.72));
      col*=mix(1.,mullion,step(.48,seed)*.84);
      float falloff=length((st-.5)*vec2(.9,1.1));
      col*=.97-.33*falloff;
      float grime=texture2D(grit,uv*vec2(1.9,.271)+seed).r;
      float shadeWidth=.32*step(.229,seed)*step(seed,.442);
      float shadow=.36+.64*smoothstep(shadeWidth,shadeWidth+.08,st.y-.11*grime);
      float intensity=.584+.72*fract(seed*7.346);
      if(d>54.){
        vec2 home=floor(vec2(abs(n.x)<.55?P.x:P.z,P.y)/vec2(4.37,2.75));
        float household=fract(52.982*fract(dot(home,vec2(.06711,.00584))));
        intensity*=mix(1.,.732+.535*household,smoothstep(54.,97.,d));
      }
      col*=frame*(.79+.29*grime)*shadow*intensity;
      if(seed>.64&&seed<.73)col*=.42+.51*smoothstep(.35,.47,st.x+.068*gritA.r);
      col+=vec3(.029,.048,.045)*(.26+gritA.r)*grime;
      col+=windowReflection*pow(1.-abs(dot(v,n)),2.)*.31;
      if(d<16.){
        vec3 refl=reflect(-v,n);
        float strip=exp(-17.*abs(refl.y-.174-.053*refl.x));
        col+=(vec3(.041,.101,.104)+.18*spill)*strip*frame*(.39+grime);
      }
      if(seed>.54&&seed<.59)col*=.92+.18*tv(time+seed*12.);
    }
    if(k==3.)col=albedo*1.68*(abs(seed-5.37)<.1?flutter(time):1.);
    if(k==14.)col=albedo*seed;
    if(k==4.||k==18.){
      float idx=floor(seed);
      vec2 q=(vec2(mod(idx,4.),15.-floor(idx/4.))+mix(vec2(.008),vec2(.992),U))/vec2(4.,16.);
      vec3 tex=texture2D(board,q).rgb;
      if(k==18.){
        albedo=tex;
        col=tex*(vec3(.16,.246,.26)+min(spill*.59,vec3(1.08)));
      }
      else {
        col=tex*(idx<8.||idx>=28.?1.28:.916)*albedo;
        if(idx==3.||idx==6.)col*=flutter(time+idx*.8);
      }
    }
    if(k==12.){
      float test=texture2D(grit,vec2(U.x*.32+floor(time*1.3),U.y*.36+time*.43)).r;
      vec2 xy=(U-.5)*2.;
      float bezel=smoothstep(.83,1.,max(abs(xy.x)+.058*xy.y*xy.y,abs(xy.y)+.074*xy.x*xy.x));
      col=vec3(.174,.583,1.23)*(.73+.19*sin(U.y*163.)+.41*gritA.g)*tv(time)*(.41+test)*(1.-bezel*.94);
    }
    if(k==22.)col*=.42+.55*gritA.r;
    if(k==2.)col*=1.+.76*smoothstep(30.,70.,d);
    if(k==16.){
      vec3 mirrorRay=reflect(-v,n);
      float brush=texture2D(grit,vec2(P.y*4.82,P.z*.46)).g;
      float strip=exp(-abs(mirrorRay.z+.42)*9.)+.53*exp(-abs(mirrorRay.x-.34)*11.);
      float f=dot(reflect(-v,n),normalize(vec3(.7,.71,.08)));
      float g=dot(reflect(-v,n),normalize(vec3(-.4,.8,-.41)));
      vec3 lit=vec3(1.,.704,.39);
      float sheen=pow(max(0.,f),21.)+pow(max(0.,g),28.);
      col=albedo*(vec3(.078,.11,.112)+.35*spill)+lit*sheen*.96;
      col+=pow(1.-abs(dot(n,v)),3.)*(vec3(.21,.29,.3)+.16*spill);
      col+=lit*strip*.39+vec3(.061,.129,.17)*max(0.,mirrorRay.z);
      col*=.689+.164*brush+.21*gritA.g;
      float micro=texture2D(grit,vec2(uv.x*2.38,uv.y*4.6)).r;
      float wiped=smoothstep(.59,.816,micro*.53+gritB.r*.47);
      col*=1.-wiped*.162;
      col+=vec3(.043,.096,.106)*pow(max(0.,mirrorRay.x),8.)*(1.-wiped);
    }
    if(abs(P.y-1.23)<.24&&abs(P.z+11.782)<.48&&abs(P.x+3.187)<.46){
      float radius=length(P.xz-vec2(-3.187,-11.782));
      float annulus=exp(-abs(radius-.218)*11.4);
      float blue=annulus*exp(-abs(P.y-1.227)*28.);
      col+=vec3(.013,.269,.593)*blue*(.88+.071*sin(time*29.)+.063*cos(121.*radius-15.*time));
    }
    #ifdef SHOP_PRINT
      if(k==30.&&(seed<2.||seed==5.)){
        vec3 reflected=reflect(-v,n);
        float glaze=pow(max(0.,dot(reflected,normalize(vec3(.57,.81,.12)))),28.);
        col+=vec3(1.,.74,.48)*glaze*.38+vec3(.05,.079,.088)*pow(1.-abs(dot(n,v)),3.);
      }
      if(k==16.&&P.y>1.247&&P.y<1.515&&abs(length(P.xz-vec2(-3.187,-11.782))-.296)<.016){
        float scorch=1.-smoothstep(.0,.095,P.y-1.248+.031*(gritA.r-.44));
        float hairline=texture2D(grit,vec2(P.y*8.7,P.z*.29+P.x*.26)).r;
        float scuff=.48*gritA.r+.24*gritB.r+.28*hairline;
        col*=.77+.48*scuff;
        col*=mix(vec3(1.),vec3(.62,.41,.33),scorch);
      }
    #endif
    if(daylight){
      // Morning light enters through the two open light wells and the yamen courtyard.
      float shaft = 1.-smoothstep(2.,6.5,length(vec2(P.x,abs(P.z)-12.)));
      float court = smoothstep(10.,13.,P.x)*(1.-smoothstep(32.,36.,P.x));
      float sun = max(0.,dot(n,normalize(vec3(-.42,.8,.54))));
      float skyLight = .23 + .41*max(shaft,court) + .26*smoothstep(3.,20.,P.y);
      vec3 daylightColor = albedo * (vec3(.87,.85,.78) + vec3(.92,.72,.46)*sun)*skyLight;
      if(k==2.||k==3.||k==4.||k==12.||k==14.) col=col*.81+vec3(.092,.081,.064)*skyLight;
      else col=col*.57+daylightColor*.94;
    }
    float fog=1.-exp(-max(0.,d-1.)*.04);
    vec3 fogColor=daylight?vec3(.816,.766,.65):vec3(.055,.145,.154);
    col=mix(col,fogColor,fog)+max(vec3(0.),col-.45)*fog*.52;
    if(k==22.)col*=1.18*(.698+.49*texture2D(grit,P.xz*.02673+gritA.r*.016).r);
    gl_FragColor=vec4(col,1.);
  }`
});
export function makeSky(scene){
  const material=new T.ShaderMaterial({uniforms:common,side:T.BackSide,depthWrite:false,vertexShader:`
  varying vec3 ray;void main(){
    ray=position;
    gl_Position=(projectionMatrix*viewMatrix*vec4(cameraPosition+position,1.)).xyww;
  }`,fragmentShader:uniformsGLSL+`
  uniform sampler2D grit;
  varying vec3 ray;void main(){
    vec3 r=normalize(ray);
    vec2 uv=r.xz/(max(.01,r.y)+.13)*.27;
    float a=texture2D(grit,uv+vec2(.001*time,.1)).r;
    float h=texture2D(grit,uv*.435).r;
    vec3 col=mix(vec3(.106,.207,.216),vec3(.017,.058,.083),smoothstep(.0,.64,r.y));
    float cloud=(.33*a+.67*h)*smoothstep(.02,.31,r.y);
    col+=vec3(.19,.28,.285)*cloud;
    col+=vec3(.086,.046,.02)*exp(-abs(r.y-.03)*8.)*pow(.5+.5*sin(5.*r.x-r.z),2.);
    col+=vec3(.18,.37,.38)*smoothstep(.55,1.,r.y)*(.34+cloud);
    if(daylight)col=mix(vec3(.99,.85,.64),vec3(.55,.8,.95),r.y)+cloud*.41;
    gl_FragColor=vec4(col,1.);
  }`});
  const sky=new T.Mesh(new T.BoxGeometry(2,2,2),material);
  sky.renderOrder=100;sky.frustumCulled=false;scene.add(sky);
}
