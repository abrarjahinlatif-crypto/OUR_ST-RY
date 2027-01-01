'use client';
import { useMemo, useState } from 'react';
import { shatter } from '../lib/shards.js';
import { theme } from '../lib/themes.js';

// The centrepiece: shards that rebuild themselves into each occasion. Tap to scatter.
export default function Pieces({ kind }) {
  const tris = useMemo(() => shatter(kind), [kind]);
  const [loose, setLoose] = useState(false);
  const shades = theme(kind).shards;
  const burst = () => { setLoose(true); setTimeout(() => setLoose(false), 750); };
  return (
    <button type="button" className={`pieces ${loose ? 'loose' : ''}`} onClick={burst} aria-label={`${theme(kind).label} emblem. Press to scatter it.`}>
      {tris.map((t, i) => (
        <i key={i} style={{
          clipPath: `polygon(${t.map(([x, y]) => `${x.toFixed(2)}% ${y.toFixed(2)}%`).join(',')})`,
          background: shades[(i * 7) % shades.length],
          transitionDelay: `${(i % 12) * 18}ms`,
          '--dx': `${Math.cos(i * 2.4) * (12 + (i % 5) * 7)}%`, '--dy': `${Math.sin(i * 2.4) * (12 + (i % 7) * 5)}%`, '--r': `${((i % 9) - 4) * 14}deg`,
          animationDelay: `${-(i % 11) * 0.6}s`,
        }} />
      ))}
    </button>
  );
}
