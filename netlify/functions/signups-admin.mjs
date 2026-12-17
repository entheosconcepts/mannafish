// Ken, 17 Dec: who has signed up for an account, kept quietly. GET /api/signups-admin?k=<MF_ADMIN_KEY or PROOF_KEY> -> {total, accounts (newest first), problems}.
// Written by member-pass.mjs (store mannafish-newaccounts). Read only.
import { getStore } from '@netlify/blobs';
export default async (req) => {
  const k = new URL(req.url).searchParams.get('k') || '', key = process.env.MF_ADMIN_KEY || process.env.PROOF_KEY || '';
  if (!key || k.length !== key.length || ![...k].every((c, i) => c === key[i])) return Response.json({ error: 'no' }, { status: 403, headers: { 'cache-control': 'no-store' } });
  const st = getStore({ name: 'mannafish-newaccounts', consistency: 'strong' }), accounts = [];
  for (const b of (await st.list()).blobs) { if (b.key === '_problems') continue; const r = await st.get(b.key, { type: 'json' }); if (r) accounts.push(r); }
  accounts.sort((a, b) => String(b.first).localeCompare(String(a.first)));
  const problems = (await st.get('_problems', { type: 'json' })) || [];
  return Response.json({ total: accounts.length, accounts, problems }, { headers: { 'cache-control': 'no-store' } });
};
export const config = { path: '/api/signups-admin' };
