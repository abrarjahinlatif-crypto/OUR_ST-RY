'use client';
import Art from './Art.jsx';
import Pieces from './Pieces.jsx';
import { theme, THEMES } from '../lib/themes.js';
import { daysBetween, upcoming, pretty } from '../lib/dates.js';

export default function Home({ data, today, kind, setKind, play, go, store, run }) {
  const t = theme(kind);
  const next = upcoming(data.occasions, today);
  const together = data.couple.together_since ? daysBetween(data.couple.together_since, today) : null;
  const names = [data.me.display_name, data.partner?.display_name].filter(Boolean);
  const stack = [...data.memories.filter((m) => m.media === 'photo')].sort((a, b) => (b.kind === kind) - (a.kind === kind) || b.favorite - a.favorite).slice(0, 3);
  return (
    <>
      <section className="poster">
        <h1>{t.headline}</h1>
        <Pieces kind={kind} />
        <p className="names">{names.join(' & ')}</p>
        {together !== null && together >= 0
          ? <p className="sticker"><strong>{together.toLocaleString('en')}</strong>days of us</p>
          : <p className="sticker">Add your first day in Settings</p>}
        <div className="row actions">
          <button className="btn big" onClick={play}>Play the {t.label} edit</button>
          <button className="btn big ghost" onClick={() => go('Memories')}>Add photos</button>
        </div>
      </section>
      <div className="tape" aria-hidden="true"><div>{[0, 1].map((n) => <span key={n}>{Array(4).fill(`${t.headline} ♥ ${names.join(' & ')} ♥ `).join('')}</span>)}</div></div>
      <nav className="worlds" aria-label="Choose an occasion">
        {Object.entries(THEMES).map(([k, v]) => (
          <button key={k} className="world" aria-pressed={k === kind} onClick={() => { setKind(k); scrollTo({ top: 0, behavior: 'smooth' }); }}>
            <span style={{ background: v.deep }}><Art kind={k} /></span>
            {v.label}
          </button>
        ))}
      </nav>
      {stack.length > 0 && (
        <div className="strip">{stack.map((m, i) => <figure key={m.id} className={`polaroid p${i}`}><img src={m.url} alt={m.caption || 'Our photo'} /><figcaption className="hand">{m.caption}</figcaption></figure>)}</div>
      )}
      {data.sealed > 0 && <p className="glass notice">{data.sealed} sealed {data.sealed === 1 ? 'surprise is' : 'surprises are'} waiting for you. No peeking.</p>}
      <div className="columns">
        <section className="glass">
          <h2>Coming up</h2>
          {next.length === 0 && <p>No dates yet. Add birthdays and your anniversary in Settings.</p>}
          <ul className="dates">
            {next.slice(0, 5).map((o) => (
              <li key={o.id}>
                <button onClick={() => setKind(o.kind)}>
                  <span className="count">{o.days === 0 ? 'Today' : o.days}<small>{o.days === 0 ? '' : o.days === 1 ? 'day' : 'days'}</small></span>
                  <span>{o.title}<small>{pretty(o.next)}</small></span>
                </button>
              </li>
            ))}
          </ul>
        </section>
        <section className="glass nudge">
          <h2>Thinking of you</h2>
          <p>Send {data.partner?.display_name || 'your partner'} a little tap on their phone, no words needed.</p>
          <button className="btn" disabled={!data.partner} onClick={() => run(() => store.notify('nudge'))}>Send a heartbeat</button>
          {!data.partner && <p className="soft">Your partner joins with the code <strong>{data.couple.invite_code}</strong>.</p>}
        </section>
      </div>
    </>
  );
}
