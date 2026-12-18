// Ken, 18 Dec: Overcomer's Blend (Jehovah Java), his Spirit-inspired quotes, editable by Ken only.
//   GET  /api/overcomer                 -> {quotes:[{id,text}]|null}   null = never edited, the app keeps its built-in list
//   Admin only (header x-mf-key = MF_ADMIN_KEY, else PROOF_KEY):
//   GET  /api/overcomer?admin=1         -> {admin:true}
//   POST /api/overcomer {action:'seed', texts:[...]}   first time only: saves the built-in list so it can be edited
//   POST /api/overcomer {action:'add', text} | {action:'edit', id, text} | {action:'delete', id}   -> {quotes}
// Stored in Netlify Blobs (mannafish-overcomer, key list). Everyone reads it; only the key can change it.
import { getStore } from '@netlify/blobs';
const okOrigin = (o) => !o || /^https:\/\/([a-z0-9-]+\.)?manna-fish\.com$|^https:\/\/([a-z0-9-]+--)?yadamannafishtest\.netlify\.app$|^http:\/\/localhost(:\d+)?$/.test(o);
const J = (o, st = 200) => Response.json(o, { status: st, headers: { 'cache-control': 'no-store' } });
const KEY = () => process.env.MF_ADMIN_KEY || process.env.PROOF_KEY || '';
const same = (a, b) => { if (!a || !b || a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; };
const clean = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').replace(/[ \t]+/g, ' ').trim().slice(0, n);
const rid = () => Array.from(crypto.getRandomValues(new Uint8Array(6)), (b) => b.toString(16).padStart(2, '0')).join('');
export default async (req) => {
  if (!okOrigin(req.headers.get('origin'))) return J({ error: 'no' }, 403);
  const st = getStore({ name: 'mannafish-overcomer', consistency: 'strong' }), url = new URL(req.url);
  const isAdmin = same(req.headers.get('x-mf-key') || '', KEY());
  if (req.method === 'GET') {
    if (url.searchParams.get('admin')) return isAdmin ? J({ admin: true }) : J({ admin: false }, 403);
    return J({ quotes: (await st.get('list', { type: 'json' })) || null });
  }
  if (req.method !== 'POST') return J({ error: 'get or post' }, 405);
  if (!isAdmin) return J({ error: 'Only Ken can change this list.' }, 403);
  let b; try { b = await req.json(); } catch (e) { return J({ error: 'bad request' }, 400); }
  let list = await st.get('list', { type: 'json' });
  if (b.action === 'seed') {
    if (list) return J({ quotes: list });
    list = (Array.isArray(b.texts) ? b.texts : []).map((t) => clean(t, 600)).filter(Boolean).slice(0, 1000).map((text) => ({ id: rid(), text }));
    await st.setJSON('list', list); return J({ quotes: list });
  }
  if (!list) return J({ error: 'seed first' }, 409);
  if (b.action === 'add') { const text = clean(b.text, 600); if (!text) return J({ error: 'Write the quote first.' }, 400); list.unshift({ id: rid(), text }); }
  else if (b.action === 'edit') { const text = clean(b.text, 600), q = list.find((x) => x.id === b.id); if (!q || !text) return J({ error: 'not found' }, 404); q.text = text; }
  else if (b.action === 'delete') { const n = list.length; list = list.filter((x) => x.id !== b.id); if (list.length === n) return J({ error: 'not found' }, 404); }
  else return J({ error: 'unknown action' }, 400);
  await st.setJSON('list', list); return J({ quotes: list });
};
export const config = { path: '/api/overcomer' };
