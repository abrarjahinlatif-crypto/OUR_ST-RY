import { upcoming } from './dates.js';

// Which reminders should this person get today?
export function dueReminders(person, partner, occasions, today) {
  return upcoming(occasions, today)
    .filter((o) => {
      // Your own birthday is never announced early, so the surprise survives.
      if (o.for_user === person.id) return o.days === 0;
      return person.remind_days.includes(o.days);
    })
    .map((o) => {
      const other = person.partner_name || partner?.display_name || 'your love';
      const mine = o.for_user === person.id;
      const title = o.days === 0
        ? mine ? `Happy birthday, ${person.display_name}` : `Today is ${o.title}`
        : `${o.title} is in ${o.days} day${o.days === 1 ? '' : 's'}`;
      const body = o.days === 0
        ? mine ? `${other} may have left something for you. Open your space to see.` : `Open your space and play today's edit with ${other}.`
        : `Time to prepare something for ${other}: a letter, a photo or a little video.`;
      return { occasion: o, title, body };
    });
}
