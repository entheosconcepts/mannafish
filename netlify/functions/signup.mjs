// Ken, 25 Dec: "If they create a username and a password, they should be logged in immediately." Making an account with a password needs no email confirmation.
//   POST /api/signup {email, password} -> {ok:true}      the account is made and ready; the page then signs in with the password
//                                       -> {mode:'email'} this address is on one of Ken's lists (owner, reviewers, members): it must confirm by email the usual way
//                                       -> {error}        'exists' (already has an account), or a plain message
// Uses SUPABASE_SECRET_KEY (a Netlify variable). The address is never trusted to be the person's own, so addresses that unlock anything (owner, reviewers, MF_MEMBERS) are refused here.
import { getStore } from '@netlify/blobs';
const SB_URL = 'https://oblttpxqjvaglwfdszdg.supabase.co';
const okOrigin = (o) => !o || /^https:\/\/([a-z0-9-]+\.)?manna-fish\.com$|^https:\/\/([a-z0-9-]+--)?yadamannafishtest\.netlify\.app$|^http:\/\/localhost(:\d+)?$/.test(o);
const J = (o, st = 200) => Response.json(o, { status: st, headers: { 'cache-control': 'no-store' } });
const list = (v, d) => String(v || d || '').toLowerCase().split(/[,\s;]+/).filter(Boolean);
export default async (req) => {
  if (req.method !== 'POST') return J({ error: 'post' }, 405);
  if (!okOrigin(req.headers.get('origin'))) return J({ error: 'Not allowed' }, 403);
  const key = process.env.SUPABASE_SECRET_KEY || ''; if (!key) return J({ mode: 'email' });   // no key here: fall back to the normal email confirmation
  let b; try { b = await req.json(); } catch (e) { return J({ error: 'Bad request' }, 400); }
  const email = String(b.email || '').trim().toLowerCase(), pw = String(b.password || '');
  if (!/^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/.test(email) || email.length > 254) return J({ error: 'That email address does not look right.' }, 400);
  if (pw.length < 8 || pw.length > 128) return J({ error: 'Use a password of 8 or more characters.' }, 400);
  const special = [...list(process.env.MF_ADMIN_EMAILS, 'ken@entheosconcepts.com'), ...list(process.env.MF_REVIEWER_EMAILS, 'gabriel@entheosconcepts.com'), ...list(process.env.MF_MEMBERS)];
  if (special.includes(email)) return J({ mode: 'email' });
  const ip = (req.headers.get('x-nf-client-connection-ip') || req.headers.get('x-forwarded-for') || 'x').split(',')[0].trim().replace(/[^\w.:]/g, '');
  try { const s = getStore({ name: 'mannafish-signup-rate', consistency: 'strong' }), k = ip + ':' + new Date().toISOString().slice(0, 13), n = +(await s.get(k)) || 0;
    if (n >= 15) return J({ error: 'Too many tries from here. Please wait an hour.' }, 429); await s.set(k, String(n + 1)); } catch (e) {}
  const r = await fetch(SB_URL + '/auth/v1/admin/users', { method: 'POST', headers: { apikey: key, authorization: 'Bearer ' + key, 'content-type': 'application/json' }, body: JSON.stringify({ email, password: pw, email_confirm: true, user_metadata: { self_signup: true } }) });
  if (r.ok) return J({ ok: true });
  let j = {}; try { j = await r.json(); } catch (e) {}
  if (r.status === 422 || /already|registered|exists/i.test(String(j.msg || j.message || j.error_code || ''))) return J({ error: 'exists' }, 409);
  return J({ error: 'Could not make the account. Try again.' }, 502);
};
export const config = { path: '/api/signup' };
