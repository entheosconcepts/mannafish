// The day the daily devotionals begin (Ken, 6 Dec: "start the devotional January 1st"). MF_SEND_FROM=2027-01-01 (midnight Eastern) on manna-fish.com.
// Before it: sign-ups are kept and confirmed, nobody is sent a devotional, and the thank-you says when it starts. Not set (the test site): no waiting.
export const startAt = () => { const f = String(process.env.MF_SEND_FROM || '').trim(); if (!f) return null; const d = new Date(f.length <= 10 ? f + 'T00:00:00-05:00' : f); return isNaN(d.getTime()) ? null : d; };
export const beforeStart = (now = new Date()) => { const s = startAt(); return !!s && now.getTime() < s.getTime(); };
export const startLabel = (lang = 'en') => { const s = startAt(); if (!s) return ''; try { return s.toLocaleDateString(lang === 'es' ? 'es-US' : 'en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'America/New_York' }); } catch (e) { return ''; } };
