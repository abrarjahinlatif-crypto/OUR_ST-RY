import { TAGS } from './tags.js';
import { THEMES } from './themes.js';

// The safety gate: anything other than an occasion, known tags and a short caption is refused.
export function cleanNoteRequest(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return null;
  const { occasion, tags, caption = '', ...extra } = body;
  if (Object.keys(extra).length) return null;
  if (!Object.hasOwn(THEMES, occasion)) return null;
  if (!Array.isArray(tags) || tags.length > 3 || !tags.every((t) => Object.hasOwn(TAGS, t))) return null;
  if (typeof caption !== 'string' || caption.length > 80 || /data:|base64|https?:/i.test(caption)) return null;
  return { occasion, tags, caption };
}
