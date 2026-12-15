import { bedBounds, entry, fixtures, viewpoints } from './apartment';
import { createStreets, doorstep } from './kowloon';
import { mouseLook, type MouseMode } from './mouseLook';
import { lens } from './lens';
import * as T from 'three';
import { buildScene, gallery, type Interaction, type Target } from './scene';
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

const bed = { id: 'bed', bounds: bedBounds } as const;
const exitDoor = {
  id: 'street',
  bounds: new T.Box3().setFromCenterAndSize(
    new T.Vector3(entry.x + 0.15, 1.38, entry.z), new T.Vector3(0.3, 2.76, entry.width)
  ),
} as const;
const homeDoor = {
  id: 'home',
  bounds: new T.Box3().setFromCenterAndSize(
    new T.Vector3(doorstep.x, 1.3, doorstep.z - 0.1), new T.Vector3(1.24, 2.6, 0.2)
  ),
} as const;
const duration = { drink: 45, shower: 5 };
export type RoomEffect = keyof typeof duration;
type Selection = Interaction | typeof bed | typeof exitDoor | typeof homeDoor | { id: RoomEffect; bounds: T.Box3 };
export type Action = Selection['id'];

export function createRoom(
  canvas: HTMLCanvasElement,
  art: Art,
  music: HTMLAudioElement,
  onOpen: (id: Action) => void,
  onHover: (id?: Action) => void,
  onMouseLook: (mode: MouseMode) => void,
  onMenu: () => void,
  onEffect: (id?: RoomEffect) => void,
  onOutside: (outside: boolean) => void
) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: false, alpha: false });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  const output = lens(renderer);
  const room = buildScene(art, renderer.extensions.has('EXT_color_buffer_float'));
  const streets = createStreets(renderer);
  const camera = new T.PerspectiveCamera(59, 1, 0.035, 45);
  const streetCamera = new T.PerspectiveCamera(72, 1, 0.05, 125);
  let outside = false;
  let daylight = false;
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
  let hovering: Selection | undefined;
  let pendingClick: Selection | undefined;
  let resumeLook = false;
  let flight:
    | {
        target: Target;
        position: T.Vector3;
        look: T.Quaternion;
        start: number;
        phase: 'in' | 'held' | 'out';
      }
    | undefined;
  let usingPointer = false;
  let dirty = true;
  reduced.addEventListener('change', () => { dirty = true; }, options);
  let effect: RoomEffect | undefined;
  let started = 0;

  function setEffect(next?: RoomEffect) {
    if (effect === next) return;
    effect = next;
    started = performance.now();
    room.drink.update(-1, camera, true);
    room.shower.update(0, 0);
    output.setEffect(0, 0, 0, false);
    onEffect(next);
    dirty = true;
  }

  function updateEffect(now: number) {
    if (!effect) return;
    const t = Math.max(0, (now - started) / 1000);
    const reducedMotion = reduced.matches;
    const smooth = T.MathUtils.smoothstep;
    let trip = 0;
    let rinse = 0;
    if (effect === 'drink') {
      // A room shortcut can move the camera away in the middle of a sip.
      room.drink.update(t, camera, reducedMotion || camera.position.x < 4.5 || !!flight);
      trip = reducedMotion ? 1 : smooth(t, 0.75, 2.45) * smooth(duration.drink - t, 0, 6);
    } else {
      rinse = reducedMotion ? 1 : smooth(t, 0, 0.48) * smooth(duration.shower - t, 0, 1.4);
      room.shower.update(reducedMotion ? 0 : t, rinse);
    }
    // Keep the interactive prints readable while the camera zooms in.
    output.setEffect(flight ? 0 : trip, flight ? 0 : rinse, t, reducedMotion);
  }
  const mouse = mouseLook(
    canvas,
    abort.signal,
    (mode) => {
      usingPointer = false;
      if (mode !== 'captured') keys.clear();
      canvas.style.cursor = mode === 'captured' ? 'none' : 'crosshair';
      dirty = true;
      onMouseLook(mode);
    },
    (dx, dy) => {
      if (suspended || flight?.phase === 'in' || (!dx && !dy)) return;
      // Mouse counts rotate the camera directly. Touch instead pulls the scene.
      yaw -= dx * 0.0024;
      pitch = clamp(pitch - dy * 0.0024, -1.37, 1.37);
      atStart = usingPointer = false;
      dirty = true;
    }
  );

  function changeLocation(street: boolean) {
    clearInput();
    flight = undefined;
    atStart = false;
    dirty = true;
    if (outside === street) return;
    outside = street;
    onOutside(street);
  }

  function enterStreet() {
    changeLocation(true);
    setEffect();
    camera.position.set(0.28, 1.54, 12.97);
    yaw = 0.058;
    pitch = 0.064;
  }

  function returnHome() {
    changeLocation(false);
    camera.position.set(-3.32, start.y, entry.z);
    yaw = -0.97;
    pitch = -0.08;
  }

  function reset() {
    changeLocation(false);
    camera.position.copy(start);
    yaw = 0;
    pitch = -0.066;
    // On narrow screens start facing the machine and the window.
    if (camera.aspect < 1.18) {
      const narrow = clamp((0.96 - camera.aspect) / 0.5, 0, 1);
      camera.position.set(0.14 * narrow, 1.48, 4.43);
      yaw = 0.25 * narrow;
    }
    camera.rotation.set(pitch, yaw, 0, 'YXZ');
    camera.updateMatrixWorld();
    atStart = true;
  }

  function streetView() {
    streetCamera.position.copy(camera.position);
    streetCamera.quaternion.copy(camera.quaternion);
    streetCamera.updateMatrixWorld();
    return streetCamera;
  }

  function drawRoom() {
    room.updateWindows(camera, streets);
    output.draw(room.scene, camera);
  }

  function resize() {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!width || !height) return;
    camera.aspect = width / height;
    camera.fov = clamp(
      T.MathUtils.radToDeg(2 * Math.atan(0.916 / camera.aspect)),
      height < 500 ? 56 : 49,
      76
    );
    camera.updateProjectionMatrix();
    streetCamera.aspect = camera.aspect;
    streetCamera.fov = camera.aspect < 1 ? 88 : 76;
    streetCamera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.65, Math.sqrt(3050000 / (width * height))));
    renderer.setSize(width, height, false);
    output.resize();
    if (flight?.phase === 'held') {
      pose(1);
      drawRoom();
    } else if (atStart && !flight) reset();
    dirty = true;
  }
  resize();
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);

  function outsideLounge(position: T.Vector3) {
    return position.z > 7.58 || position.x > 4.16;
  }

  const forward = new T.Vector3();
  const toward = new T.Vector3();
  function pick(mouse: T.Vector2, proximity = true) {
    camera.updateMatrixWorld();
    ray.setFromCamera(mouse, outside ? streetView() : camera);
    const { x, z } = camera.position;
    if (outside) {
      if (z > 9 && z < doorstep.z && Math.abs(x) < 3.1 && ray.ray.intersectsBox(homeDoor.bounds))
        return homeDoor;
      return;
    }
    // Direct clicks need a hit. E and the touch prompt also work at eye
    // level while facing the counter or tub, including from the room shortcut.
    const fixture = x > 4.58 ? room.drink : z > 8.04 && x < -0.73 ? room.shower : undefined;
    if (fixture) {
      if (fixture.id === effect) return;
      const { bounds } = fixture;
      if (ray.ray.intersectsBox(bounds)) return fixture;
      const reach = fixture.id === 'drink' ? 2.94 : 3.3;
      if (proximity && bounds.distanceToPoint(camera.position) < reach) {
        bounds.getCenter(toward).sub(camera.position).normalize();
        if (camera.getWorldDirection(forward).dot(toward) > 0.38) return fixture;
      }
      return;
    }
    if (z > 8.04 && x > -0.57 && x < 4.4) {
      if (ray.ray.intersectsBox(bedBounds)) return bed;
      if (proximity && bedBounds.distanceToPoint(camera.position) < 1.65) return bed;
      return;
    }
    if (outsideLounge(camera.position)) return;
    if (ray.ray.intersectsBox(exitDoor.bounds)) return exitDoor;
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

  function highlight(obj?: Selection) {
    if (!mouse.active) {
      const clickable = obj && (!('bounds' in obj) || ray.ray.intersectsBox(obj.bounds));
      canvas.style.cursor = clickable ? 'pointer' : 'crosshair';
    }
    if (obj === hovering) return;
    if (hovering && 'highlight' in hovering) hovering.highlight?.(false);
    if (obj && 'highlight' in obj) obj.highlight?.(true);
    dirty = true;
    hovering = obj;
    onHover(obj?.id);
  }

  function begin(target: Target) {
    clearInput();
    const look = new T.Quaternion().setFromRotationMatrix(
      new T.Matrix4().lookAt(target.approach, target.center, camera.up)
    );
    flight = {
      target,
      position: camera.position.clone(),
      look,
      start: performance.now(),
      phase: 'in',
    };
  }

  function pose(t: number) {
    if (!flight) return;
    const { target, position, look } = flight;
    // Leave the whole photo frame visible, including on portrait displays.
    let end = target.approach;
    if (target.id === 'gallery') {
      const height = Math.max(1.55 / 0.86, 2.097 / (camera.aspect * 0.94));
      const distance = height / (2 * Math.tan(T.MathUtils.degToRad(camera.fov / 2)));
      end = target.approach.clone().sub(target.center).setLength(distance).add(target.center);
    }
    camera.position.lerpVectors(position, end, t);
    // The player can turn as soon as the camera starts returning.
    camera.rotation.set(pitch, yaw, 0, 'YXZ');
    camera.quaternion.slerp(look, t);
  }

  function select(target?: Selection) {
    if (!target || flight || suspended) return;
    // Play in the input event so browsers recognize the user's gesture.
    if (target.id === 'piano' || 'bounds' in target) return onOpen(target.id);
    begin(target);
  }

  function zoomOut() {
    if (!flight) return;
    if (flight.phase === 'in' || outside) {
      pose(0);
      flight = undefined;
    } else if (flight.phase === 'held') {
      flight.phase = 'out';
      flight.start = performance.now();
    }
    dirty = true;
  }

  function clearInput() {
    keys.clear();
    stick.set(0, 0);
    drag = undefined;
    pendingClick = undefined;
    usingPointer = false;
    highlight();
  }
  function release() {
    resumeLook = false;
    mouse.stop();
    clearInput();
  }
  function track(e: PointerEvent) {
    pointer.set((2 * e.clientX) / canvas.clientWidth - 1, 1 - (2 * e.clientY) / canvas.clientHeight);
    usingPointer = true;
  }
  canvas.addEventListener(
    'pointerdown',
    (e) => {
      if (e.button !== 0 || drag || suspended) return;
      if (flight) {
        if (flight.phase === 'out' && e.pointerType === 'mouse') mouse.start();
        return;
      }
      pendingClick = undefined;
      canvas.focus({ preventScroll: true });
      if (e.pointerType === 'mouse') {
        if (mouse.active) pendingClick = pick(center);
        else {
          track(e);
          pendingClick = pick(pointer, false);
          if (!pendingClick) mouse.start();
        }
        return;
      }
      mouse.stop();
      canvas.setPointerCapture(e.pointerId);
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, yaw, pitch, moved: false };
    },
    options
  );
  canvas.addEventListener(
    'pointermove',
    (e) => {
      if (suspended || flight || mouse.active) return;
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
      if (click) {
        track(e);
        pendingClick = pick(pointer, false);
      } else {
        dirty = true;
      }
    },
    options
  );
  // Touch sends a synthetic click after pointerup. Open the dialog on
  // that click so the same tap can't land on a newly opened choice.
  canvas.addEventListener(
    'click',
    () => {
      if (suspended || flight) return;
      select(pendingClick);
      pendingClick = undefined;
    },
    options
  );
  canvas.addEventListener(
    'pointerleave',
    () => {
      usingPointer = false;
      if (!suspended && !drag && !flight) highlight(pick(center));
    },
    options
  );
  canvas.addEventListener('pointercancel', clearInput, options);
  window.addEventListener('blur', release, options);
  window.addEventListener(
    'keydown',
    (e) => {
      if (suspended || e.metaKey || e.ctrlKey || e.altKey) return;
      const key = e.key.toLowerCase();
      if (key === 'escape' && flight) zoomOut();
      if (mouse.active && (key === 'escape' || key === 'tab')) return mouse.stop();
      if (flight) return;
      if (key === 'm' && !e.repeat) return onMenu();
      if (key === 'r') reset();
      if (!e.repeat && (key === 'e' || (key === 'enter' && e.target === canvas)))
        select(hovering ?? pick(center));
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

  // A deliberate step into either doorway crosses the threshold. Sliding
  // sideways along a wall or backing up beside a door stays in the scene.
  function walk(dt: number) {
    velocity
      .set(down('d') - down('a') + stick.x, down('s') - down('w') + stick.y)
      .clampLength(0, 1)
      .multiplyScalar(dt * (outside ? 1.72 : 2.48));
    const cos = Math.cos(yaw);
    const sin = Math.sin(yaw);
    const dx = cos * velocity.x + sin * velocity.y;
    const dz = -sin * velocity.x + cos * velocity.y;
    const advancing = velocity.y < 0;
    const p = camera.position;
    if (outside) {
      if (streets.allowed(p.x + dx, p.z)) p.x += dx;
      if (streets.allowed(p.x, p.z + dz)) p.z += dz;
      if (advancing && cos < -0.65 && p.z > doorstep.z - 0.39 && Math.abs(p.x - doorstep.x) < 0.53) {
        returnHome();
      }
    } else {
      p.x += dx;
      p.z += dz;
      constrain(p);
      if (advancing && sin > 0.65 && p.x < entry.x + 0.55 && Math.abs(p.z - entry.z) < 1) {
        enterStreet();
      }
    }
  }

  let last = 0,
    lastPreview = -1;
  function frame(now: number) {
    if (document.hidden) return;
    if (suspended) {
      // A close-up holds the camera still but the photographs keep changing.
      if (flight?.target.id === 'gallery' && room.updateGallery(now, reduced.matches)) {
        drawRoom();
      }
      return;
    }
    if (!outside && room.updateGallery(now, reduced.matches)) dirty = true;
    if (effect && now - started >= duration[effect] * 1000) setEffect();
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
        updateEffect(now);
        drawRoom();
        onOpen(flight.target.id);
        return;
      }
      if (t >= 1) flight = undefined;
    } else {
      yaw += (down('arrowleft') - down('arrowright')) * dt * 1.68;
      pitch = clamp(pitch + (down('arrowup') - down('arrowdown')) * dt * 1.38, -1.37, 1.37);
      if (moving) walk(dt);
      camera.rotation.set(pitch, yaw, 0, 'YXZ');
      if (!drag && (dirty || moving)) highlight(pick(usingPointer ? pointer : center));
    }
    const t = reduced.matches ? 0 : now / 1000;
    if (outside && !flight) {
      streets.render(streetView(), t, daylight);
      dirty = false;
      return;
    }
    updateEffect(now);
    room.piano.update(music.paused ? null : music.currentTime, reduced.matches);
    room.animate(t, t - lastPreview > 0.1);
    if (t - lastPreview > 0.1) lastPreview = t;
    drawRoom();
    dirty = false;
  }
  renderer.setAnimationLoop(frame);

  return {
    reset,
    enterStreet,
    returnHome,
    setEffect,
    startMouseLook() {
      if (!suspended && (!flight || flight.phase === 'out')) mouse.start();
    },
    resumeMouseLook() {
      // Called directly by the click that dismisses a dialog or close-up.
      if (resumeLook && document.hasFocus()) mouse.start();
      resumeLook = false;
    },
    setDaylight(day: boolean) {
      daylight = day;
      setEffect();
      room.setDaylight(day);
      output.setDaylight(day);
      dirty = true;
    },
    refreshMusic() {
      dirty = true;
    },
    visit(name: keyof typeof viewpoints) {
      const [x, z, angle, tilt] = viewpoints[name];
      changeLocation(false);
      camera.position.set(x, start.y, z);
      yaw = angle;
      // Keep the window and bedside light together in a portrait viewport.
      if (name === 'Bedroom') yaw += 0.18 * clamp((1 - camera.aspect) / 0.55, 0, 1);
      pitch = tilt;
    },
    move(x: number, y: number) {
      stick.set(x, y);
      atStart = usingPointer = false;
    },
    setView(active: Target['id'] | undefined, modal: boolean) {
      suspended = !!active || modal;
      if (suspended) {
        resumeLook ||= mouse.active;
        mouse.stop();
        clearInput();
        // Menu entries, direct links and browser history can open a section
        // without an animation having started in the room.
        if (active && flight?.target.id !== active) {
          const target = room.targets.find((item) => item.id === active);
          if (target && target.id !== 'piano') begin(target);
        }
        if (flight && active) {
          flight.phase = 'held';
          pose(1);
          updateEffect(performance.now());
          drawRoom();
        }
      } else {
        resumeLook = false;
        zoomOut();
      }
      dirty = true;
    },
    dispose() {
      abort.abort();
      observer.disconnect();
      renderer.setAnimationLoop(null);
      room.dispose();
      streets.dispose();
      output.dispose();
      renderer.dispose();
    },
  };
}
