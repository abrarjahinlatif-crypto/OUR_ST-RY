'use client';
import { useEffect, useRef } from 'react';
import { theme } from '../lib/themes.js';

const COLORS = ['#ff6b8f', '#ffd76e', '#b9a7ff', '#7be0d0', '#ffffff'];
const rnd = (a, b) => a + Math.random() * (b - a);

function heart(x, s) {
  x.beginPath(); x.moveTo(0, s * 0.35);
  x.bezierCurveTo(-s, -s * 0.3, -s * 0.45, -s, 0, -s * 0.4);
  x.bezierCurveTo(s * 0.45, -s, s, -s * 0.3, 0, s * 0.35);
  x.bezierCurveTo(0, s * 0.8, 0, s * 0.8, 0, s * 0.35); x.fill();
}

export default function Scene({ kind }) {
  const ref = useRef(null);
  const t = theme(kind);
  useEffect(() => {
    const c = ref.current, x = c.getContext('2d');
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w, h, raf, parts = [], sparks = [], last = performance.now(), wait = 0;
    const size = () => {
      const d = Math.min(devicePixelRatio || 1, 2);
      w = innerWidth; h = innerHeight; c.width = w * d; c.height = h * d; x.setTransform(d, 0, 0, d, 0, 0);
    };
    size(); addEventListener('resize', size);
    const type = t.particles;
    const count = { petals: 34, hearts: 26, balloons: 14, fireflies: 45, stars: 90, fireworks: 60 }[type];
    for (let i = 0; i < count; i++) parts.push({ x: rnd(0, w), y: rnd(0, h), s: rnd(5, 14), v: rnd(0.3, 1), p: rnd(0, 6.3), c: COLORS[i % COLORS.length] });
    const draw = (now) => {
      const dt = Math.min((now - last) / 16, 3); last = now;
      x.clearRect(0, 0, w, h);
      for (const p of parts) {
        p.p += 0.02 * dt; x.save();
        if (type === 'petals') { p.y += p.v * dt; p.x += Math.sin(p.p) * 0.8; if (p.y > h + 20) p.y = -20; x.translate(p.x, p.y); x.rotate(p.p); x.fillStyle = kind === 'boishakh' ? '#ffb000' : '#ff8fab'; x.globalAlpha = 0.75; x.beginPath(); x.ellipse(0, 0, p.s, p.s * 0.55, 0, 0, 6.3); x.fill(); }
        else if (type === 'hearts') { p.y -= p.v * dt; p.x += Math.sin(p.p) * 0.5; if (p.y < -20) p.y = h + 20; x.translate(p.x, p.y); x.fillStyle = '#ffd0dc'; x.globalAlpha = 0.5; heart(x, p.s); }
        else if (type === 'balloons') { p.y -= p.v * dt; if (p.y < -90) p.y = h + 60; const r = p.s * 2.2; x.translate(p.x + Math.sin(p.p) * 14, p.y); x.globalAlpha = 0.7; x.fillStyle = p.c; x.beginPath(); x.ellipse(0, 0, r * 0.8, r, 0, 0, 6.3); x.fill(); x.strokeStyle = '#ffffff99'; x.beginPath(); x.moveTo(0, r); x.quadraticCurveTo(8, r + 20, -2, r + 44); x.stroke(); }
        else if (type === 'fireflies') { x.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(p.p * 1.7)); x.fillStyle = '#fff2a8'; x.shadowColor = '#fff2a8'; x.shadowBlur = 12; x.beginPath(); x.arc(p.x + Math.sin(p.p) * 30, p.y + Math.cos(p.p * 0.7) * 24, p.s / 4, 0, 6.3); x.fill(); }
        else { x.globalAlpha = 0.25 + 0.7 * Math.abs(Math.sin(p.p + p.s)); x.fillStyle = '#fff'; x.beginPath(); x.arc(p.x, p.y * 0.75, p.s / 8, 0, 6.3); x.fill(); }
        x.restore();
      }
      if (type === 'fireworks' && !still) {
        wait -= dt;
        if (wait <= 0) {
          wait = rnd(35, 70);
          const cx = rnd(w * 0.1, w * 0.9), cy = rnd(h * 0.08, h * 0.45), col = COLORS[Math.floor(rnd(0, 4))];
          for (let i = 0; i < 48; i++) { const a = (i / 48) * 6.283, v = rnd(1.5, 3.6); sparks.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, c: col }); }
        }
        sparks = sparks.filter((s) => s.life > 0);
        for (const s of sparks) { s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 0.035 * dt; s.vx *= 0.975; s.vy *= 0.975; s.life -= 0.012 * dt; x.globalAlpha = Math.max(s.life, 0); x.fillStyle = s.c; x.beginPath(); x.arc(s.x, s.y, 2.2, 0, 6.3); x.fill(); }
        x.globalAlpha = 1;
      }
      if (!still) raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(raf); removeEventListener('resize', size); };
  }, [kind, t.particles]);
  return (
    <div className="scene" aria-hidden="true" style={{ backgroundColor: t.bg, '--deep': t.deep }}>
      <div className="dots" />
      <canvas ref={ref} />
    </div>
  );
}
