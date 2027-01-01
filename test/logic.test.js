import { test } from 'node:test';
import assert from 'node:assert/strict';
import { nextOccurrence, todayIn } from '../lib/dates.js';
import { dueReminders } from '../lib/reminders.js';
import { writeNote } from '../lib/notes.js';

test('yearly dates roll over', () => {
  assert.equal(nextOccurrence('2025-02-14', true, '2027-01-01'), '2027-02-14');
  assert.equal(nextOccurrence('2025-01-01', true, '2027-01-02'), '2028-01-01');
  assert.equal(nextOccurrence('2027-01-01', true, '2027-01-01'), '2027-01-01');
  assert.equal(nextOccurrence('2024-02-29', true, '2027-01-01'), '2027-02-28');
  assert.equal(nextOccurrence('2028-05-05', true, '2027-01-01'), '2028-05-05');
});
test('Dhaka date is ahead of UTC in the evening', () => {
  assert.equal(todayIn('Asia/Dhaka', new Date('2026-12-31T18:05:00Z')), '2027-01-01');
});
test('each person gets their own timing, birthdays stay secret', () => {
  const bf = { id: 'a', display_name: 'A', remind_days: [3] };
  const gf = { id: 'b', display_name: 'Tanjila', remind_days: [0] };
  const bday = [{ title: "Tanjila's birthday", date: '2000-03-10', repeats: true, for_user: 'b' }];
  assert.equal(dueReminders(bf, gf, bday, '2027-03-07').length, 1);
  assert.equal(dueReminders(gf, bf, bday, '2027-03-07').length, 0);
  assert.equal(dueReminders({ ...gf, remind_days: [3] }, bf, bday, '2027-03-07').length, 0);
  assert.match(dueReminders(gf, bf, bday, '2027-03-10')[0].title, /Happy birthday, Tanjila/);
});
test('notes fill their blanks', () => {
  for (let t = 0; t < 8; t++) assert.doesNotMatch(writeNote({ kind: 'newyear', them: 'T', caption: 'Cox', seed: 1, turn: t }), /[{}]/);
});
