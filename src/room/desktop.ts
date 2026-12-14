import * as T from 'three';
import {
  ball,
  black,
  box,
  cable,
  cylinder,
  glow,
  group,
  ink,
  light,
  lit,
  mesh,
  paint,
  plane,
  shadow,
} from './model';

// Widths in key units. Blank corners on the fifth row are part of the case.
type Key = string | [string, number];
const rows: Key[][] = [
  ['Esc', '!1', '@2', '#3', '$4', '%5', '^6', '&7', '*8', '(9', ')0', '_-', '+=', '|\\', '~`'],
  [['Tab', 1.5], ...'QWERTYUIOP', '{[', '}]', ['Delete', 1.5]],
  [['Control', 1.75], ...'ASDFGHJKL', ':;', '"\'', ['↵ Return', 2.25]],
  [['⇧ Shift', 2.25], ...'ZXCVBNM', '<,', '>.', '?/', ['⇧ Shift', 1.75], 'Fn'],
  ['Alt', ['⌘', 1.5], [' ', 6], ['⌘', 1.5], 'Alt'],
];

function keycaps() {
  // All legends share a single texture and one mesh. Each ring defines a
  // cross-section of the tapered skirt, lip and dished top of a key.
  const vertices: number[] = [],
    indices: number[] = [],
    uv: number[] = [],
    colors: number[] = [];
  const atlas = paint(1920, 640, (c) => {
    c.scale(128, 128);
    c.textBaseline = 'top';
    rows.forEach((row, r) => {
      let x = r === 4 ? 1.5 : 0;
      for (const key of row) {
        const [title, w] = typeof key === 'string' ? [key, 1] : key;
        const pink = r === 4 || title === 'Esc' || title === '↵ Return';
        const modifier = w > 1 || title === 'Fn';
        c.fillStyle = pink ? '#ff3f74' : modifier ? '#503353' : '#3d4182';
        c.fillRect(x, r, w, 1);
        const gradient = c.createLinearGradient(x, r, x, r + 1);
        gradient.addColorStop(0, '#ffffff4d');
        gradient.addColorStop(0.53, '#ffffff05');
        gradient.addColorStop(1, '#100e3544');
        c.fillStyle = gradient;
        c.fillRect(x, r, w, 1);
        c.fillStyle = pink ? '#49254c' : modifier ? '#fa6096' : '#9cffc3';
        if (!modifier && !pink && title.length === 2) {
          c.font = 'bold .26px sans-serif';
          c.fillText(title[0], x + 0.217, r + 0.16);
          c.fillText(title[1], x + 0.217, r + 0.52);
        } else {
          c.font = modifier || pink ? 'bold .177px sans-serif' : 'bold .335px sans-serif';
          c.fillText(title === '⌘' ? '◇' : title, x + 0.24, r + (modifier || pink ? 0.39 : 0.19));
          if (title === 'Tab') {
            c.fillText('⇤', x + 0.24, r + 0.17);
            c.fillText('⇥', x + 0.24, r + 0.59);
          } else if (title === 'Alt' || title === '⌘') {
            c.fillText(title === 'Alt' ? 'Opt' : title, x + w - 0.53, r + 0.19);
          }
        }
        const steps = 16;
        const h = [0.565, 0.52, 0.5, 0.5, 0.49][r];
        for (const [layer, [margin, y, brightness]] of [
          [0.022, 0, 0.26],
          [0.024, 0.1, 0.42],
          [0.125, h - 0.044, 0.68],
          [0.142, h - 0.005, 0.98],
          [0.159, h, 1.1],
          [0.198, h - 0.009, 1],
          [0.32, h - 0.036, 0.97],
        ].entries()) {
          const base = vertices.length / 3;
          for (let j = 0; j < steps; j++) {
            const corner = Math.floor(j / 4);
            const a = ((corner + (j % 4) / 3) * Math.PI) / 2;
            const radius = 0.052;
            const dx =
              (corner === 0 || corner === 3 ? w - margin - radius : margin + radius) + Math.cos(a) * radius;
            const dz = (corner < 2 ? 1 - margin - radius : margin + radius) + Math.sin(a) * radius;
            vertices.push(x + dx - 7.5, y + (dz - 0.5) * (0.05 * r - 0.076), r + dz - 2.5);
            uv.push((x + dx) / 15, 1 - (r + dz) / 5);
            colors.push(brightness, brightness, brightness);
            if (layer > 0) {
              const p = base + j,
                q = base + ((j + 1) % steps);
              indices.push(p - steps, p, q, q, q - steps, p - steps);
            }
          }
        }
        const top = vertices.length / 3 - steps;
        for (let j = 1; j < steps - 1; j++) indices.push(top, top + j + 1, top + j);
        x += w;
      }
    });
  });
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  const material = new T.MeshPhongMaterial({ map: atlas, vertexColors: true, shininess: 18, specular: 0x181228 });
  return new T.Mesh(geo, material);
}

