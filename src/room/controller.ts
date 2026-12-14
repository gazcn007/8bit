import { fixtures, viewpoints } from './apartment';
import { lens } from './lens';
import * as T from 'three';
import { buildScene, gallery, type Destination, type Interaction, type Target } from './scene';
import { cabinet } from './arcade';
import type { Art } from './textures';
export { loadArt } from './textures';

const clamp = T.MathUtils.clamp;
const start = new T.Vector3(0, 1.51, 3.4);

function constrain(pos: T.Vector3) {
  pos.x = clamp(pos.x, -4.08, 10.01);
  pos.z = clamp(pos.z, -2.42, 12.54);

  // The kitchen extends beyond the lounge's east wall.
  if (pos.x > 4.5) pos.z = clamp(pos.z, 4.22, 8.25);

  // Resolve against the nearest edge in each object's local coordinates.
  function solid(x: number, z: number, angle: number, w: number, d: number) {
    const a = Math.cos(angle),
      b = Math.sin(angle);
    let u = a * (pos.x - x) - b * (pos.z - z),
      v = b * (pos.x - x) + a * (pos.z - z);
    const du = w / 2 + 0.24 - Math.abs(u),
      dv = d / 2 + 0.24 - Math.abs(v);
    if (du <= 0 || dv <= 0) return;
    if (du < dv) u += u >= 0 ? du : -du;
    else v += v >= 0 ? dv : -dv;
    pos.x = x + a * u + b * v;
    pos.z = z - b * u + a * v;
  }
  solid(-3.89, 0.88, 0, 1.02, 3.68);
  solid(-0.72, -2.17, 0, 3.55, 1.46);
  solid(cabinet.x, cabinet.z, cabinet.yaw, cabinet.width, cabinet.depth);
  for (const [x, z, w, d] of fixtures) solid(x, z, 0, w, d);
  solid(3.92, 2.52, 0, 0.67, 2.42);
  const s = Math.sin(gallery.yaw),
    c = Math.cos(gallery.yaw);
  if (pos.x > 0.58) {
    const gap = -s * (gallery.x - pos.x) - c * (gallery.z - pos.z);
    if (gap < 0.97) {
      pos.x += s * (0.97 - gap);
      pos.z += c * (0.97 - gap);
    }
  }
}

