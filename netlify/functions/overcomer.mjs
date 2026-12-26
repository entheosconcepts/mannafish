// Ken, 18 Dec: Overcomer's Blend (Jehovah Java), his Spirit-inspired quotes. 26 Dec: the same for the Prayers and Scriptures blends, and Gabriel may edit too.
//   GET  /api/overcomer[?kind=t|r|s]     -> {quotes:[{id,text,ref?}]|null}   null = never edited, the app keeps its built-in list (t = quotes, r = prayers, s = scriptures)
//   GET  /api/overcomer?all=1            -> {all:{t,r,s}}                    for the "Download updates" button and offline copy
//   Editors only: Ken (header x-mf-key = MF_ADMIN_KEY, else PROOF_KEY, or his signed-in owner account in MF_ADMIN_EMAILS) and the people in MF_REVIEWER_EMAILS (default gabriel@entheosconcepts.com),
//   who sign in with a confirmed email (Authorization: Bearer <Supabase token>):
//   GET  /api/overcomer?admin=1          -> {admin:true}
//   POST /api/overcomer {kind, action:'seed', items:[{text,ref}]}   first time only: saves the built-in list so it can be edited
//   POST /api/overcomer {kind, action:'add', text, ref} | {kind, action:'edit', id, text, ref} | {kind, action:'delete', id}   -> {quotes}
// Stored in Netlify Blobs (mannafish-overcomer; key list = quotes, list-r, list-s). Everyone reads it; only editors can change it.
import { getStore } from '@netlify/blobs';
const SB_URL = 'https://oblttpxqjvaglwfdszdg.supabase.co', SB_KEY = 'sb_publishable_Nl4EDkBHlrnEqFVcL_oGvQ_J-X-t3Wc';
const okOrigin = (o) => !o || /^https:\/\/([a-z0-9-]+\.)?manna-fish\.com$|^https:\/\/([a-z0-9-]+--)?yadamannafishtest\.netlify\.app$|^http:\/\/localhost(:\d+)?$/.test(o);
const J = (o, st = 200) => Response.json(o, { status: st, headers: { 'cache-control': 'no-store' } });
const KEY = () => process.env.MF_ADMIN_KEY || process.env.PROOF_KEY || '';
const list = (v, d) => (v || d).split(',').map((x) => x.trim().toLowerCase()).filter(Boolean);
const same = (a, b) => { if (!a || !b || a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; };
const clean = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').replace(/[ \t]+/g, ' ').trim().slice(0, n);
const rid = () => Array.from(crypto.getRandomValues(new Uint8Array(6)), (b) => b.toString(16).padStart(2, '0')).join('');
const KEYS = { t: 'list', r: 'list-r', s: 'list-s' };
async function isEditor(req) {
  if (same(req.headers.get('x-mf-key') || '', KEY())) return true;
  const tok = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '').trim(); if (!tok || tok.length > 4000) return false;
  let u = null; try { const r = await fetch(SB_URL + '/auth/v1/user', { headers: { apikey: SB_KEY, authorization: 'Bearer ' + tok } }); if (r.ok) u = await r.json(); } catch (e) { return false; }
  const email = String((u && u.email) || '').toLowerCase(); if (!email || !(u.email_confirmed_at || u.confirmed_at)) return false;
  return list(process.env.MF_ADMIN_EMAILS, 'ken@entheosconcepts.com').includes(email) || list(process.env.MF_REVIEWER_EMAILS, 'gabriel@entheosconcepts.com').includes(email);
}
const item = (k, x) => { const o = { id: x.id || rid(), text: clean(x.text, 600) }; if (k === 's') o.ref = clean(x.ref, 60); return o; };
export default async (req) => {
  if (!okOrigin(req.headers.get('origin'))) return J({ error: 'no' }, 403);
  const st = getStore({ name: 'mannafish-overcomer', consistency: 'strong' }), url = new URL(req.url);
  if (req.method === 'GET') {
    if (url.searchParams.get('admin')) return (await isEditor(req)) ? J({ admin: true }) : J({ admin: false }, 403);
    if (url.searchParams.get('all')) { const all = {}; for (const k of Object.keys(KEYS)) all[k] = (await st.get(KEYS[k], { type: 'json' })) || null; return J({ all }); }
    const k = KEYS[url.searchParams.get('kind') || 't'] ? url.searchParams.get('kind') || 't' : 't';
    return J({ quotes: (await st.get(KEYS[k], { type: 'json' })) || null });
  }
  if (req.method !== 'POST') return J({ error: 'get or post' }, 405);
  if (!(await isEditor(req))) return J({ error: 'Only the editors can change this list.' }, 403);
  let b; try { b = await req.json(); } catch (e) { return J({ error: 'bad request' }, 400); }
  const k = KEYS[b.kind || 't'] ? b.kind || 't' : 't', key = KEYS[k];
  let items = await st.get(key, { type: 'json' });
  if (b.action === 'seed') {
    if (items) return J({ quotes: items });
    const src = Array.isArray(b.items) ? b.items : (Array.isArray(b.texts) ? b.texts.map((t) => ({ text: t })) : []);
    items = src.map((x) => item(k, x)).filter((x) => x.text).slice(0, 1000);
    await st.setJSON(key, items); return J({ quotes: items });
  }
  if (!items) return J({ error: 'seed first' }, 409);
  if (b.action === 'add') { const o = item(k, b); if (!o.text) return J({ error: 'Write it first.' }, 400); o.id = rid(); items.unshift(o); }
  else if (b.action === 'edit') { const t = clean(b.text, 600), q = items.find((x) => x.id === b.id); if (!q || !t) return J({ error: 'not found' }, 404); q.text = t; if (k === 's') q.ref = clean(b.ref, 60); }
  else if (b.action === 'delete') { const n = items.length; items = items.filter((x) => x.id !== b.id); if (items.length === n) return J({ error: 'not found' }, 404); }
  else return J({ error: 'unknown action' }, 400);
  await st.setJSON(key, items); return J({ quotes: items });
};
export const config = { path: '/api/overcomer' };
