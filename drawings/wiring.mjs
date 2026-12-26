import { C, rect, circle, path, text, group, cable, eyes, display } from './kit.mjs';

// The header of the Raspberry Pi, seen from above with the header at the upper edge of the board. Even numbers are in the outer row.
const X0 = 90, STEP = 27, Y = 470;
const pin = (n) => [X0 + Math.floor((n - 1) / 2) * STEP, n % 2 ? Y + 27 : Y];
function header(used) {
  let s = rect(20, Y - 34, 680, 128, 14, '#1f6b4c', `stroke="${C.ink3}" stroke-width="1.500"`) + rect(X0 - 18, Y - 15, STEP * 19 + 36, 57, 3, C.ink) + circle(44, Y - 8, 9, C.paper, `stroke="${C.gold}" stroke-width="4"`) + circle(676, Y - 8, 9, C.paper, `stroke="${C.gold}" stroke-width="4"`);
  for (let n = 1; n <= 40; n++) { const [x, y] = pin(n); s += rect(x - 5, y - 5, 10, 10, n === 1 ? 0 : 5, used[n] ?? C.gold, used[n] ? `stroke="${C.white}" stroke-width="1.500"` : ''); }
  return s + text(X0 - 26, Y + 32, '1', { size: 12, fill: '#d9efe4', anchor: 'end', weight: 600 }) + text(X0 - 26, Y + 5, '2', { size: 12, fill: '#d9efe4', anchor: 'end', weight: 600 }) +
    text(X0 + 19 * STEP + 26, Y + 5, '40', { size: 12, fill: '#d9efe4', weight: 600 }) + text(360, Y + 72, 'Raspberry Pi 4, edge with the GPIO header', { size: 13, fill: '#d9efe4', anchor: 'middle', weight: 600 });
}
const wire = (d, color) => cable(d, color, 4);
const opto = (x, y, label, top = false) => [-18, 18].map((a) => rect(x + a - 3, y - 34, 6, 68, 1, C.metal, `stroke="${C.metalDark}" stroke-width=".8"`)).join('') + rect(x - 34, y - 22, 68, 44, 4, C.ink) + circle(x - 25, y + (top ? -13 : 13), 3.500, C.white) + text(x, y + 4, label, { size: 11, fill: C.white, anchor: 'middle', weight: 600 });
const resistor = (x, y, ohm, side = 1) => rect(x - 1.500, y - 26, 3, 52, 0, C.metalDark) + rect(x - 8, y - 17, 16, 34, 6, '#e6d3a8', `stroke="#a08a52"`) + (ohm === '390 Ω' ? ['#e2622f', '#eceff3', '#7b4a21'] : ['#e0c22a', '#7a5cc7', '#c23b2e']).map((c, i) => rect(x - 8, y - 11 + i * 7, 16, 3.500, 0, c)).join('') + rect(x - 8, y + 11, 16, 2.500, 0, C.gold) + text(x + 13 * side, y + 5, ohm, { size: 12, anchor: side > 0 ? 'start' : 'end' });
const pair = (x, y, a, b, label) => rect(x - 32, y - 13, 64, 26, 3, C.ink) + rect(x - 23, y - 5, 10, 10, 1, C.gold) + rect(x + 13, y - 5, 10, 10, 1, C.gold) + text(x, y - 22, label, { size: 13, weight: 600, anchor: 'middle' }) + (a ? text(x - 38, y + 5, a, { size: 15, weight: 600, anchor: 'end' }) + text(x + 38, y + 5, b, { size: 15, weight: 600 }) : '');
const P = (n) => { const [x, y] = pin(n); return `${x} ${y}`; };
const label = (x, y, s, color) => rect(x - s.length * 3.700 - 7, y - 10, s.length * 7.400 + 14, 20, 10, color) + text(x, y + 4.500, s, { size: 12, weight: 600, fill: C.white, anchor: 'middle' });

