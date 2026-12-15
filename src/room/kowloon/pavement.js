import * as T from 'three';
import {common,uniformsGLSL} from './material.js';
export function pavement(scene){
  common.reflection={value:null};
  const mat=new T.ShaderMaterial({uniforms:common,vertexShader:`
    varying vec3 P;
    void main(){
      P=(modelMatrix*vec4(position,1.)).xyz;
      gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
    }`,fragmentShader:uniformsGLSL+`
    varying vec3 P;
    uniform sampler2D reflection,grit;
    uniform highp sampler3D irradiance;
    float hash(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711,.00584))));}
    vec2 rings(vec2 p,float t){
      vec2 cell=floor(p);
      vec2 mid=vec2(hash(cell*.84),hash(cell+vec2(8.,5.)))*.49+.25;
      vec2 d=fract(p)-mid;
      float age=fract(t+hash(cell));
      float r=length(d),x=r-age*.343;
      return d/max(r,.0001)*sin(x*116.)*exp(-abs(x)*34.)*(1.-age)*smoothstep(.0,.06,age);
    }
    void main(){
      vec2 pos=P.xz;
      vec3 v=cameraPosition-P;
      float d=length(v);v/=d;
      vec2 m=gl_FragCoord.xy/resolution;
      vec3 patchy=texture2D(grit,pos*.294).rgb;
      vec3 gr=texture2D(grit,pos*vec2(.89,1.4)).rgb;
      vec3 grain=texture2D(grit,pos*2.15).rgb;
      float water=smoothstep(.428,.559,patchy.r*.671+gr.r*.218+grain.r*.111);
      vec2 wave=rings(pos*2.26,time*1.31)+rings(pos*1.6+8.1,time*1.71);
      vec2 rough=(vec2(gr.r,grain.r)-.5)*(.074-.068*water)+(vec2(gr.g,grain.g)-.5)*(.035-.034*water);
      vec2 coord=vec2(1.-m.x,m.y)+rough+wave*.013*water;
      vec3 ref=texture2D(reflection,coord).rgb*.56;
      ref+=texture2D(reflection,coord+rough*.58).rgb*.22;
      ref+=texture2D(reflection,coord-rough*.68).rgb*.22;
      float b=1.-smoothstep(6.,12.,cameraPosition.y);
      vec3 rad=texture(irradiance,(P+vec3(6.4,.31,24.))/vec3(12.8,12.8,48.)).rgb*4.47;
      vec3 pavement=vec3(.051,.073,.071)*(.26+gr.r+grain.g*.44)*(1.+3.2*rad);
      float fresnel=pow(1.-abs(v.y),3.);
      float mask=clamp(.093+.568*water+fresnel*.282,0.,.96);
      float edge=abs(fract(P.z*.836+grain.r*.012)-.5);
      float seam=.5+.5*smoothstep(.0,.009,edge);
      if(daylight){
        pavement+=vec3(.32,.29,.24)*(.6+gr.r*.5);
        mask*=.22;
        wave=vec2(0.);
      }
      vec3 col=mix(pavement*seam,ref*(.7+.38*water),b*mask);
      col+=vec3(.013,.02,.021)*length(wave)*b*water;
      col*=.7+.3*smoothstep(.0,.26,.75-abs(P.x)+smoothstep(8.9,9.5,abs(P.z)));
      col=mix(col,daylight?vec3(.75,.72,.66):vec3(.064,.17,.188),1.-exp(-.029*d));
      gl_FragColor=vec4(col,1.);
    }`});
  const road=new T.Mesh(new T.PlaneGeometry(12,112),mat);
  road.rotation.x=-Math.PI/2;scene.add(road);return road;
}
