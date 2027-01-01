// Server only. Never import this from a component.
import { createClient } from '@supabase/supabase-js';
import * as webpushModule from 'web-push';
const webpush = webpushModule.default || webpushModule;
import nodemailer from 'nodemailer';

export function admin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) throw new Error('Supabase server keys are missing in Vercel.');
  return createClient(url, key, { auth: { persistSession: false } });
}
export const must = ({ data, error }) => { if (error) throw new Error(error.message); return data; };

async function push(db, userId, message) {
  const { NEXT_PUBLIC_VAPID_PUBLIC_KEY: pub, VAPID_PRIVATE_KEY: priv, GMAIL_USER } = process.env;
  if (!pub || !priv) return 0;
  webpush.setVapidDetails(`mailto:${GMAIL_USER || 'hello@example.com'}`, pub, priv);
  const subs = must(await db.from('push_subscriptions').select('*').eq('user_id', userId));
  let sent = 0;
  for (const s of subs) {
    try { await webpush.sendNotification(s.subscription, JSON.stringify(message)); sent++; }
    catch (e) {
      if (e.statusCode === 404 || e.statusCode === 410) await db.from('push_subscriptions').delete().eq('endpoint', s.endpoint);
      else console.error('push failed', e.statusCode || e.message);
    }
  }
  return sent;
}

async function mail(db, userId, { title, body }) {
  const { GMAIL_USER, GMAIL_APP_PASSWORD, SITE_URL } = process.env;
  if (!GMAIL_USER || !GMAIL_APP_PASSWORD) return 0;
  try {
    const { user } = must(await db.auth.admin.getUserById(userId));
    const transport = nodemailer.createTransport({ service: 'gmail', auth: { user: GMAIL_USER, pass: GMAIL_APP_PASSWORD } });
    await transport.sendMail({ from: `"Our story" <${GMAIL_USER}>`, to: user.email, subject: title, text: `${body}\n\n${SITE_URL || ''}` });
    return 1;
  } catch (e) { console.error('email failed', e.message); return 0; }
}

// Returns how many channels actually delivered.
export async function deliver(db, person, message, { email = true } = {}) {
  return (await push(db, person.id, message)) + (email && person.email_on ? await mail(db, person.id, message) : 0);
}
