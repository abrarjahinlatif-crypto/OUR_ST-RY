'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import Scene from './Scene.jsx';
import Art from './Art.jsx';
import { theme } from '../lib/themes.js';
import { writeNote } from '../lib/notes.js';

const MOVES = {
  film:  { initial: { opacity: 0, scale: 1.06 }, animate: { opacity: 1, scale: 1 }, exit: { opacity: 0, scale: 0.97 } },
  toss:  { initial: { opacity: 0, x: 340, rotate: 16 }, animate: { opacity: 1, x: 0, rotate: -2 }, exit: { opacity: 0, x: -340, rotate: -18 } },
  burst: { initial: { opacity: 0, scale: 0.3 }, animate: { opacity: 1, scale: 1 }, exit: { opacity: 0, scale: 1.5 } },
  bloom: { initial: { opacity: 0, clipPath: 'circle(0% at 50% 50%)' }, animate: { opacity: 1, clipPath: 'circle(100% at 50% 50%)' }, exit: { opacity: 0 } },
};

// A photo that builds itself out of triangles.
const CUTS = Array.from({ length: 32 }, (_, i) => {
  const col = (i >> 1) % 4, row = (i >> 3), x = col * 25, y = row * 25;
  const pts = i % 2 ? [[x, y], [x + 25, y], [x + 25, y + 25]] : [[x, y], [x + 25, y + 25], [x, y + 25]];
  return `polygon(${pts.map(([a, b]) => `${a}% ${b}%`).join(',')})`;
});
function Assemble({ src, alt }) {
  return (
    <div className="assemble">
      <img src={src} alt={alt} />
      {CUTS.map((clipPath, i) => <i key={i} aria-hidden="true" style={{ clipPath, backgroundImage: `url("${src}")`, animationDelay: `${((i * 13) % 32) * 25}ms`, '--dx': `${Math.cos(i * 2.4) * 60}%`, '--dy': `${Math.sin(i * 2.4) * 60}%` }} />)}
    </div>
  );
}

// The "edit": title, photos and videos, letters, closing card.
export default function Story({ kind, data, onClose }) {
  const t = theme(kind);
  const slides = useMemo(() => {
    const mine = data.memories.filter((m) => m.kind === kind);
    const rest = data.memories.filter((m) => m.kind !== kind && m.favorite);
    let media = [...mine, ...rest];
    if (!media.length) media = data.memories.slice(0, 8);
    return [
      { type: 'title' },
      ...media.map((m) => ({ type: 'media', m })),
      ...data.letters.filter((l) => l.kind === kind).map((l) => ({ type: 'letter', l })),
      { type: 'end' },
    ];
  }, [data, kind]);
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(true);
  const audio = useRef(null);
  const box = useRef(null);
  const slide = slides[Math.min(i, slides.length - 1)];
  const go = (d) => setI((v) => Math.max(0, Math.min(slides.length - 1, v + d)));

  useEffect(() => {
    const prev = document.activeElement;
    box.current.focus();
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; prev?.focus?.(); };
  }, []);
  useEffect(() => {
    const key = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
    };
    addEventListener('keydown', key);
    return () => removeEventListener('keydown', key);
  });
  useEffect(() => {
    // Videos and letters wait for you; photos move on by themselves.
    if (!playing || slide.type === 'end' || slide.type === 'letter' || slide.m?.media === 'video') return;
    const id = setTimeout(() => go(1), slide.type === 'title' ? 3800 : 5600);
    return () => clearTimeout(id);
  }, [i, playing]);
  useEffect(() => {
    if (playing) audio.current?.play().catch(() => {}); else audio.current?.pause();
  }, [playing]);

  const names = [data.me.display_name, data.partner?.display_name].filter(Boolean).join(' and ');
  return (
    <MotionConfig reducedMotion="user">
      <div className="story" role="dialog" aria-modal="true" aria-label={`${t.label} edit`} tabIndex={-1} ref={box}>
        <Scene kind={kind} />
        {data.songs[kind] && <audio ref={audio} src={data.songs[kind]} loop autoPlay />}
        <div className="progress">{slides.map((_, n) => <i key={n} className={n <= i ? 'on' : ''} />)}</div>
        <div className="stage">
          <AnimatePresence mode="wait">
            <motion.div key={i} className="slide" {...MOVES[t.move]} transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}>
              {slide.type === 'title' && (<div className="cover"><Art kind={kind} /><h2>{t.headline}</h2><p className="hand">{names}</p></div>)}
              {slide.type === 'media' && (
                <figure className="print">
                  <div className="frame">
                    {slide.m.media === 'video'
                      ? <video src={slide.m.url} controls autoPlay playsInline onPlay={() => audio.current?.pause()} onEnded={() => go(1)} />
                      : <Assemble src={slide.m.url} alt={slide.m.caption || 'Our photo'} />}
                  </div>
                  <figcaption className="hand">{slide.m.note || writeNote({ kind, them: data.partner?.display_name, caption: slide.m.caption, seed: slide.m.id, tags: slide.m.ai_tags })}</figcaption>
                </figure>
              )}
              {slide.type === 'letter' && (<article className="paper"><h3>{slide.l.title}</h3><p className="hand">{slide.l.body}</p></article>)}
              {slide.type === 'end' && (<div className="cover"><Art kind={kind} /><h2>To be continued</h2><p className="hand">with love, always</p><button className="btn" onClick={() => setI(0)}>Play again</button></div>)}
            </motion.div>
          </AnimatePresence>
        </div>
        <div className="controls">
          <button className="btn ghost" onClick={() => go(-1)} disabled={i === 0}>Back</button>
          <button className="btn ghost" onClick={() => setPlaying((p) => !p)}>{playing ? 'Pause' : 'Play'}</button>
          <button className="btn ghost" onClick={() => go(1)} disabled={i === slides.length - 1}>Next</button>
          <button className="btn" onClick={onClose}>Close</button>
        </div>
      </div>
    </MotionConfig>
  );
}
