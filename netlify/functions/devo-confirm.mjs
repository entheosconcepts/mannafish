// The link in the confirmation email: this inbox really asked for the devotional (Ken, 1 Dec, security check).
// A new sign-up becomes active and gets its welcome email; a change waiting in `pend` is applied.
import { store, idFor, legacyIdFor, tokenFor, deliver, welcomeFor } from './lib/devo.mjs';
import { sabbathRest } from './lib/manna.mjs';
const page = (title, body) => new Response(`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><body style="font:18px/1.6 Georgia,serif;max-width:34rem;margin:12vh auto;padding:0 20px;color:#1c2228"><h1 style="font-size:1.5rem">${title}</h1><p>${body}</p><p><a href="/" style="color:#2a5fb0">Open MannaFish</a></p></body>`, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } });
export default async (req) => {
  const u = new URL(req.url), email = u.searchParams.get('e') || '', t = u.searchParams.get('t') || '';
  if (!email || t !== await tokenFor('confirm:' + email.trim().toLowerCase())) return page('Link not recognised', 'This confirm link is not valid. Please sign up again on the site.');
  const s = store(); let key = null, rec = null;
  for (const k of new Set([idFor(email), legacyIdFor(email)])) { const r = await s.get(k, { type: 'json' }); if (r && !r.unsub) { key = k; rec = r; break; } }
  if (!rec) return page('Nothing to confirm', 'We could not find a waiting sign-up for this address. You can sign up again on the site.');
  const fresh = rec.confirmed === false, was = rec.pend;
  if (!fresh && !was) return page('Already confirmed', 'You are signed up. Your devotional will arrive as usual.');
  rec = { ...rec, ...(was || {}), pend: undefined, confirmSent: undefined, confirmed: true, confirmedAt: new Date().toISOString(), updated: new Date().toISOString() };
  const now = new Date();
  if (fresh) {
    if (sabbathRest(now, rec.tz)) rec.welcomeDue = true;
    else { try { await deliver(rec, welcomeFor(rec, now, rec.tz), { welcome: true }); } catch (e) { rec.welcomeDue = true; console.log('welcome failed', String(e).slice(0, 200)); } }
  }
  await s.setJSON(key, rec);
  return page(fresh ? 'You are signed up' : 'Your change is saved', fresh ? 'Thank you. Your email is confirmed, and your first MannaFish devotional is on its way.' : 'Thank you. Your new choice is saved.');
};
export const config = { path: '/api/devo-confirm' };
