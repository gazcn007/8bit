import * as T from 'three';
import nightView from '../assets/room/night-city-night.webp';
import morningView from '../assets/room/night-city-morning.webp';
import sideNightView from '../assets/room/night-city-side-night.webp';
import sideMorningView from '../assets/room/night-city-side-morning.webp';
import player from '../assets/characters/walking.gif';
import block from '../assets/items/mario-block.gif';
import { paint, randomSequence, ThemedTexture } from './model';

async function loadImage(src: string) {
  const img = new Image();
  img.src = src;
  await img.decode();
  return img;
}

async function loadCity(view: string, side: string) {
  const [front, back] = await Promise.all([loadImage(view), loadImage(side)]);
  return { front, back };
}

export async function loadArt() {
  const [night, morning, prints, arcadeBackground, sprite, question] = await Promise.all([
    loadCity(nightView, sideNightView),
    loadCity(morningView, sideMorningView),
    loadImage('/room/triptych.webp'),
    loadImage('/room/level-one.webp'),
    loadImage(player),
    loadImage(block),
    document.fonts.load('500 36px "Space Grotesk"'),
    document.fonts.load('900 96px "Barlow Condensed"'),
    document.fonts.load('16px "Press Start 2P"'),
  ]);
  return { night, morning, prints, arcadeBackground, sprite, question };
}

export type Art = Awaited<ReturnType<typeof loadArt>>;

export function gadgetPoster(art: Art) {
  return new ThemedTexture(600, 960, (c, day) => {
    const width = art.prints.width / 3;
    c.fillStyle = day ? '#fff4e5' : '#110e22';
    c.fillRect(0, 0, 600, 960);
    c.drawImage(art.prints, width + 3, 0, width - 6, art.prints.height, 0, 0, 600, 758);
    c.fillStyle = day ? '#11675d' : '#37ead6';
    c.fillRect(0, 751, 600, 7);
    c.font = '900 128px "Barlow Condensed"';
    c.fillStyle = day ? '#321c13' : '#fff6ea';
    c.fillText('GADGETS', 20, 879, 551);
    c.font = 'bold 22px monospace';
    c.fillStyle = day ? '#11675d' : '#37ead6';
    c.fillText('02   /   MUSIC + TECH', 26, 931);
    for (let j = 0; j < 27; j++) c.fillRect(461 + j * 4.2, 912, j % 3 === 0 ? 4 : 2, 20);
    const shade = c.createLinearGradient(0, 0, 140, 960);
    shade.addColorStop(0, 'rgba(255,175,237,0.22)');
    shade.addColorStop(0.5, 'rgba(27,10,52,0)');
    shade.addColorStop(1, 'rgba(24,7,44,0.13)');
    c.fillStyle = shade;
    c.fillRect(0, 0, 600, 960);
  });
}

export function marquee() {
  return new ThemedTexture(1024, 252, (c, day) => {
    c.fillStyle = day ? '#572516' : '#260632';
    c.fillRect(0, 0, 1024, 252);
    c.transform(1, 0, -0.19, 1, 26, 0);
    c.textAlign = 'center';
    c.font = '900 250px "Barlow Condensed"';
    c.shadowColor = day ? '#ff860e' : '#ff1177';
    c.shadowBlur = 32;
    for (const side of [0, 1]) {
      c.fillStyle = day ? '#ff982c' : '#ff2386';
      for (let i = 0; i < 4; i++) c.fillRect(side ? 866 : 4, 53 + i * 38, 154, 19);
    }
    c.lineWidth = 12;
    c.strokeStyle = day ? '#ff8824' : '#ff1183';
    c.strokeText('ARCADE', 506, 217, 710);
    c.fillStyle = '#fff1ed';
    c.fillText('ARCADE', 512, 202, 710);
    c.fillText('ARCADE', 512, 202, 710);
  });
}

export function preview(art: Art) {
  const tex = paint(512, 394, () => {});
  const c = tex.image.getContext('2d') as CanvasRenderingContext2D;
  c.imageSmoothingEnabled = false;
  const shade = c.createRadialGradient(256, 185, 90, 256, 185, 315);
  shade.addColorStop(0, '#50168c00');
  shade.addColorStop(0.86, '#21004e49');
  shade.addColorStop(1, '#120424bf');
  function redraw(t: number) {
    c.drawImage(art.arcadeBackground, -28, 0, 1260, 394);
    c.drawImage(art.question, 319, 168, 52, 52);
    c.drawImage(art.sprite, 134, 141 - Math.max(0, Math.sin(t * 2.7)) * 67, 200, 200);
    c.fillStyle = '#190f38';
    c.fillRect(58, 56, 396, 69);
    c.textAlign = 'center';
    c.font = '30px "Press Start 2P"';
    c.fillStyle = '#fff6c1';
    c.fillText('PRESS START', 256, 106);
    c.fillStyle = shade;
    c.fillRect(0, 0, 512, 394);
    c.fillStyle = '#1200323d';
    for (let y = 0; y < 394; y += 4) c.fillRect(0, y, 512, 1);
    tex.needsUpdate = true;
  }
  redraw(0);
  return { tex, redraw };
}

export function grain() {
  const random = randomSequence(89);
  const tex = paint(512, 512, (c) => {
    c.fillStyle = '#bbb6c8';
    c.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 85000; i++) {
      c.fillStyle = random() > 0.45 ? '#15121f24' : '#ffdee927';
      c.fillRect(random() * 512, random() * 512, 1 + random(), 1 + random() * 3);
    }
    for (let i = 0; i < 250; i++) {
      c.fillStyle = '#08071f0a';
      c.fillRect(random() * 512, 0, 1 + random() * 8, 512);
    }
  });
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  return tex;
}
