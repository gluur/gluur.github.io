import { readFileSync } from 'node:fs';
import { C, rect, circle, path, text, group, port, screw, eyes, display, name, tag } from './kit.mjs';

// Each device: size, body, places of the ports, and where its cables go. Port positions follow the public pictures and drawings of the makers.
const at = (list) => list.map(([kind, x, y, turn, label, ly]) => group(x, y, port[kind](), turn) + (label ? tag(label[1] ?? x, y + (ly ?? 22), label[0], label[2] ?? true) : '')).join('');
const pcEnd = { hdmi: ['hdmi', 'Computer', 'HDMI output'], usb: ['usb', 'Computer', 'USB port'], net: ['net', 'Router or switch', 'Network cable'], pins: ['pins', 'Mainboard', 'Front panel pins'], power: ['power', 'Power supply', '5 V, USB-C'] };
const board = (x, y, w, h, r = 8, fill = C.ink) => rect(x, y, w, h, r, fill, `stroke="${C.ink3}" stroke-width="1.500"`);

function cubeSide(x, y) { return path(`M${x} ${y + 6}L${x + 16} ${y}H${x + 124}L${x + 140} ${y + 6}V${y + 124}H${x}Z`, C.white, `stroke="${C.line}" stroke-width="1.500"`) + rect(x - 2, y + 124, 144, 14, 3, C.ink); }
// Two boards on top of each other, without a case
function bareSide(x, y) { return rect(x + 14, y + 8, 6, 72, 1, C.gold) + rect(x + 120, y + 8, 6, 72, 1, C.gold) + board(x, y, 140, 9, 2) + board(x, y + 80, 140, 9, 2); }
function cubeTop(x, y) {
  return rect(x, y, 128, 140, 10, C.white, `stroke="${C.line}" stroke-width="1.500"`) + board(x + 5, y + 5, 118, 130, 7) + screw(x + 17, y + 17) + screw(x + 111, y + 17) + screw(x + 17, y + 123) + screw(x + 111, y + 123) +
    rect(x + 32, y + 12, 12, 19, 6, C.metal) + rect(x + 84, y + 12, 12, 19, 6, C.metal) + tag(x + 38, y + 44, 'POWER') + tag(x + 90, y + 44, 'RESET') +
    display(x + 22, y + 52, 84, 44, (cx, cy) => eyes(cx, cy, .62)) + circle(x + 44, y + 116, 4, '#5b8cff') + circle(x + 84, y + 116, 4, '#59c98f') + tag(x + 44, y + 109, '5V') + tag(x + 84, y + 109, 'PWR');
}
// The logo in colour, from the file that the site uses itself
const logo = readFileSync(new URL('../static/img/icon.svg', import.meta.url), 'utf8').trim().replace(/<title>.*?<\/title>/, '');
const logoAt = (x, y, size) => logo.replace('<svg ', `<svg x="${x}" y="${y}" width="${size}" height="${size}" `);
function jetkvmFront(x, y) {
  return group(x, y, path('M24 0H176L182 16H18Z', C.line) + path('M44 11H156C172 11 180 17 185 29L197 62C200 90 200 112 197 142C193 180 176 197 146 197H54C24 197 7 180 3 142C0 112 0 90 3 62L15 29C20 17 28 11 44 11Z', C.ink3) +
    path('M46 38H154C180 38 195 54 196 80C197 104 197 122 194 144C190 178 174 193 146 193H54C26 193 10 178 6 144C3 122 3 104 4 80C5 54 20 38 46 38Z', C.ink) +
    rect(22, 50, 156, 132, 24, '#050709', `stroke="${C.ink3}" stroke-width="1.500"`) + logoAt(56, 72, 88));
}
const jetkvmBack = (y, sd) => path(`M60 ${y + 30}C66 ${y + 4} 78 ${y} 96 ${y}H232C250 ${y} 262 ${y + 4} 268 ${y + 30}Z`, C.ink3) + path(`M40 ${y + 26}H288V${y + 112}C288 ${y + 138} 268 ${y + 146} 250 ${y + 146}H78C60 ${y + 146} 40 ${y + 138} 40 ${y + 112}Z`, C.ink, `stroke="${C.ink3}" stroke-width="2"`) +
  (sd ? at([['rj45', 100, y + 62], ['hdmi', 218, y + 66], ['usbC', 100, y + 116], ['jst5', 218, y + 116]]) : at([['rj45', 100, y + 62], ['rj12', 222, y + 62], ['miniHdmi', 100, y + 114], ['usbC', 222, y + 114]]));
