'use client';
import { useState } from 'react';
import { OccasionSelect, sealDate } from './Memories.jsx';
import { theme } from '../lib/themes.js';
import { pretty } from '../lib/dates.js';

export default function Letters({ data, today, kind, store, run, busy }) {
  const [f, setF] = useState({ title: '', body: '', kind, seal: false });
  const [open, setOpen] = useState(null);
  const until = sealDate(data, f.kind, today);
  const submit = async (e) => {
    e.preventDefault();
    const ok = await run(() => store.addLetter({ title: f.title.trim(), body: f.body, kind: f.kind, reveal_on: f.seal ? until : null }), 'Letter kept');
    if (ok) setF({ ...f, title: '', body: '', seal: false });
  };
  return (
    <>
      <h1>Letters</h1>
      <div className="envelopes">
        {data.letters.map((l) => (
          <div key={l.id} className={`envelope ${open === l.id ? 'open' : ''}`}>
            <button aria-expanded={open === l.id} onClick={() => setOpen(open === l.id ? null : l.id)}>
              <span className="seal">♥</span>
              <strong>{l.title}</strong>
              <small>{theme(l.kind).label}, from {l.author === data.me.id ? 'you' : data.partner?.display_name}{l.reveal_on && l.reveal_on > today ? `, sealed until ${pretty(l.reveal_on)}` : ''}</small>
            </button>
            {open === l.id && (
              <article className="paper">
                <p className="hand">{l.body}</p>
                {l.author === data.me.id && <button className="link" onClick={() => confirm('Delete this letter?') && run(() => store.deleteLetter(l.id), 'Deleted')}>Delete letter</button>}
              </article>
            )}
          </div>
        ))}
      </div>
      <form className="glass form" onSubmit={submit}>
        <h2 className="wide">Write one</h2>
        <label className="wide">Title<input required maxLength={80} value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} placeholder="Open when you miss me" /></label>
        <label className="wide">Your letter<textarea className="hand" required rows={8} value={f.body} onChange={(e) => setF({ ...f, body: e.target.value })} /></label>
        <OccasionSelect value={f.kind} onChange={(k) => setF({ ...f, kind: k })} />
        <label className="check"><input type="checkbox" checked={f.seal && !!until} disabled={!until} onChange={(e) => setF({ ...f, seal: e.target.checked })} />{until ? `Seal until ${pretty(until)}` : 'Add a date for this occasion to seal it'}</label>
        <button className="btn" disabled={busy}>Keep this letter</button>
      </form>
    </>
  );
}
