// "Share MannaFish" by email (Ken, 12 Dec): a reader types a friend's address and their own first name; MannaFish sends the friend ONE designed email with the fish.
//   POST /api/fish-share {w, to, name, website}  -> {ok:true}      (website is a hidden trap field for bots)
//   GET  /api/fish-share?stop=<email>&t=<token>  -> the friend taps "do not send me these": that address is never sent a shared fish again
// Safeguards: 5 shares per person a day, 300 a day in all, one email per friend address a week, stopped addresses are blocked, nothing but a one-way hash of the address is kept.
import { getStore } from '@netlify/blobs';
import { limited } from './lib/limit.mjs';
import { sendMail, hasMail, FROM } from './lib/mail.mjs';
import { idFor, tokenFor, siteOf } from './lib/devo.mjs';
import { fishInfo } from './lib/manna.mjs';
import { shareEmail } from './lib/share-mail.mjs';

const NS = { 'cache-control': 'no-store' };
const j = (o, s = 200) => Response.json(o, { status: s, headers: NS });
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ADDRESS = () => process.env.MF_MAIL_ADDRESS || 'MannaFish · Entheos Concepts · 4563 Technology Dr, Unit 6, Wilmington, NC 28405';
const SITE = (origin) => (process.env.MF_LINK_URL || process.env.URL || siteOf(origin) || 'https://manna-fish.com').replace(/\/$/, '');
const page = (title, body) => new Response(`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${title}</title><body style="font:18px/1.6 Georgia,serif;max-width:30rem;margin:12vh auto;padding:0 20px;text-align:center"><h1 style="font:800 1.5rem system-ui,sans-serif">${title}</h1><p>${body}</p>`, { headers: { 'content-type': 'text/html; charset=utf-8', ...NS } });

export default async (req, context) => {
  const u = new URL(req.url), st = getStore('mannafish-shared');
  if (req.method === 'GET') {
    const e = u.searchParams.get('stop') || '', t = u.searchParams.get('t') || '';
    if (!e || t !== await tokenFor('share-stop:' + e)) return page('Link not recognised', 'This link is not valid.');
    await st.set('stop/' + idFor(e), new Date().toISOString());
    return page('Done', 'We will not send you any more shared MannaFish emails.');
  }
  if (req.method !== 'POST') return j({ error: 'Not allowed' }, 405);
  let b = {}; try { b = await req.json(); } catch (e) { return j({ error: 'bad' }, 400); }
  if (b.website) return j({ ok: true });                                   // a bot filled the hidden field: pretend it worked
  const raw = String(b.w || '').trim(), w = fishInfo(raw, 'en') ? raw : raw.toUpperCase(), to = String(b.to || '').trim().toLowerCase().slice(0, 120), name = String(b.name || '').replace(/[^\p{L} '-]/gu, '').trim().slice(0, 20);
  const f = /^[A-Za-z0-9]{2,24}$/.test(w) ? fishInfo(w, 'en') : null;   // word fish keys are CAPITALS (HOPE); catch fish keys are mixed (W01a)
  if (!f) return j({ error: 'fish' }, 400);
  const raw2 = String(b.w2 || '').trim(), w2 = raw2 ? (fishInfo(raw2, 'en') ? raw2 : raw2.toUpperCase()) : '';   // Ken, 12 Dec: a Friday double portion shares both fish
  if (w2 && !(/^[A-Za-z0-9]{2,24}$/.test(w2) && fishInfo(w2, 'en'))) return j({ error: 'fish' }, 400);
  if (!/^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]{2,}$/.test(to)) return j({ error: 'email' }, 400);
  if (!hasMail()) return j({ error: 'later' }, 503);
  if (await limited(context && context.ip, 'fshare', 5, 'day') || await limited('all', 'fshare', 300, 'day')) return j({ error: 'busy' }, 429);
  const id = idFor(to);
  if (await st.get('stop/' + id)) return j({ ok: true });                  // they asked not to get these: say nothing
  const last = Date.parse(await st.get('sent/' + id) || '');
  if (last && Date.now() - last < 7 * 864e5) return j({ ok: true });       // already sent this week
  await st.set('sent/' + id, new Date().toISOString());
  const site = SITE(u.origin);
  const stop = site + '/api/fish-share?stop=' + encodeURIComponent(to) + '&t=' + await tokenFor('share-stop:' + to);
  const { subject, html, text } = shareEmail({ w, w2, name, stop, site });
  try { await sendMail({ to, subject, html, text, tag: 'fish-share', headers: { 'List-Unsubscribe': `<${stop}>` } }); } catch (e) { await st.delete('sent/' + id).catch(() => {}); return j({ error: 'send' }, 502); }
  return j({ ok: true });
};
export const config = { path: '/api/fish-share' };
