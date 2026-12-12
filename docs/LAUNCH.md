# MannaFish launch checklist

Ken, 25 Oct: launch the free devotional first (digital only), decals "coming soon", feedback from the first 20–50 readers.

## Ken's part (about 3–4 hours in all)

1. **Read it for a week.** Sign up for the devotional on the test site with your own email. Read it each morning on your phone for a week (Sunday to Friday at 7am; a double portion on Friday; nothing on Saturday). Anything wrong or confusing: use ••• → Tell us what you think.
2. **Two other people.** Have your wife and one friend sign up and use it for a few days: Today (Listen, Read), Free Devotional, Pray (Time with God), Bible.
3. **The live site's settings.** manna-fish.com is a separate Netlify site from the test site. In Netlify, open the **manna-fish.com** site → Site configuration → Environment variables, and check it has the same settings as the test site: `BREVO_API_KEY`, `OPENAI_API_KEY`, `SUPABASE_SECRET_KEY`, `MF_ADMIN_KEY` and `PROOF_KEY`. Never paste a key into a chat.
4. **Say "push it live".**

## The gate (keeps manna-fish.com hidden until Ken opens it; built 9 Nov, `netlify/edge-functions/gate.js`)
- On manna-fish.com only, the public sees a "MannaFish is coming soon" page until `MF_LAUNCHED` = `1`. The test site is never gated.
- Ken opens `https://manna-fish.com/?preview=<MF_PREVIEW_KEY>` once on each phone he wants in; a cookie remembers it.
- In Netlify on the manna-fish.com site set `MF_PREVIEW_KEY` (any private word) and `MF_SEND_OFF` = `1` (no daily emails or texts yet). Open to the public: set `MF_LAUNCHED` = `1`, remove `MF_SEND_OFF`, redeploy.
- Stay open while gated: `/q/<code>`, `/print/links.json`, `/api/qr`, unsubscribe, the text-reply webhook.
- Emails need Brevo (verified sender and domain DNS) and texts need Twilio approval before `MF_SEND_OFF` is removed.

## Private preview for testers (Ken, 17 Nov: "make manna-fish.com the website, but not open to the public yet; people with the link can create an account, use the Bible app and give feedback")
- Already how the gate works: anyone who opens `https://manna-fish.com/?preview=<MF_PREVIEW_KEY>` gets a 30-day cookie and sees the whole site (accounts, Bible, Today, Pray, feedback). Everyone else sees the pre-launch page or "Coming soon". Send the link only to people you pick; to cut everyone off, change `MF_PREVIEW_KEY` in Netlify (it changes the link for you too).
- Before sharing: on the **manna-fish.com** Netlify site check `MF_PREVIEW_KEY` is set, `MF_LAUNCHED` is not set, `MF_SEND_OFF` = `1`, and the keys in step 3 above. In Supabase (Authentication, URL configuration) add `https://manna-fish.com` and `https://manna-fish.com/**` to the redirect URLs, or the confirmation email in an account sign-up will send people to the wrong place.
- Testers can use everything, including `/sponsor/`; admin pages still ask for the admin password.

## Switching over: copy the lists, then point the test address at manna-fish.com (built 2 Dec; both are OFF until Ken acts)
1. **Same admin password on both sites.** `MF_ADMIN_KEY` must have the same value on the test site and on manna-fish.com (Netlify, Environment variables).
2. **Copy the lists** (Claude runs it when Ken says "copy the lists", after "push it live" so the new site has the code): `POST https://manna-fish.com/api/migrate` with `{from:"https://yadamannafishtest.netlify.app", apply:false}` is a dry run (counts per store), then `apply:true` writes what is missing. Nothing on manna-fish.com is overwritten; a person who unsubscribed on the test site stays unsubscribed. Phone push sign-ups are not copied (tied to the old address).
3. **Open the public:** on manna-fish.com set `MF_LAUNCHED`=1 and remove `MF_SEND_OFF`; on the test site set `MF_SEND_OFF`=1.
4. **Point the test address at manna-fish.com:** on the TEST site only, set `MF_REDIRECT_TO`=`https://manna-fish.com` (and keep `MF_PREVIEW_KEY` set there). Everyone is then sent to the same page on manna-fish.com (printed QR codes included; `/api/*` stays open). Ken opens `https://yadamannafishtest.netlify.app/?dev=<MF_PREVIEW_KEY>` once on each phone to keep using the test site. Remove `MF_REDIRECT_TO` to switch it off. Do step 4 only after step 3, or visitors land on "Coming soon".

## Claude's part, on "push it live"

1. Bring the test-site branch into `main`, so manna-fish.com gets everything.
2. Check on manna-fish.com:
   - Today: the fish, Listen and Read; the tabs (Today, Bible, Plans, Pray, You).
   - Free Devotional sign-up, and the welcome email arrives.
   - Pray (Time with God), the Bible, Plans, You.
   - Tell us what you think (the email arrives), and the decal waitlist.
   - The privacy page.
   - Google can find it: no `X-Robots-Tag: noindex` on manna-fish.com (it stays on the test site, from `netlify/edge-functions/noindex.js`).
