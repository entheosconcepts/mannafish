// Admin for Ken without typing the password (Ken, 23 Dec: "when I'm signed in as Ken, give me admin automatically").
//   GET /api/admin-auto   (header Authorization: Bearer <the account's sign-in token>)  -> {ok:true, key} for the owner's account, 403 for anyone else
// The address comes from Supabase (never from the page) and must be confirmed. The owner's address(es): setting MF_ADMIN_EMAILS (comma list), else the business address below.
// The key returned is the same admin password that is checked everywhere else (MF_ADMIN_KEY): the page keeps it on that device exactly as if it had been typed.
const SB_URL = 'https://oblttpxqjvaglwfdszdg.supabase.co', SB_KEY = 'sb_publishable_Nl4EDkBHlrnEqFVcL_oGvQ_J-X-t3Wc';
const J = (o, st = 200) => Response.json(o, { status: st, headers: { 'cache-control': 'no-store' } });
// Ken, 1 Jan: 'make me and Gabriel and Joel admins with the red button when they're logged in'. These three are always admins, plus anyone in MF_ADMIN_EMAILS.
const TEAM = ['ken@entheosconcepts.com', 'gabriel@entheosconcepts.com', 'joel@entheosconcepts.com'];
const owners = () => [...new Set([...TEAM, ...(process.env.MF_ADMIN_EMAILS || '').split(',').map((x) => x.trim().toLowerCase()).filter(Boolean)])];
export default async (req) => {
  if (req.method !== 'GET') return J({ error: 'get' }, 405);
  const key = process.env.MF_ADMIN_KEY || process.env.PROOF_KEY || '';
  if (!key) return J({ error: 'no admin password set' }, 403);
  const tok = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '').trim();
  if (!tok || tok.length > 4000) return J({ error: 'sign in first' }, 401);
  let u = null;
  try { const r = await fetch(SB_URL + '/auth/v1/user', { headers: { apikey: SB_KEY, authorization: 'Bearer ' + tok } }); if (r.ok) u = await r.json(); } catch (e) { return J({ error: 'try again' }, 502); }
  const email = String((u && u.email) || '').toLowerCase();
  if (!email || !(u.email_confirmed_at || u.confirmed_at)) return J({ error: 'not signed in' }, 401);
  if (!owners().includes(email)) return J({ error: 'not an admin account' }, 403);
  return J({ ok: true, key });
};
export const config = { path: '/api/admin-auto' };
