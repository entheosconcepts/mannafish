// Ken, 24 Dec: the 364 daily words, a check mark next to any that should be swapped, and suggestions of other words. Kept on the server.
// Who may use it: Ken (admin password, or his owner account) and reviewers he names: setting MF_REVIEWER_EMAILS (comma list), else gabriel@entheosconcepts.com.
// A reviewer signs in the normal way (email + password); the address comes from Supabase and must be confirmed. A reviewer only ever reaches this one list.
//   GET  /api/word-swaps                       -> {who, owner, marks:{word:1} (this person's), others:{who:{word:1}} (owner only), suggestions:[{word,ref,text,by,at}]}
//   POST /api/word-swaps {word, on}            -> same as GET (this person's tick)
//   POST /api/word-swaps {suggest:{word,ref,text}} -> same (adds a word to consider)
//   POST /api/word-swaps {dropSuggest:n}       -> same (owner only)
import { getStore } from '@netlify/blobs';
const SB_URL = 'https://oblttpxqjvaglwfdszdg.supabase.co', SB_KEY = 'sb_publishable_Nl4EDkBHlrnEqFVcL_oGvQ_J-X-t3Wc';
const okOrigin = (o) => !o || /^https:\/\/([a-z0-9-]+\.)?manna-fish\.com$|^https:\/\/([a-z0-9-]+--)?yadamannafishtest\.netlify\.app$|^http:\/\/localhost(:\d+)?$/.test(o);
const J = (o, st = 200) => Response.json(o, { status: st, headers: { 'cache-control': 'no-store' } });
const KEY = () => process.env.MF_ADMIN_KEY || process.env.PROOF_KEY || '';
const list = (v, d) => (v || d).split(',').map((x) => x.trim().toLowerCase()).filter(Boolean);
const same = (a, b) => { if (!a || !b || a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; };
const clean = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u001f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
async function who(req) {   // -> {id, owner} or null
  if (same(req.headers.get('x-mf-key') || '', KEY())) return { id: 'ken', owner: true };
  const tok = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '').trim(); if (!tok || tok.length > 4000) return null;
  let u = null; try { const r = await fetch(SB_URL + '/auth/v1/user', { headers: { apikey: SB_KEY, authorization: 'Bearer ' + tok } }); if (r.ok) u = await r.json(); } catch (e) { return null; }
  const email = String((u && u.email) || '').toLowerCase(); if (!email || !(u.email_confirmed_at || u.confirmed_at)) return null;
  if (list(process.env.MF_ADMIN_EMAILS, 'ken@entheosconcepts.com').includes(email)) return { id: 'ken', owner: true };
  if (list(process.env.MF_REVIEWER_EMAILS, 'gabriel@entheosconcepts.com').includes(email)) return { id: email.split('@')[0].replace(/[^a-z0-9._-]/g, ''), owner: false };
  return null;
}
export default async (req) => {
  if (!okOrigin(req.headers.get('origin'))) return J({ error: 'Not allowed' }, 403);
  const me = await who(req); if (!me) return J({ error: 'Not allowed' }, 403);
  const s = getStore({ name: 'mannafish-wordswaps', consistency: 'strong' });
  const mk = (id) => (id === 'ken' ? 'marks' : 'marks-' + id);
  if (req.method === 'POST') {
    let b; try { b = await req.json(); } catch (e) { return J({ error: 'Bad request' }, 400); }
    if (b.suggest) {
      const w = clean(b.suggest.word, 40), t = clean(b.suggest.text, 400); if (!w || !t) return J({ error: 'A word and a verse are needed.' }, 400);
      const sg = (await s.get('suggestions', { type: 'json' })) || []; if (sg.length >= 300) return J({ error: 'Too many suggestions.' }, 400);
      sg.push({ word: w, ref: clean(b.suggest.ref, 60), text: t, by: me.id, at: Date.now() }); await s.setJSON('suggestions', sg);
    } else if (b.dropSuggest != null) {
      if (!me.owner) return J({ error: 'Not allowed' }, 403);
      const sg = (await s.get('suggestions', { type: 'json' })) || []; sg.splice(+b.dropSuggest, 1); await s.setJSON('suggestions', sg);
    } else {
      const w = clean(b.word, 40).replace(/[^\w' -]/g, ''); if (!w) return J({ error: 'No word' }, 400);
      const m = (await s.get(mk(me.id), { type: 'json' })) || {}; if (b.on) m[w] = 1; else delete m[w]; await s.setJSON(mk(me.id), m);
    }
  } else if (req.method !== 'GET') return J({ error: 'GET or POST' }, 405);
  const out = { who: me.id, owner: me.owner, marks: (await s.get(mk(me.id), { type: 'json' })) || {}, suggestions: (await s.get('suggestions', { type: 'json' })) || [] };
  if (me.owner) { out.others = {}; for (const r of list(process.env.MF_REVIEWER_EMAILS, 'gabriel@entheosconcepts.com')) { const id = r.split('@')[0].replace(/[^a-z0-9._-]/g, ''); out.others[id] = (await s.get(mk(id), { type: 'json' })) || {}; } }
  return J(out);
};
export const config = { path: '/api/word-swaps' };