3. Tell Ken it is live, with anything that did not work.

## Right after launch

- **The test site stops sending.** In Netlify, on the **test** site, add `MF_SEND_OFF` = `1`, so it sends no more daily devotionals. The two sites keep separate lists, so anyone who signed up on the test site signs up again on manna-fish.com.
- **People already signed up on manna-fish.com** (from September) start getting the new daily email.
- **Soft launch:** send the link to 20–50 people (church, family, friends), and ask them for two weeks of the daily email and Time with God.

## Later, when ready

- **Texting:** when Twilio approves, add `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN` and `TWILIO_MESSAGING_SERVICE_SID` to the manna-fish.com site, and point the Twilio webhook at `https://manna-fish.com/api/sms-in`.
- **Decals:** when they can be sent, add `MF_BASKET_OPEN` = `1` on manna-fish.com, and Claude switches the basket from waitlist to real requests (`WAIT` in `fish-lang/basket.js`, and the Free MannaFish form). Then email the waitlist (in Netlify Blobs, `mannafish-basket`, status `waitlist`, and Netlify Forms, `free-gift`).
- **After two weeks of feedback:** decide decals, sponsors, and the game on its own.

- **The app (App Store and Google Play)** (Ken, 2 Nov: "on the priority list, but not right away"). The order Ken chose:
  1. Soft launch of the website first, and Ken tests every feature.
  2. Input from family and friends.
  3. The printable version in place (the decal cards and their print files).
  4. People ready to engage in kingdom work through sponsorship.
  5. Then the app: the same site in a Capacitor shell, with a Today's Catch home-screen widget, phone notifications for the
     devotional, the Bible kept on the phone for no signal, sharing a fish to Messages, and account deletion in the app
     (Apple requires it). Ken's part, about 5–8 hours over 2–4 weeks: a free D-U-N-S number for Entheos Concepts, the
     Apple Developer Program as a business ($99 a year), Google Play as a business ($25 once; a business account skips
     Google's 12-tester, 14-day test), reading the store pages, and trying the test version on his iPhone. Builds through a
     cloud build service (free plan) or a Mac. Logins and passwords stay with Ken, never in a chat.

## Next updates (Ken's list)

- **Audio upgrade** (Ken, 27 Oct: "the audio needs help ... put on list for an update"). Today the Bible tab and Plans read
  with the phone's own voice, and everything else with OpenAI's voices. The plan:
  1. Record each chapter once in the chosen voice and keep it on the server (instant, the same on every phone, no cost after).
  2. Bible tab and Plans: apply to Faith Comes By Hearing's Digital Bible Platform (free for ministries, human narration in all
     ten languages; each recording has its own permissions). If not, ElevenLabs: Ken's own cloned voice or a designed one.
  3. Devotional and site voices: move the voice characters (Thunder, Narrator, Highlander, Grace, Magnolia, Heather) to
     ElevenLabs or Azure so they sound truly different.
  4. Before paying: a "voice taste test" page plays the same verse from each choice. Any key goes in Netlify's environment
     variables, never into a chat.
  Waiting on Ken: (a) Faith Comes By Hearing, (b) an ElevenLabs trial, or (c) both side by side.
- **Sharing with friends** (Ken, 27 Oct): notes, highlights, prayers and scripture art each Only me / chosen friends / all
  friends / everyone, changed with one tap, with a default in Settings; friends by invite link, QR or email request.
  Kept on the server, forward compatible. Waiting on Ken: build right after launch?
- **Fill the Net** (Ken, 27 Oct): each fish design fills a net of 100 (requests, and sponsors who stock it); a full net is
  printed as one run and shipped to a MannaFish Station (church, bookstore, sponsor) for pickup, always free. Waiting on Ken:
  100 per design, stations, and printable fish limited to the 24 plus the fish of the week?
