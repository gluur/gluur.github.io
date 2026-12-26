import React, { useEffect, useRef } from 'react';

// The u's of the logo. They look at the mouse, except for people who asked their system for less motion.
export default function Eyes() {
  const svg = useRef(null);
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce), (hover: none)').matches) return undefined;
    const pupils = [...svg.current.querySelectorAll('circle')];
    const look = (e) => pupils.forEach((p) => {
      const box = svg.current.getBoundingClientRect(), k = box.width / 260;
      const dx = e.clientX - box.left - p.dataset.x * k, dy = e.clientY - box.top - 78 * k, d = Math.hypot(dx, dy) || 1, r = Math.min(17, d / 12);
      p.setAttribute('transform', `translate(${(dx / d) * r} ${(dy / d) * r})`);
    });
    addEventListener('pointermove', look, { passive: true });
    return () => removeEventListener('pointermove', look);
  }, []);
  return (
    <svg ref={svg} viewBox="0 0 260 170" aria-hidden="true">
      <path d="M18 30v65a50 50 0 0 0 100 0V30zM142 30v65a50 50 0 0 0 100 0V30z" fill="#fff" />
      <path d="M18 24v71a50 50 0 0 0 100 0V24M142 24v71a50 50 0 0 0 100 0V24" fill="none" stroke="#16181d" strokeWidth="24" strokeLinecap="round" />
      <circle cx="68" cy="78" r="19" fill="#16181d" data-x="68" /><circle cx="192" cy="78" r="19" fill="#16181d" data-x="192" />
    </svg>
  );
}
