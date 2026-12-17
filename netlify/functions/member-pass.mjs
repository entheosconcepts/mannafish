// Ken, 16 Dec: signed-in members get through the soft-launch gate. The page sends the account's sign-in token; we ask Supabase whether it is real,
// then give this device a signed 30-day "member" cookie (signed with MF_PREVIEW_KEY, so nobody can make one by hand).
// Optional MF_MEMBERS = comma list of emails; when set, only those addresses get a pass. Not set = any confirmed account.
import { createHmac } from 'node:crypto';
import { getStore } from '@netlify/blobs';
import { sendMail, hasMail, FROM } from './lib/mail.mjs';
const SB_URL = 'https://oblttpxqjvaglwfdszdg.supabase.co', SB_KEY = 'sb_publishable_Nl4EDkBHlrnEqFVcL_oGvQ_J-X-t3Wc';
const J = (o, st = 200, h = {}) => Response.json(o, { status: st, headers: { 'cache-control': 'no-store', ...h } });
export default async (req) => {
  if (req.method !== 'POST') return J({ error: 'post' }, 405);
  const key = process.env.MF_PREVIEW_KEY || '';
  if (!key) return J({ error: 'closed' }, 403);
  const tok = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '').trim();
  if (!tok || tok.length > 4000) return J({ error: 'sign in first' }, 401);
  let u = null;
  try { const r = await fetch(SB_URL + '/auth/v1/user', { headers: { apikey: SB_KEY, authorization: 'Bearer ' + tok } }); if (r.ok) u = await r.json(); } catch (e) { return J({ error: 'try again' }, 502); }
  const email = String((u && u.email) || '').toLowerCase();
  if (!email || !(u.email_confirmed_at || u.confirmed_at)) return J({ error: 'not a member' }, 401);
  const list = (process.env.MF_MEMBERS || '').toLowerCase().split(/[,\s;]+/).filter(Boolean);
  if (list.length && !list.includes(email)) return J({ error: 'not on the member list' }, 403);
  /* Ken, 17 Dec: "I need an email when somebody signs up for an account." The first time an account asks for a pass we tell MannaFish (MF_FEEDBACK_TO, else the site's own address).
     Accounts made more than 3 days ago are only noted, so the old ones do not flood the inbox. One note per account (kept in Netlify Blobs, mannafish-newaccounts). */
  try {
    const st = getStore({ name: 'mannafish-newaccounts', consistency: 'strong' }), id = String(u.id || email).replace(/[^\w-]/g, '').slice(0, 60);
    if (id && !(await st.get(id))) {
      const made = Date.parse(u.created_at || '') || 0, fresh = made && Date.now() - made < 3 * 864e5;
      await st.set(id, JSON.stringify({ at: new Date().toISOString(), made: u.created_at || '', noted: !!fresh }));
      if (fresh && hasMail()) {
        const total = (await st.list()).blobs.length;
        await sendMail({ to: process.env.MF_FEEDBACK_TO || process.env.MF_STORIES_TO || FROM.email, name: 'MannaFish', subject: 'New MannaFish account: ' + email,
          text: 'Someone just made a free MannaFish account.\n\n' + email + '\nAccounts counted since this note started: ' + total + '\n', tag: 'new-account' });
      }
    }
  } catch (e) { console.log('new-account note failed', String(e).slice(0, 160)); }
  const exp = Date.now() + 30 * 864e5, sig = createHmac('sha256', key).update('member|' + exp).digest('hex');
  return J({ ok: true }, 200, { 'set-cookie': `mf-member=${exp}.${sig}; Path=/; Max-Age=2592000; Secure; HttpOnly; SameSite=Lax` });
};
export const config = { path: '/api/member-pass' };