- **Reference icons in the Today reader** too (they are on the Bible tab now), if Ken wants them.
- **Jars and Doors** (Ken, 27 Oct). A **Jar** is a person who gives fish away ("a jar" / "ajar": people are open); a **Door**
  is a business or place where people come and go; the **Basket** stays each person's own fish. Sponsors stock the Pond, the
  Pond fills the Jars and Doors, and they pour out to others. The worked-out plan so far:
  - Giving is counted on the server: a Jar's share links carry their code, and the QR code on the back of each decal card
    carries the code of the Jar or Door it was sent to. It counts when a different person opens or scans it (one count per
    person, not the giver's own phone, daily limit, anything odd goes to Ken). The giver sees counts only, never names.
  - One QR code per order, not per decal: any printer can do it. The printer ships straight to the Jar or Door (no packing
    or scanning for Ken); the site makes the print-ready file (design, QR, "Gift of [Sponsor]" or "From MannaFish · Yada
    Collaborative"). Home addresses are never shown; only Doors that say yes appear on a map.
  - Start simple: Doors get printed cards (a net of 100 per order); Jars give from their phone first, and later pick up
    cards at a Door or get small refills once enough different people have scanned.
  - The card: 4.5" x 2.25", clear vinyl fish decal kiss-cut on a thick (14-16 pt) card, the MannaFish logo pattern printed
    around the cut, the QR code on the back.
  - Printer: Ken emailed StickerApp (27 Oct) about a thicker backer, an API, drop shipping, price for 100 and a sample.
    Others: Smartpress (sticker postcards: 4 mil vinyl on 14 pt card, variable data, mailing), Sticker it (order API),
    Print Peppermint (16 pt card).
  Waiting on Ken: StickerApp's answer; how many fish make a Jar (10 or 20?); the Jar refill size (12?); whether "Door"
  replaces "MannaFish Station" in Fill the Net.
- **"You're invited!" The fish is the gift, the back is the invitation** (Ken, 28 Oct, after YouVersion's "Ken, you're
  invited" card; a vision for years). Yadah Collaborative gives MannaFish as free gifts that invite people to gather (on
  Zoom, in person, or both) for connection, community and spiritual growth. The plan so far:
  - The card: Scripture alone on the front; the back says "You're invited!" with the QR code (the Jar's or Door's own code),
    and a sponsor's thank-you if there is one.
  - The QR code opens an invitation page: today's fish and verse, "You're invited" to the next gathering (Zoom link and/or a
    place, day and time), a one-tap "I'll be there" (RSVP), and the free devotional. Gatherings are kept on the server (an
    admin page for Ken to add them), and the counts of who was invited and who came feed the Jars and Doors.
  Waiting on Ken: build the invitation page and gatherings now, or with Jars and Doors?
- **Opposite words** (Ken, 28 Oct: "whenever there's an opportunity to do a word that's opposite I would like to add that").
  Stop and Go are done (New designs on Go Fish), with Repent and Rebuild. Opposites still missing, with a KJV verse each,
  for Ken to approve before they are drawn (tools/fish-format/extra-lines.json, then node build.js extra-lines.json and
  python3 tools/fish/net.py):
  Reap (Galatians 6:9; Sow exists), Die (Philippians 1:21; Live), Begin (Philippians 1:6; Finish), Awake (Ephesians 5:14;
  Sleep), Lose (Matthew 16:25; Find), Dance (Ecclesiastes 3:4; Mourn), Shut (Matthew 6:6; Open), Work (John 9:4; Rest),
  Answer (Jeremiah 33:3; Ask), Weak (2 Corinthians 12:10; Strong), Fall (Micah 7:8; Rise), Darkness (John 1:5; Light),
  First and Last (Matthew 20:16).
- **Action words for every fish** (Ken, 27 Oct). Today the 24 main fish are all action words; the year fish are 46 of 128
  and the Bible-in-a-year fish 267 of 624. All can become action words and keep the daily readings: most switch to a verb in
  their own verse, about 61 need another verse from the same day's reading. Waiting on Ken: he may update the word list
  first. Then a draft list (old word, new word, verse) for him to approve on the edit sheet, and the builder redraws them.

## Three stages (Ken, 6 Dec 2026)
1. **Now, public:** after Ken says "push it live", manna-fish.com shows the plain devotional (today's fish, flip, Listen, Read, verses, sign-up). Everything else is closed. On the manna-fish.com Netlify site set `MF_SEND_FROM` = `2027-01-01` and REMOVE `MF_SEND_OFF` (the date now holds the daily sends). Keep `MF_PREVIEW_KEY`. Leave `MF_LAUNCHED` unset.
2. **17 Dec soft launch:** friends open `https://manna-fish.com/?preview=<MF_PREVIEW_KEY>` once; that phone then sees the whole site for 30 days.
3. **1 Jan 2027, midnight Eastern:** the gate opens by itself and daily sends begin (7am local). On the TEST site set `MF_SEND_OFF` = `1` that day so no one gets two. Check the Google Search Console steps.

## Update 7 Dec: no start hold
Set NOTHING for sends: leave `MF_SEND_FROM` unset and `MF_SEND_OFF` unset on manna-fish.com, so sign-ups get the devotional daily. Keep `MF_PREVIEW_KEY` (testers' private link). Ken sets `MF_LAUNCHED=1` himself on 1 Jan (or the date opens it by itself).

## 1 Jan 2027: the real launch (Ken's meaning, 7 Dec)
Ken's launch is the marketing push: social media, SEO, ads, infomercials, MannaFish Hubs. Until then the plain devotional is quietly public and signing people up.
On the day: (1) full site opens (automatic at midnight Eastern, or `MF_LAUNCHED=1`); (2) Google is allowed to list it (the noindex ends by itself on the same date); (3) Ken adds the site in Google Search Console and submits https://manna-fish.com/sitemap.xml; (4) check link previews (a shared fish shows its own picture); (5) post.
