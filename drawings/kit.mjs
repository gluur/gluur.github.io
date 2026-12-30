// Parts for the hardware drawings. Everything is drawn here from basic shapes, so the pictures are our own.
export const C = {
  ink: '#16181d', ink2: '#2a2e37', ink3: '#3b404b', line: '#8a909c', pale: '#dfe2e7', paper: '#f4f5f7', white: '#ffffff', yellow: '#ffcf33',
  metal: '#c4c9d1', metalDark: '#8a909c', gold: '#d9a92e',
  hdmi: '#3b82d6', usb: '#e0a800', net: '#2e9e6b', atx: '#c2417c', power: '#e2622f', sensor: '#7a5cc7', ground: '#4a4f5a',
};
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
export const rect = (x, y, w, h, r, fill, more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${more}/>`;
export const circle = (x, y, r, fill, more = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${more}/>`;
export const path = (d, fill, more = '') => `<path d="${d}" fill="${fill}" ${more}/>`;
export const text = (x, y, s, o = {}) =>
  `<text x="${x}" y="${y}" font-size="${o.size ?? 13}" font-weight="${o.weight ?? 400}" text-anchor="${o.anchor ?? 'start'}" fill="${o.fill ?? C.ink}">${esc(s)}</text>`;
export const group = (x, y, body, turn = 0) => `<g transform="translate(${x} ${y})${turn ? ` rotate(${turn})` : ''}">${body}</g>`;

export function drawing({ w, h, title, desc, body }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" role="img" aria-labelledby="t d" font-family="system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif">
<title id="t">${esc(title)}</title><desc id="d">${esc(desc)}</desc>
${rect(0, 0, w, h, 14, C.paper)}
${body}
</svg>
`;
}

// Connectors, drawn from the front with the middle at 0,0.
export const port = {
  hdmi: () => path('M-25-10H25V2L18 11H-18L-25 2Z', C.metal, `stroke="${C.metalDark}" stroke-width="1.5" stroke-linejoin="round"`) +
    path('M-20-6H20V1L15.500 7H-15.500L-20 1Z', C.ink) + rect(-14, -2, 28, 3.5, 1, C.gold),
  miniHdmi: () => path('M-18-7H18V1L13 8H-13L-18 1Z', C.metal, `stroke="${C.metalDark}" stroke-width="1.500"`) + path('M-14-4H14V0L10.500 5H-10.500L-14 0Z', C.ink) + rect(-9, -1.500, 18, 2.500, 1, C.gold),
  microHdmi: () => rect(-10, -7, 20, 14, 2, C.metal, `stroke="${C.metalDark}"`) + rect(-7, 1, 14, 5, 1, C.ink),
  usbC: () => rect(-16, -6.500, 32, 13, 6.500, C.metal, `stroke="${C.metalDark}" stroke-width="1.500"`) + rect(-12.500, -3.500, 25, 7, 3.500, C.ink) + rect(-8, -1, 16, 2, 1, C.gold),
  usbA: (tongue = C.white) => rect(-20, -9, 40, 18, 2, C.metal, `stroke="${C.metalDark}" stroke-width="1.500"`) + rect(-16.500, -6, 33, 12, 1, C.ink) + rect(-15, -5, 30, 5, 1, tongue),
  rj45: (leds = true) => rect(-24, -22, 48, 44, 3, C.metal, `stroke="${C.metalDark}" stroke-width="1.500"`) +
    path('M-17-6H-9V-13H9V-6H17V16H-17Z', C.ink) + [-12, -8.570, -5.140, -1.710, 1.710, 5.140, 8.570, 12].map((x) => rect(x - 1, 8, 2, 8, 0, C.gold)).join('') +
    (leds ? rect(-22, -20, 7, 4, 1, C.yellow) + rect(15, -20, 7, 4, 1, '#59c98f') : ''),
  rj12: () => rect(-21, -20, 42, 40, 3, C.ink2, `stroke="${C.metalDark}" stroke-width="1.500"`) + path('M-13-13H13V7H6V13H-6V7H-13Z', C.ink) + [-7.500, -4.500, -1.500, 1.500, 4.500, 7.500].map((x) => rect(x - .8, -13, 1.600, 7, 0, C.gold)).join(''),
  jst5: () => rect(-19, -9, 38, 18, 2, '#e9e3d3', `stroke="${C.metalDark}"`) + rect(-15, -5, 30, 10, 1, '#cfc7b2') + [-10, -5, 0, 5, 10].map((x) => rect(x - .8, -3, 1.600, 6, 0, C.gold)).join(''),
  sd: () => rect(-19, -3.500, 38, 7, 2, C.ink, `stroke="${C.metalDark}"`) + rect(-14, -1.500, 28, 3, 1, C.ink3),
  barrel: () => rect(-14, -15, 28, 30, 3, C.ink2, `stroke="${C.metalDark}"`) + circle(0, 0, 9, C.ink, `stroke="${C.metal}" stroke-width="1.500"`) + circle(0, 0, 2.500, C.gold),
};
export const screw = (x, y) => circle(x, y, 5, C.metal, `stroke="${C.metalDark}"`) + `<path d="M${x - 2.500} ${y}H${x + 2.500}M${x} ${y - 2.500}V${y + 2.500}" stroke="${C.ink3}" stroke-width="1.200"/>`;

// The face of the logo, for displays: u's that look up and aside, with eyebrows.
export const eyes = (x, y, s, fill = C.white) => group(x, y,
  `<g transform="scale(${s}) translate(0 5)" fill="none" stroke="${fill}" stroke-linecap="round"><path d="M-36-12V4a14 14 0 0 0 28 0V-12M8-12V4a14 14 0 0 0 28 0V-12" stroke-width="6.500"/><path d="M-31-26Q-23-32-15-26.500M31-26Q23-32 15-26.500" stroke-width="4.500"/>${circle(-20, -4, 6, fill, 'stroke="none"')}${circle(24, -4, 6, fill, 'stroke="none"')}</g>`);
export const display = (x, y, w, h, lines) => rect(x, y, w, h, 3, '#050709', `stroke="${C.ink3}" stroke-width="1.500"`) + lines(x + w / 2, y + h / 2);

// A cable: outline, colour and a light edge, as if it were round.
export function cable(points, color, width = 7) {
  const d = typeof points === 'string' ? points : curve(points);
  const line = (c, w, more = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
  return line(C.ink, width + 2.500, 'opacity=".85"') + line(color, width) + line(C.white, width / 4, `opacity=".45" transform="translate(0 ${-width / 5})"`);
}
export const curve = ([x1, y1, x2, y2, bend]) => { const b = bend ?? Math.max(60, Math.abs(x2 - x1) * .5); return `M${x1} ${y1}C${x1 + b} ${y1} ${x2 - b} ${y2} ${x2} ${y2}`; };
export const badge = (x, y, n) => circle(x, y, 12, C.ink, `stroke="${C.white}" stroke-width="2"`) + text(x, y + 4.800, n, { size: 14, weight: 700, anchor: 'middle', fill: C.white });
export const plug = (x, y, color) => rect(x - 13, y - 9, 26, 18, 5, C.ink2, `stroke="${color}" stroke-width="2.500"`);

// Where a cable goes: a card with a small picture and two lines.
const icons = {
  hdmi: () => port.hdmi(), usb: () => port.usbA(), usbC: () => port.usbC(), net: () => group(0, 0, `<g transform="scale(.72)">${port.rj45()}</g>`),
  power: () => rect(-16, -12, 32, 24, 5, C.ink2) + path('M2-9L-6 2H0L-2 9L6-2H0Z', C.yellow),
  pins: () => rect(-20, -9, 40, 18, 2, C.ink2) + [-14, -7, 0, 7, 14].map((x) => rect(x - 1.500, -5, 3, 3, 0, C.gold) + rect(x - 1.500, 2, 3, 3, 0, C.gold)).join(''),
};
export const target = (x, y, icon, a, b) => rect(x, y - 27, 216, 54, 9, C.white, `stroke="${C.line}"`) + group(x + 42, y, icons[icon]()) + text(x + 80, y - 3, a, { weight: 600, size: 14 }) + text(x + 80, y + 15, b, { size: 12.500, fill: '#565c68' });
export const name = (x, y, s) => text(x, y, s, { size: 13, fill: '#565c68', anchor: 'middle' });
export const tag = (x, y, s, dark = true) => text(x, y, s, { size: 9.500, weight: 600, anchor: 'middle', fill: dark ? '#e8eaee' : C.ink3 });

// Ports in their places: kind, x, y, turn, label
export const at = (list) => list.map(([kind, x, y, turn, label, ly]) => group(x, y, port[kind](), turn) + (label ? tag(label[1] ?? x, y + (ly ?? 22), label[0], label[2] ?? true) : '')).join('');
// A button that sticks out
export const button = (x, y) => circle(x, y + 1.500, 11, C.ink) + circle(x, y, 9.500, C.ink3, `stroke="${C.line}" stroke-width="1.500"`) + path(`M${x - 5} ${y - 4}A6.500 6.500 0 0 1 ${x + 5} ${y - 4}`, 'none', `stroke="${C.metal}" stroke-width="1.500" stroke-linecap="round"`);

// The two sides of the PicoKVM, also for the page /flasher/
export const picokvmSide = (x, y) => path(`M${x} ${y + 8}L${x + 8} ${y}H${x + 212}L${x + 220} ${y + 8}V${y + 126}C${x + 220} ${y + 134} ${x + 216} ${y + 138} ${x + 208} ${y + 138}H${x + 12}C${x + 4} ${y + 138} ${x} ${y + 134} ${x} ${y + 126}Z`, C.ink2, `stroke="${C.ink}" stroke-width="2"`);
export const picokvmPorts = (x, y) => picokvmSide(x, y) + at([['hdmi', x + 70, y + 40]]) + rect(x + 41, y + 74, 58, 15, 2, '#e9e3d3', `stroke="${C.metalDark}"`) + Array.from({ length: 10 }, (_, i) => rect(x + 47 + i * 5, y + 79, 2, 5, 0, C.gold)).join('') +
  at([['usbC', x + 70, y + 114], ['rj45', x + 158, y + 68]]) + tag(x + 70, y + 22, 'HDMI IN') + tag(x + 70, y + 68, 'PIN OUT') + tag(x + 38, y + 117, 'USB') + tag(x + 158, y + 34, 'ETH');
export const picokvmSlots = (x, y) => picokvmSide(x, y) + button(x + 126, y + 46) + button(x + 172, y + 46) + tag(x + 126, y + 27, 'RESET') + tag(x + 172, y + 27, 'BOOT') + group(x + 150, y + 112, port.sd()) + tag(x + 110, y + 115, 'SD');
