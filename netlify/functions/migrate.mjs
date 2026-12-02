// Copies the saved lists from the test site to manna-fish.com (Ken, 1 Dec: before opening to the public, nobody should have to sign up again).
// Admin only (the x-mf-key password; the SAME MF_ADMIN_KEY must be set on both Netlify sites).
//   GET  /api/migrate?store=mannafish-devo&offset=0   (on the SOURCE site)  -> {items:[{key,v}], next|null}
//   POST /api/migrate {from:'https://yadamannafishtest.netlify.app', stores:[...], apply:false}   (on the NEW site, manna-fish.com)
//        apply:false is a dry run (counts only). apply:true writes what is missing. Nothing already on the new site is overwritten,
//        except that an unsubscribe on the old site is carried over (a person who opted out stays opted out).
// Not copied: caches (voice clips, limits, explanations), phone push sign-ups (tied to the old web address), uploaded media.
import { getStore } from '@netlify/blobs';
import { adminOk } from './lib/limit.mjs';
const STORES = ['mannafish-devo', 'mannafish-forms', 'mannafish-orders', 'mannafish-stations', 'mannafish-favorites', 'mannafish-shares', 'mannafish-flags',
  'mannafish-notes', 'mannafish-edit', 'mannafish-feedback', 'mannafish-madefish', 'mannafish-ponds', 'mannafish-prayers', 'mannafish-qr', 'mannafish-stories',
  'mannafish-printadjust', 'mannafish-printbatch', 'mannafish-proof', 'mannafish-sponsordraft', 'mannafish-basket', 'mannafish-fishlines', 'mannafish-fishrule', 'mannafish-ride', 'mannafish-voice'];
const FROM_OK = /^https:\/\/(yadamannafishtest\.netlify\.app|(www\.)?manna-fish\.com)$/;
const PAGE = 400, NS = { 'cache-control': 'no-store' };
const bad = (m, s) => Response.json({ error: m }, { status: s, headers: NS });
export default async (req) => {
  if (!adminOk(req)) return bad('Admin password needed', 401);
  const u = new URL(req.url);
  if (req.method === 'GET') {
    const name = u.searchParams.get('store') || ''; if (!STORES.includes(name)) return bad('Unknown store', 400);
    const off = Math.max(0, +u.searchParams.get('offset') || 0), s = getStore({ name, consistency: 'strong' });
    const keys = (await s.list({})).blobs.map((b) => b.key).sort(), slice = keys.slice(off, off + PAGE), items = [];
    for (const key of slice) { const v = await s.get(key, { type: 'text' }); if (v != null) items.push({ key, v }); }
    return Response.json({ items, total: keys.length, next: off + PAGE < keys.length ? off + PAGE : null }, { headers: NS });
  }
  if (req.method !== 'POST') return bad('GET or POST', 405);
  let b; try { b = await req.json(); } catch (e) { return bad('Bad request', 400); }
  const from = String(b.from || '').replace(/\/$/, ''); if (!FROM_OK.test(from)) return bad('That source address is not allowed', 400);
  if (from === u.origin) return bad('That is this site. Run this on the site you are copying TO.', 400);
  const names = (Array.isArray(b.stores) && b.stores.length ? b.stores : STORES).filter((x) => STORES.includes(x)), apply = b.apply === true, key = req.headers.get('x-mf-key');
  const report = {};
  for (const name of names) {
    const s = getStore({ name, consistency: 'strong' }), r = report[name] = { seen: 0, added: 0, kept: 0, optedOut: 0 };
    for (let off = 0; off != null;) {
      const res = await fetch(`${from}/api/migrate?store=${name}&offset=${off}`, { headers: { 'x-mf-key': key } });
      if (!res.ok) { r.error = 'source answered ' + res.status; break; }
      const j = await res.json();
      for (const it of j.items) {
        r.seen++; const have = await s.get(it.key, { type: 'text' });
        if (have == null) { if (apply) await s.set(it.key, it.v); r.added++; continue; }
        r.kept++;
        if (name === 'mannafish-devo' && it.key.startsWith('sub/')) {   // a person who unsubscribed on the old site stays unsubscribed
          try { const a = JSON.parse(it.v), c = JSON.parse(have); if (a.unsub && !c.unsub) { r.optedOut++; if (apply) await s.setJSON(it.key, { ...c, unsub: true, unsubAt: a.unsubAt || new Date().toISOString() }); } } catch (e) { /* leave it */ }
        }
      }
      off = j.next;
    }
  }
  return Response.json({ dryRun: !apply, from, report }, { headers: NS });
};
export const config = { path: '/api/migrate' };
