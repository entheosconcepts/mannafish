// "My devotionals" (Ken, 20 Dec): the devotionals this account's inbox was sent, and the day each arrived, newest first.
//   GET /api/my-devotionals   (header Authorization: Bearer <the account's sign-in token>)  -> {email, items:[{k, d, w, title, ref, top, bottom, url}], count}
// The list is written when a devotional email really goes out (lib/devo.mjs) and is the same list used to never send one person the same fish twice.
// Only the signed-in person's own inbox is read: the address comes from Supabase, never from the page.
import { historyOf } from './lib/history.mjs';
import { fishInfo, isWordFish } from './lib/manna.mjs';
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
  const lang = new URL(req.url).searchParams.get('l') === 'es' ? 'es' : 'en';
  const list = await historyOf(email), items = [];
  for (let i = list.length - 1; i >= 0; i--) {
    const x = list[i], f = fishInfo(x.k, lang) || fishInfo(x.k, 'en'); if (!f) continue;
    items.push({ k: x.k, d: x.d, w: x.w || 'daily', title: f.title, ref: f.ref, top: f.top, bottom: f.bottom, url: isWordFish(x.k) ? '/?w=' + x.k.toLowerCase() : '/?fish=' + x.k });
  }
  return J({ email, items, count: items.length });
};
export const config = { path: '/api/my-devotionals' };