function picokvmFront(x, y) {
  return rect(x + 166, y + 32, 6, 14, 2, C.ink3) + rect(x + 166, y + 62, 6, 14, 2, C.ink3) + rect(x, y, 168, 168, 30, C.ink2, `stroke="${C.ink3}" stroke-width="1.500"`) + rect(x + 14, y + 14, 140, 140, 18, C.ink) +
    rect(x + 36, y + 36, 96, 96, 3, '#050709', `stroke="${C.ink3}" stroke-width="1.500"`) + logoAt(x + 48, y + 48, 72);
}
const picokvmSide = (x, y) => path(`M${x} ${y + 8}L${x + 8} ${y}H${x + 212}L${x + 220} ${y + 8}V${y + 126}C${x + 220} ${y + 134} ${x + 216} ${y + 138} ${x + 208} ${y + 138}H${x + 12}C${x + 4} ${y + 138} ${x} ${y + 134} ${x} ${y + 126}Z`, C.ink2, `stroke="${C.ink}" stroke-width="2"`);
const picokvmPorts = (x, y) => picokvmSide(x, y) + at([['hdmi', x + 70, y + 40]]) + rect(x + 41, y + 74, 58, 15, 2, '#e9e3d3', `stroke="${C.metalDark}"`) + Array.from({ length: 10 }, (_, i) => rect(x + 47 + i * 5, y + 79, 2, 5, 0, C.gold)).join('') +
  at([['usbC', x + 70, y + 114], ['rj45', x + 158, y + 68]]) + tag(x + 70, y + 22, 'HDMI IN') + tag(x + 70, y + 68, 'PIN OUT') + tag(x + 38, y + 117, 'USB') + tag(x + 158, y + 34, 'ETH');
const rpi = (x, y) => {
  const pins = Array.from({ length: 40 }, (_, i) => rect(x + 30 + Math.floor(i / 2) * 9.500, y + 9 + (i % 2 ? 0 : 9), 4, 4, 0, C.gold)).join('');
  return board(x, y, 310, 204, 12, '#1f6b4c') + rect(x + 25, y + 5, 194, 21, 2, C.ink) + pins + [[13, 13], [232, 13], [13, 191], [232, 191]].map(([a, b]) => circle(x + a, y + b, 6, C.paper, `stroke="${C.gold}" stroke-width="3"`)).join('') +
    rect(x + 82, y + 70, 58, 58, 3, C.metal, `stroke="${C.metalDark}"`) + rect(x + 160, y + 76, 40, 52, 2, C.ink) + rect(x + 34, y + 76, 28, 28, 2, C.ink) + rect(x + 214, y + 86, 30, 30, 2, C.ink) +
    rect(x + 4, y + 66, 11, 76, 2, C.ink2) + rect(x + 171, y + 138, 12, 66, 2, C.pale, `stroke="${C.metalDark}"`) + rect(x + 171, y + 138, 4, 66, 1, C.ink2) +
    rect(x + 26, y + 188, 30, 22, 4, C.metal, `stroke="${C.metalDark}"`) + rect(x + 76, y + 189, 22, 20, 3, C.metal, `stroke="${C.metalDark}"`) + rect(x + 122, y + 189, 22, 20, 3, C.metal, `stroke="${C.metalDark}"`) + rect(x + 194, y + 182, 24, 30, 3, C.ink2) +
    rect(x + 250, y + 14, 72, 48, 3, C.metal, `stroke="${C.metalDark}"`) + rect(x + 262, y + 74, 62, 48, 3, C.metal, `stroke="${C.metalDark}"`) + rect(x + 262, y + 136, 62, 48, 3, C.metal, `stroke="${C.metalDark}"`) +
    rect(x + 310, y + 80, 14, 36, 1, '#3b82d6') + rect(x + 310, y + 142, 14, 36, 1, C.ink2) + rect(x + 316, y + 97, 8, 2, 0, C.metal) + rect(x + 316, y + 159, 8, 2, 0, C.metal) +
    text(x + 100, y + 54, 'Raspberry Pi 4', { fill: '#d9efe4', weight: 600, size: 12, anchor: 'middle' });
};
const box = (x, y, w, h) => rect(x + 24, y + h - 3, 26, 8, 2, C.ink3) + rect(x + w - 50, y + h - 3, 26, 8, 2, C.ink3) + rect(x, y, w, h, 10, C.ink2, `stroke="${C.ink}" stroke-width="2"`);

