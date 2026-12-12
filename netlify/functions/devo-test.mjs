// Admin only (Ken, 12 Dec: "send me an email from 2fish@manna-fish.com ... yesterday's devotional, a double portion ... let me test it").
//   POST /api/devo-test {to, date?:'2026-12-11', lang?:'es'}  (header x-mf-key)  -> sends the daily devotional email as subscribers get it, with "[TEST]" in the subject, to the one address given.
// Nothing is kept: the address is used for this one send and never stored.
import { adminOk, limited } from './lib/limit.mjs';
import { sendMail, hasMail } from './lib/mail.mjs';
import { emailFor, siteOf } from './lib/devo.mjs';
import { todaysCatch } from './lib/manna.mjs';
const NS = { 'cache-control': 'no-store' };
export default async (req) => {
  if (req.method !== 'POST') return Response.json({ error: 'Not allowed' }, { status: 405, headers: NS });
  if (!adminOk(req)) return Response.json({ error: 'Admin password needed' }, { status: 401, headers: NS });
  if (!hasMail()) return Response.json({ error: 'BREVO_API_KEY is not set on this site, so no email can be sent.' }, { status: 503, headers: NS });
  let b = {}; try { b = await req.json(); } catch (e) { /* none */ }
  const to = String(b.to || '').trim(), lang = b.lang === 'es' ? 'es' : 'en';
  if (!/^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]{2,}$/.test(to)) return Response.json({ error: 'Type your email address.' }, { status: 400, headers: NS });
  if (await limited('all', 'devotest', 20, 'day')) return Response.json({ error: 'That is enough test emails for today.' }, { status: 429, headers: NS });
  const now = new Date(), d = String(b.date || '');
  if (/^\d{4}-\d{2}-\d{2}$/.test(d)) now.setTime(Date.parse(d + 'T15:00:00Z'));
  const m = todaysCatch(now, undefined, lang) || todaysCatch(new Date(now.getTime() - 86400000), undefined, lang);
  if (!m) return Response.json({ error: 'No fish for that day.' }, { status: 404, headers: NS });
  const e = emailFor(m, lang, '#unsubscribe', { site: siteOf(new URL(req.url).origin), freq: 'Daily' });
  try { await sendMail({ to, subject: '[TEST] ' + e.subject, html: e.html, text: e.text, tag: 'devo-test' }); } catch (x) { return Response.json({ error: 'The mail service refused it: ' + String(x.message || x).slice(0, 120) }, { status: 502, headers: NS }); }
  return Response.json({ ok: true, subject: '[TEST] ' + e.subject, double: !!m.friday }, { headers: NS });
};
export const config = { path: '/api/devo-test' };
