// Email devotional subscribers, kept in this site's own Netlify Blobs store (like the phone
// notifications). Daily = every gathering day (Sunday–Friday, Saturday is rest): the catch of the day, a different
// fish each day and two on Friday (Ken, 19 Oct; it was the same fish all week); Weekly = Sundays (the week's fish; the devotional
// on the site picks up where the person left off); Monthly = the first Sunday of the month. All at 7am where the person is.
// Text sign-ups are kept here too; the texts themselves are lib/devotext.mjs (Twilio).
import { getStore } from '@netlify/blobs';
import { createHash, createHmac, randomBytes } from 'node:crypto';
import { localNow, todaysManna, welcomeManna, todaysCatch, welcomeCatch, yearDay, yearKeys, yearFish, sabbathRest, SEND_HOUR, DEFAULT_TZ, validTz, monthOf, yearOf, fishInfo, isWordFish } from './manna.mjs';
import WORDS from './words.json';
import { sendMail } from './mail.mjs';
import { e164 } from './sms.mjs';
import { historyOf, seenSet, addHistory } from './history.mjs';
import FISH from './fishlines.json';
import ES from './es.json';
import IMG from './email-img.json';

export const store = () => getStore('mannafish-devo');
// Ken, 14 Oct: three of the same email in one morning. One person, one email: an address is reduced to the inbox it
// reaches -- lower case, no "+tag", and for Gmail no dots (ken.b+test@gmail.com and kenb@gmail.com are one inbox).
export function canon(email) {
  let [u, d] = String(email || '').trim().toLowerCase().split('@'); if (!d) return u || '';
  u = u.replace(/\+.*$/, ''); if (d === 'googlemail.com') d = 'gmail.com'; if (d === 'gmail.com') u = u.replace(/\./g, '');
  return u + '@' + d;
}
const hashKey = (x) => 'sub/' + createHash('sha256').update(x).digest('hex').slice(0, 40);
export const idFor = (email) => hashKey(canon(email));
// where a sign-up was kept before 14 Oct (the address as typed)
export const legacyIdFor = (email) => hashKey(String(email).trim().toLowerCase());
// Ken, 9 Oct: the links in an email go back to the site the person signed up on (the test site while testing,
// manna-fish.com once live). MF_LINK_URL in Netlify overrides it for everyone.
let LINK = null;
const SITE = () => (process.env.MF_LINK_URL || LINK || process.env.URL || 'https://manna-fish.com').replace(/\/$/, '');
export function siteOf(origin) { try { const u = new URL(origin);
  return u.protocol === 'https:' && /(^|\.)(manna-fish\.com|netlify\.app)$/.test(u.hostname) ? u.origin : null; } catch (e) { return null; } }
const ADDRESS = () => process.env.MF_MAIL_ADDRESS || 'MannaFish · Entheos Concepts · 4563 Technology Dr, Unit 6, Wilmington, NC 28405';
const FREQS = ['Daily', 'Weekly', 'Monthly', 'Year'];   // Year = the Bible in a Year devotional: a morning and an evening fish (Ken, 1 Jan)

async function secret() {
  const s = store(); let k = await s.get('unsub-secret');
  if (!k) { k = randomBytes(24).toString('hex'); await s.set('unsub-secret', k); }
  return k;
}
export async function tokenFor(email) { return createHmac('sha256', await secret()).update(String(email).trim().toLowerCase()).digest('hex').slice(0, 32); }
// Confirm your email (Ken, 1 Dec, security check): nobody is put on the list, or changed, by typing someone else's address.
// A new, returning or changed sign-up waits (confirmed:false, or a pend) until the person taps the link sent to that inbox.
export async function confirmUrl(email) { return SITE() + '/api/devo-confirm?e=' + encodeURIComponent(email) + '&t=' + await tokenFor('confirm:' + String(email).trim().toLowerCase()); }
export async function confirmMail(rec) {
  const es = rec.lang === 'es', url = await confirmUrl(rec.email), esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const subject = es ? 'Confirma tu correo para MannaFish' : 'Please confirm your email for MannaFish';
  const line = es ? 'Alguien (esperamos que tú) pidió el devocional gratuito de MannaFish con este correo. Toca el botón para confirmar. Si no fuiste tú, ignora este mensaje y no pasará nada.' : 'Someone (we hope you) asked for the free MannaFish devotional with this email address. Tap the button to confirm. If it was not you, ignore this message and nothing will happen.';
  const btn = es ? 'Sí, confirmo mi correo' : 'Yes, confirm my email';
  const html = `<div style="font:16px/1.55 Georgia,serif;color:#1c2228;max-width:34rem"><p>${esc(line)}</p><p><a href="${esc(url)}" style="display:inline-block;background:#2a5fb0;color:#fff;padding:12px 20px;border-radius:8px;text-decoration:none;font:bold 16px Arial,sans-serif">${esc(btn)}</a></p><p style="color:#5b6570;font-size:13px">${esc(ADDRESS())}</p></div>`;
  return sendMail({ to: rec.email, name: rec.name, subject, html, text: line + '\n\n' + url + '\n\n' + ADDRESS(), tag: 'confirm' });
}
export async function unsubUrl(email) { return SITE() + '/api/devo-unsubscribe?e=' + encodeURIComponent(email) + '&t=' + await tokenFor(email); }

