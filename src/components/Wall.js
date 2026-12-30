import React, { useEffect, useRef } from 'react';

const limit = (v, low, high) => Math.max(low, Math.min(high, v));
const fingers = [[7, 22, 136], [83, 7, 156], [159, 7, 156], [235, 22, 136]];
export const Hand = ({ side }) => (
  <svg className={`wall__hand wall__hand--${side}`} viewBox="0 0 318 170">
    <g fill="#fff" stroke="#16181d" strokeWidth="13">{fingers.map(([x, y, h]) => <rect key={x} x={x} y={y} width="76" height={h} rx="38" />)}</g>
  </svg>
);

const still = (transform) => (transform ? { animation: 'none', transition: 'transform .3s ease-out', transform } : undefined);
// With `look` the eyes stay at that place, x and y from the middle. Without it they look around.
export function Head({ look, brow = 0 }) {
  return (
    <svg className="wall__head" viewBox="-158 -100 316 212" strokeLinecap="round">
      <defs><clipPath id="wall-eye"><path d="M-112 14v82a50 50 0 0 0 100 0V14zM12 14v82a50 50 0 0 0 100 0V14z" /></clipPath></defs>
      <rect x="-150" y="-92" width="300" height="400" rx="86" fill="#ffcf33" stroke="#16181d" strokeWidth="16" />
      <g clipPath="url(#wall-eye)">
        <path fill="#fff" d="M-112 14h224v140h-224z" />
        <g className="wall__pupils" style={still(look && `translate(${look[0]}px, ${look[1]}px)`)} fill="#16181d"><circle cx="-62" cy="50" r="27" /><circle cx="62" cy="50" r="27" /></g>
        <g className="wall__lid" style={still(look && 'translateY(0)')}><path fill="#ffcf33" d="M-112 14h224v-140h-224z" /><path stroke="#16181d" strokeWidth="9" d="M-112 9.5h224" /></g>
      </g>
      <path d="M-112 14v82a50 50 0 0 0 100 0V14M12 14v82a50 50 0 0 0 100 0V14" fill="none" stroke="#16181d" strokeWidth="20" />
      <g fill="none" stroke="#16181d" strokeWidth="19"><path className="wall__brow wall__brow--left" style={still(look && `translateY(${brow}px)`)} d="M-37-36Q-68-55-95-34" /><path className="wall__brow wall__brow--right" style={still(look && `translateY(${brow}px)`)} d="M37-36Q68-55 95-34" /></g>
    </svg>
  );
}

// The face of the logo peeks over a wall. Eyes and eyebrows follow the mouse. After 4 s without movement they look around by themselves.
// People who asked their system for less motion get a still picture.
export default function Wall() {
  const wall = useRef(null);
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce), (hover: none)').matches) return undefined;
    const head = wall.current.querySelector('.wall__head');
    const [pupils, lid, left, right] = ['pupils', 'lid', 'brow--left', 'brow--right'].map((s) => head.querySelector(`.wall__${s}`));
    let rest = 0;
    const look = (e) => {
      const box = head.getBoundingClientRect(), k = box.width / 316;
      const x = limit(((e.clientX - box.left) / k - 158) * .06, -11, 11), y = limit(((e.clientY - box.top) / k - 150) * .1, -13, 30);
      // Up: both eyebrows go up. To a side: the eyebrow on that side. Down: both sink a little.
      const both = y < 0 ? -y * 1.15 : -y / 5, side = Math.abs(x) * .9;
      const raise = (here) => `translateY(${-Math.min(18, both + (here ? side : 0)).toFixed(1)}px)`;
      wall.current.classList.add('wall--follow');
      pupils.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      left.style.transform = raise(x < 0);
      right.style.transform = raise(x > 0);
      clearTimeout(rest);
      rest = setTimeout(() => { wall.current.classList.remove('wall--follow'); [pupils, left, right].forEach((part) => { part.style.transform = ''; }); }, 4000);
    };
    addEventListener('pointermove', look, { passive: true });
    return () => { clearTimeout(rest); removeEventListener('pointermove', look); };
  }, []);
  return (
    <div ref={wall} className="wall" aria-hidden="true">
      <Head />
      <Hand side="left" />
      <Hand side="right" />
    </div>
  );
}
