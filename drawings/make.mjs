// Makes all drawings: node drawings/make.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import { C, drawing, cable, curve, badge, plug, target, rect, circle, path, text, group, eyes } from './kit.mjs';
import { devices, ends } from './devices.mjs';
import { wiring } from './wiring.mjs';

const out = new URL('../static/img/hardware/', import.meta.url);
mkdirSync(out, { recursive: true });
const X = 452;
for (const [key, d] of Object.entries(devices)) {
  let cables = '', cards = '', words = [];
  const left = d.left ?? 0;
  d.links.forEach(([kind, x, y, ty, d0], i) => {
    const [icon, a, b] = d.over?.[kind] ?? ends[kind];
    const color = { usbC: C.usb, pins: C.atx }[kind] ?? C[kind];
    cables += cable(d0 ?? curve([x, y, X, ty]), color) + plug(x, y, color);
    cards += target(X + 12, ty, icon, a, b) + badge(X + 6, ty, i + 1);
    words.push(`${i + 1}: ${a}, ${b}`);
  });
  writeFileSync(new URL(`${key}.svg`, out), drawing({ w: 700 + left, h: d.h, title: `Connecting the ${d.title}`, desc: `The ${left ? 'front and the ' : ''}ports of the device, with a cable to each of these: ${words.join('; ')}. Not to scale.`, body: left ? group(left, 0, d.look + cables + cards) : d.look + cables + cards }));
  const [x, y, w, h] = d.small, W = 360, H = 220, s = Math.min((W - 40) / w, (H - 30) / h);
  writeFileSync(new URL(`${key}-small.svg`, out), drawing({ w: W, h: H, title: d.title, desc: `Drawing of the ${d.title}. Not to scale.`,
    body: `<svg x="${(W - w * s) / 2}" y="${(H - h * s) / 2}" width="${w * s}" height="${h * s}" viewBox="${x} ${y} ${w} ${h}">${d.smallLook ?? d.look}</svg>` }));
}
for (const [key, d] of Object.entries(wiring)) writeFileSync(new URL(`${key}.svg`, out), drawing(d));
console.log('Drawings are in static/img/hardware');
