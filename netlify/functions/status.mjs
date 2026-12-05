// Admin only: which settings are set on THIS Netlify site (Ken, 5 Dec: "how do you know I have not already set ...?").
// Shows names and set / not set. Values are shown ONLY for a short list of plain numbers and on/off switches, never for keys, tokens, passwords or addresses.
import { adminOk } from './lib/limit.mjs';
const SHOW = new Set(['MF_SMS_MAX', 'MF_SMS_BUDGET', 'MF_WELCOME_PER_DAY', 'MF_FIND_AI_PER_DAY', 'MF_SEND_OFF', 'MF_LAUNCHED', 'MF_SMS_OFF', 'MF_SMS_ONLY', 'MF_SMS_MEDIA', 'MF_BASKET_OPEN', 'PICTURE_PER_DAY']);
const G = [
  ['Keys the site needs (a missing one turns that part off)', 'BREVO_API_KEY:Email sending|OPENAI_API_KEY:Voices, translation, meaning search|SUPABASE_URL:Accounts|SUPABASE_SECRET_KEY:Accounts|SUPABASE_PUBLISHABLE_KEY:Accounts|MF_ADMIN_KEY:Admin pages|ESV_API_KEY:ESV text (planned)'],
  ['Opening day and closed-door settings', 'MF_LAUNCHED:manna-fish.com open to everyone (1 = open)|MF_PREVIEW_KEY:Link-only access to manna-fish.com|MF_SEND_OFF:Stops daily emails on this site (1 = stopped)|MF_REDIRECT_TO:Sends the test address to the live site'],
  ['Spending limits built into the site', 'MF_SMS_MAX:Most text sign-ups|MF_SMS_BUDGET:Monthly text budget|MF_SMS_OFF:Texting switched off (1 = off)|MF_WELCOME_PER_DAY:Welcome emails a day|MF_FIND_AI_PER_DAY:Meaning-search AI calls a day|PICTURE_PER_DAY:Pictures a day'],
  ['Texting (Twilio)', 'TWILIO_ACCOUNT_SID:Account|TWILIO_AUTH_TOKEN:Sign-in token|TWILIO_MESSAGING_SERVICE_SID:Sending service|TWILIO_FROM:Sending number'],
];
export default async (req) => {
  if (req.method !== 'GET') return Response.json({ error: 'GET only' }, { status: 405 });
  if (!adminOk(req)) return Response.json({ error: 'Admin key needed' }, { status: 401 });
  const e = process.env;
  const groups = G.map(([title, list]) => ({ title, rows: list.split('|').map((x) => { const [name, what] = x.split(':'); const v = e[name]; return { name, what, set: !!v, value: SHOW.has(name) && v ? String(v).slice(0, 12) : undefined }; }) }));
  return Response.json({ site: e.URL || '', groups, note: 'Spending caps inside Twilio, OpenAI, Brevo and Netlify are in those dashboards and cannot be seen from here.' }, { headers: { 'cache-control': 'no-store' } });
};
export const config = { path: '/api/status' };
