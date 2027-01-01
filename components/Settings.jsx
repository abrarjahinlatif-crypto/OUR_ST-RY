'use client';
import { useEffect, useState } from 'react';
import { onlineWriter } from '../lib/ai.js';
import { OccasionSelect } from './Memories.jsx';
import { THEMES, theme } from '../lib/themes.js';
import { pretty } from '../lib/dates.js';

const OPTIONS = [[0, 'On the day'], [1, '1 day before'], [2, '2 days before'], [3, '3 days before'], [7, '1 week before'], [14, '2 weeks before']];
const key = (s) => Uint8Array.from(atob((s + '='.repeat((4 - (s.length % 4)) % 4)).replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));

export default function Settings({ data, kind, store, run }) {
  const [o, setO] = useState({ title: '', date: '', kind: 'anniversary', repeats: true, for_user: '' });
  const [song, setSong] = useState(kind);
  const [usage, setUsage] = useState(null);
  const [online, setOnline] = useState(onlineWriter.on);
  useEffect(() => { store.usage().then(setUsage).catch(() => setUsage(null)); }, [store, data.memories.length, data.songs]);
  const people = [data.me, data.partner].filter(Boolean);
  const toggle = (d) => {
    const has = data.me.remind_days.includes(d);
    run(() => store.saveProfile({ remind_days: has ? data.me.remind_days.filter((x) => x !== d) : [...data.me.remind_days, d] }), 'Reminder times saved');
  };
  const enablePush = () => run(async () => {
    const pub = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
    if (store.demo) return 'Preview mode: connect Supabase first.';
    if (!pub) throw new Error('Phone notifications need the VAPID keys. See step 4 of the README.');
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) throw new Error('This browser cannot receive notifications. On iPhone, add the site to your Home Screen first.');
    if ((await Notification.requestPermission()) !== 'granted') throw new Error('Notifications are blocked. Allow them in your browser settings.');
    const reg = await navigator.serviceWorker.register('/sw.js');
    await navigator.serviceWorker.ready;
    const sub = (await reg.pushManager.getSubscription()) || (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key(pub) }));
    await store.savePush(sub.toJSON());
    return 'This device will now get notifications';
  });
  return (
    <>
      <h1>Settings</h1>
      <div className="columns">
        <section className="glass">
          <h2>Remind me</h2>
          <p className="soft">Only for you. Your partner picks their own. Your own birthday is never announced early.</p>
          <div className="chips">{OPTIONS.map(([d, label]) => <button key={d} aria-pressed={data.me.remind_days.includes(d)} onClick={() => toggle(d)}>{label}</button>)}</div>
          <label className="check"><input type="checkbox" checked={data.me.email_on} onChange={(e) => run(() => store.saveProfile({ email_on: e.target.checked }))} />Also email me</label>
          <div className="row"><button className="btn" onClick={enablePush}>Turn on notifications</button><button className="btn ghost" onClick={() => run(() => store.notify('test'))}>Send me a test</button></div>
        </section>
        <section className="glass">
          <h2>Us</h2>
          <label>Your name<input defaultValue={data.me.display_name} maxLength={40} onBlur={(e) => e.target.value.trim() && e.target.value !== data.me.display_name && run(() => store.saveProfile({ display_name: e.target.value.trim() }), 'Saved')} /></label>
          <label>Your partner's name<input defaultValue={data.me.partner_name || data.partner?.display_name || ''} maxLength={40} onBlur={(e) => e.target.value.trim() !== (data.me.partner_name || data.partner?.display_name || '') && run(() => store.saveProfile({ partner_name: e.target.value.trim() || null }), 'Saved')} /></label>
          <label>Together since<input type="date" defaultValue={data.couple.together_since || ''} onChange={(e) => e.target.value > '1990' && run(() => store.saveCouple({ together_since: e.target.value }), 'Saved')} /></label>
          {!data.partner && <p>Invite code for your partner: <strong className="code">{data.couple.invite_code}</strong></p>}
          <button className="btn ghost" onClick={() => store.signOut()}>Log out</button>
        </section>
        <section className="glass">
          <h2>Our dates</h2>
          <ul className="wishes">{data.occasions.map((x) => (
            <li key={x.id}><span>{x.title}<small>{theme(x.kind).label}, {pretty(x.date)}{x.repeats ? ', every year' : ''}</small></span><button className="link" onClick={() => confirm(`Remove ${x.title}?`) && run(() => store.deleteOccasion(x.id), 'Removed')}>Remove</button></li>
          ))}</ul>
          <form className="form" onSubmit={(e) => { e.preventDefault(); run(() => store.addOccasion({ ...o, title: o.title.trim(), for_user: o.for_user || null }), 'Date added').then((ok) => ok && setO({ ...o, title: '', date: '' })); }}>
            <label>Name of the day<input required value={o.title} onChange={(e) => setO({ ...o, title: e.target.value })} placeholder="Our anniversary" /></label>
            <label>Date<input required type="date" value={o.date} onChange={(e) => setO({ ...o, date: e.target.value })} /></label>
            <OccasionSelect value={o.kind} onChange={(k) => setO({ ...o, kind: k })} />
            {o.kind === 'birthday' && <label>Whose birthday?<select required value={o.for_user} onChange={(e) => setO({ ...o, for_user: e.target.value })}><option value="">Choose</option>{people.map((p) => <option key={p.id} value={p.id}>{p.display_name}</option>)}</select></label>}
            <label className="check"><input type="checkbox" checked={o.repeats} onChange={(e) => setO({ ...o, repeats: e.target.checked })} />Every year</label>
            <button className="btn">Add date</button>
          </form>
          <p className="soft">Eid moves each year, so add it with “Every year” off once the date is announced.</p>
        </section>
        <section className="glass">
          <h2>AI and privacy</h2>
          <p>The AI looks at each new photo inside this browser. The picture is never sent to an AI service.</p>
          <label className="check"><input type="checkbox" checked={online} onChange={(e) => { onlineWriter.on = e.target.checked; setOnline(e.target.checked); }} />Let an online AI write new notes from tags and captions only</label>
          {usage && <><div className="meter"><i style={{ width: `${Math.min(100, (usage.used / usage.quota) * 100)}%` }} /></div><p className="soft">{(usage.used / 1024 ** 3).toFixed(2)} of {(usage.quota / 1024 ** 3).toFixed(0)} GB used</p></>}
        </section>
        <section className="glass">
          <h2>Music for each edit</h2>
          <label>Edit<select value={song} onChange={(e) => setSong(e.target.value)}>{Object.entries(THEMES).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</select></label>
          <label>Your song (MP3 or M4A)<input type="file" accept="audio/*" onChange={(e) => { const f = e.target.files[0]; if (f) run(() => store.setSong(song, f), 'Song added'); e.target.value = ''; }} /></label>
          <p className="soft">{data.songs[song] ? 'This edit has a song.' : 'No song yet.'}</p>
        </section>
      </div>
    </>
  );
}
