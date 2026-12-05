// Every hour: looks at today's use of the costly features. A visitor who reaches MF_WATCH_MAX (default 150) uses gets ONE email to Ken.
// A visitor who reaches MF_AUTOFREEZE (default 500, far above any real reader) is frozen automatically and Ken is told; he can unfreeze on /admin/usage/.
// Frozen only means the limited features answer "please wait" for that address; reading the Bible and the pages is not touched.
// MF_WATCH_TO overrides who is emailed. Quiet hours send nothing.
import { getStore } from '@netlify/blobs';
import { summary } from './usage.mjs';
import { sendMail, hasMail } from './lib/mail.mjs';
export default async () => {
  const r = await summary(), auto = Number(process.env.MF_AUTOFREEZE) || 500, seen = getStore('mannafish-alerts'), fz = getStore('mannafish-frozen');
  const news = [];
  for (const v of r.visitors) {
    if (!v.unusual || r.frozen.includes(v.ip)) continue;
    const k = r.day + '/' + v.ip, stop = v.total >= auto;
    if (stop) await fz.set(v.ip, 'auto ' + new Date().toISOString());
    else if (await seen.get(k)) continue;
    await seen.set(k, '1');
    news.push(`${v.ip}: ${v.total} uses (${Object.entries(v.by).map(([x, n]) => x + ' ' + n).join(', ')})${stop ? ' FROZEN AUTOMATICALLY' : ''}`);
  }
  if (!news.length || !hasMail() || process.env.MF_SEND_OFF) return;
  const to = process.env.MF_WATCH_TO || process.env.MF_FEEDBACK_TO || process.env.MF_FROM_EMAIL || '2fish@manna-fish.com';
  const text = `Unusual use on MannaFish today (${r.day}).\n\n${news.join('\n')}\n\nOpen /admin/usage/ to freeze or unfreeze. A visitor here is a web address, not a named account, and shared wifi shares one address.`;
  await sendMail({ to, name: 'MannaFish', tag: 'usage-watch', subject: '⚠ Unusual use on MannaFish', text, html: '<pre style="font:14px/1.5 system-ui,sans-serif;white-space:pre-wrap">' + text.replace(/[<>&]/g, '') + '</pre>' });
};
export const config = { schedule: '10 * * * *' };