function compactKeyboard(table: T.Group) {
  const keyboard = group(table, -0.328, 0.899, 0.802);
  keyboard.scale.setScalar(0.056);
  keyboard.rotation.x = 0.044;
  box(keyboard, 0x191825, 0, -0.095, 0, 15.62, 0.69, 5.66, 0.16);
  box(keyboard, 0x383340, 0, 0.168, 0, 15.61, 0.285, 5.65, 0.089);
  box(keyboard, 0x090811, 0, 0.303, -0.5, 15.12, 0.05, 4.07, 0.024);
  box(keyboard, 0x090811, -0.5, 0.303, 2, 11.12, 0.05, 1.07, 0.024);
  const caps = keycaps();
  caps.position.y = 0.318;
  keyboard.add(caps);
  cable(table, black, 0.009, [
    [-0.547, 0.905, 0.65],
    [-0.56, 0.874, 0.546],
    [-0.464, 0.874, 0.476],
    [-0.287, 0.912, 0.469],
  ]);
  const helix = [];
  for (let i = 0; i <= 132; i++) {
    const angle = (i * Math.PI) / 4;
    helix.push(
      new T.Vector3(-0.287 + 0.02 * Math.sin(angle), 0.892 + 0.02 * Math.cos(angle), 0.469 - i * 0.00235)
    );
  }
  const coil = new T.CatmullRomCurve3(helix);
  mesh(table, new T.TubeGeometry(coil, 176, 0.007, 7), 0x181629, 0, 0, 0);
  cable(table, black, 0.008, [
    [-0.288, 0.91, 0.16],
    [-0.31, 0.9, 0.096],
    [-0.71, 0.874, 0.046],
    [-0.84, 0.714, 0.012],
  ]);
}

function mouse(table: T.Group, halo: T.Texture) {
  const pad = group(table, 0.414, 0.87, 0.69);
  box(pad, lit(0x168bde), 0, 0, 0, 0.493, 0.012, 0.559, 0.006);
  box(pad, 0x151527, 0, 0.009, 0, 0.496, 0.018, 0.561, 0.009);
  const body = group(pad, -0.022, 0.035, 0.045, -0.18);
  shadow(body, halo, 0, -0.014, 0, 0.37, 0.56);
  ball(body, lit(0x0ad6ff), 0, 0.024, 0, 0.078).scale.set(1, 0.16, 1.54);
  ball(body, 0x201c2b, 0, 0.037, 0, 0.077).scale.set(1, 0.81, 1.55);
  cylinder(body, black, 0, 0.092, -0.045, 0.022, 0.015).rotation.z = Math.PI / 2;
  box(body, lit(0x2ad9ff), 0, 0.096, 0.045, 0.023, 0.003, 0.021).rotation.y = 0.79;
  cable(pad, black, 0.005, [
    [0.0, 0.053, -0.065],
    [0.045, 0.026, -0.171],
    [0.16, 0.025, -0.32],
    [0.103, 0.007, -0.55],
    [0.09, 0.005, -0.687],
  ]);
}

// Small fittings facing the open side of the case.
function disc(
  p: T.Object3D,
  color: number | T.Material,
  x: number,
  y: number,
  z: number,
  r: number,
  depth = 0.008
) {
  return cylinder(p, color, x, y, z, r, depth, r, 32).rotateX(Math.PI / 2);
}

