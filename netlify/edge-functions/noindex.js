// Keep the test site out of Google, but not manna-fish.com (Ken, 25 Oct: before launch, "fixing the 'hide from Google' setting so
// the real site can be found"). _headers applies to every site this branch deploys to, so the noindex is added here instead, only
// when the address is a netlify.app one (the test site and deploy previews).
export default async (request, context) => {
  const res = await context.next();
  const host = new URL(request.url).hostname;
  // Ken, 7 Dec: manna-fish.com can be public for the plain devotional, but stays out of Google until the opening (same date the gate opens by itself).
  let early = false;
  try {
    const env = (k) => (typeof Netlify !== 'undefined' && Netlify.env ? Netlify.env.get(k) : '') || '';
    const at = Date.parse(env('MF_LAUNCH_AT') || '2027-01-01T00:00:00-05:00');
    early = env('MF_LAUNCHED') !== '1' && !(at <= Date.now());
  } catch (e) {}
  if (host.endsWith('.netlify.app') || early) res.headers.set('X-Robots-Tag', 'noindex, nofollow');
  return res;
};
export const config = { path: '/*', excludedPath: ['/api/*', '/.netlify/*'] };
