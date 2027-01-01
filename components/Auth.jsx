'use client';
import { useState } from 'react';
import Art from './Art.jsx';

export function Login({ store, run, busy }) {
  const [join, setJoin] = useState(false);
  const [f, setF] = useState({ email: '', password: '' });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  return (
    <main className="gate glass">
      <Art kind="valentine" />
      <h1>A place for just us two</h1>
      <form onSubmit={(e) => { e.preventDefault(); run(() => (join ? store.signUp(f.email, f.password) : store.signIn(f.email, f.password))); }}>
        <label>Email<input type="email" required value={f.email} onChange={set('email')} autoComplete="email" /></label>
        <label>Password<input type="password" required minLength={8} value={f.password} onChange={set('password')} autoComplete={join ? 'new-password' : 'current-password'} /></label>
        <button className="btn big" disabled={busy}>{join ? 'Create account' : 'Log in'}</button>
      </form>
      <button className="link" onClick={() => setJoin(!join)}>{join ? 'I already have an account' : 'Create an account'}</button>
    </main>
  );
}

export function Onboard({ store, run, busy, reload }) {
  const [f, setF] = useState({ name: '', space: '', code: '' });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const go = (fn) => (e) => { e.preventDefault(); if (f.name.trim()) run(fn).then((ok) => ok && reload()); };
  return (
    <main className="gate glass">
      <h1>Almost there</h1>
      <label>What should we call you?<input required value={f.name} maxLength={40} onChange={set('name')} /></label>
      <form onSubmit={go(() => store.createSpace(f.name, f.space))}>
        <label>Name your space (first of you two)<input value={f.space} maxLength={60} onChange={set('space')} placeholder="Our story" /></label>
        <button className="btn" disabled={busy || !f.name.trim()}>Create our space</button>
      </form>
      <form onSubmit={go(() => store.joinSpace(f.name, f.code))}>
        <label>Or paste the invite code you were given<input required value={f.code} onChange={set('code')} /></label>
        <button className="btn ghost" disabled={busy || !f.name.trim()}>Join my partner</button>
      </form>
      <button className="link" onClick={() => store.signOut()}>Log out</button>
    </main>
  );
}