function graphicsCard(p: T.Group) {
  const gpu = group(p, -0.023, 0.288, 0.135);
  box(gpu, 0x24242a, 0, 0, -0.005, 0.77, 0.341, 0.105, 0.025);

  // The two fin stacks meet at the waist of the brushed aluminium frame.
  const outline = new T.Shape();
  outline.moveTo(-0.386, -0.145);
  outline.quadraticCurveTo(-0.386, -0.169, -0.362, -0.169);
  outline.lineTo(-0.17, -0.169);
  outline.quadraticCurveTo(-0.144, -0.169, -0.129, -0.151);
  outline.lineTo(-0.009, -0.015);
  outline.quadraticCurveTo(0.003, 0, -0.009, 0.015);
  outline.lineTo(-0.129, 0.151);
  outline.quadraticCurveTo(-0.144, 0.169, -0.17, 0.169);
  outline.lineTo(-0.362, 0.169);
  outline.quadraticCurveTo(-0.386, 0.169, -0.386, 0.145);
  outline.closePath();
  const fins = paint(1024, 128, (c) => {
    c.fillStyle = '#090a0e';
    c.fillRect(0, 0, 1024, 128);
    const shine = c.createLinearGradient(0, 0, 1024, 128);
    shine.addColorStop(0, '#434451');
    shine.addColorStop(0.72, '#686872');
    shine.addColorStop(1, '#363741');
    c.fillStyle = shine;
    for (let x = 0; x < 1024; x += 9) c.fillRect(x, 0, 3, 128);
  });
  const grille = new T.ShapeGeometry(outline);
  const uv = grille.getAttribute('uv');
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 2.5 + 1, uv.getY(i) + 0.5);
  for (const side of [0, Math.PI]) {
    const shell = group(gpu);
    shell.rotation.z = side;
    mesh(
      shell,
      new T.ExtrudeGeometry(outline, {
        depth: 0.108,
        bevelThickness: 0.009,
        bevelSize: 0.007,
        bevelSegments: 3,
        curveSegments: 5,
      }),
      0xccc6ba,
      0,
      0,
      -0.05
    );
    mesh(shell, grille, new T.MeshPhongMaterial({ map: fins }), -0.003, 0, 0.068);
  }
  const badge = ink(
    paint(512, 88, (c) => {
      c.fillStyle = '#1e1e26';
      c.fillRect(0, 0, 512, 88);
      c.fillStyle = '#e0dace';
      c.font = 'bold 83px sans-serif';
      c.fillText('RTX 5080', 8, 74, 492);
    })
  );
  plane(gpu, badge, -0.072, -0.116, 0.049, 0.104, 0.02).rotation.z = 0.845;
  const sign = ink(
    paint(512, 64, (c) => {
      c.fillStyle = '#78746f';
      c.fillRect(0, 0, 512, 64);
      c.fillStyle = '#f8fff1';
      c.font = 'bold 60px sans-serif';
      c.fillText('GEFORCE RTX', 15, 54, 480);
    })
  );
  plane(gpu, sign, -0.264, 0.177, 0.003, 0.191, 0.025).rotation.x = -Math.PI / 2;
}

function motherboard(p: T.Group, halo: T.Texture) {
  const board = group(p, -0.113, 0.723, 0.008);
  box(board, 0x151720, 0, 0, 0, 0.538, 0.52, 0.023);
  for (let i = 0; i < 11; i++) {
    box(board, 0x44404a, -0.207 + i * 0.036, 0.212, 0.056, 0.023, 0.054, 0.072);
    cylinder(board, 0x938786, -0.2 + i * 0.035, -0.2, 0.033, 0.011, 0.041, 0.011, 9).rotation.x = Math.PI / 2;
  }
  box(board, 0x21212d, -0.23, 0.051, 0.056, 0.095, 0.262, 0.089, 0.013);
  box(board, 0x272934, -0.122, -0.153, 0.061, 0.278, 0.076, 0.087, 0.009);
  box(board, 0x3a3638, -0.093, 0.065, 0.098, 0.214, 0.216, 0.125, 0.031);
  box(board, 0x191823, -0.093, 0.065, 0.161, 0.19, 0.193, 0.044, 0.018);
  disc(board, 0x918472, -0.033, 0.124, 0.184, 0.025);
  disc(board, black, -0.033, 0.124, 0.191, 0.013);
  const palette = [0xf2e6ff, 0x7df7ff, 0x96ffe7, 0xcfff92, 0xffad4c, 0xff3d7a];
  for (let i = 0; i < 2; i++) {
    const x = 0.048 + i * 0.037;
    box(board, 0x1a1b26, x, 0.027, 0.091, 0.033, 0.401, 0.108, 0.009);
    for (let j = 0; j < 18; j++) {
      box(
        board,
        lit(palette[Math.floor(j / 3)]),
        x,
        0.216 - j * 0.022,
        0.148,
        0.014,
        j > 5 && j < 12 ? 0.006 : 0.014,
        0.008
      );
    }
  }
  for (let i = 0; i < 30; i++)
    box(board, lit(palette[Math.floor(i / 5)]), 0.114, 0.213 - i * 0.013, 0.113, 0.01, 0.007, 0.01);
  for (let i = 0; i < 14; i++) {
    const color = i < 5 ? 0xff3217 : i < 9 ? 0xffaa21 : 0xaaff32;
    box(board, lit(color), 0.27, 0.244 - i * 0.037, 0.017, 0.013, 0.014, 0.016);
    glow(board, halo, color, 0.27, 0.244 - i * 0.037, 0.032, 0.123, 0.133, 0.73);
  }

  // Sleeved power leads and the two braided cooling hoses.
  for (let i = 0; i < 8; i++) {
    const offset = i * 0.009;
    cable(board, i % 2 ? 0x17121a : 0x383037, 0.006, [
      [0.173 + offset, 0.21, 0.058],
      [0.146 + offset, 0.126, 0.16],
      [0.227 + offset, 0.005, 0.142],
      [0.363 + offset, -0.074, 0.088],
      [0.392 + offset, -0.14, -0.015],
    ]);
  }
  for (let i = 0; i < 5; i++) {
    const dx = 0.014 * i;
    cable(p, 0x18151b, 0.008, [
      [0.168 + dx, 0.451, 0.107],
      [0.185 + dx, 0.521, 0.103],
      [0.255 + dx, 0.52, 0.066],
      [0.283 + dx, 0.458, -0.01],
    ]);
  }
  const hose = 0x211d28;
  cable(p, hose, 0.022, [
    [-0.292, 0.831, 0.19],
    [-0.331, 0.963, 0.195],
    [-0.313, 1.061, 0.179],
    [-0.128, 1.084, 0.154],
    [0.234, 0.936, 0.123],
    [0.358, 0.898, 0.045],
  ]);
  cable(p, hose, 0.022, [
    [-0.291, 0.726, 0.19],
    [-0.342, 0.647, 0.197],
    [-0.256, 0.593, 0.217],
    [-0.081, 0.608, 0.22],
    [0.23, 0.687, 0.153],
    [0.359, 0.724, 0.048],
  ]);
  for (const y of [0.898, 0.724]) {
    disc(p, 0x817a78, 0.357, y, 0.022, 0.037, 0.033);
    disc(p, black, 0.357, y, 0.041, 0.031, 0.029);
  }
}

