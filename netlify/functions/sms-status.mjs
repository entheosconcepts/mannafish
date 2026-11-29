// How the texting pilot stands (Ken, 29 Nov: "check how many people signed up ... always able to turn it off").
//   GET /api/sms-status?k=<MF_ADMIN_KEY>  (or the key in an x-mf-key header)
//   -> {on, off, twilio, cap, pilot, counts: {total, waiting, asked, active, daily, weekly, stopped}, estimate}
// The cap and the kill switch are Netlify settings: MF_SMS_MAX (a number), MF_SMS_OFF=1, MF_SMS_ONLY (a list of numbers).
import { hasSms, smsOff, pilotList, mediaOn } from './lib/sms.mjs';
import { smsCounts, smsMax } from './lib/devotext.mjs';
const KEY = () => process.env.MF_ADMIN_KEY || process.env.PROOF_KEY || '';
export default async (req) => {
  const k = new URL(req.url).searchParams.get('k') || req.headers.get('x-mf-key') || '';
  if (!KEY() || k !== KEY()) return Response.json({ error: 'no' }, { status: 403 });
  const c = await smsCounts();
  // rough cost: about 56 text parts a month for a daily person (13 a week), about 5 for a weekly person, at about 1.25 cents a part, plus the number
  const month = mediaOn() ? Math.round((c.daily * 26 + c.weekly * 4.3) * 2.5) / 100 : Math.round((c.daily * 56 + c.weekly * 5) * 1.25) / 100;   // with pictures: about 2.5 cents a picture message
  return Response.json({ off: smsOff(), twilio: !!process.env.TWILIO_ACCOUNT_SID, sending: hasSms(), pictures: mediaOn(), cap: smsMax() || null, pilot: pilotList().length || null, counts: c, estimateMonthUsd: month }, { headers: { 'cache-control': 'no-store' } });
};
export const config = { path: '/api/sms-status' };
