'use client';
let worker, n = 0;
const waiting = new Map();

function start() {
  worker = new Worker(new URL('./vision.worker.js', import.meta.url), { type: 'module' });
  worker.onmessage = ({ data }) => { waiting.get(data.id)?.(data); waiting.delete(data.id); };
  worker.onerror = () => { waiting.forEach((done) => done({ error: 'The on-device AI could not start.' })); waiting.clear(); worker = null; };
}

// What is in this picture? Gives [] if the device cannot run the model, so uploads never fail because of AI.
export async function look(file) {
  if (!file.type.startsWith('image')) return [];
  const url = URL.createObjectURL(file);
  try {
    if (!worker) start();
    const id = ++n;
    const answer = await new Promise((done) => {
      waiting.set(id, done);
      setTimeout(() => done({ error: 'timed out' }), 120000);
      worker.postMessage({ id, url });
    });
    if (answer.error) console.warn('On-device AI:', answer.error);
    return answer.tags || [];
  } catch (e) { console.warn(e); return []; } finally { URL.revokeObjectURL(url); }
}

export const onlineWriter = {
  get on() { try { return localStorage.getItem('online-writer') === 'yes'; } catch { return false; } },
  set on(v) { try { localStorage.setItem('online-writer', v ? 'yes' : 'no'); } catch { /* private mode */ } },
};
