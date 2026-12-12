# MannaFish security check (Ken asked, 1 Dec 2026)

Done by reading the code and running the new limits in a test harness. Not a penetration test, and nothing was checked on the live manna-fish.com.

## Fixed on the test site (1 Dec)
- Spending and spam limits per visitor (`netlify/functions/lib/limit.mjs`): daily-email sign-up 8 an hour per visitor; new voice clips in `/api/tts` 150 an hour and `/api/listen` 60 an hour (clips already made stay free); form-backup 20; decal order-record 10; fish notes 30. Welcome emails stop at `MF_WELCOME_PER_DAY` (default 400) a day for everyone.
- `/api/fish-flags` (review marks) needs the admin password to write; removing a fish note needs it too. `/fish/review/` and `/edit/` send the key kept by Admin view.
- `_headers`: `X-Content-Type-Options: nosniff`, `Referrer-Policy`.

## Checked and fine
- No keys or tokens in the code or git history. Texts from Twilio are signature-checked. Translation, explain, picture, share and favourite already had limits. Admin save/orders need the admin password. Prayers and stories wait for approval; the Hubs page and the admin pages escape user text. Supabase tables use "own rows only" policies in `tools/supabase/accounts.sql` (not checked that they were applied on the live database).

## Still open
1. DONE 1 Dec (commit below): confirm-your-email. A new, returning or changed email sign-up waits until the person taps the link sent to that inbox (`/api/devo-confirm`); the welcome email goes out only then; the daily send skips unconfirmed sign-ups; people already on the list stay confirmed; the same inbox is mailed at most once every 10 minutes. Text sign-ups already confirm by a text reply. Tested in a harness only, not with real email.
2. Origin checks only stop other websites, not scripts: they are not a lock. The limits above are the lock.
3. No Content-Security-Policy yet (risk of breaking pages; add after live testing).
4. Ken's part: two-step sign-in on Netlify, GitHub, Supabase, Brevo, Twilio, OpenAI; monthly spend caps in OpenAI and Twilio; long private `MF_ADMIN_KEY`; check the Supabase policies are applied.
5. 5 Dec: usage watch runs hourly (`usage-watch.mjs`): emails Ken once per unusual visitor and freezes automatically at `MF_AUTOFREEZE`. `/admin/usage/` shows and unfreezes. By web address, not by account.
6. Open, told to Ken 5 Dec: wrong admin-key guesses are not locked out (36 places compare the key; a long random `MF_ADMIN_KEY` is what protects them); no Content-Security-Policy; Ken's domain registrar and DNS login two-step not checked; DMARC is `p=none` (watch only; move to quarantine after a few weeks of clean mail); Supabase backups and "own rows" policies not checked live; GitHub secret scanning not checked.
