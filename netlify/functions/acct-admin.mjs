// Ken, 26 Dec: Gabriel's password would not work. Owner-only account help, so Ken can see what the sign-in service holds and set a password himself.
//   POST /api/acct-admin {action:'check', email}              -> {exists, confirmed, providers, lastSignIn}
//   POST /api/acct-admin {action:'set', email, password}      -> {ok, made}   sets the password and marks the email confirmed (makes the account if there is none)
// Admin password only (header x-mf-key). Uses SUPABASE_SECRET_KEY. Never returns or logs a password.
const SB_URL = 'https://oblttpxqjvaglwfdszdg.supabase.co';
const okOrigin = (o) => !o || /^https:\/\/([a-z0-9-]+\.)?manna-fish\.com$|^https:\/\/([a-z0-9-]+--)?yadamannafishtest\.netlify\.app$|^http:\/\/localhost(:\d+)?$/.test(o);
const J = (o, st = 200) => Response.json(o, { status: st, headers: { 'cache-control': 'no-store' } });
const same = (a, b) => { if (!a || !b || a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; };
export default async (req) => {
  if (req.method !== 'POST') return J({ error: 'post' }, 405);
  if (!okOrigin(req.headers.get('origin'))) return J({ error: 'Not allowed' }, 403);
  const admin = process.env.MF_ADMIN_KEY || process.env.PROOF_KEY || '', sk = process.env.SUPABASE_SECRET_KEY || '';
  if (!same(req.headers.get('x-mf-key') || '', admin)) return J({ error: 'Not allowed' }, 403);
  if (!sk) return J({ error: 'SUPABASE_SECRET_KEY is not set here.' }, 500);
  let b; try { b = await req.json(); } catch (e) { return J({ error: 'Bad request' }, 400); }
  const email = String(b.email || '').trim().toLowerCase(); if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return J({ error: 'Email looks wrong.' }, 400);
  const H = { apikey: sk, authorization: 'Bearer ' + sk, 'content-type': 'application/json' };
  let u = null;
  for (let page = 1; page <= 25 && !u; page++) {
    const r = await fetch(`${SB_URL}/auth/v1/admin/users?page=${page}&per_page=200`, { headers: H }); if (!r.ok) return J({ error: 'Could not read accounts (' + r.status + ').' }, 502);
    const j = await r.json(); const us = j.users || []; u = us.find((x) => String(x.email || '').toLowerCase() === email) || null; if (us.length < 200) break;
  }
  if (b.action === 'check') return J({ exists: !!u, confirmed: !!(u && (u.email_confirmed_at || u.confirmed_at)), providers: u ? (u.app_metadata && u.app_metadata.providers) || [] : [], lastSignIn: u ? u.last_sign_in_at || null : null, createdAt: u ? u.created_at : null });
  if (b.action === 'set') {
    const pw = String(b.password || ''); if (pw.length < 8 || pw.length > 128) return J({ error: 'Use 8 or more characters.' }, 400);
    const r = u ? await fetch(`${SB_URL}/auth/v1/admin/users/${u.id}`, { method: 'PUT', headers: H, body: JSON.stringify({ password: pw, email_confirm: true }) })
      : await fetch(`${SB_URL}/auth/v1/admin/users`, { method: 'POST', headers: H, body: JSON.stringify({ email, password: pw, email_confirm: true }) });
    if (!r.ok) { let m = ''; try { m = (await r.json()).msg || ''; } catch (e) {} return J({ error: 'Could not save: ' + (m || r.status) }, 502); }
    return J({ ok: true, made: !u });
  }
  return J({ error: 'Unknown action' }, 400);
};
export const config = { path: '/api/acct-admin' };
