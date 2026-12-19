// Regenerate the original HUD sprites with pnpm exec tsx tests/wheel-art.mjs.
import { prizes } from '../creator/Rewards.ts';
import { chromium } from '@playwright/test';
import { writeFile } from 'node:fs/promises';
const browser = await chromium.launch({ channel: 'chrome' });
const p = await browser.newPage();
try {
  const images = await p.evaluate(
    (odds) => {
      const el = document.createElement('canvas'),
        c = el.getContext('2d');
      el.width = el.height = 660;
      c.scale(2.2, 2.2);
      c.translate(150, 150);
      const pi = Math.PI;
      const grad = (x, y, w, h, ...colors) => {
        const g = c.createLinearGradient(x, y, w, h);
        colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
        return g;
      };
      const paint = (fill, line, width) => {
        c.fillStyle = fill;
        c.fill();
        if (line) {
          c.lineWidth = width;
          c.strokeStyle = line;
          c.stroke();
        }
      };
      const circle = (x, y, r, ...args) => {
        c.beginPath();
        c.arc(x, y, r, 0, 2 * pi);
        paint(...args);
      };
      const gold = grad(0, -144, 0, 147, '#ffffbc', '#efb440', '#bf7017', '#ffe588', '#ffbf39');
      circle(0, 0, 147, gold, '#783308', 3);
      circle(0, 0, 142, grad(0, -136, 0, 132, '#c76428', '#a53f12', '#813411'), '#b77122', 1.5);
      circle(0, 0, 130, gold, '#71240b', 2);
      circle(0, 0, 126, '#ffe799', '#fff3b7', 2);
      let a = ((-90 - odds[0] * 1.8) * pi) / 180;
      const colors = [
        ['#ffe591', '#ffba4a', '#f18b24'],
        ['#bbdf79', '#7bbe50', '#359043'],
        ['#9be0d6', '#4acad0', '#178993'],
        ['#ff9868', '#f65547', '#c3292c'],
        ['#c9b4ff', '#a08ae2', '#7553aa'],
        ['#ffdbad', '#ff9a80', '#db6151'],
        ['#d1f482', '#80ba44', '#42883b'],
        ['#aee5ff', '#62bbee', '#387cc1'],
      ];
      for (const [j, pct] of odds.entries()) {
        const b = a + 0.02 * pi * pct;
        const g = c.createRadialGradient(0, 0, 14, 0, 0, 126);
        colors[j].forEach((v, i) => g.addColorStop(i * 0.48, v));
        c.beginPath();
        c.moveTo(0, 0);
        c.arc(0, 0, 125, a, b);
        c.closePath();
        paint(g, '#fff1bb', 2.5);
        c.save();
        c.clip();
        for (let i = 0; i < 40; i++) {
          c.rotate(pi / 20);
          c.beginPath();
          c.moveTo(0, 0);
          c.lineTo(-6, 129);
          c.lineTo(6, 129);
          c.closePath();
          paint('#fffad529');
        }
        for (let i = 0; i < 38; i++) {
          let t = (i * pi) / 19;
          circle(Math.sin(t) * 119, Math.cos(t) * 119, 1.55, '#fff3cca6');
        }
        c.restore();
        a = b;
      }
      for (let i = 0; i < 24; i++) {
        const x = 136 * Math.sin((pi * i) / 12),
          y = 136 * Math.cos((pi * i) / 12);
        circle(x, y + 0.9, 4.9, '#702808');
        circle(
          x,
          y,
          4.2,
          grad(x, y - 4, x, y + 4, '#ffffe0', '#ffdc54', '#ea8425'),
          '#ffe79b',
          0.7,
        );
        circle(x - 0.7, y - 1, 1.7, '#fffce8');
      }
      const wheel = el.toDataURL();
      el.width = 110;
      el.height = 136;
      c.scale(2.5, 2.5);
      c.lineJoin = 'round';
      c.beginPath();
      c.moveTo(22, 51);
      c.lineTo(4, 23);
      c.bezierCurveTo(-3, -4, 47, -4, 40, 23);
      c.closePath();
      paint('#f8c44d', '#713109', 2.1);
      c.beginPath();
      c.moveTo(22, 44);
      c.lineTo(8, 21);
      c.bezierCurveTo(5, 1, 39, 1, 36, 21);
      c.closePath();
      paint(grad(0, 4, 0, 43, '#ff875d', '#ec3c2b', '#a71915'), '#fff49c', 1.6);
      circle(22, 18, 6.5, grad(21, 10, 22, 26, '#fffdd3', '#ffba33', '#cf7515'), '#93280f', 1.2);
      circle(21, 16, 2.8, '#fff6d0');
      return [wheel, el.toDataURL()];
    },
    prizes.map((p) => p.odds),
  );
  for (const [i, n] of ['wheel', 'pointer'].entries())
    await writeFile('creator/art/' + n + '.png', Buffer.from(images[i].split(',')[1], 'base64'));
} finally {
  await browser.close();
}