export const devices = {
  'nanokvm-cube': {
    title: 'NanoKVM Cube', h: 420,
    look: cubeTop(26, 40) + name(90, 204, 'Top') + cubeSide(190, 40) + at([['usbC', 260, 64], ['hdmi', 260, 92], ['usbC', 260, 122]]) + tag(260, 81, '', false) + name(260, 204, 'HDMI side') +
      cubeSide(190, 236) + at([['usbC', 260, 256], ['rj45', 260, 318]]) + rect(230, 270, 60, 11, 2, C.ink2) + name(260, 400, 'Network side'),
    small: [14, 26, 330, 166],
    links: [['power', 276, 64, 52], ['hdmi', 285, 92, 118], ['usb', 276, 122, 184], ['pins', 276, 256, 270], ['net', 284, 318, 344]],
    over: { pins: ['pins', 'ATX adapter board', 'KVM-B, USB-C cable'] , power: ['power', 'Power supply', '5 V, only if needed'] },
  },
  'nanokvm-lite': {
    title: 'NanoKVM Lite', h: 330,
    look: bareSide(60, 40) + at([['hdmi', 130, 68], ['usbC', 130, 104]]) + name(130, 152, 'HDMI side') + bareSide(60, 186) + at([['rj45', 130, 226]]) + name(130, 298, 'Network side'),
    // Side by side, because the small picture is wide
    smallLook: bareSide(20, 40) + at([['hdmi', 90, 68], ['usbC', 90, 104]]) + name(90, 152, 'HDMI side') + bareSide(190, 40) + at([['rj45', 260, 84]]) + name(260, 152, 'Network side'),
    small: [10, 28, 330, 134],
    links: [['hdmi', 155, 68, 62], ['usb', 146, 104, 150], ['net', 154, 226, 248]],
  },
  'nanokvm-pcie': {
    title: 'NanoKVM PCIe', h: 400,
    look: path('M22 66L52 40H336V166H52L22 140Z', C.ink, `stroke="${C.ink3}" stroke-width="1.500"`) + display(62, 62, 62, 36, (x, y) => eyes(x, y, .5)) +
      at([['usbC', 92, 134], ['hdmi', 176, 78], ['usbC', 176, 134], ['rj45', 270, 100]]) + tag(92, 157, 'USB-HID') + tag(176, 157, 'PWR-IN') + circle(224, 76, 5, C.metal, `stroke="${C.metalDark}"`) + tag(224, 96, 'BOOT') + circle(136, 72, 3, '#59c98f') + name(48, 190, 'Bracket') +
      board(70, 222, 200, 128, 6) + rect(214, 350, 34, 18, 1, C.gold) + rect(56, 212, 14, 148, 2, C.ink3) + rect(70, 230, 48, 44, 3, C.metal) + rect(140, 268, 40, 40, 3, C.metal) + rect(136, 230, 34, 30, 3, C.ink3) +
      [0, 1, 2, 3, 4].map((i) => rect(238, 232 + i * 7, 24, 4, 0, C.gold) + rect(238, 280 + i * 7, 24, 4, 0, C.gold)).join('') + tag(212, 250, 'ATX') + rect(64, 290, 22, 16, 3, C.metal) + rect(64, 322, 22, 16, 3, C.metal) + name(165, 390, 'Card'),
    small: [6, 30, 346, 146],
    links: [['hdmi', 201, 78, 60], ['net', 294, 100, 132], ['usb', 108, 134, 200, 'M108 134C150 190 300 196 452 200'], ['power', 192, 134, 272, 'M192 134C220 200 320 272 452 272'], ['pins', 262, 246, 344]],
    over: { power: ['power', 'Power supply', '5 V, only if needed'] },
  },
  'raspberry-pi-4': {
    title: 'Raspberry Pi 4 with an HDMI HAT', h: 420,
    look: rpi(28, 130) + rect(40, 28, 170, 72, 8, C.ink, `stroke="${C.ink3}"`) + group(186, 64, port.hdmi()) + rect(72, 44, 24, 24, 2, C.ink3) + rect(52, 78, 60, 12, 2, C.pale) + text(126, 52, 'HDMI HAT', { size: 11, weight: 600, fill: '#e8eaee', anchor: 'middle' }) +
      path('M60 92V112C60 122 70 124 90 124H150C190 124 206 150 206 270V286', 'none', `stroke="${C.white}" stroke-width="13"`) + path('M60 92V112C60 122 70 124 90 124H150C190 124 206 150 206 270V286', 'none', `stroke="${C.metal}" stroke-width="9" stroke-dasharray="1.500 1.500"`) ,
    small: [20, 20, 340, 340],
    links: [['hdmi', 211, 64, 64], ['net', 350, 168, 156], ['usbC', 69, 342, 330, 'M69 342C69 400 220 372 300 350S400 330 452 330']],
    over: { usbC: ['usb', 'Computer', 'USB port, never tried'] },
  },
  'pikvm-v3': {
    title: 'PiKVM V3', h: 420,
    look: box(28, 36, 280, 158) + at([['rj45', 102, 88], ['hdmi', 206, 94]]) + group(148, 88, port.usbC(), 90) + tag(94, 126, 'ATX') + tag(150, 126, 'USB') + tag(206, 126, 'VIDEO IN') + group(150, 186, port.sd()) + name(168, 220, 'Rear, with the SD card slot at the bottom') +
      box(28, 236, 280, 150) + at([['usbC', 116, 282], ['usbC', 180, 282], ['rj45', 252, 276], ['rj45', 252, 344], ['usbA', 116, 322], ['usbA', 116, 348], ['usbA', 180, 322], ['usbA', 180, 348]]) + tag(82, 285, 'PWR') + tag(180, 268, 'CON') + name(168, 411, 'Front'),
    small: [18, 26, 300, 178],
    links: [['usb', 148, 72, 60, 'M148 72C180 40 300 60 452 60'], ['hdmi', 231, 94, 132], ['pins', 126, 100, 204, 'M112 100C140 168 300 160 360 180S430 204 452 204'], ['power', 132, 282, 276, 'M116 282C150 232 330 250 452 276'], ['net', 276, 344, 348]],
    over: { pins: ['pins', 'ATX adapter board', 'Network cable'] },
  },
  'pikvm-v4-mini': { title: 'PiKVM V4 Mini', plus: false },
  'pikvm-v4-plus': { title: 'PiKVM V4 Plus', plus: true },
  jetkvm: {
    title: 'JetKVM', h: 400,
    // The front stands left of the backs, so the picture is wider
    left: 220,
    look: jetkvmFront(-196, 88) + name(-96, 312, 'Front') + jetkvmBack(30, true) + name(164, 196, 'Back, microSD model') + jetkvmBack(214, false) + name(164, 380, 'Back, original model'),
    smallLook: jetkvmFront(-188, 12) + jetkvmBack(38, true),
    small: [-190, 6, 482, 210],
    links: [['net', 124, 92, 60, 'M112 96C150 40 300 44 452 60'], ['hdmi', 243, 96, 132], ['pins', 237, 146, 204], ['usb', 116, 146, 276, 'M116 146C146 172 230 176 290 184S400 276 452 276']],
    over: { pins: ['pins', 'ATX or DC board', 'Sold by JetKVM'] },
  },
  picokvm: {
    title: 'Luckfox PicoKVM', h: 400,
    left: 220,
    look: picokvmFront(-190, 100) + name(-106, 312, 'Front') + picokvmPorts(50, 24) + name(108, 184, 'Side with the ports') +
      picokvmSide(50, 210) + circle(180, 256, 9, C.ink) + circle(222, 256, 9, C.ink) + tag(176, 238, 'RESET') + tag(222, 238, 'BOOT') + group(200, 322, port.sd()) + tag(160, 325, 'SD') + name(120, 372, 'Side with the card slot'),
    smallLook: picokvmFront(-190, 16) + picokvmPorts(20, 31),
    small: [-200, 6, 450, 188],
    links: [['hdmi', 145, 64, 60, 'M145 64C168 28 230 26 290 36S390 60 452 60'], ['net', 232, 92, 132], ['usb', 136, 138, 204, 'M136 138C180 178 300 204 452 204']],
  },
};
for (const key of ['pikvm-v4-mini', 'pikvm-v4-plus']) {
  const d = devices[key], p = d.plus;
  Object.assign(d, {
    h: 420,
    look: box(28, 32, 280, 160) + at([['rj45', 86, 138], ['usbC', 152, 152], ['hdmi', 232, 144], ...(p ? [['usbA', 86, 66], ['hdmi', 158, 64], ['hdmi', 236, 64]] : [])]) + tag(86, 176, 'ATX') + tag(152, 176, 'OTG') + tag(232, 176, 'IN') + (p ? tag(86, 90, 'USB') + tag(158, 90, 'OUT 1') + tag(236, 90, 'OUT 2') : '') +
      circle(158, 114, p ? 11 : 0, C.ink) + circle(p ? 236 : 194, p ? 108 : 100, 11, C.ink) + name(48, 220, 'Rear') +
      box(28, 236, 280, 150) + at([['usbC', 84, 352], ['sd', 138, 352], ['usbC', 192, 352], ['rj45', 260, 342], ...(p ? [['barrel', 84, 280], ['usbA', 192, 272], ['rj45', 260, 286]] : [])]) + tag(84, 338, '5V') + tag(138, 338, 'SD') + tag(192, 338, 'IOIOI') + (p ? tag(84, 308, '12V') + tag(192, 294, 'USB') : '') + name(48, 411, 'Front'),
    small: [18, 22, 300, 178],
    links: [['hdmi', 257, 144, 60], ['usb', 168, 152, 132, 'M168 152C200 206 330 190 370 164S420 132 452 132'], ['pins', 86, 146, 204, 'M96 150C120 220 330 216 452 204'],
      ['power', p ? 98 : 100, p ? 280 : 352, 276, p ? 'M92 280C130 232 320 250 452 276' : 'M100 352C130 316 160 304 240 304S380 276 452 276'], ['net', 284, 342, 348]],
    over: { pins: ['pins', 'ATX adapter board', 'Network cable'], power: ['power', 'Power supply', p ? '12 V' : '5 V, USB-C'] },
  });
}
export const ends = pcEnd;
