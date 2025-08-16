# Locatr (Beginner Starter)

A simple **learning project** that shows your location and other users on a map in real time.

- Frontend: HTML + CSS + JavaScript + [Leaflet](https://leafletjs.com) for maps (OpenStreetMap tiles)
- Backend: Node.js + Express + Socket.IO for real-time updates
- No database; data is in-memory (resets when the server restarts)

## 0) Prerequisites (one-time)
1. Install **Node.js** (LTS) from https://nodejs.org  
   After installing, open Terminal/Command Prompt and run:
   ```bash
   node -v
   npm -v
   ```
   You should see version numbers.

## 1) Run this app locally
```bash
npm install
npm start
```
Now open http://localhost:3000 in your browser. Open the same page on a second device **on the same Wi‑Fi** (use your computer's IP instead of `localhost`) to see both users.

> Click **“Share my location”** and allow location permission. You'll appear on the map.

## 2) Beginner Git/GitHub steps (glossary + commands)

**Git** = a tool that tracks changes to your files.  
**GitHub** = a website to store/share Git repositories (folders tracked by Git).

### A) Create a repo on GitHub
1. Go to https://github.com → **New** repository → name it `locatr-starter` (public is fine).
2. Leave “Initialize with README” **unchecked** (we already have one).
3. After creation, GitHub shows a page with the repo **URL** (looks like `https://github.com/yourname/locatr-starter.git`).

### B) Put your local folder under Git control
In Terminal, inside this project folder:
```bash
git init
git add .
git commit -m "Initial commit"
```

### C) Connect (“link”) your local folder to GitHub and push
Replace the URL below with the one GitHub shows you:
```bash
git remote add origin https://github.com/YOURNAME/locatr-starter.git
git branch -M main
git push -u origin main
```

### D) Invite your brother
On GitHub → your repo → **Settings** → **Collaborators** → **Add people** → enter your brother’s GitHub username.

### E) Your brother clones it (makes his own copy)
Your brother runs:
```bash
git clone https://github.com/YOURNAME/locatr-starter.git
cd locatr-starter
npm install
npm start
```

### F) Typical Git workflow
1. **Pull** latest changes before starting work:
   ```bash
   git pull origin main
   ```
2. Make edits, then **stage** and **commit** them:
   ```bash
   git add .
   git commit -m "Describe what you changed"
   ```
3. **Push** your commits to GitHub:
   ```bash
   git push origin main
   ```

## 3) Next steps to learn
- Add simple **chat** using Socket.IO (send `chat:message` events)
- Add a **room code** so only invited users share a map
- Persist user locations in a hosted database (e.g., Supabase, Firebase)
- Deploy the app (Render, Railway, Fly.io, etc.)

## 4) Troubleshooting
- If ports are in use, try: `PORT=3001 npm start` (macOS/Linux) or `set PORT=3001 && npm start` (Windows)
- If the map is blank, check your internet (OpenStreetMap tiles are fetched online)
- If location doesn't show, ensure you allowed permission and you're using **https** on the public internet. (Local `http://localhost` is allowed.)
- If two devices don't see each other, ensure both are on the same network; use your computer's LAN IP (e.g., `http://192.168.1.50:3000`).
# locatr-starter
