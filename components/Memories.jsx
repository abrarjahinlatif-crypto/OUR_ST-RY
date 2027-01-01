'use client';
import { useState } from 'react';
import { theme, THEMES } from '../lib/themes.js';
import { writeNote } from '../lib/notes.js';
import { prepare, downloadCard } from '../lib/media.js';
import { look, onlineWriter } from '../lib/ai.js';
import { nextOccurrence, pretty } from '../lib/dates.js';

export const sealDate = (data, kind, today) => {
  const o = data.occasions.filter((x) => x.kind === kind).map((x) => nextOccurrence(x.date, x.repeats, today)).filter((d) => d > today).sort()[0];
  return o || null;
};
export const OccasionSelect = ({ value, onChange }) => (
  <label>Occasion<select value={value} onChange={(e) => onChange(e.target.value)}>{Object.entries(THEMES).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</select></label>
);

function Card({ m, data, store, run }) {
  const them = data.partner?.display_name;
  const [turn, setTurn] = useState(0);
  const [note, setNote] = useState(m.note || writeNote({ kind: m.kind, them, caption: m.caption, seed: m.id, tags: m.ai_tags }));
  const save = (text) => run(() => store.updateMemory(m.id, { note: text }), 'Note saved');
  const another = () => {
    const t = turn + 1, text = writeNote({ kind: m.kind, them, caption: m.caption, seed: m.id, turn: t, tags: m.ai_tags });
    setTurn(t);
    if (!onlineWriter.on) { setNote(text); save(text); return; }
    run(async () => {
      const online = await store.writeOnline({ occasion: m.kind, tags: m.ai_tags || [], caption: m.caption || '' });
      await store.updateMemory(m.id, { note: online });
      setNote(online);
    }, 'New note written');
  };
  return (
    <figure className="memory">
      {m.media === 'video' ? <video src={m.url} controls playsInline preload="metadata" /> : <img src={m.url} alt={m.caption || 'Our photo'} loading="lazy" />}
      <figcaption>
        <strong>{m.caption || theme(m.kind).label}</strong>
        <textarea className="hand" aria-label="Note" rows={3} value={note} onChange={(e) => setNote(e.target.value)} onBlur={() => note !== (m.note || '') && save(note)} />
        {m.ai_tags?.length > 0 && <small>AI saw: {m.ai_tags.join(', ')}</small>}
        {m.reveal_on && <small>Sealed until {pretty(m.reveal_on)}</small>}
        <div className="row tools">
          <button onClick={another}>New note</button>
          <button aria-pressed={m.favorite} onClick={() => run(() => store.updateMemory(m.id, { favorite: !m.favorite }))}>{m.favorite ? '♥ Loved' : '♡ Love'}</button>
          {m.media === 'photo' && <button onClick={() => run(() => downloadCard({ url: m.url, note, heading: theme(m.kind).headline, sky: theme(m.kind).sky, names: [data.me.display_name, them].filter(Boolean).join(' & ') }))}>Save card</button>}
          {m.author === data.me.id && <button onClick={() => confirm('Delete this for both of you?') && run(() => store.deleteMemory(m), 'Deleted')}>Delete</button>}
        </div>
      </figcaption>
    </figure>
  );
}

export default function Memories({ data, today, kind, store, run, busy }) {
  const [f, setF] = useState({ caption: '', kind, taken_on: today, seal: false });
  const [files, setFiles] = useState([]);
  const [filter, setFilter] = useState('all');
  const until = sealDate(data, f.kind, today);
  const [status, setStatus] = useState('');
  const submit = async (e) => {
    e.preventDefault();
    const form = e.target;
    const ok = await run(async () => {
      for (const [i, file] of files.entries()) {
        const count = files.length > 1 ? ` ${i + 1} of ${files.length}` : '';
        const ready = await prepare(file);
        setStatus(`Looking at${count || ' it'} on your device…`);
        const ai_tags = await look(ready);
        setStatus(`Uploading${count}…`);
        await store.addMemory(ready, { caption: f.caption.trim(), kind: f.kind, taken_on: f.taken_on || null, reveal_on: f.seal ? until : null, ai_tags }, (p) => setStatus(`Uploading${count}: ${p}%`));
      }
    }, 'Added to your memories');
    setStatus('');
    if (ok) { form.reset(); setFiles([]); setF({ ...f, caption: '', seal: false }); }
  };
  const list = data.memories.filter((m) => filter === 'all' || (filter === 'loved' ? m.favorite : m.kind === filter));
  return (
    <>
      <h1>Our memories</h1>
      <form className="glass form" onSubmit={submit}>
        <label className="wide">Photos or videos (videos up to 200 MB)<input type="file" accept="image/*,video/*" multiple required onChange={(e) => setFiles([...e.target.files])} /></label>
        <label>Where or what was it?<input value={f.caption} maxLength={80} onChange={(e) => setF({ ...f, caption: e.target.value })} placeholder="Rooftop in the rain" /></label>
        <label>Date<input type="date" value={f.taken_on} onChange={(e) => setF({ ...f, taken_on: e.target.value })} /></label>
        <OccasionSelect value={f.kind} onChange={(k) => setF({ ...f, kind: k })} />
        <label className="check"><input type="checkbox" checked={f.seal && !!until} disabled={!until} onChange={(e) => setF({ ...f, seal: e.target.checked })} />{until ? `Keep it a surprise until ${pretty(until)}` : 'Add a date for this occasion in Settings to seal surprises'}</label>
        <button className="btn" disabled={busy}>{busy ? status || 'Working…' : 'Add memories'}</button>
      </form>
      <div className="chips">
        {[['all', 'Everything'], ['loved', 'Loved'], ...Object.entries(THEMES).map(([k, v]) => [k, v.label])].map(([k, label]) => <button key={k} aria-pressed={filter === k} onClick={() => setFilter(k)}>{label}</button>)}
      </div>
      {list.length === 0 ? <p className="glass">Nothing here yet. Add your first photo above.</p> : <div className="gallery">{list.map((m) => <Card key={m.id} m={m} data={data} store={store} run={run} />)}</div>}
    </>
  );
}
