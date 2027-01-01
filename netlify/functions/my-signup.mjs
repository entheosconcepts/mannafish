// Which devotional this account is signed up for (Ken, 1 Jan). GET /api/my-signup with the sign-in token -> {email, signup: null | {freq, confirmed}}. Only the signed-in person's own inbox is read.
import { statusOf } from './lib/devo.mjs';
const SB_URL = 'https://oblttpxqjvaglwfdszdg.supabase.co', SB_KEY = 'sb_publishable_Nl4EDkBHlrnEqFVcL_oGvQ_J-X-t3Wc';
const J = (o, st = 200) => Response.json(o, { status: st, headers: { 'cache-control': 'no-store' } });
export default async (req) => {
  if (req.method !== 'GET') return J({ error: 'get' }, 405);
  const tok = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '').trim();
  if (!tok || tok.length > 4000) return J({ error: 'sign in first' }, 401);
  let u = null;
  try { const r = await fetch(SB_URL + '/auth/v1/user', { headers: { apikey: SB_KEY, authorization: 'Bearer ' + tok } }); if (r.ok) u = await r.json(); } catch (e) { return J({ error: 'try again' }, 502); }
  const email = String((u && u.email) || '').toLowerCase();
  if (!email || !(u.email_confirmed_at || u.confirmed_at)) return J({ error: 'not signed in' }, 401);
  return J({ email, signup: await statusOf(email) });
};
export const config = { path: '/api/my-signup' };