export function createRoom(
  canvas: HTMLCanvasElement,
  art: Art,
  music: HTMLAudioElement,
  onOpen: (id: Interaction['id']) => void,
  onHover: (id?: Interaction['id']) => void
) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: false, alpha: false });
  const output = lens(renderer);
  const room = buildScene(art, renderer.extensions.has('EXT_color_buffer_float'));
  const camera = new T.PerspectiveCamera(59, 1, 0.035, 45);
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const keys = new Set<string>();
  const stick = new T.Vector2();
  const ray = new T.Raycaster();
  const pointer = new T.Vector2();
  const center = new T.Vector2();
  const abort = new AbortController();
  const options = { signal: abort.signal };
  let drag: { id: number; x: number; y: number; yaw: number; pitch: number; moved: boolean } | undefined;
  let yaw = 0,
    pitch = -0.066,
    suspended = false,
    atStart = true;
  let hovering: Interaction | undefined;
  let flight:
    | {
        target: Target;
        position: T.Vector3;
        look: T.Quaternion;
        initial: T.Quaternion;
        start: number;
        phase: 'in' | 'held' | 'out';
      }
    | undefined;
  let usingPointer = false;
  let dirty = true;

  function reset() {
    camera.position.copy(start);
    yaw = 0;
    pitch = -0.066;
    // On narrow screens start facing the machine and the window.
    if (camera.aspect < 1.18) {
      const narrow = clamp((0.96 - camera.aspect) / 0.5, 0, 1);
      camera.position.set(-0.55 * narrow, 1.48, 4.43);
      yaw = 0.145 * narrow;
    }
    camera.rotation.set(pitch, yaw, 0, 'YXZ');
    camera.updateMatrixWorld();
    flight = undefined;
    atStart = true;
    dirty = true;
  }

  function resize() {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!width || !height) return;
    camera.aspect = width / height;
    camera.fov = clamp(T.MathUtils.radToDeg(2 * Math.atan(0.916 / camera.aspect)), height < 500 ? 56 : 49, 76);
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.65, Math.sqrt(3050000 / (width * height))));
    renderer.setSize(width, height, false);
    output.resize();
    if (flight?.phase === 'held') {
      pose(1);
      output.draw(room.scene, camera);
    } else if (atStart && !flight) reset();
    dirty = true;
  }
  resize();
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);

  function outsideLounge(position: T.Vector3) {
    return position.z > 7.58 || position.x > 4.16;
  }

  function pick(mouse: T.Vector2) {
    // The portfolio is in the front room. Do not pick through partitions.
    if (outsideLounge(camera.position)) return;
    camera.updateMatrixWorld();
    ray.setFromCamera(mouse, camera);
    let nearest = Infinity;
    let selected: Interaction | undefined;
    for (const target of room.targets) {
      const [hit] = ray.intersectObject(target.face, false);
      if (hit && hit.distance < nearest) {
        selected = target;
        nearest = hit.distance;
      }
    }
    if (selected?.id === 'piano' && nearest > 3.4) return;
    // The keyboard sits below eye level. Let a visitor walk up to it and
    // press E without having to aim down at a single key.
    if (
      !selected &&
      mouse === center &&
      ray.ray.direction.x > 0.74 &&
      camera.position.distanceTo(room.piano.center) < 2.48 &&
      Math.abs(camera.position.z - room.piano.center.z) < 1.35
    )
      return room.piano;
    return selected;
  }

  function highlight(obj?: Interaction) {
    if (obj === hovering) return;
    hovering?.highlight?.(false);
    obj?.highlight?.(true);
    dirty = true;
    hovering = obj;
    onHover(obj?.id);
    canvas.style.cursor = obj ? 'pointer' : 'grab';
  }

  function begin(target: Target) {
    clear();
    const look = new T.Quaternion().setFromRotationMatrix(
      new T.Matrix4().lookAt(target.approach, target.center, camera.up)
    );
    flight = {
      target,
      position: camera.position.clone(),
      look,
      initial: camera.quaternion.clone(),
      start: performance.now(),
      phase: 'in',
    };
  }

  function pose(t: number) {
    if (!flight) return;
    const { target, position, initial, look } = flight;
    // Fit the wide print to the viewport before its selectable text appears.
    let end = target.approach;
    if (target.id === 'about') {
      const height = Math.max(1.55 / 0.86, 2.097 / (camera.aspect * 0.94));
      const distance = height / (2 * Math.tan(T.MathUtils.degToRad(camera.fov / 2)));
      end = target.approach.clone().sub(target.center).setLength(distance).add(target.center);
    }
    camera.position.lerpVectors(position, end, t);
    camera.quaternion.slerpQuaternions(initial, look, t);
  }

  function select(target?: Interaction) {
    if (!target || flight || suspended) return;
    // Play in the input event so browsers recognize the user's gesture.
    if (target.id === 'piano') return onOpen('piano');
    begin(target);
  }

  function zoomOut() {
    if (!flight) return;
    if (flight.phase === 'in') {
      pose(0);
      flight = undefined;
    } else if (flight.phase === 'held') {
      flight.phase = 'out';
      flight.start = performance.now();
    }
    dirty = true;
  }

  function clear() {
    keys.clear();
    stick.set(0, 0);
    drag = undefined;
    usingPointer = false;
    highlight();
    canvas.style.cursor = 'grab';
  }
  function track(e: PointerEvent) {
    pointer.set((2 * e.clientX) / canvas.clientWidth - 1, 1 - (2 * e.clientY) / canvas.clientHeight);
    usingPointer = true;
  }
  canvas.addEventListener(
    'pointerdown',
    (e) => {
      if (e.button !== 0 || drag || flight || suspended) return;
      canvas.focus({ preventScroll: true });
      canvas.setPointerCapture(e.pointerId);
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, yaw, pitch, moved: false };
    },
    options
  );
  canvas.addEventListener(
    'pointermove',
    (e) => {
      if (suspended || flight) return;
      if (!drag) {
        if (e.pointerType === 'mouse') {
          track(e);
          highlight(pick(pointer));
        }
        return;
      }
      if (e.pointerId !== drag.id) return;
      const x = e.clientX - drag.x,
        y = e.clientY - drag.y;
      if (!drag.moved && Math.hypot(x, y) < 5) return;
      drag.moved = true;
      atStart = usingPointer = false;
      highlight();
      canvas.style.cursor = 'grabbing';
      const k = Math.max(0.0037, 2.44 / canvas.clientWidth);
      yaw = drag.yaw + x * k;
      pitch = clamp(drag.pitch + y * Math.min(0.004, k), -1.37, 1.37);
      dirty = true;
    },
    options
  );
  canvas.addEventListener(
    'pointerup',
    (e) => {
      if (drag?.id !== e.pointerId) return;
      const click = !drag.moved;
      drag = undefined;
      canvas.style.cursor = 'grab';
      if (click) {
        track(e);
        select(pick(pointer));
      } else {
        dirty = true;
      }
    },
    options
  );
  canvas.addEventListener(
    'pointerleave',
    () => {
      usingPointer = false;
      highlight();
    },
    options
  );
  canvas.addEventListener('pointercancel', clear, options);
  window.addEventListener('blur', clear, options);
  window.addEventListener(
    'keydown',
    (e) => {
      if (suspended || e.metaKey || e.ctrlKey || e.altKey) return;
      const key = e.key.toLowerCase();
      if (key === 'escape' && flight) zoomOut();
      if (flight) return;
      if (key === 'r') reset();
      if (!e.repeat && (key === 'e' || (key === 'enter' && e.target === canvas))) select(hovering ?? pick(center));
      if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) {
        e.preventDefault();
        keys.add(key);
        usingPointer = atStart = false;
      }
    },
    options
  );
  window.addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()), options);
  const down = (key: string) => Number(keys.has(key));
  const velocity = new T.Vector2();

  let last = 0,
    lastPreview = -1;
  function frame(now: number) {
    if (suspended || document.hidden) return;
    const moving = keys.size > 0 || stick.lengthSq() > 0;
    if (!dirty && !moving && !flight && (reduced.matches || now - last < 32)) return;
    const dt = Math.min(0.06, (now - last) / 1000);
    last = now;
    if (flight) {
      const returning = flight.phase === 'out';
      const t =
        reduced.matches || outsideLounge(flight.position)
          ? 1
          : T.MathUtils.smootherstep(now - flight.start, 0, returning ? 420 : 540);
      pose(returning ? 1 - t : t);
      if (t >= 1 && !returning) {
        flight.phase = 'held';
        suspended = true;
        output.draw(room.scene, camera);
        onOpen(flight.target.id);
        return;
      }
      if (t >= 1) flight = undefined;
    } else {
      yaw += (down('arrowleft') - down('arrowright')) * dt * 1.68;
      pitch = clamp(pitch + (down('arrowup') - down('arrowdown')) * dt * 1.38, -1.37, 1.37);
      camera.rotation.set(pitch, yaw, 0, 'YXZ');
      if (moving) {
        velocity
          .set(down('d') - down('a') + stick.x, down('s') - down('w') + stick.y)
          .clampLength(0, 1)
          .multiplyScalar(dt * 2.48);
        camera.position.x += Math.cos(yaw) * velocity.x + Math.sin(yaw) * velocity.y;
        camera.position.z += -Math.sin(yaw) * velocity.x + Math.cos(yaw) * velocity.y;
        constrain(camera.position);
      }
      if (!drag && (dirty || moving)) highlight(pick(usingPointer ? pointer : center));
    }
    const t = reduced.matches ? 0 : now / 1000;
    room.piano.update(music.paused ? null : music.currentTime, reduced.matches);
    room.animate(t, t - lastPreview > 0.1);
    if (t - lastPreview > 0.1) lastPreview = t;
    output.draw(room.scene, camera);
    dirty = false;
  }
  renderer.setAnimationLoop(frame);

  return {
    reset,
    refreshMusic() {
      dirty = true;
    },
    visit(name: keyof typeof viewpoints) {
      const [x, z, angle, tilt] = viewpoints[name];
      clear();
      atStart = false;
      camera.position.set(x, start.y, z);
      yaw = angle;
      // Keep the village and bedside light together in a portrait viewport.
      if (name === 'Bedroom') yaw += 0.18 * clamp((1 - camera.aspect) / 0.55, 0, 1);
      pitch = tilt;
      dirty = true;
    },
    move(x: number, y: number) {
      stick.set(x, y);
      atStart = usingPointer = false;
    },
    setView(active: Destination | undefined, modal: boolean) {
      suspended = !!active || modal;
      if (suspended) {
        clear();
        // Menu entries, direct links and browser history can open a section
        // without an animation having started in the room.
        if (active && flight?.target.id !== active) {
          const target = room.targets.find((item) => item.id === active);
          if (target && target.id !== 'piano') begin(target);
        }
        if (flight && active) {
          flight.phase = 'held';
          pose(1);
          output.draw(room.scene, camera);
        }
      } else zoomOut();
      dirty = true;
    },
    dispose() {
      abort.abort();
      observer.disconnect();
      renderer.setAnimationLoop(null);
      room.dispose();
      output.dispose();
      renderer.dispose();
    },
  };
}
