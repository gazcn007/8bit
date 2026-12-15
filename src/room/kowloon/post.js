import * as T from 'three';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { common } from './material.js';
// The room has its own lens. Only the street camera needs full-screen grading.
export function pipeline(renderer, scene, ground) {
  const size = common.resolution.value;
  const type = renderer.extensions.has('EXT_color_buffer_float') ? T.HalfFloatType : T.UnsignedByteType;
  const target = new T.WebGLRenderTarget(1, 1, {
    type,
    depthTexture: new T.DepthTexture(1, 1, T.UnsignedIntType),
  });
  const water = new T.WebGLRenderTarget(1, 1, { type });
  const mirror = new T.PerspectiveCamera();
  const bloom = new UnrealBloomPass(new T.Vector2(64, 64), 0.48, 0.47, 0.66);
  bloom.highPassUniforms.smoothWidth.value = 0.29;
  const uniforms = {
    ...common,
    film: { value: target.texture },
    zbuf: { value: target.depthTexture },
    proj: { value: new T.Vector4() },
    eye: { value: null },
    cameraWorld: { value: null },
  };
  const final = new FullScreenQuad(
    new T.ShaderMaterial({
      uniforms,
      depthTest: false,
      depthWrite: false,
      vertexShader: `varying vec2 U; void main(){U=uv;gl_Position=vec4(position.xy,0.,1.);}`,
      fragmentShader: `
      varying vec2 U;
      uniform sampler2D film,zbuf;
      uniform vec2 resolution;
      uniform vec4 proj;
      uniform float time;
      uniform bool daylight;
      uniform sampler2D grit;
      uniform vec3 eye;
      uniform mat4 cameraWorld;
      float noise(vec2 p){
        vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);
      }
      vec3 view(vec2 q){
        float z=proj.z/(proj.w-textureLod(zbuf,q,0.).x);
        return vec3((q*2.-1.)*proj.xy,-1.)*z;
      }
      float ao(vec2 q,float angle){
        vec3 p=view(q);if(p.z < -390.)return 1.;
        vec2 texel=1./resolution;
        vec3 a=view(q+vec2(texel.x,0.))-p,b=p-view(q-vec2(texel.x,0.));
        vec3 c=view(q+vec2(0.,texel.y))-p,d=p-view(q-vec2(0.,texel.y));
        vec3 normal=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d));
        float rad=clamp(-p.z*.044,.34,4.2);
        vec2 radius=min(vec2(.105),rad/(-p.z*2.*proj.xy));
        vec2 offs=vec2(cos(angle),sin(angle));
        float sum=0.;
        const int samples=6;

        for(int i=0;i<samples;i++){
          offs=mat2(-.73737,.67549,-.67549,-.73737)*offs;
          float disk=(float(i)+.87)/float(samples);
          vec2 sampleAt=q+offs*radius*disk*disk;
          vec3 v=view(sampleAt)-p;
          float ds=length(v);
          float facing=max(0.,dot(normal,v)/max(ds,.0001)-.079);
          float cover=facing*(1.-smoothstep(.0,rad,ds))*smoothstep(.001,.012,ds/rad);
          sum+=cover;
        }
        return clamp(1.-sum*(3.17/float(samples)),.327,1.);
      }
      // Integrate the lit humid air along each view ray, ending at the first solid surface.
      vec3 haze(vec2 q){
        if(abs(eye.x)>9.||abs(eye.z)>24.||eye.y>47.)return vec3(0.);
        vec3 delta=mat3(cameraWorld)*view(q);
        float d=min(length(delta),42.);
        vec3 dir=normalize(delta);
        float amount=0.;
        float jitter=noise(floor(gl_FragCoord.xy));
        float s=eye.z>0.?1.:-1.;
        const int slices=6;

        for(int i=0;i<slices;i++){
          vec3 p=eye+dir*d*(float(i)+jitter)/float(slices);
          vec2 off=p.xz-vec2(-.23,s*11.46)-vec2(.036,.024)*(p.y-5.);
          float width=.76+.008*p.y;
          float ray=exp(-dot(off,off)*.71/width);
          float striation=textureLod(grit,off*.17+time*.002,1.).r;
          amount+=ray*(.18+.82*striation)*smoothstep(-.16,.6,p.y)*(1.-smoothstep(29.,39.,p.y));
        }
        return vec3(.38,.748,.79)*(1.-exp(-.095*amount*d/float(slices)))*mix(1.,.454,smoothstep(.3,1.,abs(dir.y)));
      }
      vec3 compress(vec3 c){
        vec3 hi=max(c-.67,vec3(0.));
        return min(c,vec3(.67))+.347*(1.-exp(-hi*2.52));
      }
      void main(){
        vec2 p=U-.5,ab=p*dot(p,p)*.0038;
        vec3 col=vec3(texture2D(film,U+ab).r,texture2D(film,U).g,texture2D(film,U-ab).b);
        float occ=ao(U,6.28318*noise(floor(gl_FragCoord.xy)));
        col*=mix(1.,occ,1.-smoothstep(.41,.92,max(col.r,max(col.g,col.b))));
        col+=haze(U)*(daylight?vec3(1.7,1.1,.81):vec3(1.));
        col*=vec3(1.06,1.056,.996);
        col=max(col-vec3(.012,.008,.009),vec3(0.));
        col=compress(col);
        float l=dot(col,vec3(.222,.69,.088));
        col=mix(vec3(l),col,1.06);
        col*=1.-.48*dot(p,p);
        float grain=noise(gl_FragCoord.xy+127.*mod(floor(time*60.+.5),89.))-.5;
        col+=grain*(.028+.022*l);
        gl_FragColor=vec4(col,1.);
      }`,
    })
  );
  const forward = new T.Vector3(),
    up = new T.Vector3();
  return {
    render(camera, output) {
      const { x, y, z } = camera.position;
      if (output) size.set(output.width, output.height);
      else renderer.getDrawingBufferSize(size);
      const { x: w, y: h } = size;
      // Reflect the basis across the wet street. The window camera has an
      // off-centre frustum, so its horizontal lens shift also changes sign.
      const reflect = !common.daylight.value && y > 0 && Math.abs(x) < 10 && Math.abs(z) < 40;
      if (reflect) {
        water.setSize(Math.round(w * 0.28), Math.round(h * 0.28));
        mirror.copy(camera);
        mirror.projectionMatrix.elements[8] *= -1;
        mirror.position.y = -y;
        camera.getWorldDirection(forward);
        forward.y *= -1;
        up.set(0, 1, 0).applyQuaternion(camera.quaternion);
        up.y *= -1;
        mirror.up.copy(up);
        mirror.lookAt(forward.add(mirror.position));
        ground.visible = false;
        renderer.setRenderTarget(water);
        renderer.render(scene, mirror);
        ground.visible = true;
      }
      common.reflection.value = reflect ? water.texture : null;
      if (output) {
        // The apartment lens adds bloom, grain and glass refraction.
        renderer.setRenderTarget(output);
        renderer.render(scene, camera);
        renderer.setRenderTarget(null);
        return;
      }
      if (target.width !== w || target.height !== h) {
        target.setSize(w, h);
        bloom.setSize(Math.round(w * 0.31), Math.round(h * 0.31));
      }
      const a = camera.near,
        b = camera.far;
      uniforms.proj.value.set(
        1 / camera.projectionMatrix.elements[0],
        1 / camera.projectionMatrix.elements[5],
        (a * b) / (b - a),
        b / (b - a)
      );
      uniforms.eye.value = camera.position;
      uniforms.cameraWorld.value = camera.matrixWorld;
      renderer.setRenderTarget(target);
      renderer.render(scene, camera);
      bloom.strength = 0.247;
      bloom.threshold = 0.656;
      bloom.render(renderer, null, target, 0, false);
      renderer.setRenderTarget(null);
      final.render(renderer);
    },
    dispose() {
      water.dispose();
      target.dispose();
      bloom.dispose();
      final.material.dispose();
      final.dispose();
    },
  };
}
