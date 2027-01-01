// The rules for files, kept apart from the web request so they can be tested.
export const MAX_FILE = 200 * 1024 * 1024;
export const quotaBytes = () => (Number(process.env.STORAGE_QUOTA_GB) || 3) * 1024 ** 3;
const TYPES = { 'image/jpeg': 'jpg', 'video/mp4': 'mp4', 'video/quicktime': 'mov', 'video/webm': 'webm', 'audio/mpeg': 'mp3', 'audio/mp4': 'm4a', 'audio/x-m4a': 'm4a' };
const fail = (message, status = 400) => Object.assign(new Error(message), { status });
const FIELDS = ['caption', 'note', 'kind', 'taken_on', 'reveal_on', 'ai_tags'];

// ctx.mine obeys row security for the logged-in person; ctx.used() counts everything, sealed or not.
export async function fileAction(body, ctx) {
  const { mine, storage, used, coupleId, userId, newId } = ctx;
  if (body.action === 'upload') {
    const ext = TYPES[body.type];
    const folder = String(body.type).startsWith('audio') ? 'songs' : 'media';
    if (!ext) throw fail('Use a JPG, PNG, MP4, MOV, WebM, MP3 or M4A file.');
    if (!Number.isInteger(body.size) || body.size < 1 || body.size > MAX_FILE) throw fail('Each file must be 200 MB or smaller.');
    if ((await used()) + body.size > quotaBytes()) throw fail('Your space is full. Delete something to make room.');
    const path = `${coupleId}/${folder}/${newId()}.${ext}`;
    return { path, url: await storage.putUrl(path, body.type, body.size) };
  }
  if (body.action === 'confirm') {
    const path = String(body.path);
    const song = path.startsWith(`${coupleId}/songs/`);
    if (!song && !path.startsWith(`${coupleId}/media/`)) throw fail('That file does not belong to you.', 403);
    const bytes = await storage.size(path);
    const drop = async (message) => { await storage.remove(path); throw fail(message); };
    if (bytes > MAX_FILE || (await used()) + bytes > quotaBytes()) await drop('Your space is full or the file is too large.');
    if (song) {
      const old = (await mine.songs()).find((s) => s.kind === body.kind);
      const error = await mine.saveSong({ couple_id: coupleId, kind: String(body.kind), path, bytes });
      if (error) await drop(error);
      if (old) await storage.remove(old.path);
    } else {
      const fields = Object.fromEntries(FIELDS.filter((k) => body.fields?.[k] !== undefined).map((k) => [k, body.fields[k]]));
      const error = await mine.addMemory({ ...fields, couple_id: coupleId, path, bytes, media: /\.jpg$/.test(path) ? 'photo' : 'video' });
      if (error) await drop(error);
    }
    return { ok: true };
  }
  if (body.action === 'links') {
    const seen = new Set([...(await mine.memories()), ...(await mine.songs())].map((r) => r.path));
    const urls = {};
    for (const p of seen) urls[p] = await storage.getUrl(p);
    return { urls };
  }
  if (body.action === 'delete') {
    const row = (await mine.memories()).find((m) => m.id === body.id);
    if (!row || row.author !== userId) throw fail('Only the person who added it can delete it.', 403);
    await storage.remove(row.path);
    await mine.removeMemory(row.id);
    return { ok: true };
  }
  throw fail('Unknown request');
}
