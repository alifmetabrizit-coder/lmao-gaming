====================================
  LMAO GAMING — Complete Website
====================================

WHAT'S INSIDE:
  index.html   -> Main page (all sections, modals, nav)
  style.css    -> Neon purple theme, light/dark mode, animations
  script.js    -> All logic (11 games, XP, badges, rewards, i18n)
  manifest.json-> PWA config (app install on mobile)
  sw.js        -> Service worker (offline support)
  icons/       -> App icons (192px + 512px)

HOW TO RUN (easiest):
  1. Unzip anywhere on your computer
  2. Double-click index.html -> opens in your browser. Done!

HOW TO RUN (proper local server, best for testing):
  1. Install Node.js, then in this folder run:
        npx serve .
  2. Open the URL it prints (http://localhost:3000)

HOW TO PUT ON ANY HOSTING (Netlify / Vercel / cPanel / etc):
  1. Upload ALL files (keep the folder structure)
  2. Set index.html as the entry point
  - For GitHub Pages: push files to a repo, enable Pages on main branch.
    (A deploy workflow is NOT needed if you use "Deploy from branch" mode.)

TURN OFF / ON GAMES:
  Open script.js, find the GAMES list at the top.
  Add "hidden: true" to any game to hide it, remove it to show.
  (Mini Click Challenge, Neon Whack and Neon Snake are currently hidden.)

FEATURES INCLUDED:
  - 8 active games (Reaction, Memory, Number Hack, Bike Race,
    Type Blaster, Aim Trainer, Neon Runner, Neon Maze)
  - 3 more games ready to re-enable (Click Challenge, Whack, Snake)
  - XP + levels, leaderboard, daily rewards with streak
  - 12 achievement badges, weekly challenge
  - Dark/Light mode toggle, Bangla/English language toggle
  - Sound effects + background music (WebAudio, no files needed)
  - Game search + category filters
  - Copy protection (right-click/copy/devtools blocked)
  - PWA: installable as an app on mobile
  - Fully responsive (mobile hamburger menu)

NOTES:
  - Accounts & scores are saved in the browser's localStorage.
    They are per-browser (no server/database).
  - This is 100% vanilla HTML/CSS/JS - no libraries, no build step.

Have fun! - LMAO GAMING

----------------------------------------------------------
 NEW: ক্লাউড সেভ + অনলাইন মাল্টিপ্লেয়ার (Firebase)
----------------------------------------------------------
- Bike Duel (2 Player) গেম যোগ হয়েছে — একই ফোনে ২ জন
  খেলা যায় এখনই, কোনো সেটআপ ছাড়াই।
- অনলাইন মাল্টিপ্লেয়ার + ক্লাউড সেভ (যেকোনো ডিভাইস থেকে
  একই অ্যাকাউন্ট, গ্লোবাল লিডারবোর্ড) চালু করতে পড়ো:
  README-CLOUD-SETUP.txt (বাংলা গাইড, ~১০ মিনিট)।
- firebase-config.js ফাইলে তোমার Firebase কী বসাতে হবে।
