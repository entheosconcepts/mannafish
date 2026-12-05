// Admin only (Ken, 5 Dec: "if there is any unusual activity ... detect it, freeze a user, tell me who is maxing out a feature").
//   GET  /api/usage            -> today's use by feature and by visitor, what looks unusual, who is frozen
//   POST /api/usage {freeze:ip} / {unfreeze:ip}
// The numbers come from the limit counters the features already keep in the 'mannafish-limits' store (key: feature/date[/hour]/visitor), so nothing new is
// recorded about anyone. A visitor here is a web address (IP), not a named account: the features do not know who is signed in. Say so on the page.
import { getStore } from '@netlify/blobs';
import { adminOk } from './lib/limit.mjs';

export async function summary() {
  const s = getStore('mannafish-limits'), day = new Date().toISOString().slice(0, 10), byF = {}, byV = {};
  let cursor;
  for (const pre of [''] ) {
    const { blobs } = await s.list({ prefix: pre });
    for (const b of blobs) {
      const [kind, when, who] = String(b.key).split('/');
      if (!who || !String(when).startsWith(day)) continue;
      const n = Number(await s.get(b.key)) || 0; if (!n) continue;
      byF[kind] = (byF[kind] || 0) + n;
      (byV[who] = byV[who] || { total: 0, by: {} }).total += n; byV[who].by[kind] = (byV[who].by[kind] || 0) + n;
    }
  }
  const max = Number(process.env.MF_WATCH_MAX) || 150;
  const visitors = Object.entries(byV).map(([ip, v]) => ({ ip, total: v.total, by: v.by, unusual: v.total >= max })).sort((a, b) => b.total - a.total).slice(0, 25);
  const fz = getStore('mannafish-frozen'); const frozen = (await fz.list({})).blobs.map((b) => b.key);
  return { day, features: Object.entries(byF).sort((a, b) => b[1] - a[1]), visitors, frozen, threshold: max };
}
export default async (req) => {
  if (!adminOk(req)) return Response.json({ error: 'Admin key needed' }, { status: 401 });
  const fz = getStore('mannafish-frozen');
  if (req.method === 'POST') {
    let b; try { b = await req.json(); } catch (e) { return Response.json({ error: 'Bad request' }, { status: 400 }); }
    const ip = String((b && (b.freeze || b.unfreeze)) || '').trim().slice(0, 64);
    if (!ip || /[\/\s]/.test(ip)) return Response.json({ error: 'Bad address' }, { status: 400 });
    if (b.freeze) await fz.set(ip, new Date().toISOString()); else await fz.delete(ip);
    return Response.json({ ok: true });
  }
  if (req.method !== 'GET') return Response.json({ error: 'Not allowed' }, { status: 405 });
  return Response.json(await summary(), { headers: { 'cache-control': 'no-store' } });
};
export const config = { path: '/api/usage' };
