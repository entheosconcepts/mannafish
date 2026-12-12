// Cup pictures for Jehovah Java, made by OpenAI on the server (Ken, 10 Dec: "ask ChatGPT to make this look more realistic").
// The key stays in Netlify (OPENAI_API_KEY); this page is for Ken only (the admin password, kept in his browser after the first time).
//   GET  /api/cup-art            -> {items:[{id, label, prompt, at}]}      the pictures made so far
//   GET  /api/cup-art?id=ID      -> the picture (png), so the app can use it by address
//   POST /api/cup-art {slot}     -> makes one picture for that slot (see LOOKS) and keeps it   (admin only)
// Settings (optional environment variables): CUP_MODEL (default gpt-image-1), CUP_QUALITY (default medium), CUP_PER_DAY (default 40).
import { getStore } from '@netlify/blobs';
import { adminOk, limited } from './lib/limit.mjs';

const env = (k, d) => (globalThis.Netlify && Netlify.env.get(k)) || process.env[k] || d;
const bad = (msg, status) => Response.json({ error: msg }, { status, headers: { 'cache-control': 'no-store' } });

// what every picture must be: one cup seen from straight above, the round foam left plain so the words can sit on it
const BASE = 'A photorealistic cup of coffee seen from straight above (top-down), centred, on a transparent background, soft natural light, a real ceramic look. '
  + 'The coffee surface is a smooth, plain, light creamy latte foam with a gentle brown edge, with NO latte art, NO pattern, NO text, NO letters, NO logos, so words can be written over it. '
  + 'Do not show any person. ';
export const LOOKS = [
  ['classic', 'A classic white porcelain cup on a white saucer, handle pointing right, with a small silver spoon on the saucer.'],
  ['stoneware', 'A rustic handmade stoneware mug in warm brown glaze, handle pointing right, no saucer, slightly uneven edge.'],
  ['glass', 'A clear glass cup on a small glass saucer, you can see the coffee layers through the glass, handle pointing right.'],
  ['speckle', 'A speckled cream ceramic mug with a dark brown rim, handle pointing right, sitting on a small wooden coaster.'],
  ['cappuccino', 'A wide, shallow cappuccino cup in pale blue ceramic on a matching saucer, handle pointing right.'],
  ['espresso', 'A small thick-walled espresso cup in deep black ceramic with a gold rim, on a black saucer, handle pointing right; the foam is a thin tan crema.'],
];

export default async (req, context) => {
  const store = getStore('mannafish-cups'), u = new URL(req.url);
  if (req.method === 'GET') {
    const id = u.searchParams.get('id');
    if (id) {
      if (!/^[a-z0-9-]{3,60}$/.test(id)) return bad('Not found', 404);
      const img = await store.get('img/' + id, { type: 'arrayBuffer' }).catch(() => null);
      return img ? new Response(img, { headers: { 'content-type': 'image/png', 'cache-control': 'public, max-age=300' } }) : bad('Not found', 404);
    }
    const items = [];
    for (const [slot, text] of LOOKS) {
      const m = await store.get('meta/' + slot, { type: 'json' }).catch(() => null);
      items.push({ slot, text, id: m && m.id || '', at: m && m.at || '' });
    }
    return Response.json({ items }, { headers: { 'cache-control': 'no-store' } });
  }
  if (req.method !== 'POST') return bad('Not allowed', 405);
  if (!adminOk(req)) return bad('Admin password needed', 401);
  const key = env('OPENAI_API_KEY', '');
  if (!key) return bad('The picture service is not set up yet (OPENAI_API_KEY)', 503);
  let b; try { b = await req.json(); } catch (e) { return bad('Bad request', 400); }
  const look = LOOKS.find((l) => l[0] === b.slot);
  if (!look) return bad('Unknown slot', 400);
  if (await limited('all', 'cupart', Math.max(1, Number(env('CUP_PER_DAY', 40)) || 40), 'day')) return bad('That is enough pictures for today', 429);
  try {
    const r = await fetch('https://api.openai.com/v1/images/generations', {
      method: 'POST', headers: { authorization: 'Bearer ' + key, 'content-type': 'application/json' },
      body: JSON.stringify({ model: env('CUP_MODEL', 'gpt-image-1'), prompt: BASE + look[1], size: '1024x1024', quality: env('CUP_QUALITY', 'medium'),
        n: 1, background: 'transparent', output_format: 'png', moderation: 'auto' }),
      signal: AbortSignal.timeout(25000) });
    const j = await r.json().catch(() => ({}));
    const b64 = j && j.data && j.data[0] && j.data[0].b64_json;
    if (!r.ok || !b64) return bad('The picture could not be made just now' + (j && j.error && j.error.message ? ': ' + String(j.error.message).slice(0, 120) : ''), 502);
    const id = look[0] + '-' + Date.now().toString(36);
    await store.set('img/' + id, Buffer.from(b64, 'base64'));
    await store.setJSON('meta/' + look[0], { id, at: new Date().toISOString() });
    return Response.json({ slot: look[0], id }, { headers: { 'cache-control': 'no-store' } });
  } catch (e) { return bad('The picture took too long. Try again.', 504); }
};

export const config = { path: '/api/cup-art' };
