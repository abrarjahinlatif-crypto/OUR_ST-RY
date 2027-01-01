'use client';
// One hand-drawn emblem per occasion.
const H = ({ x, y, s = 1, f = '#ff6b8f' }) => <path transform={`translate(${x} ${y}) scale(${s})`} d="M0 8C-22-6-12-24 0-12C12-24 22-6 0 8Z" fill={f} />;

const ART = {
  anniversary: <g fill="none" strokeWidth="9"><circle cx="82" cy="118" r="48" stroke="#f4ce7b" /><circle cx="142" cy="118" r="48" stroke="#fff1d0" /><path d="M68 72l14-22 14 22-14 10z" fill="#d8f6ff" strokeWidth="2" stroke="#fff" /><H x={112} y={40} s={1.2} /></g>,
  birthday: <g><rect x="45" y="118" width="130" height="58" rx="12" fill="#ffd9e4" /><rect x="64" y="82" width="92" height="40" rx="10" fill="#fff4e6" /><path d="M45 134q16 20 32 0t33 0t33 0t32 0v-6q0-10-12-10H57q-12 0-12 10z" fill="#ff6b8f" />{[84, 110, 136].map((x, i) => <g key={x}><rect x={x - 3} y="56" width="6" height="28" rx="3" fill={['#7be0d0', '#ffd76e', '#b9a7ff'][i]} /><ellipse className="flame" cx={x} cy="46" rx="6" ry="10" fill="#ffcf4d" /></g>)}<rect x="30" y="176" width="160" height="8" rx="4" fill="#fff" opacity=".7" /></g>,
  newyear: <g><g stroke="#f4ce7b" strokeWidth="4" strokeLinecap="round">{Array.from({ length: 12 }, (_, i) => <line key={i} x1="110" y1="22" x2="110" y2="38" transform={`rotate(${i * 30} 110 110)`} />)}</g><circle cx="110" cy="110" r="58" fill="#fff8ea" /><path d="M110 70v40l-6-30" stroke="#2a1b5c" strokeWidth="6" fill="none" strokeLinecap="round" /><circle cx="110" cy="110" r="6" fill="#ff6b8f" /></g>,
  valentine: <g><rect x="38" y="82" width="144" height="98" rx="12" fill="#fff4ee" /><H x={110} y={92} s={3} /><path d="M38 90l72 58 72-58" fill="none" stroke="#c4145a" strokeWidth="5" strokeLinejoin="round" /><H x={58} y={50} s={0.9} f="#ffd0dc" /><H x={166} y={40} s={1.3} f="#fff" /></g>,
  firstmet: <g>{[[70, '#fff4e6'], [150, '#bdf5e6']].map(([x, f]) => <g key={x}><path d={`M${x - 30} 110h60v40a30 30 0 0 1-60 0z`} fill={f} /><path className="steam" d={`M${x - 8} 96q-12-16 0-30t0-28M${x + 12} 96q-10-14 0-26`} stroke="#fff" strokeWidth="4" fill="none" strokeLinecap="round" opacity=".7" /></g>)}<H x={110} y={70} s={1.4} /><path d="M20 188h180" stroke="#fff" strokeWidth="6" strokeLinecap="round" /></g>,
  boishakh: <g fill="none" stroke="#fff3d6" strokeWidth="4"><circle cx="110" cy="110" r="84" strokeDasharray="4 12" strokeLinecap="round" /><circle cx="110" cy="110" r="34" />{Array.from({ length: 8 }, (_, i) => <path key={i} d="M110 76C90 56 96 36 110 30c14 6 20 26 0 46z" transform={`rotate(${i * 45} 110 110)`} fill={i % 2 ? '#ffb000' : '#fff3d6'} stroke="none" />)}<circle cx="110" cy="110" r="16" fill="#d7261e" stroke="none" /></g>,
  eid: <g><path d="M132 34a82 82 0 1 0 50 130 68 68 0 0 1-50-130z" fill="#f6da8a" /><path d="M160 22v42" stroke="#f6da8a" strokeWidth="3" /><path d="M160 60l20 22-8 30h-24l-8-30z" fill="#fff4d2" stroke="#f6da8a" strokeWidth="4" /><H x={160} y={92} s={0.6} /></g>,
  justbecause: <g><path d="M30 108L190 44l-52 132-34-44z" fill="#fff" /><path d="M104 132L190 44 82 118z" fill="#d9ccff" /><path d="M82 118l2 52 20-38" fill="#b9a7ff" /><path d="M20 172q40 20 60-8" fill="none" stroke="#fff" strokeWidth="4" strokeDasharray="2 12" strokeLinecap="round" /><H x={46} y={54} s={1.1} /></g>,
};
export default function Art({ kind, className = 'art' }) {
  return <svg className={className} viewBox="0 0 220 220" aria-hidden="true">{ART[kind] || ART.justbecause}</svg>;
}
