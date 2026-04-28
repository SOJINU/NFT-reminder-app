# 🚀 Mint Reminder v2 — Deploy Guide
# Including: VAPID setup + how to deploy from your mobile phone

---

## PART 1 — First-time setup (run once on any computer)

### Step 1 — Install Node.js
Download LTS from https://nodejs.org

### Step 2 — Install dependencies and generate VAPID keys
```bash
cd mint-reminder
npm install
npm run gen-vapid
```
Output looks like:
```
VAPID_PUBLIC_KEY=BHxyz...
VAPID_PRIVATE_KEY=abc123...
VAPID_SUBJECT=mailto:you@yourdomain.com
ADMIN_TOKEN=x9f2k3m7...
```
Copy all 4 lines — you'll need them in Step 5.

### Step 3 — Create a Vercel account
Go to https://vercel.com → Sign up (free)

### Step 4 — Create a Vercel KV store (stores push subscriptions)
1. Log in to vercel.com
2. Go to Storage → Create Database → KV
3. Name it: mint-reminder-kv
4. Click Create
5. Go to "Connect Project" → select your project (or skip for now, you'll connect after deploy)
   - KV_REST_API_URL and KV_REST_API_TOKEN are auto-added as env vars

### Step 5 — Add environment variables to Vercel
Go to vercel.com → your project → Settings → Environment Variables
Add these 4 variables (paste the values from Step 2):
```
VAPID_PUBLIC_KEY     = (your generated key)
VAPID_PRIVATE_KEY    = (your generated key)
VAPID_SUBJECT        = mailto:you@yourdomain.com
ADMIN_TOKEN          = (your generated token — keep this secret)
```

### Step 6 — Deploy
```bash
npm install -g vercel
vercel login
vercel --prod
```
Your app is live at https://mint-reminder-xxx.vercel.app

---

## PART 2 — Deploy from your MOBILE PHONE (no laptop needed)

### Option A: GitHub method (RECOMMENDED — easiest)

1. **Create a GitHub account** at https://github.com (free)

2. **Create a new repo** on github.com:
   - Tap + → New repository
   - Name: mint-reminder
   - Private or public (your choice)
   - Click Create

3. **Upload files from your phone**:
   - Open your new repo on github.com
   - Tap "Add file" → "Upload files"
   - Upload the entire mint-reminder folder contents
     (or zip it and unzip via GitHub's web interface)
   - Commit changes

4. **Connect Vercel to your GitHub repo**:
   - Go to vercel.com on your phone
   - New Project → Import from GitHub
   - Select mint-reminder repo
   - Vercel detects it's a static project automatically
   - Click Deploy

5. **Every future update**: just push new files to GitHub on your phone
   → Vercel auto-deploys within 30 seconds

---

### Option B: Vercel CLI from Android (Termux)

1. **Install Termux** from F-Droid (https://f-droid.org) — NOT Play Store version
   (Play Store version has restrictions; F-Droid version works fully)

2. **Inside Termux**:
```bash
pkg update && pkg upgrade
pkg install nodejs
npm install -g vercel
```

3. **Transfer your project files to phone**:
   - Use Google Drive, WhatsApp, or USB
   - Extract to a folder in Termux home

4. **Deploy**:
```bash
cd mint-reminder
vercel login
vercel --prod
```
   Vercel opens a browser for login. Tap the link in Termux.

---

### Option C: Use Vercel's web dashboard (no CLI at all)

1. Go to vercel.com on your phone
2. New Project → Import Third-Party Git (or drag-and-drop if you're on desktop)
3. Vercel has a web IDE for small edits at vercel.com/dashboard

---

## PART 3 — How VAPID push notifications work in this app

```
User opens app
    → browser asks for notification permission
    → app fetches VAPID public key from /api/vapid-key
    → browser creates a push subscription (endpoint URL + keys)
    → app POSTs subscription to /api/subscribe
    → subscription saved in Vercel KV (a Redis database)

When YOU (admin) want to alert everyone:
    → Go to Settings → Admin panel
    → Enter your ADMIN_TOKEN
    → Type title + message
    → Tap "Send to all subscribers"
    → /api/send fetches all subscriptions from KV
    → Sends VAPID push to every one
    → Browser receives it and shows the notification
       — EVEN if the browser is closed
```

---

## PART 4 — Admin: send notifications to your community

Once the app is live, go to **Settings → Admin** in the app:
1. Enter your `ADMIN_TOKEN` (from your Vercel env vars)
2. It shows how many subscribers you have
3. Type a title and message
4. Tap "Send to all subscribers"

Everyone who has notifications enabled gets the push — regardless of whether
they have the app open or the browser running.

---

## File structure
```
mint-reminder/
├── public/
│   ├── index.html       ← Full SPA (UI + logic)
│   ├── sw.js            ← Service worker (VAPID push + offline cache)
│   └── manifest.json    ← PWA manifest
├── api/
│   ├── vapid-key.js     ← GET  /api/vapid-key
│   ├── subscribe.js     ← POST /api/subscribe
│   ├── unsubscribe.js   ← POST /api/unsubscribe
│   ├── send.js          ← POST /api/send  (admin only)
│   └── stats.js         ← GET  /api/stats (admin only)
├── scripts/
│   └── gen-vapid.js     ← Run once to generate VAPID keys
├── vercel.json
└── package.json
```
