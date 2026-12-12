// "This voice is in high demand" (Ken, 12 Dec): when the Listen voice stops because its limit or money ran out, the pop-up lets a reader ask
// sponsors to support it. Nothing personal is kept: only a count for the day and which part they were listening to.
//   POST /api/voice-ask {part}   -> {ok:true}   (one count per visitor per day; emails MannaFish at the 1st ask of a day and at 10, 50, 100, 250, 500, 1000)
//   GET  /api/voice-ask  (header x-mf-key) -> the last 14 days {day:{n,parts}}
import { getStore } from '@netlify/blobs';
import { limited, adminOk } from './lib/limit.mjs';
import { sendMail, hasMail, FROM } from './lib/mail.mjs';

const PARTS = ['bible', 'explain', 'apply', 'voices', 'translator', 'other'];
const TO = () => process.env.MF_BASKET_TO || process.env.MF_STORIES_TO || process.env.MF_PROOF_TO || FROM.email;
const MARKS = [1, 10, 50, 100, 250, 500, 1000];
const day = (d = new Date()) => d.toISOString().slice(0, 10);

export default async (req, context) => {
  const store = getStore('mannafish-voiceask');
  if (req.method === 'GET') {
    if (!adminOk(req)) return Response.json({ error: 'Admin password needed' }, { status: 401 });
    const out = {};
    for (let i = 0; i < 14; i++) { const k = day(new Date(Date.now() - i * 864e5)); const v = await store.get(k, { type: 'json' }).catch(() => null); if (v) out[k] = v; }
    return Response.json(out, { headers: { 'cache-control': 'no-store' } });
  }
  if (req.method !== 'POST') return Response.json({ error: 'Not allowed' }, { status: 405 });
  let b = {}; try { b = await req.json(); } catch (e) { /* none */ }
  const part = PARTS.includes(b.part) ? b.part : 'other';
  if (await limited(context && context.ip, 'vask', 1, 'day')) return Response.json({ ok: true });   // already counted today
  const k = day();
  let v = await store.get(k, { type: 'json' }).catch(() => null); v = v || { n: 0, parts: {} };
  v.n += 1; v.parts[part] = (v.parts[part] || 0) + 1;
  await store.setJSON(k, v).catch(() => {});
  if (MARKS.includes(v.n) && hasMail()) {
    const list = Object.keys(v.parts).map((p) => `${p}: ${v.parts[p]}`).join(', ');
    await sendMail({ to: TO(), name: 'MannaFish', tag: 'voice-ask',
      subject: `🔊 ${v.n} ${v.n === 1 ? 'person' : 'people'} asked sponsors to support Listen today`,
      text: `The Listen voice is in high demand. ${v.n} ${v.n === 1 ? 'person has' : 'people have'} tapped "Ask sponsors" today (${day()}).\nBy part: ${list}.\nNo names or details are kept.\nYou will get another note at 10, 50, 100, 250, 500 and 1000 asks in a day.`,
      html: `<p>The Listen voice is in high demand. <b>${v.n}</b> ${v.n === 1 ? 'person has' : 'people have'} tapped "Ask sponsors" today (${day()}).</p><p>By part: ${list}.</p><p>No names or details are kept. You will get another note at 10, 50, 100, 250, 500 and 1000 asks in a day.</p>` }).catch(() => {});
  }
  return Response.json({ ok: true });
};
export const config = { path: '/api/voice-ask' };
