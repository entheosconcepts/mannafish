// A person's devotional history (Ken, 20 Dec: "the history of my devotionals and the day they were received... never send the user a duplicate").
// One list per inbox, kept in Netlify Blobs (store mannafish-devo, key hist/<hash of the canonical email>): [{k: fish key, d: 'YYYY-MM-DD' where they are, via: 'email', w: 'daily'|'welcome'|'sabbath'}], newest last.
// It is written only when a send really went out, and read before the next one so the same fish is never sent twice to the same person.
import { createHash } from 'node:crypto';
import { getStore } from '@netlify/blobs';
import { canon } from './devo.mjs';

const store = () => getStore({ name: 'mannafish-devo', consistency: 'strong' });
export const histKey = (email) => 'hist/' + createHash('sha256').update(canon(email)).digest('hex').slice(0, 40);
export async function historyOf(email) { try { return (await store().get(histKey(email), { type: 'json' })) || []; } catch (e) { return []; } }
export const seenSet = (list) => new Set((list || []).map((x) => x.k));
// add what was sent; the same fish is never added twice (a second send of the same fish on the same day is not a new entry)
export async function addHistory(email, items) {
  const list = await historyOf(email), have = seenSet(list);
  for (const it of items) { if (!it || !it.k || have.has(it.k)) continue; list.push({ k: it.k, d: it.d, via: it.via || 'email', w: it.w || 'daily' }); have.add(it.k); }
  await store().setJSON(histKey(email), list.slice(-1500));
  return list;
}
