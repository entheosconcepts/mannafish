// The devotional forms (Free Daily Devotional, and the word-study sign-up) also post here,
// so email sign-ups start getting the daily MannaFish. New email sign-ups get a welcome email
// with today's word right away -- except over the Sabbath (6pm Friday to 9pm Saturday), when it waits until 9pm Saturday.
import { limited } from './lib/limit.mjs';
import { subscribe, confirmMail, siteOf, store } from './lib/devo.mjs';
import { hasMail } from './lib/mail.mjs';
import { hasSms, smsAllowed } from './lib/sms.mjs';
import { smsRoom } from './lib/devotext.mjs';
import { askConfirm } from './lib/devotext.mjs';
export default async (req, context) => {
  if (req.method !== 'POST') return new Response('POST only', { status: 405 });
  let f; try { f = Object.fromEntries(new URLSearchParams(await req.text())); } catch (e) { return new Response('Bad request', { status: 400 }); }
  if (f['bot-field']) return Response.json({ ok: true });
  if (await limited(context && context.ip, 'sub', 8)) return new Response('Too many sign-ups from here. Please try again in an hour.', { status: 429 });   // security check, 1 Dec
  let r; try { r = await subscribe(f, new Date(), siteOf(new URL(req.url).origin)); } catch (e) { return new Response('Check the ' + e.message, { status: 400 }); }
  // Confirm your email (Ken, 1 Dec): the welcome goes out only after the person taps the link in the confirmation email (api/devo-confirm)
  let confirm = false;
  if (r.rec.by === 'Email' && r.needsConfirm) {
    confirm = true;
    if (r.needsConfirm === true && hasMail() && !(await limited('all', 'confirm', Number(process.env.MF_WELCOME_PER_DAY) || 400, 'day'))) {
      try { await confirmMail(r.rec); } catch (e) { console.log('confirm mail failed', String(e).slice(0, 200)); }
    }
  }
  let text = null;
  if (r.rec.by === 'Text') {
    if (r.rec.smsOk && !r.rec.unsub) text = 'on';
    else if (hasSms() && smsAllowed(r.rec.phone) && (await smsRoom(r.rec.freq)) && !(r.rec.smsAsked && Date.now() - Date.parse(r.rec.smsAsked) < 10 * 60 * 1000)) {
      try { await askConfirm(r.key, r.rec); text = 'asked'; } catch (e) { console.log('confirm text failed', e.code || '', String(e.message || e).slice(0, 200)); text = e && e.budget ? 'full' : 'bad'; }
    } else text = hasSms() && smsAllowed(r.rec.phone) ? (r.rec.smsAsked || (await smsRoom(r.rec.freq)) ? 'asked' : 'full') : 'later';
  }
  return Response.json({ ok: true, confirm, text, already: !r.isNew, was: r.was, freq: r.rec.freq });
};
export const config = { path: '/api/devo-subscribe' };