// a word on a day: the day's verse, and the verse on the fish
export function emailFor(m, lang, unsub, opts = {}) {
  const keep = LINK; if (opts.site) LINK = opts.site;
  const es = lang === 'es', f = fishInfo(m.key, lang);
  const word = es ? (ES.titles[m.key] || m.title) : m.title;
  const refEs = (r) => { const mm = r.match(/^(.*?)\s+(\d+:\d+.*)$/); return es && mm ? (ES.books[mm[1]] || mm[1]) + ' ' + mm[2] : r; };
  const ref = refEs(m.ref);
  // Ken, 19 Oct: in the email the reference stands alone on the first row and the words of the verse on the second, for balance
  // Ken, 19 Oct: the daily email is the catch of the day (m.catch): the fish, the reference, the words on the fish -- and on Friday a second fish
  const fishRef = (k, url) => { const g = fishInfo(k, lang); return { ref: g.ref, snip: ' — “' + g.top + ' ' + g.bottom + '”', url: SITE() + url + (es ? '&lang=es' : '') }; };
  const refs = m.catch ? [fishRef(m.key, m.url)] : (m.refs || [{ ref: m.ref, snippet: m.snippet, url: m.url }]).map((x) => ({ ref: refEs(x.ref), snip: es ? '' : ' — “' + x.snippet + '”', url: SITE() + x.url + (es ? '&lang=es' : '') }));
  const read = SITE() + m.url + (es ? '&lang=es' : '');
  // Ken, 6 Nov: the W and D fish are drawn by the server from the edit sheet's settings (the standard word size), so the email always matches the editor
  const fishPic = (key) => es ? SITE() + '/w/img/es/' + key.toLowerCase() + '.jpg' : /^[DW]\d/i.test(key) ? SITE() + '/api/fish-img?k=' + key : SITE() + '/w/img/' + key.toLowerCase() + '.png';
  const img = fishPic(m.key);
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const T = es
    ? { dbl: 'Tu porción doble', dblNote: 'En el sexto día recogieron doble porción (Éxodo 16:22). El versículo de hoy, y uno para el día de reposo.', sab: 'Para el día de reposo', sabRead: 'Leerlo', sabSub: ' · porción doble',
        sub: 'MannaFish de hoy: ' + word, hello: opts.welcome ? '¡Bienvenido! Tu primer MannaFish:' : 'La palabra de hoy', today: 'El versículo de hoy', read: 'Leer el capítulo', listen: 'Ver el MannaFish de hoy', fish: 'El versículo del pez', why: 'Recibes esto porque te suscribiste en manna-fish.com.', stop: 'Cancelar suscripción' }
    : { dbl: 'Your double portion', dblNote: 'On the sixth day they gathered twice as much (Exodus 16:22). Today’s verse, and one for the Sabbath.', sab: 'For the Sabbath', sabRead: 'Read it', sabSub: ' · a double portion',
        sub: 'Today’s MannaFish: ' + word, hello: opts.welcome ? 'Welcome! Your first MannaFish:' : 'Today’s word', today: 'Today’s verse', read: 'Read the chapter', listen: 'See today’s MannaFish', fish: 'The verse on the fish', why: 'You are getting this because you signed up at manna-fish.com.', stop: 'Unsubscribe' };
  const snippet = es ? '' : ' — “' + m.snippet + '”';
  // Ken, 13 Oct: one fish a week -- which day of the week's fish this is; the weekly email says the site picks up where they left off
  const dayLine = m.day ? (es ? `Día ${m.day} de ${m.days} con ${word}` : `Day ${m.day} of ${m.days} with ${word}`) : '';
  // Ken, 14 Oct: "something in the email says pick up where you left off? Or want to catch another fish?"
  // Ken, 18 Oct: no fish catching in the devotional now -- this opens Change fish (Surprise me · Go MannaFish)
  // Ken, 16 Oct: the site opens with "Today's / This week's / This month's MannaFish", as they signed up
  const fq = '&f=' + ({ Weekly: 'w', Monthly: 'm' }[opts.freq] || 'd');
  const resume = SITE() + '/?devo=1' + fq + (es ? '&lang=es' : ''), another = SITE() + '/?devo=cast' + fq + (es ? '&lang=es' : '');
  const RL = es ? ['Continúa donde lo dejaste', '¿Quieres otro pez?'] : ['Pick up where you left off', 'Want another fish?'];
  // the week: each day's date and verses; the days before today ticked, today marked
  const TODAY = es ? 'hoy' : 'today';
  const fmtDay = (ms) => new Date(ms).toLocaleDateString(es ? 'es-US' : 'en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' });
  // Ken, 16 Oct: Friday is the double portion and Saturday the Sabbath, in the list too ("God told his people to gather manna six days and rest the seventh")
  const DBLW = es ? 'porción doble' : 'double portion', RESTW = es ? 'Descanso del sábado' : 'Sabbath rest';
  const weekRows = (m.week || []).map((d) => ({ past: d.day < m.day, today: d.day === m.day, label: (es ? 'Día ' : 'Day ') + d.day + ' · ' + fmtDay(d.t),
    note: d.day === 6 ? DBLW : '', refs: d.refs.map((x) => ({ ref: refEs(x.ref), url: SITE() + x.url + (es ? '&lang=es' : '') })) }));
  if (m.week && m.week.length) { const sat = m.week[m.week.length - 1].t + 86400000; weekRows.push({ past: false, today: false, rest: true, label: fmtDay(sat), refs: [], note: RESTW }); }
  // Ken, 16 Oct: the monthly email lists every day of the month, each week's fish above its days
  const monthRows = opts.freq === 'Monthly' && m.t && !m.catch ? monthOf(m.t).map((d) => ({ past: d.t < m.t, today: d.t === m.t, rest: d.sabbath, key: d.key,
    word: es ? (ES.titles[d.key] || d.title) : d.title, label: fmtDay(d.t), note: d.friday ? DBLW : (d.sabbath ? RESTW : ''),
    refs: d.refs.map((x) => ({ ref: refEs(x.ref), url: SITE() + x.url + (es ? '&lang=es' : '') })) })) : [];
  const rowsOf = (rows) => {
    let last = null; return rows.map((r) => {
      const head = monthRows.length && r.key !== last && !r.rest ? `<tr><td colspan="2" style="padding:12px 0 2px;font:bold 15px/1.4 Arial,sans-serif;color:#8fb3e8;letter-spacing:.06em">${esc(r.word)}</td></tr>` : '';
      if (!r.rest) last = r.key;
      const col = r.today ? '#f5d76e' : (r.past ? '#9fb2b6' : '#c6d2d4');
      return head + `<tr><td style="padding:4px 10px 4px 0;white-space:nowrap;vertical-align:top;color:${col};font-weight:${r.today ? 'bold' : 'normal'}">${r.rest ? '☾ ' : (r.past ? '✓ ' : (r.today ? '▶ ' : '○ '))}${esc(r.label)}</td>`
        + `<td style="padding:4px 0;vertical-align:top;text-align:left">${r.refs.map((x) => `<a href="${x.url}" style="color:${r.today ? '#ffffff' : '#c6d2d4'};text-decoration:${r.today ? 'none' : 'underline'};font-weight:${r.today ? 'bold' : 'normal'}">${esc(x.ref)}</a>`).join(' · ')}`
        + `${r.note ? ` <span style="color:${r.rest ? '#9fb2b6' : '#8fb3e8'};font-style:${r.rest ? 'italic' : 'normal'}">${r.refs.length ? '· ' : ''}${esc(r.note)}</span>` : ''}${r.today ? ` <span style="color:#f5d76e">· ${TODAY}</span>` : ''}</td></tr>`;
    }).join('');
  };
  const listRows = monthRows.length ? monthRows : weekRows;
  // Ken, 16 Oct: the whole year, four across, each week's fish a link to that week; this week marked
  const yr = m.t && !m.catch ? yearOf(m.t) : [], YRH = es ? 'Todo el año' : 'The whole year', WKL = es ? 'Semana ' : 'Week ';
  const fmtShort = (ms) => new Date(ms).toLocaleDateString(es ? 'es-US' : 'en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
  const yearGrid = yr.length ? `<table role="presentation" cellpadding="0" cellspacing="0" align="center" width="100%" style="max-width:516px;margin:0 auto;font:12px/1.35 Arial,sans-serif">`
    + Array.from({ length: 13 }, (_, r) => '<tr>' + yr.slice(r * 4, r * 4 + 4).map((w) => `<td width="25%" align="center" style="padding:3px"><a href="${SITE()}/?devo=1&w=${w.key.toLowerCase()}${fq}${es ? '&lang=es' : ''}" style="display:block;text-decoration:none;border:1px solid ${w.now ? '#f5d76e' : '#2b3138'};border-radius:8px;padding:5px 2px;color:${w.now ? '#f5d76e' : (w.past ? '#7d8a8e' : '#c6d2d4')}">`
      + `<span style="font-size:10px">${esc(WKL + w.n)}</span><br><b style="font-size:13px;color:${w.now ? '#f5d76e' : (w.past ? '#9fb2b6' : '#ffffff')}">${esc(es ? (ES.titles[w.key] || w.title) : w.title)}</b><br><span style="font-size:10px">${esc(fmtShort(w.t))}</span></a></td>`).join('') + '</tr>').join('')
    + '</table>' : '';
  // Ken, 16 Oct: "pick up where you left off should be a little icon to the top left and something on the right ... maybe the day of the month"

  const weekNote = opts.weekly ? (es ? 'Tu pez para esta semana. Abre el devocional cualquier día: continúa donde lo dejaste.' : 'Your fish for this week. Open the devotional any day: it picks up where you left off.') : '';
  // Ken, 9 Oct: the email in the site's own look -- black, white lettering, MannaFish blue, the logo in its own font
  const logo = SITE() + '/w/img/logo-email.png';
  // Ken, 9 Oct: no audio from the email (it felt invasive) -- this button opens the day's fish on the site
  // a fish outside the 24 (Ken, 1 Nov: every fish in the inbox) opens its own page, /fish/?id=
  const seeOf = (x) => SITE() + (x.extra ? x.url : '/?w=' + x.key.toLowerCase() + '&e=1' + (es ? '&lang=es' : ''));
  const listen = seeOf(m);
  // Ken, 11 Oct: Friday is a double portion (Exodus 16:22, 29) -- today's verse, and the verse on the fish for the Sabbath
  const dbl = !!m.friday, two = m.catch && m.second;
  const word2 = two ? (es ? (ES.titles[two.key] || two.title) : two.title) : '';
  const fishIdx = m.extra ? -1 : WORDS.words[m.key].refs.findIndex((r) => r[0] === FISH.en[m.key].ref);
  const sabLink = m.extra ? SITE() + m.url : SITE() + '/?w=' + m.key.toLowerCase() + (fishIdx >= 0 ? '&r=' + fishIdx : '') + '&e=1' + (es ? '&lang=es' : '');
  // the Friday catch: the second fish, for the Sabbath -- built further down, once the picture helpers are there
  let catch2 = '';
  // Ken, 11 Oct: Gmail on iPhone (dark mode) flips an email's colours -- black turned white. It leaves pictures alone,
  // so the black is a background picture, the blue headings and the buttons are pictures (tools/email-img), the
  // white lettering goes through Gmail's blend-mode fix (gw), and the grey borders are gone.
  // Ken, 11 Oct: no "Today's word" or "Today's verse" headings -- the fish, then the verse
  const P = SITE() + '/w/img/email/', L = es ? 'es' : 'en';
  const BG = `background-color:#000000;background-image:url(${P}bk.png);`;
  const td = (style, inner, align = 'center') => `<tr><td bgcolor="#000000" align="${align}" style="${BG}${style}">${inner}</td></tr>`;
  const gw = (t) => `<div class="gmail-screen"><div class="gmail-diff">${t}</div></div>`;
  const pic = (k, alt, css) => { const [w, h] = IMG[L + '-' + k] || [200, 18];
    return `<img src="${P}${L}-${k}.png" width="${w}" height="${h}" alt="${esc(alt)}" style="border:0;${css}">`; };
  const head = (k, alt) => pic(k, alt, 'display:block;margin:0 auto;color:#8fb3e8;font:900 15px Arial,sans-serif;letter-spacing:.14em;text-transform:uppercase');
  const button = (href, k, alt) => `<a href="${href}" style="display:inline-block;margin:5px;text-decoration:none">${pic(k, alt, 'display:inline-block;vertical-align:middle;color:#ffffff;font:bold 16px Arial,sans-serif')}</a>`;
  const rule = td('padding:0 22px;font-size:0;line-height:0', `<img src="${P}rule.png" width="516" height="1" alt="" style="display:block;width:100%;height:1px;border:0">`);
  if (two) { const r2 = fishRef(two.key, two.url), img2 = fishPic(two.key), see2 = seeOf(two);
    catch2 = td('padding:20px 22px 0', pic('dbl', T.dbl, 'display:block;margin:0 auto;color:#8fb3e8;font:900 19px Arial,sans-serif')) + '\n'
      + td('padding:6px 30px 4px;font:italic 15px/1.55 Georgia,serif;color:#c6d2d4', gw(esc(T.dblNote))) + '\n'
      + td('padding:12px 18px', `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #3a4148;border-radius:14px;border-collapse:separate"><tr><td bgcolor="#000000" style="${BG}padding:14px;border-radius:14px"><a href="${r2.url}" style="text-decoration:none"><img src="${img2}" width="496" alt="${esc(word2)}" style="width:100%;max-width:496px;height:auto;display:block;border:0;margin:0 auto"></a></td></tr></table>`) + '\n'
      + td('padding:8px 26px 0;font:19px/1.55 Georgia,serif;color:#eaf0f0', gw(`<a href="${r2.url}" style="color:#ffffff;text-decoration:none"><b style="color:#ffffff">${esc(r2.ref)}</b></a><br><span style="color:#eaf0f0">${esc(r2.snip.replace(/^ — /, ''))}</span>`)) + '\n'
      + td('padding:16px 12px 20px;font-size:0', button(see2, 'listen', T.listen) + button(r2.url, 'read', T.read)); }
  const html = `<!doctype html><html style="background:#000"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="only dark"><meta name="supported-color-schemes" content="dark">
<style>:root{color-scheme:only dark}body,table,td{background-color:#000000 !important}u + .body .gmail-screen{background:#000;mix-blend-mode:screen}u + .body .gmail-diff{background:#000;mix-blend-mode:difference}</style></head>
<body class="body" bgcolor="#000000" style="margin:0;padding:0;${BG}font-family:Georgia,serif;color:#eaf0f0">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#000000" style="${BG}"><tr><td align="center" bgcolor="#000000" style="padding:20px 10px;${BG}">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#000000" style="max-width:560px;${BG}">
${td('padding:22px 20px 16px', `<a href="${SITE()}${es ? '/?lang=es' : '/'}" style="text-decoration:none"><img src="${logo}" width="340" alt="MannaFish" style="width:100%;max-width:340px;height:auto;display:block;margin:0 auto;border:0;color:#fff;font:bold 34px Arial,sans-serif"></a>`)}
${rule}
${opts.welcome ? td('padding:24px 22px 4px', head('welcome', T.hello)) : ''}
${td('padding:16px 18px', `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #3a4148;border-radius:14px;border-collapse:separate"><tr><td bgcolor="#000000" style="${BG}padding:14px;border-radius:14px"><a href="${read}" style="text-decoration:none"><img src="${img}" width="496" alt="${esc(word)}" style="width:100%;max-width:496px;height:auto;display:block;border:0;margin:0 auto"></a></td></tr></table>`)}
${dbl && !m.catch ? td('padding:6px 22px 0', pic('dbl', T.dbl, 'display:block;margin:0 auto;color:#8fb3e8;font:900 19px Arial,sans-serif')) + '\n'
  + td('padding:6px 30px 14px;font:italic 15px/1.55 Georgia,serif;color:#c6d2d4', gw(esc(T.dblNote))) : ''}
${dayLine ? td('padding:4px 26px 0;font:bold 13px/1.5 Arial,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#8fb3e8', gw(esc(dayLine))) : ''}
${weekNote ? td('padding:4px 26px 0;font:italic 15px/1.55 Georgia,serif;color:#c6d2d4', gw(esc(weekNote))) : ''}
${refs.map((x) => td('padding:8px 26px 0;font:19px/1.55 Georgia,serif;color:#eaf0f0', gw(`<a href="${x.url}" style="color:#ffffff;text-decoration:none"><b style="color:#ffffff">${esc(x.ref)}</b></a>${x.snip ? '<br><span style="color:#eaf0f0">' + esc(x.snip.replace(/^ — /, '')) + '</span>' : ''}`))).join('\n')}
${td('padding:16px 12px 6px;font-size:0', button(listen, 'listen', T.listen) + button(read, 'read', T.read))}
${m.catch ? '' : td('padding:10px 22px 4px;font:bold 17px/1.5 Arial,sans-serif', gw(`<a href="${resume}" style="color:#ffffff;text-decoration:underline">&#9654;&#xFE0E; ${esc(RL[0])} ›</a>`))}
${listRows.length ? td('padding:14px 22px 4px', gw(`<table role="presentation" cellpadding="0" cellspacing="0" align="center" style="margin:0 auto;font:14px/1.5 Arial,sans-serif">${rowsOf(listRows)}</table>`)) : ''}
${m.catch ? '' : td('padding:8px 22px 20px;font:bold 16px/1.9 Arial,sans-serif', gw(`<a href="${another}" style="color:#ffffff;text-decoration:underline">🎣 ${esc(RL[1])} ›</a>`))}
${yearGrid ? td('padding:6px 14px 4px;font:bold 13px/1.5 Arial,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#8fb3e8', gw(esc(YRH))) + '\n' + td('padding:4px 10px 20px', gw(yearGrid)) : ''}
${rule}
${m.catch ? catch2 : `${td('padding:16px 22px 0', head(dbl ? 'sab' : 'fish', dbl ? T.sab : T.fish))}
${td(`padding:8px 26px ${dbl ? '0' : '22px'};font:${dbl ? 'normal 19px/1.55' : 'italic 17px/1.55'} Georgia,serif;color:${dbl ? '#eaf0f0' : '#c6d2d4'}`,
  gw(`“${esc(f.top)} ${esc(f.bottom)}”<br><span style="font:${dbl ? 'bold 15px' : 'normal 13px'} Arial,sans-serif;color:${dbl ? '#ffffff' : '#8a9aa0'}">${esc(f.ref)}</span>`))}
${dbl ? td('padding:16px 12px 24px;font-size:0', button(sabLink, 'sabread', T.sabRead)) : ''}`}
${td('padding:6px 22px 16px;font:15px/1.6 Georgia,serif;color:#c6d2d4', gw(`<b style="color:#ffffff">${es ? '¿Conoces a alguien a quien le encantaría?' : 'Know someone who would love this?'}</b><br>${es ? 'Envíale el MannaFish de hoy. Es gratis.' : 'Send them today’s MannaFish. It’s free.'}<br><a href="${SITE()}/share/?${isWordFish(m.key) ? 'w=' + encodeURIComponent(String(m.key).toLowerCase()) : 'fish=' + encodeURIComponent(m.key)}${two && m.second ? '&f2=' + encodeURIComponent(m.second.key) : ''}${es ? '&lang=es' : ''}" style="display:inline-block;margin-top:8px;padding:9px 18px;border-radius:999px;background:#438FF1;color:#ffffff;font:bold 15px Arial,sans-serif;text-decoration:none">${es ? 'Compartir MannaFish' : 'Share MannaFish'}</a>`))}
${m.catch && !two ? '' : rule}
${td('padding:16px 22px 22px;font:12px/1.7 Arial,sans-serif;color:#8a9aa0', gw(`${esc(T.why)} <a href="${unsub}" style="color:#8a9aa0">${esc(T.stop)}</a> · <a href="${SITE()}/privacy/" style="color:#8a9aa0">${es ? 'Privacidad' : 'Privacy'}</a> · <a href="${SITE()}/?feedback=1${es ? '&lang=es' : ''}" style="color:#8a9aa0">${es ? 'Cuéntanos qué piensas' : 'Tell us what you think'}</a><br>${esc(ADDRESS())}`))}
</table></td></tr></table></body></html>`;
  const text = m.catch
    ? `${T.hello.replace(/:$/, '')}: ${word}\n\n${refs.map((x) => x.ref + '\n' + x.snip.replace(/^ — /, '') + '\n' + x.url).join('\n')}\n${T.listen}: ${listen}\n${T.read}: ${read}\n`
      + (two ? `\n${T.dbl}: ${word2}\n${T.dblNote}\n${fishRef(two.key, two.url).ref}\n${fishRef(two.key, two.url).snip.replace(/^ — /, '')}\n${fishRef(two.key, two.url).url}\n` : '')
      + `\n${es ? '¿Conoces a alguien a quien le encantaría? Compártelo' : 'Know someone who would love this? Share it'}: ${SITE()}/share/?${isWordFish(m.key) ? 'w=' + encodeURIComponent(String(m.key).toLowerCase()) : 'fish=' + encodeURIComponent(m.key)}${two && m.second ? '&f2=' + encodeURIComponent(m.second.key) : ''}\n`
      + `\n${T.why}\n${T.stop}: ${unsub}\n${es ? 'Cuéntanos qué piensas' : 'Tell us what you think'}: ${SITE()}/?feedback=1\n${ADDRESS()}`
    : `${T.hello.replace(/:$/, '')}: ${word}\n\n${dbl ? T.dbl + ' — ' + T.dblNote + '\n\n' : ''}${dayLine ? dayLine + '\n' : ''}${weekNote ? weekNote + '\n' : ''}${refs.map((x) => T.today + ': ' + x.ref + x.snip + '\n' + x.url).join('\n')}\n${T.listen}: ${listen}\n${T.read}: ${read}\n${RL[0]}: ${resume}\n${RL[1]} ${another}\n${YRH}: ${SITE()}/?devo=1&year=1${fq}${es ? '&lang=es' : ''}\n\n${listRows.map((r) => (r.rest ? '☾ ' : r.past ? '✓ ' : r.today ? '▶ ' : '○ ') + r.label + (monthRows.length && !r.rest ? ' (' + r.word + ')' : '') + ' — ' + [r.refs.map((x) => x.ref).join(', '), r.note].filter(Boolean).join(' · ') + (r.today ? ' (' + TODAY + ')' : '')).join('\n')}\n\n${dbl ? T.sab : T.fish}: “${f.top} ${f.bottom}” ${f.ref}${dbl ? '\n' + T.sabRead + ': ' + sabLink : ''}\n\n${T.why}\n${T.stop}: ${unsub}\n${es ? 'Cuéntanos qué piensas' : 'Tell us what you think'}: ${SITE()}/?feedback=1\n${ADDRESS()}`;
  LINK = keep;
  return { subject: T.sub + (two ? ' + ' + word2 : '') + (dbl ? T.sabSub : ''), html, text };
}

export async function deliver(rec, m, opts) {
  LINK = rec.site || null;
  const unsub = await unsubUrl(rec.email);
  const e = emailFor(m, rec.lang, unsub, { ...opts, freq: rec.freq }); LINK = null;
  return sendMail({ to: rec.email, name: rec.name, subject: e.subject, html: e.html, text: e.text, tag: 'devotional',
    headers: { 'List-Unsubscribe': '<' + unsub + '>', 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' } });
}

// save or update a sign-up; returns { rec, isNew }
export async function subscribe(f, now = new Date(), site = null) {
  const by = f['send-by'] === 'Text' ? 'Text' : 'Email';
  const email = String(f.email || '').trim().slice(0, 200), phone = by === 'Text' ? e164(f.phone).slice(0, 16) : String(f.phone || '').replace(/[^\d+]/g, '').slice(0, 20);
  if (by === 'Email' && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw new Error('email');
  if (by === 'Text' && phone.replace(/\D/g, '').length < 10) throw new Error('phone');
  const key = by === 'Email' ? idFor(email) : 'text/' + createHash('sha256').update(phone).digest('hex').slice(0, 40);
  const s = store(); let old = await s.get(key, { type: 'json' });
  // signed up before under the address as typed: carry it over, and retire the old record so only one email goes out
  if (by === 'Email') { const lk = legacyIdFor(email); if (lk !== key) { const lo = await s.get(lk, { type: 'json' });
    if (lo && (!old || (old.unsub && !lo.unsub))) old = lo;
    if (lo && !lo.unsub) await s.setJSON(lk, { ...lo, unsub: true, merged: key, updated: now.toISOString() }); } }
  // a sign-up the daily send folded into another one (the same inbox): that one is this person's
  for (let hop = 0; hop < 3 && old && old.unsub && old.merged && old.merged !== key; hop++) {
    const mk = old.merged, mo = await s.get(mk, { type: 'json' }); if (!mo) break; old = mo;
    if (!mo.unsub) { await s.setJSON(mk, { ...mo, unsub: true, merged: key, updated: now.toISOString() }); break; } }
  let rec = { ...(old || {}), by, email, phone, name: String(f.name || '').slice(0, 120),
    freq: FREQS.includes(f['how-often']) ? f['how-often'] : 'Daily',
    tz: validTz(f['time-zone']) ? f['time-zone'] : DEFAULT_TZ, lang: f.language === 'es' ? 'es' : 'en',
    form: f['form-name'] || '', site: site || (old && old.site) || null, unsub: false, at: (old && old.at) || now.toISOString(), updated: now.toISOString() };
  const isNew = !old || old.unsub; let needsConfirm = false;
  if (by === 'Email') {
    if (!isNew && old.confirmed !== false) {
      // already on the list and confirmed: a change (Daily to Weekly, language...) waits for a tap in the inbox; nothing else changes
      const chg = ['freq', 'tz', 'lang', 'name'].some((k) => rec[k] !== old[k]);
      rec = chg ? { ...old, pend: { freq: rec.freq, tz: rec.tz, lang: rec.lang, name: rec.name }, updated: now.toISOString() } : old; needsConfirm = chg;
    } else { rec.confirmed = false; rec.pend = undefined; needsConfirm = true; }   // new, returning, or not yet confirmed
    if (needsConfirm && rec.confirmSent && now - Date.parse(rec.confirmSent) < 10 * 60 * 1000) needsConfirm = 'wait';   // never mail the same inbox twice in 10 minutes
    else if (needsConfirm) rec.confirmSent = now.toISOString();
  }
  await s.setJSON(key, rec);
  return { rec, key, isNew, needsConfirm, was: old && !old.unsub ? old.freq : null };
}

// Ken, 19 Oct: a Daily sign-up gets the catch of the day (a different fish each day, two on Friday); Weekly and Monthly the week's fish
// Ken, 8 Nov: every sign-up (Daily, Weekly, Monthly) draws from the same pot of action fish, the original 24 mixed in (not just the 24)
export function welcomeFor(rec, now, tz, skip = null) { return welcomeCatch(now, tz, rec.lang, skip); }

// is today one of this person's days?
export function dueToday(freq, here) {
  if (freq === 'Weekly') return here.dow === 0;
  if (freq === 'Monthly') return here.dow === 0 && +here.date.slice(8, 10) <= 7;
  return true;
}

// run every hour: email everyone for whom it is now 7am or later today and who has not had today's yet
export async function sendDue(now = new Date()) {
  const s = store(); const { blobs } = await s.list({ prefix: 'sub/' });
  let sent = 0, failed = 0, skipped = 0, merged = 0;
  // one person signed up more than once (the same inbox under different spellings): keep the newest sign-up,
  // stop the others, and remember whether today's email already went to that inbox
  const recs = [];
  for (const b of blobs) { const rec = await s.get(b.key, { type: 'json' }); if (rec && !rec.unsub && rec.by === 'Email' && rec.confirmed !== false) recs.push({ key: b.key, rec }); }
  const byInbox = new Map();
  for (const x of recs) { const c = canon(x.rec.email); if (!byInbox.has(c)) byInbox.set(c, []); byInbox.get(c).push(x); }
  const keep = [];
  for (const group of byInbox.values()) {
    group.sort((a, b) => String(b.rec.updated || b.rec.at || '').localeCompare(String(a.rec.updated || a.rec.at || '')));
    const k = group[0];
    for (const o of group.slice(1)) {
      if (o.rec.lastSent && (!k.rec.lastSent || o.rec.lastSent > k.rec.lastSent)) k.rec.lastSent = o.rec.lastSent;
      await s.setJSON(o.key, { ...o.rec, unsub: true, merged: k.key }); merged++;
    }
    if (group.length > 1) await s.setJSON(k.key, k.rec);
    keep.push(k);
  }
  skipped += blobs.length - recs.length;
  for (const { key, rec } of keep) {
    const b = { key };
    const tz = rec.tz || DEFAULT_TZ, here = localNow(now, tz);
    if (rec.welcomeDue && !sabbathRest(now, tz)) {
      try { const w = welcomeFor(rec, now, tz, seenSet(await historyOf(rec.email))); await deliver(rec, w, { welcome: true }); rec.welcomeDue = false; await s.setJSON(b.key, rec); sent++;
        await addHistory(rec.email, [{ k: w.key, d: here.date, w: 'welcome' }, w.second && { k: w.second.key, d: here.date, w: 'sabbath' }]).catch((e) => console.log('history not saved', String(e).slice(0, 120))); }
      catch (e) { failed++; console.log('held welcome failed', b.key, String(e).slice(0, 200)); }
    }
    if (rec.freq === 'Year') {   // Ken, 1 Jan: Bible in a Year, two a day (morning from 7am, evening from 7pm), Sunday to Friday, from the person's own first day
      if (here.dow === 6) { skipped++; continue; }
      if (!rec.yearStart) rec.yearStart = here.date;
      const n = yearDay(rec.yearStart, here.t), keys = n == null ? null : yearKeys(n); let did = false;
      for (const [part, hr, k] of keys ? [['am', SEND_HOUR, keys[0]], ['pm', 19, keys[1]]] : []) {
        if (here.hour < hr || rec['sent_' + part] === here.date) continue;
        const ym = yearFish(k, here.t); if (!ym) continue;
        try { await deliver(rec, ym, {}); sent++; did = true; rec['sent_' + part] = here.date; await s.setJSON(b.key, rec);
          await addHistory(rec.email, [{ k, d: here.date, w: 'year-' + part }]).catch(() => {}); }
        catch (e) { failed++; console.log('year email failed', b.key, String(e).slice(0, 200)); }
      }
      if (!did) skipped++;
      continue;
    }
    if (here.hour < SEND_HOUR || rec.lastSent === here.date || !dueToday(rec.freq, here)) { skipped++; continue; }
    const m = todaysCatch(now, tz, rec.lang, seenSet(await historyOf(rec.email)));   // never the same fish twice to one person
    if (!m) { skipped++; continue; }
    try { await deliver(rec, m, { weekly: rec.freq === 'Weekly' }); sent++; await s.setJSON(b.key, { ...rec, lastSent: here.date });
      await addHistory(rec.email, [{ k: m.key, d: here.date }, m.second && { k: m.second.key, d: here.date, w: 'sabbath' }]).catch((e) => console.log('history not saved', String(e).slice(0, 120))); }
    catch (e) { failed++; console.log('devo email failed', b.key, String(e).slice(0, 200)); }
  }
  return { sent, failed, skipped, merged, total: blobs.length };
}

// which devotional this inbox is signed up for (Ken, 1 Jan: the menu tells a signed-in person; null = not signed up)
export async function statusOf(email) {
  const s = store(); let r = await s.get(idFor(email), { type: 'json' });
  if (!r || r.unsub) { const lo = await s.get(legacyIdFor(email), { type: 'json' }); if (lo && !lo.unsub) r = lo; }
  return r && !r.unsub && r.by === 'Email' ? { freq: r.freq, confirmed: r.confirmed !== false } : null;
}
