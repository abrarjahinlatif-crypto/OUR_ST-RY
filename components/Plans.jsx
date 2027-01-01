'use client';
import { useState } from 'react';
import { pretty } from '../lib/dates.js';

export default function Plans({ data, store, run }) {
  const [text, setText] = useState('');
  const done = data.wishes.filter((w) => w.done).length;
  const line = data.memories.filter((m) => m.taken_on).sort((a, b) => a.taken_on.localeCompare(b.taken_on));
  return (
    <>
      <h1>Our plans and our path</h1>
      <div className="columns">
        <section className="glass">
          <h2>Things to do together</h2>
          {data.wishes.length > 0 && <><div className="meter"><i style={{ width: `${(done / data.wishes.length) * 100}%` }} /></div><p className="soft">{done} of {data.wishes.length} done</p></>}
          <ul className="wishes">
            {data.wishes.map((w) => (
              <li key={w.id} className={w.done ? 'done' : ''}>
                <label><input type="checkbox" checked={w.done} onChange={() => run(() => store.toggleWish(w))} />{w.text}</label>
                <button className="link" aria-label={`Remove ${w.text}`} onClick={() => run(() => store.deleteWish(w.id))}>Remove</button>
              </li>
            ))}
          </ul>
          <form className="row" onSubmit={(e) => { e.preventDefault(); if (text.trim()) run(() => store.addWish(text.trim())).then((ok) => ok && setText('')); }}>
            <input aria-label="New plan" value={text} maxLength={120} onChange={(e) => setText(e.target.value)} placeholder="Ride a boat on the Padma" />
            <button className="btn">Add plan</button>
          </form>
        </section>
        <section className="glass">
          <h2>Our path so far</h2>
          {line.length === 0 ? <p>Give photos a date and they line up here.</p> : (
            <ol className="path">{line.map((m) => (
              <li key={m.id}>{m.media === 'photo' ? <img src={m.url} alt="" /> : <video src={m.url} muted />}<span>{m.caption || 'A day with you'}<small>{pretty(m.taken_on)}</small></span></li>
            ))}</ol>
          )}
        </section>
      </div>
    </>
  );
}
