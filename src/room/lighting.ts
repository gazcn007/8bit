import * as T from 'three';
import { ThemedTexture } from './model';

// The sun is outside the north-east corner. Its shadow map is static, so
// mullions, blinds and furniture only need to be rendered into it once.
export function lighting(scene: T.Scene) {
  const sky = new T.HemisphereLight();
  const sun = new T.DirectionalLight();
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 8, bottom: -8, near: 1, far: 40 });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.normalBias = 0.012;
  sun.shadow.bias = -0.00015;
  sun.shadow.autoUpdate = false;
  sun.shadow.needsUpdate = true;
  scene.add(sky, sun, sun.target);

  const artwork = new Set<ThemedTexture>();
  const lamps: { lamp: T.PointLight; color: T.Color; intensity: number }[] = [];
  const halos: { material: T.Material; opacity: number }[] = [];
  scene.traverse((obj) => {
    if (obj instanceof T.Mesh && obj.material.map instanceof ThemedTexture) artwork.add(obj.material.map);
    if (obj instanceof T.PointLight) {
      lamps.push({ lamp: obj, color: obj.color.clone(), intensity: obj.intensity });
    } else if (obj instanceof T.Sprite || (obj instanceof T.Mesh && obj.material.blending === T.AdditiveBlending)) {
      halos.push({ material: obj.material, opacity: obj.material.opacity });
    } else if (obj instanceof T.Mesh && obj.material instanceof T.MeshPhongMaterial) {
      obj.castShadow = !obj.material.transparent;
      obj.receiveShadow = true;
    }
  });

  return {
    setDaylight(day: boolean) {
      for (const texture of artwork) texture.setDaylight(day);
      sky.color.setHex(day ? 0xffefdc : 0xafa3ff);
      sky.groundColor.setHex(day ? 0xffb284 : 0x864f99);
      sky.intensity = day ? 2.7 : 0.72;
      sun.color.setHex(day ? 0xffb161 : 0x699fff);
      sun.intensity = day ? 6.4 : 1.05;
      sun.castShadow = day;
      if (day) {
        sun.target.position.set(0, 1, 5);
        sun.position.set(10, 10.3, -10);
      } else {
        sun.target.position.set(0, 0, 0);
        sun.position.set(1.7, 3.6, 1.52);
      }
      for (const { lamp, color, intensity } of lamps) {
        if (day) lamp.color.setHex(0xffa854);
        else lamp.color.copy(color);
        lamp.intensity = day ? intensity * 0.48 : intensity;
      }
      for (const { material, opacity } of halos) material.opacity = day ? opacity * 0.12 : opacity;
    },
    dispose() {
      sun.shadow.dispose();
    },
  };
}
