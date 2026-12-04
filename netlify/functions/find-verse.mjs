// "Find a verse by what you remember" (Ken, 4 Dec: "search all translations ... so if it is not an exact phrase or word, it will at least know intuitively
// what the user is searching for ... Hezekiah ... gave no return for the benefit that he received").
//   POST /api/find-verse {q: 'Hezekiah did not repay the kindness shown him'}  ->  {results:[{b,c,v,ref,text,how}], ai}
// Step 1 (free, every time): the King James text is scored word by word: little words are ignored, endings are folded together (gave, give, giving),
//   and rare words count most ("benefit" matters more than "he"). Step 2 (only when step 1 is not sure, and a key is set): a short AI helper
//   suggests the verses it believes the person means, whatever translation the words came from. Every suggestion is CHECKED against the real KJV
//   text and shown with that text, so the helper cannot make up a verse. Nothing the person types is stored.
import K from './lib/kjv.json';
import { parseRef } from './lib/kjvlib.mjs';
import { limited } from './lib/limit.mjs';
import { MODEL } from './lib/tr.mjs';

const okOrigin = (o) => /^https:\/\/([a-z0-9-]+\.)?manna-fish\.com$|^https:\/\/([a-z0-9-]+--)?yadamannafishtest\.netlify\.app$|^http:\/\/localhost(:\d+)?$/.test(o || '');
const STOP = new Set('a an and are as at be but by did do does for from had has have he her him his i if in into is it its me my no not of on or our she so than that the their them then there these they this those to us was we were what when where which who whom why will with would you your said saith unto thee thou thy ye shall also very about got get gets one'.split(' '));
const stem = (w) => w.replace(/(ing|eth|est|ed|es|s|th|d)$/, '').replace(/(.)\1$/, '$1');
const words = (t) => String(t || '').toLowerCase().replace(/[^a-z' ]+/g, ' ').split(/\s+/).filter(Boolean).map((w) => w.replace(/^'+|'+$/g, '')).filter(Boolean);
let IDX = null;
function index() {
  if (IDX) return IDX;
  const verses = [], df = new Map();
  K.forEach((b, bi) => b.c.forEach((ch, ci) => ch.forEach((t, vi) => {
    if (!t) return; const set = new Set(words(t).filter((w) => !STOP.has(w)).map(stem)); set.forEach((s) => df.set(s, (df.get(s) || 0) + 1));
    verses.push({ b: bi, c: ci + 1, v: vi + 1, set, len: set.size });
  })));
  IDX = { verses, df, n: verses.length }; return IDX;
}
function local(q) {
  const { verses, df, n } = index(), qs = [...new Set(words(q).filter((w) => !STOP.has(w)).map(stem))].filter((s) => s.length > 1);
  if (!qs.length) return { list: [], best: 0 };
  const idf = (s) => Math.pow(Math.log(1 + n / ((df.get(s) || 0) + 0.5)), 2), total = qs.reduce((t, s) => t + (df.has(s) ? idf(s) : idf(s) * 0.4), 0), out = [];
  for (const x of verses) {
    let hit = 0, got = 0; for (const s of qs) if (x.set.has(s)) { hit += idf(s); got++; }
    if (!got || (qs.length >= 3 && got < 2)) continue;
    out.push({ x, score: hit / total, tie: -x.len });
  }
  out.sort((a, b) => b.score - a.score || b.tie - a.tie);
  return { list: out.slice(0, 6), best: out.length ? out[0].score : 0 };
}
const verse = (b, c, v) => (K[b] && K[b].c[c - 1] && K[b].c[c - 1][v - 1]) || '';
const item = (b, c, v, how) => ({ b, c, v, ref: `${K[b].n} ${c}:${v}`, text: verse(b, c, v), how });
export default async (req, context) => {
  if (req.method !== 'POST') return Response.json({ error: 'POST only' }, { status: 405 });
  if (!okOrigin(req.headers.get('origin'))) return Response.json({ error: 'Not allowed' }, { status: 403 });
  let body; try { body = await req.json(); } catch (e) { return Response.json({ error: 'Bad request' }, { status: 400 }); }
  const q = String((body && body.q) || '').replace(/\s+/g, ' ').trim().slice(0, 240);
  if (q.length < 6) return Response.json({ results: [], ai: false });
  if (await limited(context && context.ip, 'find', 40)) return Response.json({ error: 'busy' }, { status: 429 });
  const { list, best } = local(q), results = list.map((o) => item(o.x.b, o.x.c, o.x.v, 'words')), seen = new Set(results.map((r) => r.ref));
  let ai = false; const key = process.env.OPENAI_TRANSLATE_KEY || process.env.OPENAI_API_KEY;
  if (key && best < 0.8 && !(await limited('all', 'find-ai', Number(process.env.MF_FIND_AI_PER_DAY) || 1500, 'day'))) {
    try {
      const r = await fetch('https://api.openai.com/v1/chat/completions', { method: 'POST', headers: { authorization: 'Bearer ' + key, 'content-type': 'application/json' },
        body: JSON.stringify({ model: MODEL, temperature: 0, max_tokens: 200, response_format: { type: 'json_object' }, messages: [
          { role: 'system', content: 'You help a reader find a Bible verse they half remember. The reader may recall the wording of any English translation, or only the meaning. Reply ONLY with JSON: {"refs": ["Book chapter:verse", ...]} with at most 5 verse references you are confident exist and fit what they describe, most likely first. Use standard book names such as "2 Chronicles 32:25". If you are not confident, return {"refs": []}. Never invent a reference.' },
          { role: 'user', content: q }] }) });
      if (r.ok) { ai = true; const j = JSON.parse(((await r.json()).choices || [{}])[0].message.content || '{}');
        for (const ref of (Array.isArray(j.refs) ? j.refs : []).slice(0, 5)) { const p = parseRef(String(ref)); if (!p || !verse(p.b, p.c, p.v1)) continue; const it = item(p.b, p.c, p.v1, 'meaning'); if (!seen.has(it.ref)) { seen.add(it.ref); results.unshift(it); } } }
    } catch (e) { /* the word match stands alone */ }
  }
  return Response.json({ results: results.slice(0, 10), ai }, { headers: { 'cache-control': 'no-store' } });
};
export const config = { path: '/api/find-verse' };
