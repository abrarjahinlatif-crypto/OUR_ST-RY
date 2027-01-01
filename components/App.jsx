'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Scene from './Scene.jsx';
import Home from './Home.jsx';
import Memories from './Memories.jsx';
import Letters from './Letters.jsx';
import Plans from './Plans.jsx';
import Settings from './Settings.jsx';
import Story from './Story.jsx';
import { Login, Onboard } from './Auth.jsx';
import { getStore } from '../lib/store.js';
import { theme } from '../lib/themes.js';
import { todayIn, upcoming } from '../lib/dates.js';

const TABS = ['Home', 'Memories', 'Letters', 'Plans', 'Settings'];

export default function App() {
  const store = useMemo(getStore, []);
  const [user, setUser] = useState(undefined);
  const [data, setData] = useState(undefined);
  const [tab, setTab] = useState('Home');
  const [picked, setPicked] = useState(null);
  const [story, setStory] = useState(false);
  const [toast, setToast] = useState('');
  const [busy, setBusy] = useState(false);
  const timer = useRef();
  const say = (m) => { setToast(m); clearTimeout(timer.current); timer.current = setTimeout(() => setToast(''), 5000); };

  const reload = useCallback(() => store.load().then(setData).catch((e) => say(e.message)), [store]);
  useEffect(() => { const sub = store.onAuth(setUser); return () => sub.unsubscribe(); }, [store]);
  useEffect(() => {
    if (user) reload(); else { setData(undefined); setStory(false); }
    const wake = () => user && document.visibilityState === 'visible' && reload();
    document.addEventListener('visibilitychange', wake);
    return () => document.removeEventListener('visibilitychange', wake);
  }, [user, reload]);

  const run = async (fn, done) => {
    setBusy(true);
    try {
      const msg = await fn();
      if (done || typeof msg === 'string') say(msg || done);
      if (user) await reload();
      return true;
    } catch (e) { say(e.message); return false; } finally { setBusy(false); }
  };

  const today = todayIn(data?.couple.timezone);
  const soon = data ? upcoming(data.occasions, today)[0] : null;
  const kind = picked || (soon && soon.days <= 14 ? soon.kind : 'justbecause');
  const ahead = data ? upcoming(data.occasions, today).find((o) => o.days > 0 && o.days <= Math.max(0, ...data.me.remind_days) && o.for_user !== data.me.id) : null;
  const props = { data, today, kind, store, run, busy };

  let view;
  if (user === null) view = <Login {...props} />;
  else if (data === null) view = <Onboard {...props} reload={reload} />;
  else if (!data) view = <p className="loading">Opening your space…</p>;
  else view = (
    <>
      <header className="top">
        <span className="brand">{data.couple.name}</span>
        <nav aria-label="Main">{TABS.map((t) => <button key={t} aria-current={tab === t ? 'page' : undefined} onClick={() => { setTab(t); scrollTo(0, 0); }}>{t}</button>)}</nav>
      </header>
      <main className="page">
        {store.demo && <p className="demo">Preview mode. Changes vanish on refresh until you connect Supabase.</p>}
        {soon && soon.days === 0 && tab === 'Home' && <button className="glass today" onClick={() => { setPicked(soon.kind); setStory(true); }}>Today is {soon.title}. Open today’s edit.</button>}
        {ahead && tab === 'Home' && <button className="glass today" onClick={() => { setPicked(ahead.kind); setTab('Letters'); }}>{ahead.title} is in {ahead.days} {ahead.days === 1 ? 'day' : 'days'}. Write something for it.</button>}
        {tab === 'Home' && <Home {...props} setKind={setPicked} play={() => setStory(true)} go={setTab} />}
        {tab === 'Memories' && <Memories key={kind} {...props} />}
        {tab === 'Letters' && <Letters {...props} />}
        {tab === 'Plans' && <Plans {...props} />}
        {tab === 'Settings' && <Settings {...props} />}
      </main>
    </>
  );
  return (
    <>
      <Scene kind={kind} />
      <style>{`:root{--pop:${theme(kind).pop};--deep:${theme(kind).deep};--gold:${theme(kind).pop}}`}</style>
      {view}
      {story && data && <Story kind={kind} data={data} onClose={() => setStory(false)} />}
      <div className="toast-zone" role="status">{toast && <p className="toast">{toast}</p>}</div>
    </>
  );
}
