import fs from 'node:fs';
import { PNG } from 'pngjs';

const width = 1200;
const height = 720;
const png = new PNG({ width, height });

function setPixel(x, y, r, g, b, a = 255) {
  x = Math.max(0, Math.min(width - 1, Math.round(x)));
  y = Math.max(0, Math.min(height - 1, Math.round(y)));
  const index = (width * y + x) << 2;
  png.data[index] = r;
  png.data[index + 1] = g;
  png.data[index + 2] = b;
  png.data[index + 3] = a;
}

function line(x1, y1, x2, y2, r, g, b, thickness = 2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const steps = Math.max(Math.abs(dx), Math.abs(dy));
  for (let i = 0; i <= steps; i++) {
    const t = steps === 0 ? 0 : i / steps;
    for (let ox = -thickness; ox <= thickness; ox++) {
      for (let oy = -thickness; oy <= thickness; oy++) setPixel(x1 + dx * t + ox, y1 + dy * t + oy, r, g, b);
    }
  }
}

for (let i = 0; i < width * height; i++) {
  png.data[i * 4] = 255;
  png.data[i * 4 + 1] = 255;
  png.data[i * 4 + 2] = 255;
  png.data[i * 4 + 3] = 255;
}

const plot = { left: 100, right: 1140, top: 70, bottom: 620 };
const sizes = [100, 500, 1000, 5000, 10000];
const series = [
  { name: 'Max Heap', values: [0.3668, 3.1087, 3.9601, 21.9345, 33.4787], color: [24,49,83] },
  { name: 'Merge Sort', values: [0.2114, 1.2032, 1.2725, 5.7744, 10.3842], color: [45,99,212] },
  { name: 'Hash Index', values: [0.0365, 0.3688, 0.2999, 1.4575, 2.4567], color: [193,134,33] }
];

for (let i = 0; i <= 6; i++) {
  const y = plot.bottom - (plot.bottom - plot.top) * i / 6;
  line(plot.left, y, plot.right, y, 220, 226, 234, 1);
}
for (let i = 0; i < sizes.length; i++) {
  const x = plot.left + (plot.right - plot.left) * i / (sizes.length - 1);
  line(x, plot.top, x, plot.bottom, 235, 238, 242, 1);
}

function xFor(i) { return plot.left + (plot.right - plot.left) * i / (sizes.length - 1); }
function yFor(v) { const max = 35; return plot.bottom - (plot.bottom - plot.top) * v / max; }

for (const item of series) {
  for (let i = 0; i < item.values.length - 1; i++) {
    line(xFor(i), yFor(item.values[i]), xFor(i + 1), yFor(item.values[i + 1]), ...item.color, 3);
  }
  for (let i = 0; i < item.values.length; i++) {
    for (let r = 7; r >= 0; r--) setPixel(xFor(i), yFor(item.values[i]), ...item.color);
  }
}

function drawLegendText(text, x, y, color) {
  line(x, y - 8, x + 35, y - 8, ...color, 4);
  fs.writeFileSync('unused', '');
}

png.pack().pipe(fs.createWriteStream('screenshots/benchmark_comparison.png')); 
