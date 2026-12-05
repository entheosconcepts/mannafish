// A small per-visitor counter in Netlify Blobs, so one visitor (or a bot) cannot hammer anything that costs money or sends mail.
// limited(ip, 'kind', 20) -> true when this visitor has used up 20 in the current hour ('day' for a daily count; ip 'all' = everyone together).
// If the counter itself fails it lets the request through (a broken counter must never lock real readers out).
import { getStore } from '@netlify/blobs';
// A frozen visitor (Ken, 5 Dec: "freeze any particular user's activity"): every limiter below answers "limited" for them. Set on /admin/usage/.
export async function isFrozen(ip) { try { return !!ip && !!(await getStore('mannafish-frozen').get(String(ip))); } catch (e) { return false; } }
export async function limited(ip, kind, max, per = 'hour') {
  if (await isFrozen(ip)) return true;
  try {
    const s = getStore('mannafish-limits'), k = `${kind}/${new Date().toISOString().slice(0, per === 'day' ? 10 : 13)}/${ip || 'x'}`;
    const n = Number(await s.get(k)) || 0;
    if (n >= max) return true;
    await s.set(k, String(n + 1));
  } catch (e) { /* see above */ }
  return false;
}
export const adminOk = (req) => { const k = process.env.MF_ADMIN_KEY || process.env.PROOF_KEY || ''; return !!k && (req.headers.get('x-mf-key') || '') === k; };
