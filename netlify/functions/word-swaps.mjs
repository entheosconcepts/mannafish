// Ken, 24 Dec: the 364 daily words, with a check mark next to any he wants swapped. Kept on the server so every device sees the same marks.
//   GET  /api/word-swaps                    (admin key, header x-mf-key) -> {marks:{word:true}}
//   POST /api/word-swaps {word, on}         (admin key)                  -> {marks}
import { getStore } from '@netlify/blobs';
const okOrigin = (o) => !o || /^https:\/\/([a-z0-9-]+\.)?manna-fish\.com$|^https:\/\/([a-z0-9-]+--)?yadamannafishtest\.netlify\.app$|^http:\/\/localhost(:\d+)?$/.test(o);
const J = (o, st = 200) => Response.json(o, { status: st, headers: { 'cache-control': 'no-store' } });
const KEY = () => process.env.MF_ADMIN_KEY || process.env.PROOF_KEY || '';
const same = (a, b) => { if (!a || !b || a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; };
export default async (req) => {
  if (!okOrigin(req.headers.get('origin'))) return J({ error: 'Not allowed' }, 403);
  if (!same(req.headers.get('x-mf-key') || '', KEY())) return J({ error: 'Not allowed' }, 403);
  const s = getStore({ name: 'mannafish-wordswaps', consistency: 'strong' });
  const marks = (await s.get('marks', { type: 'json' })) || {};
  if (req.method === 'GET') return J({ marks });
  if (req.method !== 'POST') return J({ error: 'GET or POST' }, 405);
  let b; try { b = await req.json(); } catch (e) { return J({ error: 'Bad request' }, 400); }
  const w = String(b.word || '').replace(/[^\w' -]/g, '').slice(0, 40); if (!w) return J({ error: 'No word' }, 400);
  if (b.on) marks[w] = 1; else delete marks[w];
  await s.setJSON('marks', marks);
  return J({ marks });
};
export const config = { path: '/api/word-swaps' };
