import { admin } from '../../../lib/notify.js';
import { cleanNoteRequest } from '../../../lib/note-request.js';

export async function POST(request) {
  const { AI_API_KEY, AI_BASE_URL, AI_MODEL } = process.env;
  if (!AI_API_KEY) return Response.json({ error: 'The online writer is not set up. See the README.' }, { status: 400 });
  const token = (request.headers.get('authorization') || '').replace('Bearer ', '');
  const { data } = await admin().auth.getUser(token);
  if (!data?.user) return Response.json({ error: 'Please log in again.' }, { status: 401 });
  const ask = cleanNoteRequest(await request.json().catch(() => null));
  if (!ask) return Response.json({ error: 'Blocked: only tags and a short caption may be sent.' }, { status: 400 });
  const res = await fetch(`${AI_BASE_URL || 'https://generativelanguage.googleapis.com/v1beta/openai'}/chat/completions`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${AI_API_KEY}` },
    body: JSON.stringify({
      model: AI_MODEL || 'gemini-3.5-flash-lite',
      messages: [
        { role: 'system', content: 'Write one warm, tasteful line for a couple to put under a photo. At most 18 words. No names, quotes or emojis.' },
        { role: 'user', content: `Occasion: ${ask.occasion}. In the photo: ${ask.tags.join(', ') || 'the two of us'}. Caption: ${ask.caption || 'none'}.` },
      ],
    }),
  });
  if (!res.ok) { console.error('writer', res.status); return Response.json({ error: 'The online writer is busy. Your private note is kept.' }, { status: 502 }); }
  const note = (await res.json()).choices?.[0]?.message?.content?.trim().slice(0, 200);
  return note ? Response.json({ note }) : Response.json({ error: 'No note came back. Try again.' }, { status: 502 });
}
