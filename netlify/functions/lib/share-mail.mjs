// The "you're invited" email a friend gets when someone shares a fish by email (Ken, 12 Dec: the email should say it is a gift and an invitation).
// shareEmail({w, name, to, stop, site}) -> {subject, html, text}. Used by fish-share.mjs and by the admin test-email page.
import { fishInfo, isWordFish } from './manna.mjs';

const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ADDRESS = () => process.env.MF_MAIL_ADDRESS || 'MannaFish · Entheos Concepts · 4563 Technology Dr, Unit 6, Wilmington, NC 28405';

export function fishLink(w, site) { return isWordFish(w) ? site + '/?w=' + w.toLowerCase() : site + '/?fish=' + w; }   // a word fish opens by ?w=, a catch fish by ?fish=

const picOf = (k, site) => isWordFish(k) ? site + '/w/img/' + k.toLowerCase() + '.png' : site + '/api/fish-img?k=' + encodeURIComponent(k) + '&w=800';
const block = (k, site) => { const x = fishInfo(k, 'en'), l = fishLink(k, site); return `<tr><td align="center" style="padding:4px 0 12px"><a href="${esc(l)}"><img src="${esc(picOf(k, site))}" alt="${esc(x.title)}" width="480" style="width:100%;max-width:480px;height:auto;border:0"></a></td></tr>
<tr><td align="center" style="font:italic 18px/1.55 Georgia,serif;color:#c6d2d4;padding:0 18px 12px">&ldquo;${esc(x.top)} ${esc(x.bottom)}&rdquo;<br><span style="font:normal 14px Arial,sans-serif;color:#8a9aa0">${esc(x.ref)}</span></td></tr>`; };   // Ken, 12 Dec: a Friday double portion shares both fish

export function shareEmail({ w, w2, name, stop, site }) {
  const f = fishInfo(w, 'en'), word = isWordFish(w), link = fishLink(w, site);
  const pic = word ? site + '/w/img/' + w.toLowerCase() + '.png' : site + '/api/fish-img?k=' + encodeURIComponent(w) + '&w=800';
  const who = name || 'A friend';
  const subject = name ? `${name} sent you a free gift: MannaFish` : 'You have been sent a free gift: MannaFish';
  const html = `<!doctype html><html style="background:#000"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="only dark"></head><body style="margin:0;background:#000000;color:#eaf0f0;font-family:Georgia,serif"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#000000"><tr><td align="center" style="padding:20px 12px"><table role="presentation" width="100%" style="max-width:520px" cellpadding="0" cellspacing="0">
<tr><td align="center" style="font:800 30px/1.2 Arial,sans-serif;color:#ffffff;padding:6px 18px 4px">You&rsquo;re invited.</td></tr>
<tr><td align="center" style="font:17px/1.6 Georgia,serif;color:#eaf0f0;padding:6px 24px 14px">${esc(who)} has given you a free gift: a MannaFish, one word of Scripture in the middle of a fish, with its verse around it.</td></tr>
${block(w, site)}${w2 ? block(w2, site) : ''}
<tr><td align="center" style="font:16px/1.6 Georgia,serif;color:#eaf0f0;padding:16px 24px 6px">It&rsquo;s yours to keep. Open it, and make a free account to use the whole Bible app: highlight Scripture, take notes and pray. Have a look around, then pass it on, just as ${esc(who)} did.</td></tr>
<tr><td align="center" style="padding:12px 0 20px"><a href="${esc(link)}" style="display:inline-block;padding:14px 30px;border-radius:999px;background:#438FF1;color:#ffffff;font:bold 18px Arial,sans-serif;text-decoration:none">Open your gift</a></td></tr>
<tr><td align="center" style="font:12px/1.7 Arial,sans-serif;color:#8a9aa0;padding:6px 22px 20px;border-top:1px solid #222">You got this once because ${esc(who)} shared it. We will not email you again unless you sign up. ${stop ? `<a href="${esc(stop)}" style="color:#8a9aa0">Do not send me these</a>` : ''}<br>${esc(ADDRESS())}</td></tr></table></td></tr></table></body></html>`;
  const text = `You're invited.\n\n${who} has given you a free gift: a MannaFish, one word of Scripture in the middle of a fish, with its verse around it.\n\n${f.title}: "${f.top} ${f.bottom}" (${f.ref})\n\n${w2 ? fishInfo(w2, 'en').title + ': "' + fishInfo(w2, 'en').top + ' ' + fishInfo(w2, 'en').bottom + '" (' + fishInfo(w2, 'en').ref + ')\n\n' : ''}It's yours to keep. Open it, and make a free account to use the whole Bible app: highlight Scripture, take notes and pray. Have a look around, then pass it on, just as ${who} did.\n\nOpen your gift: ${link}${w2 ? '\n' + fishLink(w2, site) : ''}\n\nYou got this once because ${who} shared it. We will not email you again unless you sign up.${stop ? '\nDo not send me these: ' + stop : ''}\n${ADDRESS()}`;
  return { subject, html, text };
}
