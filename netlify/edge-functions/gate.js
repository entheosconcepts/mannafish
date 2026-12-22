// The gate (Ken, 9 Nov: "keep it from being active and public until I am ready").
// Ken, 6 Dec: the public sees the plain devotional (today's fish, flip, Listen, Read, tap a verse, sign-up; no Bible app or tools): the home page with the "lite" cookie set here,
// plus the pictures, data files and the few /api routes it needs. People with the private link (?preview=KEY) see everything. Nothing opens by date any more (Ken, 12 Dec: invite-only);
// everything opens to everyone only when MF_LAUNCHED=1 is set by hand. Pages, tools and other /api routes stay closed until then.
// On manna-fish.com only, until MF_LAUNCHED=1 is set in Netlify, the public sees one "Coming soon" page.
// Ken (and anyone he shares the link with) opens https://manna-fish.com/?preview=<MF_PREVIEW_KEY> once; a cookie then lets that phone in.
// The test site (yadamannafishtest.netlify.app) and deploy previews are never gated. No key set = nobody can preview (fails closed).
// These stay open so printed QR codes and email links keep working: /q/<code>, the QR address list, unsubscribe, the text-reply webhook.
const HOSTS = /^(www\.)?manna-fish\.com$/i;
// Ken, 17 Nov: the pre-launch page (what members will see), its sign-up, the privacy and terms page and the few files they use are public, so the carrier's reviewer can see a real business and a real opt-in; everything else stays behind the gate
const OPEN = [/^\/manifest\.webmanifest$/, /^\/share\/?$/, /^\/api\/fish-share$/, /^\/prelaunch\//, /^\/privacy\/?$/, /^\/terms\/?$/, /^\/fish\/en\/HOPE\.svg$/, /^\/icon-\d+\.png$/, /^\/w\/img\/logo-email\.png$/, /^\/api\/devo-subscribe$/, /^\/signin\/?$/, /^\/api\/member-pass$/, /^\/api\/devo-confirm$/, /^\/q\//, /^\/print\/links\.json$/, /^\/api\/qr/, /^\/api\/devo-unsubscribe/, /^\/api\/sms-in/, /^\/\.netlify\//, /^\/robots\.txt$/, /^\/sitemap\.xml$/];

// what the plain devotional needs: its pictures, fonts, data and scripts (never the other pages), and only these /api routes (each keeps its own per-visitor limits)
const STATIC = /\.(svg|png|jpe?g|webp|gif|ico|css|js|mjs|json|woff2?|ttf|otf|mp3|m4a|ogg|wav|txt)$/i, NOSTATIC = /^\/(admin|print|dash|tools|docs)\//;
const LITE_API = [/^\/api\/today-fish$/, /^\/api\/say$/, /^\/api\/tts$/, /^\/api\/voice$/, /^\/api\/pond$/, /^\/today\/?$/, /^\/devotional\/?$/];

const PAGE = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>MannaFish: coming soon</title>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0b0f14;color:#f2f4f7;font:18px/1.55 Georgia,serif;text-align:center;padding:24px}
main{max-width:30rem}h1{font:800 2rem/1.15 system-ui,sans-serif;margin:0 0 .6rem}p{margin:.4rem 0;color:#c9d1db}small{display:block;margin-top:1.6rem;color:#8b96a5;font:14px system-ui,sans-serif}</style></head>
<body><main><h1>MannaFish is coming soon</h1><p>One word of Scripture in the middle of a fish, with its verse around it.</p>
<p>A free Bible app and a daily devotional, on the way.</p><p><a href="/" style="color:#7fb1ff">See what MannaFish members will get, and sign up free</a></p><small>MannaFish is a project of Entheos Concepts, 4563 Technology Dr, Unit 6, Wilmington, NC 28405 · <a href="/privacy/" style="color:#7fb1ff">Privacy &amp; Terms</a></small></main></body></html>`;

const APPPAGE = /^\/(popcorn\/app|popcorn\/heard|jehovahjava|refreshingrain)(\/(index\.html)?|\/[\w.-]+\.webmanifest)?$/i;
const cookieOf = (req, name) => { const m = new RegExp('(?:^|;\\s*)' + name + '=([^;]*)').exec(req.headers.get('cookie') || ''); return m ? decodeURIComponent(m[1]) : ''; };
const same = (a, b) => { if (!a || !b || a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; };

/* Ken, 12 Dec: the invite pass. Opening a shared fish (/?fish=ID) or scanning a gift QR code (/q/<code>) lets that phone in to the whole site for 30 days
   (accounts, notes, Bible), so friends and gifts are the way in. Typing the address alone only shows the plain devotional and its sign-up.
   The pass is a signed, expiring cookie (signed with MF_PREVIEW_KEY, so nobody can make one by hand); no key set = no passes. */
const hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
async function sign(key, exp, tag) { const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(key), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']); return hex(await crypto.subtle.sign('HMAC', k, new TextEncoder().encode((tag || 'invite') + '|' + exp))); }
async function passOk(key, v, tag) { const m = /^(\d{10,13})\.([0-9a-f]{64})$/.exec(v || ''); if (!key || !m || Number(m[1]) < Date.now()) return false; return same(m[2], await sign(key, m[1], tag)); }
async function passCookie(key) { const exp = Date.now() + 30 * 864e5; return `mf-invite=${exp}.${await sign(key, exp)}; Path=/; Max-Age=2592000; Secure; HttpOnly; SameSite=Lax`; }
const isShare = (url, get) => get && ((url.pathname === '/' && /^[\w-]{1,60}$/.test(url.searchParams.get('fish') || url.searchParams.get('w') || '')) || /^\/q\/[\w-]{1,60}$/.test(url.pathname) || url.pathname === '/today' || (/^\/bible\/?$/.test(url.pathname) && /^[\w .:,+\u2013-]{1,60}$/.test(url.searchParams.get('r') || '')));   // the links the Share button and gift codes make: /?w=word, /?fish=ID, /today, /q/code

export default async (request, context) => {
  const url = new URL(request.url);
  if (!HOSTS.test(url.hostname)) return context.next();                       // the test site and previews: never gated
  const env = (k) => (typeof Netlify !== 'undefined' && Netlify.env ? Netlify.env.get(k) : '') || '';
  const hadLite = /(?:^|;\s*)mf-lite=1/.test(request.headers.get('cookie') || '');
  const full = async () => { const res = await context.next(); if (hadLite) res.headers.append('set-cookie', 'mf-lite=; Path=/; Max-Age=0; Secure; SameSite=Lax'); return res; };   // the plain devotional ends when the full site opens
  /* Ken, 12 Dec: invite-only, no public opening and no automatic opening date. The site opens to everyone only if MF_LAUNCHED=1 is set by hand in Netlify. */
  if (env('MF_LAUNCHED') === '1') return full();         // launched
  const key = env('MF_PREVIEW_KEY'), getm = request.method === 'GET' || request.method === 'HEAD';
  /* Ken, 16 Dec: "Don't let anybody in to Jehovah Java, Prophetic Popcorn or Refreshing Rain." The three apps are private: only a phone holding the private preview cookie (or opening the private ?preview= link) gets in. A shared-fish pass does not open them. Everyone else sees the coming-soon page (a 403, so the offline copy never saves it). */
  if (APPPAGE.test(url.pathname)) {
    const given0 = url.searchParams.get('preview');
    if (key && same(given0 || '', key)) { url.searchParams.delete('preview'); return new Response(null, { status: 302, headers: { location: url.pathname + (url.search || ''), 'set-cookie': `mf-preview=${encodeURIComponent(key)}; Path=/; Max-Age=2592000; Secure; HttpOnly; SameSite=Lax`, 'cache-control': 'no-store' } }); }
    if (key && same(cookieOf(request, 'mf-preview'), key)) return context.next();
    if (key && await passOk(key, cookieOf(request, 'mf-member'), 'member')) return context.next();   // a signed-in member (see /signin/)
    return new Response(PAGE, { status: 403, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex' } });
  }
  if (key && await passOk(key, cookieOf(request, 'mf-member'), 'member')) return full();   // Ken, 16 Dec: a signed-in member gets through (the server checked the account in /api/member-pass)
  if (key && await passOk(key, cookieOf(request, 'mf-invite'))) return full();     // this phone came in through a shared fish or a gift QR code
  if (key && isShare(url, getm)) { const res = url.pathname === '/' ? await full() : await context.next(); if (res.status < 400) res.headers.append('set-cookie', await passCookie(key)); return res; }   // a shared fish opens the whole site (with sign-in), and a gift QR scan gives the pass
  if (OPEN.some((r) => r.test(url.pathname))) return context.next();
  const given = url.searchParams.get('preview');
  if (key && same(given || '', key)) {                                        // first visit with the private link: set the cookie, drop the key from the address
    url.searchParams.delete('preview');
    return new Response(null, { status: 302, headers: { location: url.pathname + (url.search || ''), 'set-cookie': `mf-preview=${encodeURIComponent(key)}; Path=/; Max-Age=2592000; Secure; HttpOnly; SameSite=Lax`, 'cache-control': 'no-store' } });
  }
  if (key && same(cookieOf(request, 'mf-preview'), key)) return full();
  const get = getm;
  if (get && url.pathname === '/') { const res = await context.next(); res.headers.append('set-cookie', 'mf-lite=1; Path=/; Max-Age=86400; Secure; SameSite=Lax'); return res; }   // the plain devotional   // the plain devotional
  if (get && STATIC.test(url.pathname) && !NOSTATIC.test(url.pathname)) return context.next();
  if (LITE_API.some((r) => r.test(url.pathname))) return context.next();
  if (url.pathname.startsWith('/api/')) return Response.json({ error: 'closed' }, { status: 403, headers: { 'cache-control': 'no-store' } });   // the app's other routes: closed until opening day (a plain answer, not a page)
  return new Response(PAGE, { status: 200, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex' } });
};

export const config = { path: '/*', excludedPath: ['/.netlify/*'] };
