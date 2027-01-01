# Our story

A private website for the two of you. All commands are for Windows PowerShell.
You need Node.js 22.12 or newer (`node -v`).

## 1. Look at it first (no accounts needed)

```powershell
cd ourstory
npm install
npm run dev
```
Open http://localhost:3000. This is preview mode with sample pictures. Nothing is saved.

## 2. Supabase (logins, letters, dates) - free

1. Create a free project at supabase.com.
2. **SQL Editor** > paste all of `supabase/schema.sql` > **Run**. Run it once.
   (Only if you already ran the first version: run `supabase/upgrade.sql` instead. Files uploaded with that version are not moved.)
3. **Authentication** > sign-in settings > turn **Confirm email** off.
   (Supabase's built-in email only reaches your own team, so her confirmation would never arrive.)
4. **Project Settings** > **API Keys**: copy the project URL, the **publishable** key and the **secret** key.

```powershell
Copy-Item .env.example .env.local
notepad .env.local
```
Fill in `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`.
Never share the secret key or put it in any name starting with `NEXT_PUBLIC_`.

## 2b. Backblaze B2 (photos, videos, songs) - 10 GB free, no card

1. Sign up at backblaze.com (B2 Cloud Storage).
2. Create a bucket, set it to **Private**.
3. Create an **Application Key** limited to that bucket, with read and write access.
   If step 5 says access denied, create the key again with "Allow List All Bucket Names" and bucket settings (writeBuckets) access.
4. In `.env.local` fill in:
   - `S3_ENDPOINT` = `https://` + the bucket's endpoint, e.g. `https://s3.us-west-004.backblazeb2.com`
   - `S3_REGION` = the middle part, e.g. `us-west-004`
   - `S3_BUCKET`, `S3_ACCESS_KEY_ID` (keyID), `S3_SECRET_ACCESS_KEY` (applicationKey)
   - `STORAGE_QUOTA_GB=3` (the site's own limit; each file is capped at 200 MB)
5. Allow your site to upload (run again after step 5 below, with your live address):
```powershell
npm run setup-storage
```

Cloudflare R2 also works with the same settings (`S3_REGION=auto`), but it asks for a card.

## 2c. Online note writer (optional)

Leave this empty to keep all AI on your devices. To enable it, create a free key in Google AI Studio and set `AI_API_KEY`.
Only the occasion, the tags (like "beach") and your caption are sent, never the photo.
Google may use free-tier requests to improve its products, so keep captions free of anything private.
Then tick the box in **Settings > AI and privacy**.

## 3. Email reminders

Turn on 2-Step Verification on a Gmail account, create an **App password**, then set
`GMAIL_USER` and `GMAIL_APP_PASSWORD` (the 16 letters, no spaces).

## 4. Phone notifications

```powershell
npx web-push generate-vapid-keys
```
Put the two keys in `NEXT_PUBLIC_VAPID_PUBLIC_KEY` and `VAPID_PRIVATE_KEY`.
For `CRON_SECRET`, use the output of:
```powershell
[guid]::NewGuid().ToString("N") + [guid]::NewGuid().ToString("N")
```

## 5. Put it online with Vercel

```powershell
npx vercel
```
Then in the Vercel dashboard > your project > **Settings** > **Environment Variables**, add every line from `.env.local`.
Set `SITE_URL` to your live address. Then publish:
```powershell
npx vercel --prod
```
In Supabase > **Authentication** > URL settings, set **Site URL** to the same address.
Then allow uploads from that address:
```powershell
npm run setup-storage -- https://your-site.vercel.app
```
Add the environment variables **before** the `--prod` deploy: the browser security rule is built from them.

## 6. First login

1. You: create an account, choose **Create our space**.
2. Open **Settings** and copy the invite code (do this before she joins, it hides afterwards).
3. She creates her account, pastes the code, chooses **Join my partner**.
4. In Supabase > **Authentication**, turn **off** "Allow new users to sign up", so nobody else can register.
5. Each of you, on your own phone: **Settings** > choose reminder days > **Turn on notifications** > **Send me a test**.
   On iPhone, first use Safari's Share button > **Add to Home Screen**, and open it from there.
6. Add your anniversary, both birthdays and the day you met under **Settings > Our dates**.

## What it costs

Nothing, within the free limits: Vercel Hobby (personal, non-commercial use only), Supabase free, Backblaze B2 first 10 GB, Gmail.
Backblaze lets you download about three times what you store each month for free.

## The AI and the safety system

- The photo is examined by a small model (CLIP) that runs inside your browser. The first photo downloads the model from Hugging Face, so that one takes longer. Use Wi-Fi.
- The model picks tags from a fixed list (`lib/tags.js`). It does not recognise who people are.
- The online writer's server refuses anything except an occasion, up to three of those tags and a short caption.
- A browser rule (`next.config.mjs`) limits where the page can send data.
- If the model can't load on a phone, uploading still works and you get an ordinary note.

## Good to know

- Reminders are checked once a day, around midnight Bangladesh time (`vercel.json`). On Vercel's free plan it can be up to an hour late.
  Suggested: you pick "3 days before", she picks "On the day".
- "Keep it a surprise" hides a photo, video or letter from your partner until that date. (You, as owner of the accounts, can see files in the dashboards.)
- Photos are shrunk before upload; videos are stored as they are.
- Eid and other moving dates: add them each year with "Every year" off.
- `npm test` checks the dates, reminders, safety gate and file limits.
