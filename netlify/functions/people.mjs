// Admin only (Ken, 12 Dec: "an admin console that shows me the people that scanned the QR code, people that signed up for an account, their emails ...").
//   GET /api/people   (header x-mf-key = MF_ADMIN_KEY or PROOF_KEY)
//     -> {accounts:{total, list:[{email, at, last, confirmed}]}, devo:{total, list:[{who, by, at, freq, lang}]}, note}
// Accounts come from Supabase (needs SUPABASE_SECRET_KEY). Devotional sign-ups are the email/text list in Netlify Blobs; phone numbers are shown as the last 4 digits only.
// Reads only; nothing is changed. QR scan counts are read by the page from /api/qr/stats.
import { adminOk } from './lib/limit.mjs';
import { store } from './lib/devo.mjs';

const SB_URL = process.env.SUPABASE_URL || 'https://oblttpxqjvaglwfdszdg.supabase.co';
const NS = { 'cache-control': 'no-store' };
const mask = (p) => { const d = String(p || '').replace(/\D/g, ''); return d ? '···' + d.slice(-4) : ''; };

async function accounts() {
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!key) return { total: 0, list: [], error: 'SUPABASE_SECRET_KEY is not set on this site, so accounts cannot be listed.' };
  const out = [];
  try {
    for (let page = 1; page <= 10; page++) {
      const r = await fetch(`${SB_URL}/auth/v1/admin/users?page=${page}&per_page=200`, { headers: { apikey: key, authorization: 'Bearer ' + key } });
      if (!r.ok) return { total: out.length, list: out, error: 'Supabase said ' + r.status };
      const j = await r.json(), us = Array.isArray(j) ? j : (j.users || []);
      us.forEach((u) => out.push({ email: u.email || (u.phone ? mask(u.phone) : ''), at: u.created_at || '', last: u.last_sign_in_at || '', confirmed: !!(u.email_confirmed_at || u.confirmed_at) }));
      if (us.length < 200) break;
    }
  } catch (e) { return { total: out.length, list: out, error: 'Could not reach Supabase' }; }
  out.sort((a, b) => String(b.at).localeCompare(String(a.at)));
  return { total: out.length, list: out };
}

async function devo() {
  const s = store(), list = []; let n = 0, capped = false;
  try {
    const { blobs } = await s.list();
    for (const b of blobs) { if (++n > 3000) { capped = true; break; }
      const r = await s.get(b.key, { type: 'json' }).catch(() => null); if (!r || !r.by || r.unsub) continue;
      list.push({ who: r.by === 'Text' ? mask(r.phone || b.key) : (r.email || b.key), by: r.by, at: r.at || '', freq: r.freq || 'Daily', lang: r.lang || 'en' }); }
  } catch (e) { return { total: 0, list: [], error: 'Could not read the sign-ups' }; }
  list.sort((a, b) => String(b.at).localeCompare(String(a.at)));
  return { total: list.length, list, capped };
}

export default async (req) => {
  if (req.method !== 'GET') return Response.json({ error: 'Not allowed' }, { status: 405, headers: NS });
  if (!adminOk(req)) return Response.json({ error: 'Admin password needed' }, { status: 401, headers: NS });
  const [a, d] = await Promise.all([accounts(), devo()]);
  return Response.json({ accounts: a, devo: d, at: new Date().toISOString(),
    note: 'Passes (people let in by a shared fish or gift QR) are not counted yet; accounts and QR scans are the best signs of use.' }, { headers: NS });
};
export const config = { path: '/api/people' };
