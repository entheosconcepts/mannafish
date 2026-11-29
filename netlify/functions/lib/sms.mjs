// Texting, through Twilio (Ken, 23 Oct: "i want people to get the devotional by text").
// Netlify environment settings: TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, and TWILIO_MESSAGING_SERVICE_SID (or TWILIO_FROM,
// the MannaFish number as +1...). Until they are set, text sign-ups are kept and nothing is sent.
import { createHmac, timingSafeEqual } from 'node:crypto';

// MF_SMS_OFF=1 is the kill switch: no text of any kind goes out (STOP still works)
export const smsOff = () => process.env.MF_SMS_OFF === '1';
export const hasSms = () => !smsOff() && !!(process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && (process.env.TWILIO_MESSAGING_SERVICE_SID || process.env.TWILIO_FROM));

// Pilot switch (Ken, 29 Nov: "live, but only to a handful of people"): MF_SMS_ONLY="+19105551234, +19105555678". When it is set, ONLY those
// numbers are ever texted (the YES question and the daily text); every other sign-up is kept and waits. Leave it empty to text everyone who said yes.
export const pilotList = () => String(process.env.MF_SMS_ONLY || '').split(/[,;\n]+/).map((x) => x.trim()).filter(Boolean).map((x) => e164(x)).filter(Boolean);
export const smsAllowed = (phone) => { const L = pilotList(); return !L.length || L.includes(e164(phone)); };

// a phone number the way the phone companies write it: +19105551234 (a 10-digit number is taken as US/Canada)
export function e164(p) {
  const s = String(p || '').trim(), d = s.replace(/\D/g, '');
  if (!d) return '';
  if (s.startsWith('+')) return '+' + d;
  if (d.length === 10) return '+1' + d;
  if (d.length === 11 && d[0] === '1') return '+' + d;
  return '+' + d;
}

// the plain letters every phone shows (curly quotes and dashes would make each text cost two or three times as much)
export function plain(t) {
  return String(t || '').replace(/[“”«»„]/g, '"').replace(/[‘’‚]/g, "'").replace(/[–—]/g, '-').replace(/…/g, '...').replace(/ /g, ' ');
}

// Ken, 29 Nov: "the whole idea is that people see the fish first": MF_SMS_MEDIA=1 sends the fish picture with the text (a picture message,
// about 2.2 cents plus carrier fees, the same whatever the length). Off by default until Twilio confirms pictures work on the number.
export const mediaOn = () => process.env.MF_SMS_MEDIA === '1';
// send one text  -> {sid}; throws an Error with .code (Twilio's error number) when it is refused. With pictures on and a picture given, it goes as a picture message;
// if that is refused for any reason but "never text this number", it is sent again as a plain text so the person still gets the word.
export async function sendSms(to, body, media) {
  const pics = mediaOn() && Array.isArray(media) ? media.filter(Boolean).slice(0, 2) : [];
  if (!pics.length) return sendOne(to, body, []);
  try { return await sendOne(to, body, pics); } catch (e) { if (DEAD.has(+e.code)) throw e; console.log('picture text refused, sent as plain text', e.code || '', String(e.message || e).slice(0, 120)); return sendOne(to, body, []); }
}
async function sendOne(to, body, pics) {
  const sid = process.env.TWILIO_ACCOUNT_SID, tok = process.env.TWILIO_AUTH_TOKEN;
  const f = new URLSearchParams({ To: e164(to), Body: plain(body).slice(0, 1200) });
  pics.forEach((u) => f.append('MediaUrl', u));
  if (process.env.TWILIO_MESSAGING_SERVICE_SID) f.set('MessagingServiceSid', process.env.TWILIO_MESSAGING_SERVICE_SID);
  else f.set('From', e164(process.env.TWILIO_FROM));
  const r = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, { method: 'POST',
    headers: { authorization: 'Basic ' + Buffer.from(sid + ':' + tok).toString('base64'), 'content-type': 'application/x-www-form-urlencoded' }, body: f });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) { const e = new Error('text not sent: ' + (j.message || r.status)); e.code = j.code || r.status; throw e; }
  return { sid: j.sid };
}
// Twilio's error numbers that mean "never text this number again": replied STOP (21610), not a mobile number or not valid
export const DEAD = new Set([21610, 21211, 21612, 21614, 21408]);

// a message from Twilio is really from Twilio: X-Twilio-Signature is an HMAC of the address and the form, with the auth token
export function fromTwilio(url, params, sig) {
  const tok = process.env.TWILIO_AUTH_TOKEN; if (!tok || !sig) return false;
  const data = url + Object.keys(params).sort().map((k) => k + params[k]).join('');
  const want = createHmac('sha1', tok).update(data).digest('base64');
  const a = Buffer.from(want), b = Buffer.from(String(sig));
  return a.length === b.length && timingSafeEqual(a, b);
}