function itxBuild(table: T.Group, halo: T.Texture) {
  const p = group(table, 1.318, 0.864, 0.505, -0.225);
  const frame = 0x20212c;
  shadow(p, halo, 0, 0.002, 0, 1.81, 1.02);
  box(p, black, 0, 0.019, 0, 0.944, 0.035, 0.509, 0.015);
  box(p, frame, -0.05, 0.07, 0.211, 0.773, 0.095, 0.036, 0.014);
  // Open top handle and right-side cable slots.
  box(p, frame, -0.074, 0.512, -0.027, 0.7, 0.968, 0.031);
  box(p, frame, 0, 1.061, -0.027, 0.864, 0.04, 0.031, 0.006);
  for (const x of [-0.352, 0.352]) box(p, frame, x, 1.007, -0.027, 0.161, 0.106, 0.031);
  box(p, frame, 0.414, 0.518, -0.027, 0.04, 0.97, 0.031);
  for (const y of [0.08, 0.343, 0.578, 0.81, 0.981]) box(p, frame, 0.331, y, -0.027, 0.141, 0.081, 0.031);
  box(p, 0x171622, 0.028, 0.748, -0.124, 0.856, 0.493, 0.143, 0.017);
  for (let i = 0; i < 38; i++) box(p, 0x443f46, -0.375 + i * 0.022, 0.748, -0.198, 0.009, 0.451, 0.009);
  for (let i = 0; i < 17; i++) box(p, black, 0.229, 0.581 + i * 0.019, -0.004, 0.11, 0.009, 0.016);
  for (const x of [-0.398, 0.404])
    for (const y of [0.961, 0.605, 0.29, 0.125]) disc(p, 0x69636e, x, y, -0.008, 0.009);
  graphicsCard(p);
  motherboard(p, halo);
  disc(p, black, -0.273, 0.072, 0.236, 0.024);
  disc(p, lit(0x80ff58), -0.273, 0.072, 0.24, 0.016);
  disc(p, black, -0.273, 0.072, 0.244, 0.011);
  disc(p, 0x787785, -0.218, 0.072, 0.231, 0.013);
  glow(p, halo, 0x8bff4a, -0.273, 0.072, 0.25, 0.1, 0.1, 0.39);
  glow(p, halo, 0xff340d, 0.249, 0.857, 0.018, 0.409, 0.375, 0.77);
  glow(p, halo, 0xff8014, 0.215, 0.556, 0.021, 0.39, 0.316, 0.64);
  light(p, 0xff631c, 0.185, 0.58, 0.256, 0.711, 0.096);
  cable(table, 0x161521, 0.019, [
    [1.43, 0.987, 0.32],
    [1.565, 0.91, 0.275],
    [1.52, 0.886, 0.144],
    [1.398, 0.888, 0.061],
    [1.25, 0.816, 0.012],
  ]);
  return p;
}

export function desktop(table: T.Group, halo: T.Texture) {
  shadow(table, halo, -0.33, 0.865, 0.785, 1.65, 0.653);
  compactKeyboard(table);
  mouse(table, halo);
  const pc = itxBuild(table, halo);
  const hitMaterial = new T.MeshBasicMaterial({ transparent: true, opacity: 0 });
  const keys = box(table, hitMaterial, -0.328, 0.913, 0.802, 0.895, 0.115, 0.325);
  const tower = box(pc, hitMaterial, 0, 0.545, 0.014, 0.87, 1.093, 0.414);
  keys.visible = tower.visible = false;
  return { keys, tower };
}
