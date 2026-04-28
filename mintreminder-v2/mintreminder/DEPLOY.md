# 🚀 Deploy Mint Reminder to Vercel — Tonight

## What you're deploying
A fully static PWA (Progressive Web App). No backend needed.
Works on all browsers. Installable on iOS & Android like a native app.

---

## Step 1 — Install Node.js (if you don't have it)
Download from https://nodejs.org → choose the LTS version.
After install, confirm it works:
```
node -v
npm -v
```

---

## Step 2 — Install Vercel CLI
```bash
npm install -g vercel
```

---

## Step 3 — Unzip and open the project
```bash
cd mint-reminder
```

---

## Step 4 — Log in to Vercel
```bash
vercel login
```
It opens your browser. Sign up or log in at vercel.com (free account is enough).

---

## Step 5 — Deploy
```bash
vercel --prod
```

Answer the prompts:
- **Set up and deploy?** → Yes
- **Which scope?** → your username
- **Link to existing project?** → No
- **Project name?** → mint-reminder (or anything you like)
- **In which directory is your code?** → ./
- **Want to modify settings?** → No

Vercel will deploy and give you a URL like:
```
https://mint-reminder-yourname.vercel.app
```

That's it. Your app is live.

---

## Step 6 — Add a custom domain (optional)
1. Go to https://vercel.com/dashboard
2. Click your project → Settings → Domains
3. Add your domain (e.g. mintreminder.xyz)
4. Follow the DNS instructions (usually just add a CNAME record)

---

## How to update the app later
Make changes to the files, then run:
```bash
vercel --prod
```
Done. Vercel re-deploys in seconds.

---

## How users install it on their phones

### Android (Chrome)
1. Open the site in Chrome
2. Tap the menu (⋮) → "Add to Home Screen"
3. Done — it works like a real app

### iOS (Safari)
1. Open the site in Safari
2. Tap the Share button (box with arrow)
3. Scroll down → "Add to Home Screen"
4. Done

---

## About notifications

Notifications are powered by the browser's Web Notifications API + a Service Worker.

**They work when:**
- The browser is open (any tab, even minimized)
- The browser is running in the background on desktop
- The app is installed as a PWA on Android/desktop

**They don't fire when:**
- The browser is completely closed on desktop
- iOS Safari background (Apple limitation for web apps)

**To get notifications even when browser is closed:**
This requires a server + VAPID push (a future enhancement).
For now, installing the app as a PWA and keeping the browser running covers 90% of use cases.

---

## Project structure
```
mint-reminder/
├── public/
│   ├── index.html      ← The entire app (UI + logic)
│   ├── sw.js           ← Service worker (notifications + offline)
│   ├── manifest.json   ← PWA manifest
│   ├── icon-192.png    ← App icon
│   └── icon-512.png    ← App icon (large)
├── vercel.json         ← Vercel config
└── package.json
```
