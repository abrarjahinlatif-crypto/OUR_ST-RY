'use client';
import { createClient } from '@supabase/supabase-js';
import { createDemoStore } from './demo.js';

const must = ({ data, error }) => { if (error) throw new Error(error.message); return data; };

// Show the partner under the name this person chose for them, if any.
const withName = (me, p) => (p ? { ...p, display_name: me.partner_name || p.display_name } : null);

function createSupabaseStore(db) {
  let cid, uid;
  const token = async () => (await db.auth.getSession()).data.session?.access_token;
  const api = async (path, body) => {
    const res = await fetch(path, { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${await token()}` }, body: JSON.stringify(body) });
    const out = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(out.error || 'That did not work. Check the server settings.');
    return out;
  };
  // The file goes straight from this device to your bucket, so 200 MB videos are fine.
  const upload = async (file, onProgress) => {
    const { path, url } = await api('/api/files', { action: 'upload', type: file.type, size: file.size });
    await new Promise((done, failed) => {
      const x = new XMLHttpRequest();
      x.open('PUT', url);
      x.setRequestHeader('content-type', file.type);
      x.upload.onprogress = (e) => e.lengthComputable && onProgress?.(Math.round((e.loaded / e.total) * 100));
      x.onload = () => (x.status < 300 ? done() : failed(new Error('Upload was refused by storage.')));
      x.onerror = () => failed(new Error('Upload failed. Check your connection and the storage setup.'));
      x.send(file);
    });
    return path;
  };
  const table = (t) => db.from(t);
  return {
    demo: false,
    onAuth: (cb) => db.auth.onAuthStateChange((_e, s) => setTimeout(() => cb(s?.user?.id || null), 0)).data.subscription,
    signUp: async (email, password) => {
      const data = must(await db.auth.signUp({ email, password, options: { emailRedirectTo: location.origin } }));
      return data.session ? '' : 'Check your email and press the confirmation link, then log in.';
    },
    signIn: async (email, password) => { must(await db.auth.signInWithPassword({ email, password })); },
    signOut: () => db.auth.signOut(),
    createSpace: async (name, space) => { must(await db.rpc('create_couple', { p_name: name, p_space: space })); },
    joinSpace: async (name, code) => { must(await db.rpc('join_couple', { p_name: name, p_code: code })); },

    async load() {
      uid = (await db.auth.getUser()).data.user?.id;
      const profiles = must(await table('profiles').select('*'));
      const me = profiles.find((p) => p.id === uid);
      if (!me) return null;
      cid = me.couple_id;
      const [couple, occasions, memories, letters, wishes, songs, sealed] = (await Promise.all([
        table('couples').select('*').single(),
        table('occasions').select('*').order('date'),
        table('memories').select('*').order('created_at', { ascending: false }),
        table('letters').select('*').order('created_at', { ascending: false }),
        table('wishes').select('*').order('created_at'),
        table('songs').select('*'),
        db.rpc('sealed_count'),
      ])).map(must);
      const url = memories.length + songs.length ? (await api('/api/files', { action: 'links' })).urls : {};
      return {
        me, partner: withName(me, profiles.find((p) => p.id !== uid)), couple, occasions, letters, wishes, sealed,
        memories: memories.map((m) => ({ ...m, url: url[m.path] })),
        songs: Object.fromEntries(songs.map((s) => [s.kind, url[s.path]])),
      };
    },

    async addMemory(file, fields, onProgress) {
      const path = await upload(file, onProgress);
      await api('/api/files', { action: 'confirm', path, fields });
    },
    updateMemory: async (id, patch) => { must(await table('memories').update(patch).eq('id', id)); },
    deleteMemory: async (m) => { await api('/api/files', { action: 'delete', id: m.id }); },
    addLetter: async (l) => { must(await table('letters').insert({ ...l, couple_id: cid })); },
    deleteLetter: async (id) => { must(await table('letters').delete().eq('id', id)); },
    addWish: async (text) => { must(await table('wishes').insert({ text, couple_id: cid })); },
    toggleWish: async (w) => { must(await table('wishes').update({ done: !w.done }).eq('id', w.id)); },
    deleteWish: async (id) => { must(await table('wishes').delete().eq('id', id)); },
    addOccasion: async (o) => { must(await table('occasions').insert({ ...o, couple_id: cid })); },
    deleteOccasion: async (id) => { must(await table('occasions').delete().eq('id', id)); },
    saveProfile: async (patch) => { must(await table('profiles').update(patch).eq('id', uid)); },
    saveCouple: async (patch) => { must(await table('couples').update(patch).eq('id', cid)); },
    async setSong(kind, file, onProgress) {
      const path = await upload(file, onProgress);
      await api('/api/files', { action: 'confirm', path, kind });
    },
    usage: () => api('/api/files', { action: 'usage' }),
    writeOnline: async (ask) => (await api('/api/note', ask)).note,
    savePush: async (sub) => { must(await table('push_subscriptions').upsert({ endpoint: sub.endpoint, user_id: uid, subscription: sub })); },
    notify: async (type) => (await api('/api/notify', { type })).message,
  };
}

let store;
export function getStore() {
  if (store) return store;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  store = url && key ? createSupabaseStore(createClient(url, key)) : createDemoStore();
  return store;
}