export const wiring = {
  'raspberry-pi-buttons': {
    w: 720, h: 590, title: 'Wiring the power button, reset button, and power light to a Raspberry Pi 4',
    desc: 'Reset button: GPIO 27 on pin 13 goes to the input of an optocoupler, and back through 390 ohms to ground on pin 14. Power button: GPIO 23 on pin 16 goes to a second optocoupler, and back through 390 ohms to ground on pin 20. Their outputs go to the reset and power button pins of the mainboard. Power light: the positive pin of the light goes through 390 ohms to the input of a third optocoupler and back to the negative pin. Its output connects 3.3 volts on pin 1 with GPIO 24 on pin 18, and 4.7 kilohms connect GPIO 24 with ground on pin 25.',
    body: rect(20, 20, 680, 78, 14, C.white, `stroke="${C.line}"`) + text(36, 44, 'Mainboard', { size: 13, weight: 600 }) + text(36, 61, 'front panel', { size: 12, fill: '#565c68' }) +
      wire('M172 74V186', C.sensor) + wire('M208 74V186', C.sensor) + wire('M352 74V186', C.atx) + wire('M388 74V186', C.atx) + wire('M552 74V110', C.power) + wire('M552 158V186', C.power) + wire('M588 74V186', C.ground) +
      pair(190, 70, '', '', 'Reset button') + pair(370, 70, '', '', 'Power button') + pair(570, 70, '+', '−', 'Power light') + resistor(552, 134, '390 Ω', -1) +
      wire(`M172 252V330C172 380 ${pin(13)[0] - 13} 380 ${pin(13)[0] - 13} 440V482L${P(13)}`, C.sensor) + wire(`M208 252V276`, C.ground) + wire(`M208 324C208 372 ${pin(14)[0]} 380 ${pin(14)[0]} 430V${Y}`, C.ground) +
      wire(`M352 252V300C352 370 ${pin(16)[0]} 370 ${pin(16)[0]} 430V${Y}`, C.atx) + wire('M388 252V276', C.ground) + wire(`M388 324C388 370 ${pin(20)[0]} 380 ${pin(20)[0]} 430V${Y}`, C.ground) +
      wire(`M552 252V300C552 352 500 352 420 352H140C${pin(1)[0] - 13} 352 ${pin(1)[0] - 13} 380 ${pin(1)[0] - 13} 430V482L${P(1)}`, C.power) +
      wire(`M588 252V270C588 392 480 392 420 396C${pin(18)[0]} 398 ${pin(18)[0]} 400 ${pin(18)[0]} 430V${Y}`, C.hdmi) + wire(`M588 262H640V282`, C.hdmi) + wire(`M640 330C640 410 ${pin(25)[0] - 13} 372 ${pin(25)[0] - 13} 420V482L${P(25)}`, C.ground) +
      opto(190, 219, 'Opto 1') + opto(370, 219, 'Opto 2') + opto(570, 219, 'Opto 3', true) + resistor(208, 300, '390 Ω') + resistor(388, 300, '390 Ω') + resistor(640, 306, '4.7 kΩ') +
      header({ 1: C.power, 13: C.sensor, 14: C.ground, 16: C.atx, 18: C.hdmi, 20: C.ground, 25: C.ground }) +
      wire(`M${pin(13)[0] - 13} 430V482L${P(13)}`, C.sensor) + wire(`M${pin(1)[0] - 13} 430V482L${P(1)}`, C.power) + wire(`M${pin(25)[0] - 13} 420V482L${P(25)}`, C.ground) + [14, 16, 18, 20].map((n) => wire(`M${pin(n)[0]} 430V${Y}`, { 14: C.ground, 16: C.atx, 18: C.hdmi, 20: C.ground }[n])).join('') +
      label(166, 312, 'GPIO 27', C.sensor) + label(330, 312, 'GPIO 23', C.atx) + label(500, 388, 'GPIO 24', C.hdmi) + label(112, 384, '3.3 V', C.power),
  },
  'raspberry-pi-display': {
    w: 720, h: 590, title: 'Wiring a small display and a button to a Raspberry Pi 4',
    desc: 'The display has four pins. VCC goes to 3.3 volts on pin 1, SDA to pin 3, SCL to pin 5, and GND to pin 9. The button sits between GPIO 17 on pin 11 and ground on pin 14.',
    body: rect(70, 40, 250, 196, 10, '#1b4f8f', `stroke="${C.ink3}"`) + display(88, 58, 214, 122, (x, y) => eyes(x, y, 1.900)) + ['VCC', 'GND', 'SCL', 'SDA'].map((s, i) => circle(135 + i * 40, 216, 7, C.gold, `stroke="${C.white}" stroke-width="1.500"`) + text(135 + i * 40, 202, s, { size: 11, weight: 600, fill: C.white, anchor: 'middle' })).join('') +
      rect(450, 130, 78, 78, 8, C.ink) + circle(489, 169, 22, C.yellow, `stroke="${C.ink3}" stroke-width="3"`) + rect(462, 208, 6, 20, 1, C.metal) + rect(510, 208, 6, 20, 1, C.metal) + text(489, 116, 'Button (optional)', { size: 13, weight: 600, anchor: 'middle' }) +
      header({ 1: C.power, 3: C.net, 5: C.usb, 9: C.ground, 11: C.atx, 14: C.ground }) +
      [[135, 1, C.power, 420], [255, 3, C.net, 400], [215, 5, C.usb, 380], [175, 9, C.ground, 350]].map(([x, n, c, b]) => wire(`M${x} 216V${b - 90}C${x} ${b} ${pin(n)[0] - 13} ${b - 40} ${pin(n)[0] - 13} ${b + 30}V482L${P(n)}`, c)).join('') +
      wire(`M465 226V280C465 380 ${pin(11)[0] - 13} 330 ${pin(11)[0] - 13} 420V482L${P(11)}`, C.atx) + wire(`M513 226V300C513 420 ${pin(14)[0]} 370 ${pin(14)[0]} 440V${Y}`, C.ground) +
      label(465, 262, 'GPIO 17', C.atx) + label(135, 262, '3.3 V', C.power),
  },
};
