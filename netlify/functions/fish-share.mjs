// "Share MannaFish" by email (Ken, 12 Dec): a reader types a friend's address and their own first name; MannaFish sends the friend ONE designed email with the fish.
//   POST /api/fish-share {w, to, name, website}  -> {ok:true}      (website is a hidden trap field for bots)
//   GET  /api/fish-share?stop=<email>&t=<token>  -> the friend taps "do not send me these": that address is never sent a shared fish again
// Safeguards: 5 shares per person a day, 300 a day in all, one email per friend address a week, stopped addresses are blocked, nothing but a one-way hash of the address is kept.
import { getStore } from '@netlify/blobs';
import { limited } from './lib/limit.mjs';
import { sendMail, hasMail, FROM } from './lib/mail.mjs';
import { idFor, tokenFor, siteOf } from './lib/devo.mjs';
import { fishInfo, isWordFish } from './lib/manna.mjs';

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
  if (!/^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]{2,}$/.test(to)) return j({ error: 'email' }, 400);
  if (!hasMail()) return j({ error: 'later' }, 503);
  if (await limited(context && context.ip, 'fshare', 5, 'day') || await limited('all', 'fshare', 300, 'day')) return j({ error: 'busy' }, 429);
  const id = idFor(to);
  if (await st.get('stop/' + id)) return j({ ok: true });                  // they asked not to get these: say nothing
  const last = Date.parse(await st.get('sent/' + id) || '');
  if (last && Date.now() - last < 7 * 864e5) return j({ ok: true });       // already sent this week
  await st.set('sent/' + id, new Date().toISOString());
  const site = SITE(u.origin), word = isWordFish(w);
  const link = word ? site + '/?w=' + w.toLowerCase() : site + '/?fish=' + w;   // a word fish opens by ?w=, a catch fish by ?fish= (the wrong one lands on today's fish)
  const pic = word ? site + '/w/img/' + w.toLowerCase() + '.png' : site + '/api/fish-img?k=' + encodeURIComponent(w) + '&w=800';
  const stop = site + '/api/fish-share?stop=' + encodeURIComponent(to) + '&t=' + await tokenFor('share-stop:' + to);
  const who = name || 'A friend', subject = name ? `A free MannaFish from ${name}` : 'A free MannaFish for you';
  const html = `<!doctype html><html style="background:#000"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="only dark"></head><body style="margin:0;background:#000000;color:#eaf0f0;font-family:Georgia,serif"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#000000"><tr><td align="center" style="padding:20px 12px"><table role="presentation" width="100%" style="max-width:520px" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:8px 0 16px"><a href="${esc(link)}"><img src="${esc(pic)}" alt="${esc(f.title)}" width="480" style="width:100%;max-width:480px;height:auto;border:0"></a></td></tr>
<tr><td align="center" style="font:italic 18px/1.55 Georgia,serif;color:#c6d2d4;padding:0 18px">“${esc(f.top)} ${esc(f.bottom)}”<br><span style="font:normal 14px Arial,sans-serif;color:#8a9aa0">${esc(f.ref)}</span></td></tr>
<tr><td align="center" style="font:16px/1.6 Georgia,serif;color:#eaf0f0;padding:18px 22px 6px">${esc(who)} thought of you and sent this free MannaFish: one word of Scripture in the middle of a fish, with its verse around it.</td></tr>
<tr><td align="center" style="padding:10px 0 20px"><a href="${esc(link)}" style="display:inline-block;padding:13px 26px;border-radius:999px;background:#438FF1;color:#ffffff;font:bold 17px Arial,sans-serif;text-decoration:none">Open your MannaFish</a></td></tr>
<tr><td align="center" style="font:12px/1.7 Arial,sans-serif;color:#8a9aa0;padding:6px 22px 20px;border-top:1px solid #222">You got this once because ${esc(who)} shared it. We will not email you again unless you sign up. <a href="${esc(stop)}" style="color:#8a9aa0">Do not send me these</a><br>${esc(ADDRESS())}</td></tr></table></td></tr></table></body></html>`;
  const text = `${who} thought of you and sent this free MannaFish: ${f.title}\n“${f.top} ${f.bottom}” (${f.ref})\n\nOpen it: ${link}\n\nYou got this once because ${who} shared it. We will not email you again unless you sign up.\nDo not send me these: ${stop}\n${ADDRESS()}`;
  try { await sendMail({ to, subject, html, text, tag: 'fish-share', headers: { 'List-Unsubscribe': `<${stop}>` } }); } catch (e) { await st.delete('sent/' + id).catch(() => {}); return j({ error: 'send' }, 502); }
  return j({ ok: true });
};
export const config = { path: '/api/fish-share' };
