// The pictures of the steps. The parts come from the drawings of the hardware.
import React from 'react';
import { C, cable, circle, group, path, picokvmPorts, picokvmSlots, plug, rect, tag } from '@site/drawings/kit.mjs';

const Part = ({ is, className }) => <g className={className} dangerouslySetInnerHTML={{ __html: is }} />;
const scaled = (x, y, s, body) => `<g transform="translate(${x} ${y}) scale(${s})">${body}</g>`;
const line = `stroke="${C.ink}" stroke-width="3" stroke-linejoin="round"`;
const card = path('M4 0H34L46 12V58A4 4 0 0 1 42 62H4A4 4 0 0 1 0 58V4A4 4 0 0 1 4 0Z', C.ink2, line) + [8, 15, 22, 29].map((n) => rect(n, 6, 4, 11, 1, C.gold)).join('') + rect(7, 28, 32, 24, 3, C.yellow);
const laptop = rect(12, 0, 116, 76, 7, C.ink, line) + rect(19, 7, 102, 62, 3, C.white) + path('M0 78H140L132 90H8Z', C.ink2, line);
const skin = `fill="#fff" stroke="${C.ink}" stroke-width="7" stroke-linejoin="round"`;
// A hand that points to the left, with the tip of the finger at 0,0
const hand = rect(204, -44, 400, 150, 14, '#7a5cff', `stroke="${C.ink}" stroke-width="7"`) + rect(180, -34, 44, 130, 12, C.white, `stroke="${C.ink}" stroke-width="7"`) +
  path('M20-20H104C112-36 134-44 158-40L190-32V94H120C96 94 84 80 84 60V20H20A20 20 0 0 1 20-20Z', '#fff', `stroke="${C.ink}" stroke-width="7" stroke-linejoin="round"`) +
  [20, 45, 70].map((y) => `<rect x="70" y="${y}" width="62" height="27" rx="13.5" ${skin}/>`).join('') + path('M27-10H17A10 10 0 0 0 17 10H27', 'none', `stroke="${C.ink}" stroke-width="3" stroke-linecap="round"`);

/** beat 0: everything out. 1: hold BOOT and connect USB. 2: let go. */
export function BootScene({ beat }) {
  return (
    <svg className={`scene scene--${beat}`} viewBox="0 0 580 470" role="img" aria-label="The PicoKVM from two sides: the button BOOT and the card slot on one side, the USB port on the other side">
      <defs><clipPath id="under-slot"><path d="M0 187H580V470H0z" /></clipPath></defs>
      <Part is={scaled(40, 30, 1.4, picokvmSlots(0, 0))} />
      <g clipPath="url(#under-slot)"><Part className="scene__card" is={group(227, 187, card)} /></g>
      <Part className="scene__ring" is={circle(281, 95, 25, 'none', `stroke="${C.yellow}" stroke-width="5"`)} />
      <Part is={scaled(232, 256, 1.4, picokvmPorts(0, 0))} />
      <Part is={group(12, 352, laptop)} />
      <Part className="scene__cable" is={cable('M330 416C290 474 205 474 142 420', C.usb, 9) + scaled(330, 416, 1.4, plug(0, 0, C.usb))} />
      <Part className="scene__finger" is={`<g transform="translate(276 92) rotate(24) scale(.92)">${hand}</g>`} />
    </svg>
  );
}

export function CardScene() {
  return (
    <svg className="scene" viewBox="0 0 520 380" role="img" aria-label="A MicroSD card goes into a card reader at a computer">
      <defs><clipPath id="under-reader"><path d="M0 238H520V380H0z" /></clipPath></defs>
      <Part is={scaled(30, 60, 2, laptop) + scaled(151, 98, 1.8, path('M0 0H20V22H34L10 48L-14 22H0Z', C.yellow, line)) + rect(304, 200, 60, 16, 3, C.metal, line) + rect(350, 172, 120, 68, 10, C.ink2, `stroke="${C.ink}" stroke-width="4"`) + rect(374, 233, 72, 7, 2, C.line) + scaled(410, 212, 1.4, tag(0, 0, 'MICROSD'))} />
      <g clipPath="url(#under-reader)"><Part className="scene__write" is={scaled(381, 238, 1.25, card)} /></g>
    </svg>
  );
}

export function UsbScene() {
  return (
    <svg className="scene" viewBox="0 0 520 300" aria-hidden="true">
      <Part is={scaled(20, 90, 1.5, laptop) + scaled(300, 60, .95, picokvmPorts(0, 0)) + cable('M366 168C330 270 250 270 190 214', C.usb, 9) + plug(366, 168, C.usb)} />
    </svg>
  );
}
