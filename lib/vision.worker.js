// Runs in the browser. The model is downloaded to the device; the photo never leaves it.
import { pipeline, env } from '@huggingface/transformers';
import { TAGS } from './tags.js';

env.allowLocalModels = false;
let model;

self.onmessage = async ({ data: { id, url } }) => {
  try {
    model ||= pipeline('zero-shot-image-classification', 'Xenova/clip-vit-base-patch32', { dtype: 'q8' });
    const classify = await model;
    const scores = await classify(url, Object.values(TAGS), { hypothesis_template: '{}' });
    const names = Object.fromEntries(Object.entries(TAGS).map(([k, v]) => [v, k]));
    self.postMessage({ id, tags: scores.filter((s, i) => i < 3 && s.score > 0.15).map((s) => names[s.label]) });
  } catch (e) {
    model = undefined;
    self.postMessage({ id, error: String(e?.message || e) });
  }
};
