import { timeline } from '../data/timeline';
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

// The two panels occupy the space of the original three prints. The timeline
// uses the same artwork, dates and roles as the responsive reading view.
export function timelinePoster(art: Art) {
  return new ThemedTexture(1624, 1200, (c, day) => {
    const text = day ? '#321c13' : '#fff1dc',
      navy = '#111027',
      salmon = day ? '#a73e0b' : '#ff795e',
      mint = day ? '#11675d' : '#51e3cc';
    const w = art.prints.width / 3;
    c.fillStyle = day ? '#fffbf3' : navy;
    c.fillRect(0, 0, 1624, 1200);
    c.fillStyle = day ? '#ff9857' : '#ff674f';
    c.fillRect(0, 0, 552, 1200);
    c.drawImage(art.prints, 0, 0, w - 2, art.prints.height, 0, 0, 552, 973);
    c.fillStyle = navy;
    c.fillRect(0, 972, 552, 9);
    c.font = '900 140px "Barlow Condensed"';
    c.fillText('ABOUT ME', 29, 1112, 494);
    c.font = 'bold 20px monospace';
    c.fillText('01   /   SOFTWARE ENGINEER', 34, 1166);
    for (let i = 0; i < 28; i++) c.fillRect(404 + i * 4, 1147, i % 3 ? 2 : 4, 22);

    const label = (text: string, x: number, y: number, color: string) => {
      c.fillStyle = color;
      c.font = 'bold 26px monospace';
      c.fillText(text.toUpperCase(), x, y);
    };
    const marker = (x: number, y: number, school?: boolean) => {
      c.fillStyle = school ? mint : salmon;
      c.beginPath();
      if (school) {
        c.moveTo(x, y - 17);
        c.lineTo(x + 17, y);
        c.lineTo(x, y + 17);
        c.lineTo(x - 17, y);
      } else c.arc(x, y, 15, 0, Math.PI * 2);
      c.fill();
    };
    c.font = '900 92px "Barlow Condensed"';
    c.fillStyle = text;
    c.fillText('CARL LIU', 602, 110);
    marker(1167, 80);
    label('Work', 1196, 89, text);
    marker(1360, 80, true);
    label('Education', 1389, 89, text);
    c.fillStyle = salmon;
    c.fillRect(602, 143, 968, 6);
    const step = 850 / Math.max(1, timeline.length - 1);
    c.fillRect(625, 230, 4, step * (timeline.length - 1));
    timeline.forEach((entry, i) => {
      const y = 232 + step * i;
      marker(627, y, entry.education);
      c.font = '900 80px "Barlow Condensed"';
      c.fillStyle = text;
      c.fillText(entry.company.toUpperCase(), 685, y + 26);
      c.font = '500 36px "Space Grotesk"';
      c.fillStyle = day ? '#735042' : '#d8cfe5';
      c.fillText(entry.role, 686, y + 78);
      c.textAlign = 'right';
      label(entry.date, 1570, y + 19, entry.education ? mint : salmon);
      c.textAlign = 'left';
    });
  });
}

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
