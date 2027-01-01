import { createClient } from '@supabase/supabase-js';
import { admin, must } from '../../../lib/notify.js';
import { storage } from '../../../lib/storage.js';
import { fileAction, quotaBytes } from '../../../lib/files.js';

export async function POST(request) {
  try {
    const db = admin();
    const token = (request.headers.get('authorization') || '').replace('Bearer ', '');
    const { data } = await db.auth.getUser(token);
    if (!data?.user) return Response.json({ error: 'Please log in again.' }, { status: 401 });
    const userId = data.user.id;
    const me = must(await db.from('profiles').select('couple_id').eq('id', userId).single());
    const asMe = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, {
      auth: { persistSession: false }, global: { headers: { Authorization: `Bearer ${token}` } },
    });
    const used = async () => {
      const rows = await Promise.all(['memories', 'songs'].map(async (t) => must(await db.from(t).select('bytes').eq('couple_id', me.couple_id))));
      return rows.flat().reduce((sum, r) => sum + Number(r.bytes), 0);
    };
    const body = await request.json();
    if (body.action === 'usage') return Response.json({ used: await used(), quota: quotaBytes() });
    const mine = {
      memories: async () => must(await asMe.from('memories').select('id,path,author')),
      songs: async () => must(await asMe.from('songs').select('kind,path')),
      addMemory: async (row) => (await asMe.from('memories').insert(row)).error?.message,
      saveSong: async (row) => (await asMe.from('songs').upsert(row)).error?.message,
      removeMemory: async (id) => must(await asMe.from('memories').delete().eq('id', id)),
    };
    return Response.json(await fileAction(body, { mine, storage, used, userId, coupleId: me.couple_id, newId: () => crypto.randomUUID() }));
  } catch (e) {
    console.error(e);
    return Response.json({ error: e.status ? e.message : 'File storage did not respond. Check its settings.' }, { status: e.status || 500 });
  }
}
