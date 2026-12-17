// Points the test address at the real site (Ken, 1 Dec: so people who signed up, or scan an old QR code, always end up on manna-fish.com).
// OFF until MF_REDIRECT_TO is set in Netlify ON THE TEST SITE ONLY (for example https://manna-fish.com). Nothing happens on manna-fish.com.
// Ken's phone stays on the test site: open https://yadamannafishtest.netlify.app/?dev=<MF_PREVIEW_KEY> once (a cookie remembers it for 30 days).
// Ken, 17 Dec: Jehovah Java opens straight on the test address (no key, no sign-in) so he can try new features: https://yadamannafishtest.netlify.app/jehovahjava/
// A temporary (302) redirect, so it can be switched off at any time. /api/* stays open so the sites can still talk to each other.
const HOST = /^yadamannafishtest\.netlify\.app$/i;
const cookieOf = (req, name) => { const m = new RegExp('(?:^|;\\s*)' + name + '=([^;]*)').exec(req.headers.get('cookie') || ''); return m ? decodeURIComponent(m[1]) : ''; };
const same = (a, b) => { if (!a || !b || a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; };
export default async (request, context) => {
  const url = new URL(request.url);
  if (!HOST.test(url.hostname)) return context.next();
  const env = (k) => (typeof Netlify !== 'undefined' && Netlify.env ? Netlify.env.get(k) : '') || '';
  const to = env('MF_REDIRECT_TO').replace(/\/$/, '');
  if (!/^https:\/\/[a-z0-9.-]+$/i.test(to)) return context.next();          // not set: the test site works as before
  const key = env('MF_PREVIEW_KEY'), given = url.searchParams.get('dev');
  if (key && same(given || '', key)) { url.searchParams.delete('dev');
    return new Response(null, { status: 302, headers: { location: url.pathname + (url.search || ''), 'set-cookie': `mf-dev=${encodeURIComponent(key)}; Path=/; Max-Age=2592000; Secure; HttpOnly; SameSite=Lax`, 'cache-control': 'no-store' } }); }
  if (key && same(cookieOf(request, 'mf-dev'), key)) return context.next();
  return new Response(null, { status: 302, headers: { location: to + url.pathname + (url.search || ''), 'cache-control': 'no-store' } });
};
export const config = { path: '/*', excludedPath: ['/api/*', '/.netlify/*', '/jehovahjava', '/jehovahjava/*', '/popcorn/app/data.js', '/popcorn/app/prophecy.js', '/popcorn/app/scenes.js', '/mf-sw.js'] };
