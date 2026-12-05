// Once a day (and only when something looks unusual) emails Ken who is using a lot, so he can freeze them on /admin/usage/.
// Sends nothing on a quiet day. MF_WATCH_MAX (default 150 uses a day by one visitor) sets "unusual"; MF_WATCH_TO overrides the address.
import { summary } from './usage.mjs';
import { sendMail, hasMail } from './lib/mail.mjs';
export default async () => {
  if (!hasMail() || process.env.MF_SEND_OFF) return;
  const r = await summary(), odd = r.visitors.filter((v) => v.unusual && !r.frozen.includes(v.ip));
  if (!odd.length) return;
  const to = process.env.MF_WATCH_TO || process.env.MF_FEEDBACK_TO || process.env.MF_FROM_EMAIL || '2fish@manna-fish.com';
  const lines = odd.map((v) => `${v.ip}: ${v.total} uses (${Object.entries(v.by).map(([k, n]) => k + ' ' + n).join(', ')})`);
  const text = `Some visitors are using a lot today (${r.day}). Over ${r.threshold} uses counts as unusual.\n\n${lines.join('\n')}\n\nTo stop one, open /admin/usage/ and press Freeze. A visitor here is a web address, not a named account.`;
  await sendMail({ to, name: 'MannaFish', tag: 'usage-watch', subject: '⚠ Unusual use on MannaFish today', text, html: '<pre style="font:14px/1.5 system-ui,sans-serif;white-space:pre-wrap">' + text.replace(/[<>&]/g, '') + '</pre>' });
};
export const config = { schedule: '0 22 * * *' };
