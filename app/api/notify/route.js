import { admin, deliver, must } from '../../../lib/notify.js';

export async function POST(request) {
  try {
    const db = admin();
    const token = (request.headers.get('authorization') || '').replace('Bearer ', '');
    const { data } = await db.auth.getUser(token);
    if (!data?.user) return Response.json({ error: 'Please log in again.' }, { status: 401 });
    const me = must(await db.from('profiles').select('*').eq('id', data.user.id).single());
    const { type } = await request.json();

    if (type === 'test') {
      const n = await deliver(db, me, { title: 'It works', body: 'Your reminders will arrive like this.' });
      if (!n) return Response.json({ error: 'Nothing was sent. Turn on notifications, or check the Gmail settings.' }, { status: 400 });
      return Response.json({ message: 'Test sent. Check your phone and inbox.' });
    }
    if (type === 'nudge') {
      const partner = must(await db.from('profiles').select('*').eq('couple_id', me.couple_id).neq('id', me.id).maybeSingle());
      if (!partner) return Response.json({ error: 'Your partner has not joined yet.' }, { status: 400 });
      const since = new Date(Date.now() - 60000).toISOString();
      const recent = must(await db.from('nudges').select('id').eq('from_user', me.id).gt('created_at', since));
      if (recent.length) return Response.json({ error: 'One heartbeat a minute. Try again shortly.' }, { status: 429 });
      const n = await deliver(db, partner, { title: `${me.display_name} is thinking of you`, body: 'A little heartbeat, just for you.' }, { email: false });
      if (!n) return Response.json({ error: `${me.partner_name || partner.display_name} has not turned on notifications yet.` }, { status: 400 });
      must(await db.from('nudges').insert({ from_user: me.id }));
      return Response.json({ message: `Your heartbeat reached ${me.partner_name || partner.display_name}.` });
    }
    return Response.json({ error: 'Unknown request' }, { status: 400 });
  } catch (e) {
    console.error(e);
    return Response.json({ error: 'Could not send. Check the server settings in Vercel.' }, { status: 500 });
  }
}
