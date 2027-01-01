import { admin, deliver, must } from '../../../../lib/notify.js';
import { dueReminders } from '../../../../lib/reminders.js';
import { todayIn } from '../../../../lib/dates.js';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get('authorization') !== `Bearer ${secret}`) return Response.json({ error: 'Not allowed' }, { status: 401 });
  const db = admin();
  const couples = must(await db.from('couples').select('*'));
  let sent = 0;
  for (const couple of couples) {
    const people = must(await db.from('profiles').select('*').eq('couple_id', couple.id));
    const occasions = must(await db.from('occasions').select('*').eq('couple_id', couple.id));
    const today = todayIn(couple.timezone);
    for (const person of people) {
      const partner = people.find((p) => p.id !== person.id);
      for (const r of dueReminders(person, partner, occasions, today)) {
        const row = { user_id: person.id, occasion_id: r.occasion.id, target: r.occasion.next, days_before: r.occasion.days };
        const { error } = await db.from('reminder_log').insert(row);
        if (error) continue; // already sent
        const n = await deliver(db, person, { title: r.title, body: r.body });
        if (!n) await db.from('reminder_log').delete().match(row); // try again on the next run
        sent += n;
      }
    }
  }
  return Response.json({ sent });
}
