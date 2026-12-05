/* ============================================================
   LMAO GAMING — script.js
   Features: auth, profile dashboard, daily rewards, leaderboard,
   5 mini-games, search/filters, sound (WebAudio), neon UI logic
   ============================================================ */
"use strict";

/* ---------------- Helpers ---------------- */
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));
const LS = {
  get(key, fallback) {
    try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; }
    catch { return fallback; }
  },
  set(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); } catch { /* storage full/blocked */ } },
  remove(key) { try { localStorage.removeItem(key); } catch { /* ignore */ } }
};
const KEYS = { USERS: "lmao_users", SESSION: "lmao_session" };
const XP_PER_LEVEL = 500;

/* ---------------- i18n (EN / Bangla) ---------------- */
let lang = LS.get("lmao_lang", "en");
const I18N = {
  en: {
    home: "Home", games: "Games", leaderboard: "Leaderboard", profile: "Profile", about: "About", contact: "Contact",
    heroKicker: "⚡ WELCOME TO THE ARCADE",
    heroSub: "Free neon mini-games, daily rewards, leaderboards and a gamer profile that levels up as you play. No downloads — just click and play.",
    heroPlay: "🎮 Start Playing", viewLb: "🏆 View Leaderboard",
    statPlayersL: "Players", statGamesL: "Games", statPointsL: "XP Earned",
    tGames: "🕹️ Game", tLibrary: "Library", gamesSub: "Search, filter and jump into any game instantly.",
    searchPh: "Search games...", chipAll: "All", chipArcade: "Arcade", chipReflex: "Reflex", chipPuzzle: "Puzzle", chipTyping: "⌨️ Typing",
    emptyMsg: "😕 No games match your search. Try another keyword!",
    tLbEmoji: "🏆", tLeaderboard: "Leaderboard", lbSub: "Top players ranked by total XP. Earn XP from games and daily rewards.",
    lbRank: "#", lbPlayer: "Player", lbLevel: "Level", lbScore: "XP", you: " (you)",
    tProfileEmoji: "👤", tDashboard: "Profile Dashboard", profileSub: "Your gamer identity, stats and daily reward.",
    promptTitle: "Log in to view your dashboard", promptText: "Create a free gamer profile to earn XP, keep a streak and climb the leaderboard.", promptLoginBtn: "Log In / Sign Up",
    renameBtn: "✏️ Change Username", memberSince: "Member since ", notPlayed: "Not played yet",
    statsTitle: "📊 Your Stats", statXpL: "Total XP", statStreakL: "Day Streak 🔥", statPlayedL: "Games Played", statBestL: "Best Game Score",
    rewardTitle: "🎁 Daily Login Reward", rewardDesc: "Log in every day for bigger bonuses. Miss a day and the streak resets!",
    bestTitle: "🥇 Your High Scores", badgesTitle: "🏅 Achievements", weeklyTitle: "📅 Weekly Challenge",
    playNow: "▶ Play Now", best: "🏆 Best: ", install: "Install App",
    tAbout: "💫 About", tLmao: "LMAO GAMING", tContactEmoji: "📬", tContact: "Contact Us",
    contactSub: "Found a bug, want a game, or just want to say GG? Drop us a message.",
    lblName: "Name", lblEmail: "Email", lblSubject: "Subject", lblMessage: "Message", contactSend: "🚀 Send Message",
    login: "Log In", signup: "Sign Up", footerText: "Made with 💜 for gamers.",
    weeklyDescText: "Earn 300 XP this week to unlock a bonus reward!", weeklyBtn: "Claim Weekly Bonus (+100 XP)", weeklyClaimed: "✅ Weekly bonus claimed",
    claimFirst: "🎁 Claim (log in first)", claimToday: "✅ Claimed today", claimBtnText: "🎁 Claim Today's Reward", nextReward: "Next reward in ", curStreak: "Current streak: ", days: " day(s) 🔥", startStreak: "Claim to start your streak!"
  },
  bn: {
    home: "হোম", games: "গেমস", leaderboard: "লিডারবোর্ড", profile: "প্রোফাইল", about: "সম্পর্কে", contact: "যোগাযোগ",
    heroKicker: "⚡ আরকেডে স্বাগতম",
    heroSub: "ফ্রি নিয়ন মিনি-গেম, ডেইলি রিওয়ার্ড, লিডারবোর্ড আর গেমার প্রোফাইল — খেলার সাথে সাথে লেভেল আপ! ডাউনলোড লাগবে না, ক্লিক করেই খেলুন।",
    heroPlay: "🎮 খেলা শুরু করুন", viewLb: "🏆 লিডারবোর্ড দেখুন",
    statPlayersL: "খেলোয়াড়", statGamesL: "গেম", statPointsL: "অর্জিত XP",
    tGames: "🕹️ গেম", tLibrary: "লাইব্রেরি", gamesSub: "খুঁজুন, ফিল্টার করুন, সাথে সাথে খেলতে শুরু করুন।",
    searchPh: "গেম খুঁজুন...", chipAll: "সব", chipArcade: "আর্কেড", chipReflex: "রিফ্লেক্স", chipPuzzle: "পাজল", chipTyping: "⌨️ টাইপিং",
    emptyMsg: "😕 কোনো গেম মেলেনি। অন্য কিছু লিখে চেষ্টা করুন!",
    tLbEmoji: "🏆", tLeaderboard: "লিডারবোর্ড", lbSub: "মোট XP অনুযায়ী সেরা খেলোয়াড়রা। গেম আর ডেইলি রিওয়ার্ড থেকে XP জিতুন।",
    lbRank: "#", lbPlayer: "খেলোয়াড়", lbLevel: "লেভেল", lbScore: "XP", you: " (আপনি)",
    tProfileEmoji: "👤", tDashboard: "প্রোফাইল ড্যাশবোর্ড", profileSub: "আপনার গেমার পরিচয়, স্ট্যাটস আর ডেইলি রিওয়ার্ড।",
    promptTitle: "ড্যাশবোর্ড দেখতে লগইন করুন", promptText: "ফ্রি গেমার প্রোফাইল বানান — XP জিতুন, streak ধরে রাখুন, লিডারবোর্ডে উঠুন।", promptLoginBtn: "লগইন / সাইন আপ",
    renameBtn: "✏️ নাম বদলান", memberSince: "সদস্য হয়েছেন ", notPlayed: "এখনো খেলেননি",
    statsTitle: "📊 আপনার স্ট্যাটস", statXpL: "মোট XP", statStreakL: "দিনের Streak 🔥", statPlayedL: "গেম খেলেছেন", statBestL: "সেরা স্কোর",
    rewardTitle: "🎁 ডেইলি লগইন রিওয়ার্ড", rewardDesc: "প্রতিদিন লগইন করুন, বোনাস বাড়বে। একদিন মিস করলে streak রিসেট!",
    bestTitle: "🥇 আপনার হাই স্কোর", badgesTitle: "🏅 অ্যাচিভমেন্ট", weeklyTitle: "📅 সাপ্তাহিক চ্যালেঞ্জ",
    playNow: "▶ এখনই খেলুন", best: "🏆 সেরা: ", install: "অ্যাপ ইনস্টল",
    tAbout: "💫 আমাদের সম্পর্কে", tLmao: "LMAO GAMING", tContactEmoji: "📬", tContact: "যোগাযোগ করুন",
    contactSub: "বাগ পেয়েছেন, গেম চান নাকি শুধু GG বলতে চান? মেসেজ পাঠান।",
    lblName: "নাম", lblEmail: "ইমেইল", lblSubject: "বিষয়", lblMessage: "মেসেজ", contactSend: "🚀 মেসেজ পাঠান",
    login: "লগইন", signup: "সাইন আপ", footerText: "গেমারদের জন্য 💜 দিয়ে বানানো।",
    weeklyDescText: "এই সপ্তাহে 300 XP জিতুন — বোনাস রিওয়ার্ড আনলক করুন!", weeklyBtn: "সাপ্তাহিক বোনাস নিন (+100 XP)", weeklyClaimed: "✅ সাপ্তাহিক বোনাস নেওয়া হয়েছে",
    claimFirst: "🎁 ক্লেইম করুন (আগে লগইন)", claimToday: "✅ আজ নেওয়া হয়েছে", claimBtnText: "🎁 আজকের রিওয়ার্ড নিন", nextReward: "পরের রিওয়ার্ড ", curStreak: "চলতি streak: ", days: " দিন 🔥", startStreak: "ক্লেইম করে streak শুরু করুন!"
  }
};
function t(key) { return (I18N[lang] && I18N[lang][key]) != null ? I18N[lang][key] : (I18N.en[key] != null ? I18N.en[key] : key); }
function applyLang() {
  $$("[data-i18n]").forEach(function (el) { el.textContent = t(el.getAttribute("data-i18n")); });
  $$("[data-i18n-ph]").forEach(function (el) { el.setAttribute("placeholder", t(el.getAttribute("data-i18n-ph"))); });
  const lt = $("#langToggle");
  if (lt) lt.textContent = lang === "en" ? "বাং" : "EN";
}
function setLang(l) {
  lang = l;
  LS.set("lmao_lang", l);
  applyLang();
  renderGames();
  renderProfile();
  renderLeaderboard();
  Sound.sfx("click");
}

/* ---------------- Game catalog ---------------- */
const GAMES = [
  { id: "survival3d", title: "3D Survival", category: "arcade", emoji: "🧟", tag: "3D", desc: "Wave after wave of enemies in a real 3D arena — WASD to move, mouse to aim, click to shoot. How long can you survive?", descBn: "আসল 3D এরিনায় ঢেউয়ের পর ঢেউ শত্রু — WASD দিয়ে চলো, মাউসে লক্ষ্য করো, ক্লিকে গুলি। কতক্ষণ বাঁচতে পারবে?" },
  { id: "click", title: "Mini Click Challenge", category: "arcade", emoji: "🖱️", tag: "Classic", hidden: true, desc: "The OG challenge — click the orb as many times as you can in 10 seconds.", descBn: "ক্লাসিক চ্যালেঞ্জ — ১০ সেকেন্ডে যত পারো অর্বে ক্লিক করো!" },
  { id: "reaction", title: "Neon Reaction Test", category: "reflex", emoji: "⚡", tag: "New", desc: "Wait for green... then SMASH. Faster reaction = bigger XP.", descBn: "সবুজ হওয়া মাত্রই SMASH! দ্রুত রিঅ্যাকশন = বেশি XP।" },
  { id: "memory", title: "Memory Match", category: "puzzle", emoji: "🧠", tag: "New", desc: "Flip cards and find all 8 emoji pairs in the fewest moves.", descBn: "কার্ড উল্টে ৮ জোড়া ইমোজি মেলাও, কম মুভে শেষ করো।" },
  { id: "guess", title: "Number Hack", category: "puzzle", emoji: "🔢", tag: "New", desc: "Crack the secret code between 1 and 100 in 7 tries.", descBn: "১ থেকে ১০০-এর মধ্যে গোপন কোড ৭ চেষ্টায় ভাঙো।" },
  { id: "whack", title: "Neon Whack", category: "arcade", emoji: "👾", tag: "New", hidden: true, desc: "Glitchy bugs pop out of the grid — smash them before they vanish!", descBn: "গ্রিড থেকে বাগ বের হয় — পালানোর আগে কুচো!" },
  { id: "snake", title: "Neon Snake", category: "arcade", emoji: "🐍", tag: "New", hidden: true, desc: "The timeless classic — eat glowing orbs, grow long, don't crash! Arrow keys or tap pad on mobile.", descBn: "চিরচেনা ক্লাসিক — অর্ব খাও, লম্বা হও, ধাক্কা খেয়ো না! Arrow key বা মোবাইলে প্যাড।" },
  { id: "race", title: "Typing Bike Race", category: "typing", emoji: "🏍️", tag: "Typing", desc: "Type the words to pedal your bike! Beat the rival rider to the finish line in 30 seconds.", descBn: "শব্দ টাইপ করো, বাইক ছুটবে! ৩০ সেকেন্ডে rival-কে হারাও।" },
  { id: "blaster", title: "Type Blaster", category: "typing", emoji: "🚀", tag: "Typing", desc: "Words fall from the sky — type them before they land. 3 lives. How long can you survive?", descBn: "আকাশ থেকে শব্দ পড়ছে — পড়ার আগে টাইপ করে ধ্বংস করো! ৩টা লাইফ, কতক্ষণ টিকবে?" },
  { id: "aim", hidden: true, title: "Aim Trainer", category: "reflex", emoji: "🎯", tag: "New", desc: "Targets pop up — smash them as fast as you can. 20 seconds, how sharp is your aim?", descBn: "টার্গেট ফুটে উঠবে — যত দ্রুত সম্ভব ক্লিক করো! ২০ সেকেন্ডে কত ভালো এইম তোমার?" },
  { id: "runner", hidden: true, title: "Neon Runner", category: "arcade", emoji: "🏃", tag: "New", desc: "Run, jump, dodge! Press Space or tap to jump over obstacles. How far can you go?", descBn: "দৌড়াও, জাম্প দাও, বাধা এড়াও! Space বা ট্যাপ করে জাম্প — কত দূর পারো?" },
  { id: "maze", hidden: true, title: "Neon Maze", category: "puzzle", emoji: "🧭", tag: "New", desc: "A new glowing maze every time — use arrow keys to reach the 🏁 before time runs out!", descBn: "প্রতিবার নতুন জ্বলজ্বলে মেজ — arrow key দিয়ে সময় শেষ হওয়ার আগে 🏁 পর্যন্ত পৌঁছাও!" },
  { id: "duel", hidden: true, title: "Bike Duel (2 Player)", category: "typing", emoji: "\u2694\ufe0f", tag: "Multiplayer", desc: "Race a friend! Same-device 2-player typing duel \u2014 or play ONLINE with a friend code!", descBn: "\u09ac\u09a8\u09cd\u09a7\u09c1\u09b0 \u09b8\u09be\u09a5\u09c7 \u09b0\u09c7\u09b8! \u098f\u0995\u0987 \u09ab\u09cb\u09a8\u09c7 \u09e8 \u099c\u09a8\u09c7\u09b0 \u099f\u09be\u0987\u09aa\u09bf\u0982 \u09a1\u09c1\u09af\u09bc\u09c7\u09b2 \u2014 \u0985\u09a5\u09ac\u09be friend code \u09a6\u09bf\u09af\u09bc\u09c7 \u0985\u09a8\u09b2\u09be\u0987\u09a8\u09c7 \u0996\u09c7\u09b2\u09cb!" },
  { id: "car", title: "Pixel Car Racer", category: "arcade", emoji: "\ud83c\udfce\ufe0f", tag: "New", desc: "Drag race! Watch the RPM, shift in the GREEN zone for perfect boosts. 400m \u2014 beat the rival!", descBn: "\u09a1\u09cd\u09b0\u09be\u0997 \u09b0\u09c7\u09b8! RPM \u0997\u09cd\u09b0\u09c0\u09a8 \u099c\u09cb\u09a8\u09c7 SHIFT \u099a\u09be\u09aa\u09cb \u2014 \u09aa\u09be\u09b0\u09ab\u09c7\u0995\u09cd\u09df \u09b6\u09bf\u09ab\u09cd\u099f = \u09ac\u09c1\u09b8\u09cd\u099f! \u09ea\u09e6\u09e6 \u09ae\u09bf\u099f\u09be\u09b0 \u09a6\u09cc\u09a1\u09bc\u09be\u0993!" }
];
const CATEGORIES = { arcade: "Arcade", reflex: "Reflex", puzzle: "Puzzle", typing: "Typing" };

const RACE_WORDS = ["turbo", "nitro", "speed", "wheel", "engine", "helmet", "rider", "racing", "throttle", "gears", "burn", "zoom", "dash", "chrome", "neon", "blaze", "drift", "boost", "pedal", "finish", "trophy", "circuit", "momentum", "velocity", "adrenaline"];
const BLASTER_WORDS = ["comet", "laser", "orbit", "planet", "rocket", "cosmic", "meteor", "galaxy", "photon", "quasar", "nebula", "plasma", "star", "void", "lunar", "solar", "astro", "pulsar", "eclipse", "gravity", "satellite", "asteroid", "cosmos", "fusion", "quantum"];

/* ---------------- Sound engine (WebAudio, no files needed) ---------------- */
const Sound = {
  ctx: null,
  enabled: true,
  bgmOn: false,
  bgmTimer: null,
  bgmStep: 0,
  ensureCtx() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === "suspended") this.ctx.resume();
    return this.ctx;
  },
  tone(freq, dur = 0.12, type = "square", vol = 0.08, when = 0) {
    if (!this.enabled) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    const t = ctx.currentTime + when;
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(t); osc.stop(t + dur + 0.02);
  },
  sfx(name) {
    if (!this.enabled) return;
    switch (name) {
      case "click": this.tone(520, 0.06, "square", 0.05); break;
      case "point": this.tone(660, 0.07); this.tone(880, 0.07, "square", 0.06, 0.06); break;
      case "win": [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.14, "square", 0.07, i * 0.1)); break;
      case "lose": this.tone(220, 0.2, "sawtooth", 0.06); this.tone(160, 0.3, "sawtooth", 0.06, 0.15); break;
      case "coin": this.tone(988, 0.08, "triangle", 0.09); this.tone(1319, 0.18, "triangle", 0.09, 0.08); break;
      case "open": this.tone(440, 0.08, "triangle", 0.06); this.tone(660, 0.1, "triangle", 0.06, 0.07); break;
      default: this.tone(500, 0.06);
    }
  },
  startBgm() {
    if (!this.enabled || this.bgmOn) return;
    this.bgmOn = true;
    const bass = [110, 110, 146.8, 110, 130.8, 130.8, 98, 98];
    const lead = [440, 523, 659, 523, 587, 494, 440, 392];
    const tick = () => {
      if (!this.bgmOn || !this.enabled) return;
      const i = this.bgmStep % 8;
      this.tone(bass[i], 0.24, "sine", 0.028);
      if (this.bgmStep % 2 === 0) this.tone(lead[i], 0.16, "triangle", 0.02);
      this.bgmStep++;
    };
    tick();
    this.bgmTimer = setInterval(tick, 300);
  },
  stopBgm() {
    this.bgmOn = false;
    if (this.bgmTimer) { clearInterval(this.bgmTimer); this.bgmTimer = null; }
  },
  toggle() {
    this.enabled = !this.enabled;
    if (!this.enabled) this.stopBgm();
    else this.sfx("open");
    LS.set("lmao_sound", this.enabled);
    return this.enabled;
  }
};

/* ---------------- Toasts ---------------- */
function toast(msg, type = "") {
  const box = $("#toastContainer");
  if (!box) return;
  const el = document.createElement("div");
  el.className = "toast " + type;
  el.textContent = msg;
  box.appendChild(el);
  setTimeout(() => {
    el.classList.add("out");
    setTimeout(() => el.remove(), 320);
  }, 2800);
}

/* ---------------- User store ---------------- */
function getUsers() { return LS.get(KEYS.USERS, {}); }
function saveUsers(users) { LS.set(KEYS.USERS, users); }
function currentUser() {
  const name = LS.get(KEYS.SESSION, null);
  if (!name) return null;
  return getUsers()[name] || null;
}
function updateUser(patch) {
  const name = LS.get(KEYS.SESSION, null);
  if (!name) return;
  const users = getUsers();
  if (!users[name]) return;
  Object.assign(users[name], patch);
  saveUsers(users);
  Cloud.save(currentUser());
}
function levelOf(xp) { return Math.floor(xp / XP_PER_LEVEL) + 1; }

/* ---------------- Auth ---------------- */
let signupAvatar = "🎮";
const AVATARS = ["🎮", "👾", "🕹️", "🎧", "🚀", "🔥", "💀", "🐉", "⚡", "🌟", "🦄", "🐺"];

function openModal(sel) {
  const m = $(sel);
  if (!m) return;
  m.classList.remove("hidden");
  Sound.sfx("open");
}
function closeModal(el) {
  if (!el) return;
  const overlay = el.closest(".modal-overlay");
  if (overlay) overlay.classList.add("hidden");
  if (overlay && overlay.id === "gameModal") stopCurrentGame();
}

function paintAvatar(el, avatar) {
  if (!el) return;
  el.innerHTML = "";
  if (avatar && String(avatar).indexOf("data:image") === 0) {
    const img = document.createElement("img");
    img.className = "avatar-img";
    img.src = avatar;
    img.alt = "";
    el.appendChild(img);
  } else {
    el.textContent = avatar || "\ud83c\udfae";
  }
}

function compressAvatarFile(file, cb) {
  if (!file) return;
  if (!/^image\//.test(file.type)) { toast("That's not an image file! \u274c", "error"); Sound.sfx("lose"); return; }
  if (file.size > 5 * 1024 * 1024) { toast("Image too big \u2014 max 5 MB!", "error"); Sound.sfx("lose"); return; }
  const reader = new FileReader();
  reader.onload = function () {
    const img = new Image();
    img.onload = function () {
      try {
        const c = document.createElement("canvas");
        c.width = 128; c.height = 128;
        const ctx = c.getContext("2d");
        if (!ctx) { cb(String(reader.result)); return; }
        ctx.fillStyle = "#1a1530";
        ctx.fillRect(0, 0, 128, 128);
        const side = Math.min(img.width, img.height);
        ctx.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, 128, 128);
        cb(c.toDataURL("image/jpeg", 0.85));
      } catch (err) { cb(String(reader.result)); }
    };
    img.onerror = function () { toast("Could not read that image! \u274c", "error"); Sound.sfx("lose"); };
    img.src = reader.result;
  };
  reader.onerror = function () { toast("Could not read that file! \u274c", "error"); Sound.sfx("lose"); };
  reader.readAsDataURL(file);
}

function renderAvatarPicker(containerSel, selected, onPick) {
  const box = $(containerSel);
  if (!box) return;
  box.innerHTML = "";

  const isPhoto = selected && String(selected).indexOf("data:image") === 0;
  const upload = document.createElement("label");
  upload.className = "avatar-option avatar-upload" + (isPhoto ? " selected" : "");
  upload.title = lang === "bn" ? "\u09a8\u09bf\u099c\u09c7\u09b0 \u099b\u09ac\u09bf \u0986\u09aa\u09b2\u09cb\u09a1 \u0995\u09b0\u09cb" : "Upload your own photo";
  const icon = document.createElement("span");
  icon.className = "avatar-upload-icon";
  icon.textContent = "\ud83d\udcf7";
  const txt = document.createElement("span");
  txt.className = "avatar-upload-txt";
  txt.textContent = lang === "bn" ? "\u099b\u09ac\u09bf \u09a6\u09be\u0993" : "Photo";
  const input = document.createElement("input");
  input.type = "file";
  input.accept = "image/*";
  input.className = "avatar-file-input";
  upload.appendChild(icon);
  upload.appendChild(txt);
  upload.appendChild(input);
  if (isPhoto) paintAvatar(icon, selected);
  input.addEventListener("change", function () {
    compressAvatarFile(input.files && input.files[0], function (dataURL) {
      if (!dataURL) return;
      input.value = "";
      onPick(dataURL);
      Array.from(box.children).forEach((c) => c.classList.remove("selected"));
      upload.classList.add("selected");
      icon.innerHTML = "";
      paintAvatar(icon, dataURL);
      Sound.sfx("win");
      toast(lang === "bn" ? "\ud83d\udcf7 \u099b\u09ac\u09bf \u09b8\u09c7\u099f \u09b9\u09af\u09bc\u09c7\u0997\u09c7\u099b\u09c7!" : "\ud83d\udcf7 Photo set as your avatar!", "success");
    });
  });
  box.appendChild(upload);

  AVATARS.forEach((a) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "avatar-option" + (a === selected ? " selected" : "");
    btn.textContent = a;
    btn.addEventListener("click", () => {
      Sound.sfx("click");
      onPick(a);
      Array.from(box.children).forEach((c) => c.classList.remove("selected"));
      btn.classList.add("selected");
    });
    box.appendChild(btn);
  });
}

function showAuthError(id, msg) {
  const el = $(id);
  if (!el) return;
  el.textContent = msg;
  el.classList.remove("hidden");
  Sound.sfx("lose");
}

function switchAuthTab(which) {
  const login = $("#loginForm"), signup = $("#signupForm");
  const tabL = $("#tabLogin"), tabS = $("#tabSignup");
  if (!login || !signup || !tabL || !tabS) return;
  const isLogin = which === "login";
  login.classList.toggle("hidden", !isLogin);
  signup.classList.toggle("hidden", isLogin);
  tabL.classList.toggle("active", isLogin);
  tabS.classList.toggle("active", !isLogin);
  const le = $("#loginError"); if (le) le.classList.add("hidden");
  const se = $("#signupError"); if (se) se.classList.add("hidden");
}

function handleSignup(e) {
  e.preventDefault();
  const username = (($("#signupUsername") || {}).value || "").trim();
  const password = ($("#signupPassword") || {}).value || "";
  if (!username || username.length < 3) return showAuthError("signupError", "Username must be at least 3 characters.");
  if (!/^[a-zA-Z0-9_]+$/.test(username)) return showAuthError("signupError", "Use letters, numbers and underscores only.");
  if (password.length < 4) return showAuthError("signupError", "Password must be at least 4 characters.");
  const users = getUsers();
  if (users[username]) return showAuthError("signupError", "That username is already taken. Try another!");
  users[username] = {
    username, password, avatar: signupAvatar, xp: 0, streak: 0,
    lastClaim: null, best: {}, gamesPlayed: 0, joined: new Date().toISOString()
  };
  saveUsers(users);
  LS.set(KEYS.SESSION, username);
  closeModal($("#signupForm"));
  Sound.sfx("win");
  toast("Welcome to LMAO GAMING, " + username + "! 🎉", "success");
  updateAuthUI();
  renderProfile();
  renderLeaderboard();
  renderGames();
}

function handleLogin(e) {
  e.preventDefault();
  const username = (($("#loginUsername") || {}).value || "").trim();
  const password = ($("#loginPassword") || {}).value || "";
  const users = getUsers();
  if (!users[username]) return showAuthError("loginError", "No account found with that username.");
  if (users[username].password !== password) return showAuthError("loginError", "Wrong password. Try again!");
  LS.set(KEYS.SESSION, username);
  closeModal($("#loginForm"));
  Sound.sfx("win");
  toast("Welcome back, " + username + "! 👋", "success");
  updateAuthUI();
  renderProfile();
  renderLeaderboard();
  renderGames();
}

function logout() {
  LS.remove(KEYS.SESSION);
  updateAuthUI();
  renderProfile();
  renderLeaderboard();
  renderGames();
  toast("Logged out. GG! 👋");
}

function updateAuthUI() {
  const user = currentUser();
  const authBtns = $("#authButtons"), chip = $("#userChip");
  if (!authBtns || !chip) return;
  if (user) {
    authBtns.classList.add("hidden");
    chip.classList.remove("hidden");
    paintAvatar($("#chipAvatar"), user.avatar);
    $("#chipName").textContent = user.username;
  } else {
    authBtns.classList.remove("hidden");
    chip.classList.add("hidden");
  }
}

/* ---------------- Daily rewards ---------------- */
const DAILY_REWARDS = [50, 75, 100, 150, 200, 300, 500];

function dayDiff(ts1, ts2) {
  const d1 = new Date(ts1); const d2 = new Date(ts2);
  d1.setHours(0, 0, 0, 0); d2.setHours(0, 0, 0, 0);
  return Math.round((d2 - d1) / 86400000);
}

function renderStreakTrack(streak) {
  const track = $("#streakTrack");
  if (!track) return;
  track.innerHTML = "";
  const doneCount = streak >= 7 ? 7 : streak;
  for (let i = 0; i < 7; i++) {
    const day = document.createElement("div");
    day.className = "streak-day" + (i < doneCount ? " done" : "");
    day.textContent = "D" + (i + 1);
    track.appendChild(day);
  }
}

function claimDaily() {
  const user = currentUser();
  if (!user) { openModal("#authModal"); return; }
  const now = Date.now();
  if (user.lastClaim && dayDiff(user.lastClaim, now) === 0) {
    toast("Already claimed today! Come back tomorrow. ⏳");
    return;
  }
  let streak;
  if (!user.lastClaim) streak = 1;
  else if (dayDiff(user.lastClaim, now) === 1) streak = (user.streak || 0) + 1;
  else streak = 1;

  const dayIndex = (streak - 1) % 7;
  const reward = DAILY_REWARDS[dayIndex];
  updateUser({ lastClaim: now, streak: streak, xp: (user.xp || 0) + reward });
  addWeeklyXP(reward);
  Sound.sfx("coin");
  toast("+" + reward + " XP! Day " + streak + " streak 🔥", "success");
  renderProfile();
  renderLeaderboard();
  renderGames();
  checkBadges();
}

function tickRewardTimer() {
  const user = currentUser();
  const btn = $("#claimBtn"), timer = $("#rewardTimer");
  if (!btn || !timer) return;
  if (!user) {
    btn.disabled = false;
    btn.textContent = t("claimFirst");
    timer.textContent = "";
    return;
  }
  if (user.lastClaim && dayDiff(user.lastClaim, Date.now()) === 0) {
    btn.disabled = true;
    btn.textContent = t("claimToday");
    const next = new Date(user.lastClaim);
    next.setDate(next.getDate() + 1);
    next.setHours(0, 0, 0, 0);
    const ms = next - Date.now();
    const h = Math.floor(ms / 3600000), m = Math.floor((ms % 3600000) / 60000);
    timer.textContent = t("nextReward") + h + "h " + m + "m";
  } else {
    btn.disabled = false;
    btn.textContent = t("claimBtnText");
    timer.textContent = user.streak ? t("curStreak") + user.streak + t("days") : t("startStreak");
  }
}

/* ---------------- Profile dashboard ---------------- */
function renderProfile() {
  const user = currentUser();
  const prompt = $("#profilePrompt"), dash = $("#profileDashboard");
  if (!prompt || !dash) return;
  if (!user) {
    prompt.classList.remove("hidden");
    dash.classList.add("hidden");
    return;
  }
  prompt.classList.add("hidden");
  dash.classList.remove("hidden");

  paintAvatar($("#profileAvatar"), user.avatar);
  $("#profileName").textContent = user.username;
  const joined = new Date(user.joined);
  $("#profileJoined").textContent = t("memberSince") + joined.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });

  const lvl = levelOf(user.xp || 0);
  const into = (user.xp || 0) % XP_PER_LEVEL;
  $("#profileLevel").textContent = "LV " + lvl;
  $("#levelFill").style.width = Math.round((into / XP_PER_LEVEL) * 100) + "%";
  $("#levelNext").textContent = into + "/" + XP_PER_LEVEL + " XP";

  $("#statXP").textContent = (user.xp || 0).toLocaleString();
  $("#statStreak").textContent = user.streak || 0;
  $("#statPlayed").textContent = user.gamesPlayed || 0;
  const bestVals = Object.keys(user.best || {}).map((k) => user.best[k]);
  $("#statBest").textContent = bestVals.length ? Math.max.apply(null, bestVals).toLocaleString() : "0";

  renderStreakTrack(user.streak || 0);
  tickRewardTimer();
  Cloud.renderStatus();
  renderBadges();
  renderWeekly();

  const list = $("#bestScoresList");
  if (list) {
    list.innerHTML = "";
    GAMES.forEach((g) => {
      if (g.hidden) return;
      const li = document.createElement("li");
      const score = (user.best || {})[g.id];
      const scoreEl = document.createElement("span");
      const label = document.createElement("span");
      label.textContent = g.emoji + " " + g.title;
      if (score != null) { scoreEl.className = "best-score"; scoreEl.textContent = score.toLocaleString(); }
      else { scoreEl.className = "best-none"; scoreEl.textContent = t("notPlayed"); }
      li.appendChild(label);
      li.appendChild(scoreEl);
      list.appendChild(li);
    });
  }
}

/* ---------------- Leaderboard ---------------- */
const BOTS = [
  { username: "NeonDestroyer", avatar: "💀", xp: 9120 },
  { username: "PixelReaper", avatar: "👾", xp: 7640 },
  { username: "QuantumLmao", avatar: "🚀", xp: 6180 },
  { username: "ShadowClutch", avatar: "🐉", xp: 4950 },
  { username: "TurboSnail", avatar: "🐌", xp: 3310 },
  { username: "GlitchWitch", avatar: "🦄", xp: 2140 },
  { username: "AFK_Pro", avatar: "🎧", xp: 980 }
];

function renderLeaderboard() {
  const body = $("#leaderboardBody");
  if (!body) return;
  const user = currentUser();
  const rows = BOTS.map(function (b) { return { username: b.username, avatar: b.avatar, xp: b.xp, me: false }; });
  const known = {};
  rows.forEach(function (r) { known[r.username] = true; });
  Object.keys(Cloud.remoteUsers || {}).forEach(function (uname) {
    if (known[uname]) return;
    if (user && uname === user.username) return;
    const ru = Cloud.remoteUsers[uname];
    if (!ru || typeof ru.xp !== "number") return;
    rows.push({ username: uname, avatar: ru.avatar || "\ud83c\udfae", xp: ru.xp, me: false });
  });
  if (user) rows.push({ username: user.username, avatar: user.avatar, xp: user.xp || 0, me: true });
  rows.sort(function (a, b) { return b.xp - a.xp; });
  renderPodium(rows);

  body.innerHTML = "";
  rows.slice(0, 10).forEach(function (r, i) {
    const row = document.createElement("div");
    row.className = "lb-row" + (r.me ? " me" : "") + (i < 3 ? " top" + (i + 1) : "");
    const rank = document.createElement("span");
    rank.className = "lb-rank";
    rank.textContent = ["🥇", "🥈", "🥉"][i] || "#" + (i + 1);
    const player = document.createElement("span");
    player.className = "lb-player";
    const em = document.createElement("span"); em.className = "lb-emoji"; paintAvatar(em, r.avatar);
    const nm = document.createElement("span"); nm.className = "lb-name";
    nm.textContent = r.username + (r.me ? t("you") : "");
    player.appendChild(em); player.appendChild(nm);
    const level = document.createElement("span");
    level.className = "lb-level";
    level.textContent = "LV " + levelOf(r.xp);
    const score = document.createElement("span");
    score.className = "lb-score";
    score.textContent = r.xp.toLocaleString();
    row.appendChild(rank); row.appendChild(player); row.appendChild(level); row.appendChild(score);
    body.appendChild(row);
  });
}


function renderPodium(rows) {
  const pod = $("#podium");
  if (!pod) return;
  pod.innerHTML = "";
  const top3 = rows.slice(0, 3);
  const order = [1, 0, 2];
  order.forEach(function (idx) {
    const r = top3[idx];
    if (!r) return;
    const place = idx + 1;
    const slot = document.createElement("div");
    slot.className = "pod-slot pod-" + place;
    if (place === 1) {
      const crown = document.createElement("div");
      crown.className = "pod-crown";
      crown.textContent = "\ud83c\udfc6";
      slot.appendChild(crown);
    }
    const av = document.createElement("div");
    av.className = "pod-avatar";
    paintAvatar(av, r.avatar);
    const name = document.createElement("div");
    name.className = "pod-name";
    name.textContent = r.username + (r.me ? t("you") : "");
    const xp = document.createElement("div");
    xp.className = "pod-xp";
    xp.textContent = r.xp.toLocaleString() + " XP \u2022 LV " + levelOf(r.xp);
    const bar = document.createElement("div");
    bar.className = "pod-bar";
    bar.textContent = String(place);
    slot.appendChild(av);
    slot.appendChild(name);
    slot.appendChild(xp);
    slot.appendChild(bar);
    pod.appendChild(slot);
  });
}

/* ---------------- Badges / Achievements ---------------- */
const BADGES = [
  { id: "first", emoji: "🎯", name: "First Blood", check: function (u) { return (u.gamesPlayed || 0) >= 1; } },
  { id: "serious", emoji: "🎮", name: "Getting Serious", check: function (u) { return (u.gamesPlayed || 0) >= 10; } },
  { id: "addict", emoji: "🕹️", name: "Arcade Addict", check: function (u) { return (u.gamesPlayed || 0) >= 25; } },
  { id: "fire", emoji: "🔥", name: "On Fire", check: function (u) { return (u.streak || 0) >= 3; } },
  { id: "unstoppable", emoji: "💥", name: "Unstoppable", check: function (u) { return (u.streak || 0) >= 7; } },
  { id: "rising", emoji: "⭐", name: "Rising Star", check: function (u) { return (u.xp || 0) >= 500; } },
  { id: "superstar", emoji: "🌟", name: "Superstar", check: function (u) { return (u.xp || 0) >= 2000; } },
  { id: "legend", emoji: "👑", name: "Legend", check: function (u) { return (u.xp || 0) >= 5000; } },
  { id: "sharp", emoji: "🧠", name: "Sharp Mind", check: function (u) { return (u.best && u.best.memory || 0) >= 600; } },
  { id: "quick", emoji: "⚡", name: "Quick Draw", check: function (u) { return (u.best && u.best.reaction || 0) >= 800; } },
  { id: "speed", emoji: "🏍️", name: "Speed Demon", check: function (u) { return (u.best && u.best.race || 0) >= 300; } },
  { id: "perfection", emoji: "💯", name: "Perfectionist", check: function (u) { return Object.keys(u.best || {}).some(function (k) { return u.best[k] >= 1000; }); } }
];

function checkBadges() {
  const user = currentUser();
  if (!user) return;
  const earned = user.badges || [];
  let newOnes = [];
  BADGES.forEach(function (b) {
    if (earned.indexOf(b.id) === -1 && b.check(user)) newOnes.push(b);
  });
  if (newOnes.length) {
    updateUser({ badges: earned.concat(newOnes.map(function (b) { return b.id; })) });
    newOnes.forEach(function (b, i) {
      setTimeout(function () {
        Sound.sfx("win");
        toast("🏅 Badge earned: " + b.emoji + " " + b.name + "!", "success");
      }, i * 900);
    });
  }
}

function renderBadges() {
  const grid = $("#badgesGrid");
  if (!grid) return;
  const user = currentUser();
  const earned = user ? (user.badges || []) : [];
  grid.innerHTML = "";
  BADGES.forEach(function (b) {
    const cell = document.createElement("div");
    cell.className = "badge-cell" + (earned.indexOf(b.id) !== -1 ? " earned" : "");
    cell.title = b.name;
    const em = document.createElement("span");
    em.className = "badge-emoji";
    em.textContent = b.emoji;
    const nm = document.createElement("span");
    nm.textContent = b.name;
    cell.appendChild(em);
    cell.appendChild(nm);
    grid.appendChild(cell);
  });
}

/* ---------------- Weekly Challenge ---------------- */
const WEEKLY_GOAL = 300;

function weekKey() {
  const d = new Date();
  const start = new Date(d.getFullYear(), 0, 1);
  const wk = Math.ceil(((d - start) / 86400000 + start.getDay() + 1) / 7);
  return d.getFullYear() + "-W" + wk;
}

function addWeeklyXP(amount) {
  const user = currentUser();
  if (!user) return;
  const key = weekKey();
  const w = (user.weekly && user.weekly.key === key) ? user.weekly : { key: key, xp: 0, claimed: false };
  w.xp += amount;
  updateUser({ weekly: w });
}

function renderWeekly() {
  const user = currentUser();
  const desc = $("#weeklyDesc"), badge = $("#weeklyBadge"), fill = $("#weeklyFill"), btn = $("#weeklyClaimBtn");
  if (!badge || !fill || !btn) return;
  if (!user) {
    desc.textContent = t("weeklyDescText");
    badge.textContent = "0/" + WEEKLY_GOAL;
    fill.style.width = "0%";
    btn.disabled = true;
    return;
  }
  const key = weekKey();
  const w = (user.weekly && user.weekly.key === key) ? user.weekly : { key: key, xp: 0, claimed: false };
  desc.textContent = t("weeklyDescText");
  badge.textContent = Math.min(w.xp, WEEKLY_GOAL) + "/" + WEEKLY_GOAL;
  fill.style.width = Math.min(100, Math.round((w.xp / WEEKLY_GOAL) * 100)) + "%";
  if (w.claimed) {
    btn.disabled = true;
    btn.innerHTML = t("weeklyClaimed");
  } else {
    btn.disabled = w.xp < WEEKLY_GOAL;
    btn.innerHTML = "🎁 " + t("weeklyBtn");
  }
}

function claimWeekly() {
  const user = currentUser();
  if (!user) return;
  const key = weekKey();
  const w = (user.weekly && user.weekly.key === key) ? user.weekly : { key: key, xp: 0, claimed: false };
  if (w.claimed || w.xp < WEEKLY_GOAL) return;
  w.claimed = true;
  updateUser({ weekly: w, xp: (user.xp || 0) + 100 });
  addWeeklyXP(0);
  Sound.sfx("coin");
  toast("📅 Weekly bonus claimed: +100 XP!", "success");
  renderProfile();
  renderLeaderboard();
  checkBadges();
}

/* ---------------- Games grid + search/filter ---------------- */
let activeFilter = "all";

function renderGames() {
  const grid = $("#gamesGrid"), empty = $("#gamesEmpty");
  const searchEl = $("#gameSearch");
  const search = ((searchEl && searchEl.value) || "").toLowerCase().trim();
  if (!grid) return;
  const user = currentUser();
  grid.innerHTML = "";

  const visible = GAMES.filter(function (g) {
    if (g.hidden) return false;
    const matchFilter = activeFilter === "all" || g.category === activeFilter;
    const matchSearch = !search || g.title.toLowerCase().indexOf(search) !== -1 || g.desc.toLowerCase().indexOf(search) !== -1 || g.category.indexOf(search) !== -1;
    return matchFilter && matchSearch;
  });

  if (empty) empty.classList.toggle("hidden", visible.length > 0);

  visible.forEach(function (g, idx) {
    const card = document.createElement("div");
    card.className = "game-card";
    card.style.animationDelay = (idx * 0.07) + "s";
    const best = user ? (user.best || {})[g.id] : null;

    const emoji = document.createElement("span");
    emoji.className = "game-emoji";
    emoji.textContent = g.emoji;
    const title = document.createElement("h3");
    title.textContent = g.title;
    const desc = document.createElement("p");
    desc.textContent = (lang === "bn" && g.descBn) ? g.descBn : g.desc;
    const meta = document.createElement("div");
    meta.className = "game-meta";
    const tag = document.createElement("span");
    tag.className = "game-tag";
    tag.textContent = CATEGORIES[g.category];
    meta.appendChild(tag);
    if (best != null) {
      const b = document.createElement("span");
      b.className = "game-best";
      b.textContent = t("best") + best.toLocaleString();
      meta.appendChild(b);
    }
    const play = document.createElement("button");
    play.className = "play-btn";
    play.textContent = t("playNow");
    play.addEventListener("click", function (e) { e.stopPropagation(); openGame(g.id); });
    card.appendChild(emoji); card.appendChild(title); card.appendChild(desc); card.appendChild(meta); card.appendChild(play);
    card.addEventListener("click", function () { openGame(g.id); });
    grid.appendChild(card);
  });
}

/* ---------------- Game modal plumbing ---------------- */
let gameTimers = [];
let gameKeyHandlers = [];
function addTimer(t) { gameTimers.push(t); }
function addKeyHandler(fn) { gameKeyHandlers.push(fn); document.addEventListener("keydown", fn); }
function stopCurrentGame() {
  gameTimers.forEach(function (t) { clearInterval(t); clearTimeout(t); });
  gameTimers = [];
  gameKeyHandlers.forEach(function (fn) { document.removeEventListener("keydown", fn); });
  gameKeyHandlers = [];
  document.removeEventListener("keydown", keyHandler);
  Cloud.leaveDuel();
}

function awardXP(gameId, score, xp) {
  const user = currentUser();
  if (!user) {
    toast("Log in to save your score and earn XP! 🔒");
    return;
  }
  const best = Object.assign({}, user.best || {});
  const isRecord = best[gameId] == null || score > best[gameId];
  if (isRecord) best[gameId] = score;
  updateUser({ best: best, xp: (user.xp || 0) + xp, gamesPlayed: (user.gamesPlayed || 0) + 1 });
  addWeeklyXP(xp);
  toast((isRecord ? "🏆 NEW HIGH SCORE! " : "") + "+" + xp + " XP earned", "success");
  renderProfile();
  renderLeaderboard();
  renderGames();
  checkBadges();
}

function openGame(id) {
  const game = GAMES.find(function (g) { return g.id === id; });
  if (!game) return;
  stopCurrentGame();
  const t = $("#gameModalTitle");
  if (t) t.textContent = game.emoji + " " + game.title;
  openModal("#gameModal");
  document.addEventListener("keydown", keyHandler);
  if (id === "click") gameClick();
  else if (id === "reaction") gameReaction();
  else if (id === "memory") gameMemory();
  else if (id === "guess") gameGuess();
  else if (id === "whack") gameWhack();
  else if (id === "snake") gameSnake();
  else if (id === "race") gameRace();
  else if (id === "blaster") gameBlaster();
  else if (id === "aim") gameAim();
  else if (id === "runner") gameRunner();
  else if (id === "maze") gameMaze();
  else if (id === "duel") gameDuel();
  else if (id === "car") gameCar();
  else if (id === "survival3d") gameSurvival3d();
}

function keyHandler(e) {
  if (e.key === "Escape") {
    const overlay = $("#gameModal");
    if (overlay && !overlay.classList.contains("hidden")) {
      overlay.classList.add("hidden");
      stopCurrentGame();
    }
  }
}

function stageHTML(html) {
  const stage = $("#gameStage");
  if (stage) stage.innerHTML = html;
  return stage;
}

function resultScreen(title, scoreLabel, xp, replayFn) {
  stageHTML(
    '<div class="game-result">' +
      '<div class="result-big">' + title + '</div>' +
      '<p>' + scoreLabel + '</p>' +
      (currentUser() ? '<p class="result-xp">+' + xp + ' XP earned</p>' : '<p class="result-xp">Log in to earn XP!</p>') +
      '<button class="btn btn-primary" id="replayBtn">🔄 Play Again</button>' +
    '</div>'
  );
  const btn = $("#replayBtn");
  if (btn) btn.addEventListener("click", replayFn);
}

/* ---------- Game 1: Mini Click Challenge ---------- */
function gameClick() {
  let score = 0, timeLeft = 10, running = false;
  stageHTML(
    '<p class="game-desc">Click the orb as many times as you can in 10 seconds!</p>' +
    '<div class="game-hud"><span>Score: <b id="cScore">0</b></span><span>Time: <b id="cTime">10</b>s</span></div>' +
    '<button class="click-target" id="clickOrb">🖱️</button>'
  );
  const orb = $("#clickOrb");
  if (!orb) return;
  orb.addEventListener("click", function () {
    if (!running) {
      running = true;
      const iv = setInterval(function () {
        timeLeft--;
        const t = $("#cTime");
        if (t) t.textContent = timeLeft;
        if (timeLeft <= 0) {
          clearInterval(iv);
          orb.disabled = true;
          orb.style.opacity = "0.4";
          Sound.sfx(score > 30 ? "win" : "point");
          const xp = Math.max(10, Math.round(score * 1.5));
          resultScreen("TIME'S UP! ⏱️", "You clicked <b>" + score + "</b> times", xp, gameClick);
          awardXP("click", score, xp);
        }
      }, 1000);
      addTimer(iv);
    }
    score++;
    const s = $("#cScore");
    if (s) s.textContent = score;
    orb.classList.remove("bump");
    void orb.offsetWidth;
    orb.classList.add("bump");
    Sound.sfx("click");
  });
}

/* ---------- Game 2: Reaction Test ---------- */
function gameReaction() {
  let state = "idle", goTime = 0, timeout = null, best = null;
  stageHTML(
    '<p class="game-desc">Click when the pad turns <b style="color:var(--success)">GREEN</b>. Click too early and you lose the round!</p>' +
    '<button class="reaction-pad" id="rxPad">Click to Start</button>' +
    '<p id="rxResult" style="color:var(--neon-2);font-weight:700"></p>'
  );
  const pad = $("#rxPad"), out = $("#rxResult");
  if (!pad) return;
  pad.addEventListener("click", function () {
    if (state === "idle") {
      state = "waiting";
      pad.textContent = "Wait for GREEN...";
      pad.classList.add("ready");
      timeout = setTimeout(function () {
        state = "go";
        goTime = performance.now();
        pad.classList.remove("ready");
        pad.classList.add("go");
        pad.textContent = "CLICK NOW!";
        Sound.sfx("point");
      }, 1200 + Math.random() * 2500);
      addTimer(timeout);
    } else if (state === "waiting") {
      if (timeout) clearTimeout(timeout);
      state = "idle";
      pad.classList.remove("ready");
      pad.textContent = ":( Too early! Click to retry";
      Sound.sfx("lose");
    } else if (state === "go") {
      const ms = Math.round(performance.now() - goTime);
      state = "idle";
      pad.classList.remove("go");
      pad.textContent = "Click to play again";
      if (best == null || ms < best) best = ms;
      if (out) out.textContent = "Reaction: " + ms + " ms (session best: " + best + " ms)";
      Sound.sfx(ms < 300 ? "win" : "point");
      const xp = Math.max(10, Math.round((600 - ms) / 3));
      const score = 1000 - ms > 0 ? 1000 - ms : 0;
      resultScreen(ms + " ms ⚡", ms < 200 ? "Superhuman reflexes!" : ms < 350 ? "Sharp reflexes!" : "Not bad!", xp, gameReaction);
      awardXP("reaction", score, xp);
    }
  });
}

/* ---------- Game 3: Memory Match ---------- */
function gameMemory() {
  const emojis = ["🎮", "👾", "🚀", "🔥", "💀", "🐉", "⚡", "🌟"];
  const deck = emojis.concat(emojis).sort(function () { return Math.random() - 0.5; });
  let first = null, lock = false, moves = 0, matched = 0;
  stageHTML(
    '<div class="game-hud"><span>Moves: <b id="mMoves">0</b></span><span>Pairs: <b id="mPairs">0</b>/8</span></div>' +
    '<div class="memory-grid" id="memGrid"></div>'
  );
  const grid = $("#memGrid");
  if (!grid) return;
  deck.forEach(function (em) {
    const c = document.createElement("button");
    c.className = "memory-card";
    c.dataset.emoji = em;
    c.textContent = em;
    c.addEventListener("click", function () {
      if (lock || c.classList.contains("flipped") || c.classList.contains("matched")) return;
      c.classList.add("flipped");
      Sound.sfx("click");
      if (!first) { first = c; return; }
      moves++;
      const mv = $("#mMoves");
      if (mv) mv.textContent = moves;
      if (first.dataset.emoji === c.dataset.emoji) {
        first.classList.add("matched");
        c.classList.add("matched");
        first = null;
        matched++;
        const pr = $("#mPairs");
        if (pr) pr.textContent = matched;
        Sound.sfx("point");
        if (matched === 8) {
          Sound.sfx("win");
          const score = Math.max(100, 800 - moves * 20);
          const xp = Math.max(20, Math.round(score / 4));
          resultScreen("PERFECT MEMORY! 🧠", "Solved in <b>" + moves + "</b> moves", xp, gameMemory);
          awardXP("memory", score, xp);
        }
      } else {
        lock = true;
        const a = first;
        first = null;
        a.classList.add("shake"); c.classList.add("shake");
        setTimeout(function () {
          a.classList.remove("flipped", "shake");
          c.classList.remove("flipped", "shake");
          lock = false;
        }, 650);
      }
    });
    grid.appendChild(c);
  });
}

/* ---------- Game 4: Number Hack ---------- */
function gameGuess() {
  const secret = Math.floor(Math.random() * 100) + 1;
  let tries = 0;
  const MAX = 7;
  stageHTML(
    '<p class="game-desc">A secret number between <b>1 and 100</b> is locked in. You have <b>7</b> attempts.</p>' +
    '<div class="guess-input-row">' +
      '<input type="number" id="gInput" min="1" max="100" placeholder="Enter number..." />' +
      '<button class="btn btn-primary" id="gBtn">Hack</button>' +
    '</div>' +
    '<div class="guess-log" id="gLog"></div>'
  );
  const input = $("#gInput"), btn = $("#gBtn"), log = $("#gLog");
  if (!input || !btn) return;
  function submit() {
    const val = parseInt(input.value, 10);
    if (isNaN(val) || val < 1 || val > 100) { toast("Enter a number from 1 to 100!", "error"); return; }
    tries++;
    if (val === secret) {
      Sound.sfx("win");
      const score = Math.max(100, 700 - (tries - 1) * 100);
      const xp = Math.round(score / 3);
      resultScreen("SYSTEM HACKED! 🔓", "Cracked the code <b>" + secret + "</b> in " + tries + " tries", xp, gameGuess);
      awardXP("guess", score, xp);
      return;
    }
    const row = document.createElement("div");
    row.className = val < secret ? "low" : "high";
    row.textContent = val + " is too " + (val < secret ? "LOW ⬆️" : "HIGH ⬇️") + " (try " + tries + "/" + MAX + ")";
    if (log) log.prepend(row);
    Sound.sfx("click");
    input.value = "";
    input.focus();
    if (tries >= MAX) {
      Sound.sfx("lose");
      resultScreen("ACCESS DENIED 🔒", "The code was <b>" + secret + "</b>. So close!", 5, gameGuess);
      awardXP("guess", 0, 5);
    }
  }
  btn.addEventListener("click", submit);
  input.addEventListener("keydown", function (e) { if (e.key === "Enter") submit(); });
  input.focus();
}

/* ---------- Game 5: Neon Whack ---------- */
function gameWhack() {
  let score = 0, timeLeft = 20, bugIndex = -1;
  stageHTML(
    '<p class="game-desc">Smash the 👾 bugs the moment they appear. 20 seconds on the clock!</p>' +
    '<div class="game-hud"><span>Score: <b id="wScore">0</b></span><span>Time: <b id="wTime">20</b>s</span></div>' +
    '<div class="whack-grid" id="whackGrid"></div>'
  );
  const grid = $("#whackGrid");
  if (!grid) return;
  const holes = [];
  function moveBug() {
    if (bugIndex >= 0) { holes[bugIndex].classList.remove("bug"); holes[bugIndex].textContent = ""; }
    let next;
    do { next = Math.floor(Math.random() * 9); } while (next === bugIndex);
    bugIndex = next;
    holes[bugIndex].textContent = "👾";
    holes[bugIndex].classList.add("bug");
  }
  for (let i = 0; i < 9; i++) {
    const h = document.createElement("button");
    h.className = "whack-hole";
    h.addEventListener("click", function () {
      if (bugIndex === holes.indexOf(h) && timeLeft > 0) {
        score++;
        const s = $("#wScore");
        if (s) s.textContent = score;
        Sound.sfx("point");
        moveBug();
      } else {
        Sound.sfx("click");
      }
    });
    grid.appendChild(h);
    holes.push(h);
  }
  moveBug();
  const iv = setInterval(function () {
    timeLeft--;
    const t = $("#wTime");
    if (t) t.textContent = timeLeft;
    if (timeLeft % 3 === 0 && timeLeft > 0) moveBug();
    if (timeLeft <= 0) {
      clearInterval(iv);
      if (bugIndex >= 0) { holes[bugIndex].classList.remove("bug"); holes[bugIndex].textContent = ""; }
      Sound.sfx(score > 15 ? "win" : "lose");
      const xp = Math.max(10, score * 3);
      resultScreen("BUGS TERMINATED! 👾", "You smashed <b>" + score + "</b> bugs", xp, gameWhack);
      awardXP("whack", score, xp);
    }
  }, 1000);
  addTimer(iv);
}

/* ---------- Game 6: Neon Snake ---------- */
function gameSnake() {
  stageHTML(
    '<p class="game-desc">Arrow keys / WASD or the pad below — eat the ⚡ orbs, don\'t hit the walls or yourself!</p>' +
    '<div class="game-hud"><span>Score: <b id="sScore">0</b></span></div>' +
    '<canvas id="snakeCanvas" width="320" height="320" class="snake-canvas"></canvas>' +
    '<div class="snake-pad">' +
      '<button class="snake-key" data-dir="up">▲</button>' +
      '<div>' +
        '<button class="snake-key" data-dir="left">◀</button>' +
        '<button class="snake-key" data-dir="down">▼</button>' +
        '<button class="snake-key" data-dir="right">▶</button>' +
      '</div>' +
    '</div>'
  );
  const canvas = $("#snakeCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext ? canvas.getContext("2d") : null;
  const CELL = 16, COLS = 20, ROWS = 20;
  let snake = [{ x: 10, y: 10 }, { x: 9, y: 10 }, { x: 8, y: 10 }];
  let dir = { x: 1, y: 0 }, nextDir = { x: 1, y: 0 };
  let score = 0, dead = false, started = false, speed = 130;

  function spawnFood() {
    let f;
    do {
      f = { x: Math.floor(Math.random() * COLS), y: Math.floor(Math.random() * ROWS) };
    } while (snake.some(function (s) { return s.x === f.x && s.y === f.y; }));
    return f;
  }
  let food = spawnFood();

  function setDir(d) {
    if (dead) return;
    const map = { up: { x: 0, y: -1 }, down: { x: 0, y: 1 }, left: { x: -1, y: 0 }, right: { x: 1, y: 0 } };
    const nd = map[d];
    if (!nd) return;
    if (nd.x === -dir.x && nd.y === -dir.y) return;
    nextDir = nd;
    if (!started) start();
  }

  function draw() {
    if (!ctx) return;
    ctx.fillStyle = "#0d0b18";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "rgba(47, 107, 255, 0.08)";
    for (let gx = 0; gx < COLS; gx++) {
      for (let gy = 0; gy < ROWS; gy++) {
        ctx.fillRect(gx * CELL, gy * CELL, 1, 1);
      }
    }
    ctx.shadowColor = "#34d399";
    ctx.shadowBlur = 12;
    ctx.fillStyle = "#34d399";
    ctx.fillRect(food.x * CELL + 3, food.y * CELL + 3, CELL - 6, CELL - 6);
    ctx.shadowColor = "#2f6bff";
    snake.forEach(function (seg, i) {
      ctx.fillStyle = i === 0 ? "#ff4d6d" : "#2f6bff";
      ctx.shadowBlur = i === 0 ? 16 : 8;
      ctx.fillRect(seg.x * CELL + 1, seg.y * CELL + 1, CELL - 2, CELL - 2);
    });
    ctx.shadowBlur = 0;
  }

  function gameOver() {
    dead = true;
    if (loop) clearInterval(loop);
    Sound.sfx("lose");
    const xp = Math.max(10, score * 8 + 10);
    resultScreen("GAME OVER 🐍", "Final length score: <b>" + score + "</b>", xp, gameSnake);
    awardXP("snake", score, xp);
  }

  function step() {
    if (dead) return;
    dir = nextDir;
    const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };
    if (head.x < 0 || head.y < 0 || head.x >= COLS || head.y >= ROWS ||
        snake.some(function (s) { return s.x === head.x && s.y === head.y; })) {
      gameOver();
      return;
    }
    snake.unshift(head);
    if (head.x === food.x && head.y === food.y) {
      score++;
      const s = $("#sScore");
      if (s) s.textContent = score;
      food = spawnFood();
      Sound.sfx("point");
    } else {
      snake.pop();
    }
    draw();
  }

  let loop = null;
  function start() {
    started = true;
    loop = setInterval(step, speed);
    addTimer(loop);
  }

  const KEYS = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right", w: "up", s: "down", a: "left", d: "right", W: "up", S: "down", A: "left", D: "right" };
  addKeyHandler(function (e) {
    const overlay = $("#gameModal");
    if (!overlay || overlay.classList.contains("hidden")) return;
    if (KEYS[e.key]) {
      e.preventDefault();
      setDir(KEYS[e.key]);
    }
  });

  $$(".snake-key").forEach(function (btn) {
    btn.addEventListener("click", function () { setDir(btn.dataset.dir); Sound.sfx("click"); });
  });

  draw();
}

/* ---------- Game 7: Typing Bike Race ---------- */
function gameRace() {
  let timeLeft = 30, you = 0, ai = 0, words = 0, over = false, mainIv = null, aiIv = null;
  stageHTML(
    '<p class="game-desc">Type each word and it auto-confirms — every word pedals you forward. Beat the rival 🤖 in 30s!</p>' +
    '<div class="game-hud"><span>Time: <b id="rTime">30</b>s</span><span>Words: <b id="rWords">0</b></span></div>' +
    '<div class="race-track">' +
      '<div class="race-lane"><span class="race-lane-label">YOU 🏍️</span><span class="race-bike" id="raceYou" style="left:0%">🏍️</span><span class="race-finish">🏁</span></div>' +
      '<div class="race-lane"><span class="race-lane-label">RIVAL 🤖</span><span class="race-bike rival" id="raceAi" style="left:0%">🤖</span><span class="race-finish">🏁</span></div>' +
    '</div>' +
    '<div class="race-word" id="raceWord"></div>' +
    '<input type="text" class="typing-input" id="raceInput" placeholder="type here..." autocomplete="off" autocapitalize="off" spellcheck="false" />'
  );
  const input = $("#raceInput"), wordEl = $("#raceWord");
  if (!input || !wordEl) return;
  let current = "";

  function nextWord() {
    current = RACE_WORDS[Math.floor(Math.random() * RACE_WORDS.length)];
    wordEl.textContent = current;
    input.value = "";
  }

  function updateBikes() {
    const yb = $("#raceYou"), ab = $("#raceAi");
    if (yb) yb.style.left = Math.min(94, you) + "%";
    if (ab) ab.style.left = Math.min(94, ai) + "%";
  }

  function end() {
    if (over) return;
    over = true;
    if (mainIv) clearInterval(mainIv);
    if (aiIv) clearInterval(aiIv);
    input.disabled = true;
    const won = you > ai;
    Sound.sfx(won ? "win" : "lose");
    const score = words * 10 + (won ? 200 : 0);
    const xp = Math.max(10, Math.round(score / 3));
    resultScreen(won ? "YOU WIN! 🏆" : "RIVAL WINS 🤖", "Typed <b>" + words + "</b> words — " + (won ? "champion rider!" : "so close!"), xp, gameRace);
    awardXP("race", score, xp);
  }

  input.addEventListener("input", function () {
    if (over) return;
    if (input.value.trim().toLowerCase() === current) {
      words++;
      const w = $("#rWords");
      if (w) w.textContent = words;
      you += 4.5;
      updateBikes();
      Sound.sfx("point");
      if (you >= 100) { end(); return; }
      nextWord();
    }
  });

  nextWord();
  input.focus();

  aiIv = setInterval(function () {
    if (over) return;
    ai += 2.2 + Math.random() * 1.4;
    updateBikes();
    if (ai >= 100) end();
  }, 1000);
  addTimer(aiIv);

  mainIv = setInterval(function () {
    if (over) return;
    timeLeft--;
    const t = $("#rTime");
    if (t) t.textContent = timeLeft;
    if (timeLeft <= 0) end();
  }, 1000);
  addTimer(mainIv);
}

/* ---------- Game 8: Type Blaster ---------- */
function gameBlaster() {
  let lives = 3, score = 0, timeLeft = 45, over = false, fallSpeed = 0.45, words = [];
  let spawnIv = null, moveIv = null, mainIv = null;
  stageHTML(
    '<p class="game-desc">Type the falling words before they hit the ground. 3 lives — miss 3 and it\'s over!</p>' +
    '<div class="game-hud"><span>Time: <b id="bTime">45</b>s</span><span>Lives: <b id="bLives">❤️❤️❤️</b></span><span>Score: <b id="bScore">0</b></span></div>' +
    '<div class="blaster-field" id="blasterField"><div class="blaster-ground"></div></div>' +
    '<input type="text" class="typing-input" id="blInput" placeholder="type the words..." autocomplete="off" autocapitalize="off" spellcheck="false" />'
  );
  const field = $("#blasterField"), input = $("#blInput");
  if (!field || !input) return;

  function end() {
    if (over) return;
    over = true;
    if (spawnIv) clearInterval(spawnIv);
    if (moveIv) clearInterval(moveIv);
    if (mainIv) clearInterval(mainIv);
    input.disabled = true;
    Sound.sfx(score > 15 ? "win" : "lose");
    const xp = Math.max(10, score);
    resultScreen("BLASTER DOWN 💥", "You destroyed <b>" + (score / 10) + "</b> words — score " + score, xp, gameBlaster);
    awardXP("blaster", score, xp);
  }

  function spawn() {
    if (over) return;
    const text = BLASTER_WORDS[Math.floor(Math.random() * BLASTER_WORDS.length)];
    const el = document.createElement("span");
    el.className = "blaster-word";
    el.textContent = text;
    el.style.left = (5 + Math.random() * 70) + "%";
    el.style.top = "0%";
    field.appendChild(el);
    words.push({ el: el, text: text, y: 0 });
  }

  function loseLife(w) {
    lives--;
    w.el.remove();
    words = words.filter(function (x) { return x !== w; });
    const l = $("#bLives");
    if (l) l.textContent = lives > 0 ? new Array(lives + 1).join("❤️") : "💔";
    Sound.sfx("lose");
    field.classList.add("shake");
    setTimeout(function () { field.classList.remove("shake"); }, 300);
    if (lives <= 0) end();
  }

  spawnIv = setInterval(function () {
    spawn();
    fallSpeed += 0.02;
  }, 2200);
  addTimer(spawnIv);

  moveIv = setInterval(function () {
    if (over) return;
    words.forEach(function (w) {
      w.y += fallSpeed;
      w.el.style.top = w.y + "%";
      if (w.y >= 84) loseLife(w);
    });
  }, 60);
  addTimer(moveIv);

  mainIv = setInterval(function () {
    if (over) return;
    timeLeft--;
    const t = $("#bTime");
    if (t) t.textContent = timeLeft;
    if (timeLeft <= 0) end();
  }, 1000);
  addTimer(mainIv);

  input.addEventListener("input", function () {
    if (over) return;
    const val = input.value.trim().toLowerCase();
    if (!val) return;
    const hit = words.find(function (w) { return w.text === val; });
    if (hit) {
      score += 10;
      const s = $("#bScore");
      if (s) s.textContent = score;
      hit.el.classList.add("hit");
      const el = hit.el;
      setTimeout(function () { el.remove(); }, 200);
      words = words.filter(function (x) { return x !== hit; });
      input.value = "";
      Sound.sfx("point");
    }
  });

  spawn();
  input.focus();
}

/* ---------- Game 9: Aim Trainer ---------- */
function gameAim() {
  let hits = 0, timeLeft = 20, over = false, size = 46;
  let mainIv = null;
  stageHTML(
    '<p class="game-desc">Smash the neon targets as fast as you can. 20 seconds — go!</p>' +
    '<div class="game-hud"><span>Time: <b id="aTime">20</b>s</span><span>Hits: <b id="aHits">0</b></span><span>Last: <b id="aLast">—</b></span></div>' +
    '<div class="aim-field" id="aimField"></div>'
  );
  const field = $("#aimField");
  if (!field) return;
  let lastSpawn = 0;

  function spawnTarget() {
    const old = field.querySelector(".aim-target");
    if (old) old.remove();
    size = Math.max(26, 46 - hits * 1.2);
    const el = document.createElement("button");
    el.className = "aim-target";
    el.style.width = size + "px";
    el.style.height = size + "px";
    el.style.left = (Math.random() * (field.clientWidth - size - 8) + 4) + "px";
    el.style.top = (Math.random() * (field.clientHeight - size - 8) + 4) + "px";
    el.addEventListener("click", function (e) {
      e.stopPropagation();
      if (over) return;
      const now = performance.now();
      if (lastSpawn) {
        const l = $("#aLast");
        if (l) l.textContent = Math.round(now - lastSpawn) + "ms";
      }
      lastSpawn = now;
      hits++;
      const h = $("#aHits");
      if (h) h.textContent = hits;
      Sound.sfx("point");
      spawnTarget();
    });
    field.appendChild(el);
  }

  field.addEventListener("click", function () {
    if (!over) Sound.sfx("click");
  });

  spawnTarget();
  mainIv = setInterval(function () {
    if (over) return;
    timeLeft--;
    const tl = $("#aTime");
    if (tl) tl.textContent = timeLeft;
    if (timeLeft <= 0) {
      over = true;
      clearInterval(mainIv);
      const t2 = field.querySelector(".aim-target");
      if (t2) t2.remove();
      Sound.sfx(hits > 15 ? "win" : "point");
      const score = hits * 10;
      const xp = Math.max(10, hits * 4);
      resultScreen("AIM COMPLETE 🎯", "You hit <b>" + hits + "</b> targets", xp, gameAim);
      awardXP("aim", score, xp);
    }
  }, 1000);
  addTimer(mainIv);
}

/* ---------- Game 10: Neon Runner ---------- */
function gameRunner() {
  const canvas = document.createElement("canvas");
  canvas.width = 320; canvas.height = 200;
  canvas.className = "runner-canvas";
  stageHTML("");
  const stage = $("#gameStage");
  stage.appendChild(canvas);
  const desc = document.createElement("p");
  desc.className = "game-desc";
  desc.textContent = lang === "bn" ? "Space / ট্যাপ করে জাম্প দাও!" : "Press Space / tap to jump!";
  stage.insertBefore(desc, canvas);
  const hud = document.createElement("div");
  hud.className = "game-hud";
  hud.innerHTML = '<span>Distance: <b id="rnDist">0</b>m</span>';
  stage.appendChild(hud);

  const ctx = canvas.getContext ? canvas.getContext("2d") : null;
  if (!ctx) return;
  const GROUND = 170, PX = 40, PSIZE = 22;
  let py = GROUND - PSIZE, vy = 0, obstacles = [], frame = 0, dist = 0, over = false, speed = 4, loop = null;

  function jump() {
    if (over) return;
    if (py >= GROUND - PSIZE) { vy = -12; Sound.sfx("click"); }
  }

  function keyFn(e) {
    if (e.key === " " || e.key === "ArrowUp" || e.key === "w" || e.key === "W") {
      e.preventDefault();
      jump();
    }
  }
  addKeyHandler(keyFn);
  canvas.addEventListener("click", jump);

  function gameOverRun() {
    if (over) return;
    over = true;
    if (loop) clearInterval(loop);
    Sound.sfx("lose");
    const meters = Math.floor(dist / 10);
    const xp = Math.max(10, Math.round(meters / 2));
    resultScreen("CRASHED! 🏃", "You ran <b>" + meters + "</b> meters", xp, gameRunner);
    awardXP("runner", meters, xp);
  }

  loop = setInterval(function () {
    if (over) return;
    frame++;
    dist += speed;
    speed = 4 + dist / 600;
    vy += 0.75;
    py += vy;
    if (py > GROUND - PSIZE) { py = GROUND - PSIZE; vy = 0; }
    if (frame % Math.max(38, 85 - Math.floor(dist / 150)) === 0) {
      obstacles.push({ x: canvas.width, w: 12 + Math.random() * 14, h: 18 + Math.random() * 18 });
    }
    ctx.fillStyle = "#0d0b18";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = "rgba(47, 107, 255, 0.5)";
    ctx.beginPath(); ctx.moveTo(0, GROUND + 1); ctx.lineTo(canvas.width, GROUND + 1); ctx.stroke();
    ctx.fillStyle = "rgba(47, 107, 255, 0.08)";
    for (let i = 0; i < 8; i++) {
      const sx = (i * 60 - (dist % 60) + canvas.width) % (canvas.width + 60);
      ctx.fillRect(sx, GROUND - 40, 2, 40);
    }
    ctx.shadowColor = "#ff4d6d"; ctx.shadowBlur = 14;
    ctx.fillStyle = "#ff4d6d";
    ctx.fillRect(PX, py, PSIZE, PSIZE);
    ctx.shadowColor = "#f43f5e";
    ctx.fillStyle = "#f43f5e";
    for (let i = obstacles.length - 1; i >= 0; i--) {
      const o = obstacles[i];
      o.x -= speed;
      if (o.x + o.w < 0) { obstacles.splice(i, 1); continue; }
      ctx.fillRect(o.x, GROUND - o.h, o.w, o.h);
      if (PX + PSIZE > o.x && PX < o.x + o.w && py + PSIZE > GROUND - o.h) gameOverRun();
    }
    ctx.shadowBlur = 0;
    const d = $("#rnDist");
    if (d) d.textContent = Math.floor(dist / 10);
  }, 30);
  addTimer(loop);
}

/* ---------- Game 11: Neon Maze ---------- */
function gameMaze() {
  const COLS = 11, ROWS = 11, CELL = 28;
  let score = 0, timeLeft = 60, over = false, mainIv = null;
  stageHTML(
    '<p class="game-desc">Arrow keys / WASD or the pad — reach the 🏁! Every maze solved = +1. 60 seconds!</p>' +
    '<div class="game-hud"><span>Time: <b id="mzTime">60</b>s</span><span>Solved: <b id="mzScore">0</b></span></div>' +
    '<canvas id="mazeCanvas" width="' + (COLS * CELL) + '" height="' + (ROWS * CELL) + '" class="maze-canvas"></canvas>' +
    '<div class="snake-pad">' +
      '<button class="snake-key" data-dir="up">▲</button>' +
      '<div>' +
        '<button class="snake-key" data-dir="left">◀</button>' +
        '<button class="snake-key" data-dir="down">▼</button>' +
        '<button class="snake-key" data-dir="right">▶</button>' +
      '</div>' +
    '</div>'
  );
  const canvas = $("#mazeCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext ? canvas.getContext("2d") : null;
  if (!ctx) return;
  let walls = [], px = 0, py = 0;

  function generate() {
    walls = [];
    for (let x = 0; x < COLS; x++) {
      walls[x] = [];
      for (let y = 0; y < ROWS; y++) walls[x][y] = [true, true, true, true];
    }
    const visited = [];
    for (let x = 0; x < COLS; x++) { visited[x] = []; for (let y = 0; y < ROWS; y++) visited[x][y] = false; }
    const stack = [[0, 0]];
    visited[0][0] = true;
    const DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];
    while (stack.length) {
      const cur = stack[stack.length - 1];
      const neighbors = [];
      for (let d = 0; d < 4; d++) {
        const nx = cur[0] + DX[d], ny = cur[1] + DY[d];
        if (nx >= 0 && ny >= 0 && nx < COLS && ny < ROWS && !visited[nx][ny]) neighbors.push(d);
      }
      if (!neighbors.length) { stack.pop(); continue; }
      const d = neighbors[Math.floor(Math.random() * neighbors.length)];
      const nx = cur[0] + DX[d], ny = cur[1] + DY[d];
      walls[cur[0]][cur[1]][d] = false;
      walls[nx][ny][(d + 2) % 4] = false;
      visited[nx][ny] = true;
      stack.push([nx, ny]);
    }
    px = 0; py = 0;
  }

  function draw() {
    ctx.fillStyle = "#0d0b18";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = "rgba(233, 237, 251, 0.85)";
    ctx.lineWidth = 2;
    for (let x = 0; x < COLS; x++) {
      for (let y = 0; y < ROWS; y++) {
        const X = x * CELL, Y = y * CELL;
        ctx.beginPath();
        if (walls[x][y][0]) { ctx.moveTo(X, Y); ctx.lineTo(X + CELL, Y); }
        if (walls[x][y][1]) { ctx.moveTo(X + CELL, Y); ctx.lineTo(X + CELL, Y + CELL); }
        if (walls[x][y][2]) { ctx.moveTo(X, Y + CELL); ctx.lineTo(X + CELL, Y + CELL); }
        if (walls[x][y][3]) { ctx.moveTo(X, Y); ctx.lineTo(X, Y + CELL); }
        ctx.stroke();
      }
    }
    ctx.font = CELL - 8 + "px serif";
    ctx.textBaseline = "middle";
    ctx.textAlign = "center";
    ctx.fillStyle = "#34d399";
    ctx.fillText("🏁", (COLS - 1) * CELL + CELL / 2, (ROWS - 1) * CELL + CELL / 2);
    ctx.shadowColor = "#ff4d6d";
    ctx.shadowBlur = 12;
    ctx.fillStyle = "#ff4d6d";
    ctx.beginPath();
    ctx.arc(px * CELL + CELL / 2, py * CELL + CELL / 2, CELL / 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
  }

  function move(d) {
    if (over) return;
    const DIRS = { up: 0, right: 1, down: 2, left: 3 };
    const di = DIRS[d];
    if (di == null || walls[px][py][di]) return;
    const DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];
    px += DX[di]; py += DY[di];
    Sound.sfx("click");
    draw();
    if (px === COLS - 1 && py === ROWS - 1) {
      score++;
      const s = $("#mzScore");
      if (s) s.textContent = score;
      Sound.sfx("win");
      generate();
      draw();
    }
  }

  const KEYS = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right", w: "up", s: "down", a: "left", d: "right", W: "up", S: "down", A: "left", D: "right" };
  addKeyHandler(function (e) {
    const overlay = $("#gameModal");
    if (!overlay || overlay.classList.contains("hidden")) return;
    if (KEYS[e.key]) { e.preventDefault(); move(KEYS[e.key]); }
  });
  $$(".snake-key").forEach(function (btn) {
    btn.addEventListener("click", function () { move(btn.dataset.dir); });
  });

  generate();
  draw();
  mainIv = setInterval(function () {
    if (over) return;
    timeLeft--;
    const tl = $("#mzTime");
    if (tl) tl.textContent = timeLeft;
    if (timeLeft <= 0) {
      over = true;
      clearInterval(mainIv);
      Sound.sfx(score > 2 ? "win" : "lose");
      const xp = Math.max(10, score * 40 + 10);
      resultScreen("MAZE MASTER 🧭", "Solved <b>" + score + "</b> mazes", xp, gameMaze);
      awardXP("maze", score, xp);
    }
  }, 1000);
  addTimer(mainIv);
}

/* ---------------- Navigation ---------------- */
function setupNav() {
  const burger = $("#hamburger"), links = $("#navLinks");
  if (burger && links) {
    burger.addEventListener("click", function () {
      const open = links.classList.toggle("open");
      burger.classList.toggle("open", open);
      burger.setAttribute("aria-expanded", open ? "true" : "false");
      Sound.sfx("click");
    });
    links.addEventListener("click", function (e) {
      if (e.target.tagName === "A") {
        links.classList.remove("open");
        burger.classList.remove("open");
        burger.setAttribute("aria-expanded", "false");
      }
    });
  }

  const sections = $$("main section[id]");
  const navLinks = $$(".nav-link");
  window.addEventListener("scroll", function () {
    let current = "home";
    sections.forEach(function (sec) {
      if (window.scrollY >= sec.offsetTop - 120) current = sec.id;
    });
    navLinks.forEach(function (l) {
      l.classList.toggle("active", l.getAttribute("href") === "#" + current);
    });
  }, { passive: true });
}

/* ---------- Game 12: Bike Duel (2 Player) ---------- */
const DUEL_GOAL = 15;
function duelShuffleWords() {
  const pool = RACE_WORDS.slice();
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = pool[i]; pool[i] = pool[j]; pool[j] = tmp;
  }
  return pool.slice(0, DUEL_GOAL);
}
function duelWordFor(i) {
  return RACE_WORDS[Math.floor(Math.random() * RACE_WORDS.length)];
}

function gameDuel() {
  const bn = lang === "bn";
  stageHTML(
    '<p class="game-desc">' + (bn ? "বন্ধুর সাথে বাইক ডুয়েল! মোড বেছে নাও:" : "Bike Duel with a friend! Pick a mode:") + '</p>' +
    '<div class="duel-menu">' +
      '<button class="btn btn-primary" id="duelLocalBtn">🎮 ' + (bn ? "সেম ডিভাইস (২ প্লেয়ার)" : "Same Device (2 Players)") + '</button>' +
      '<button class="btn btn-primary" id="duelOnlineBtn">🌐 ' + (bn ? "অনলাইন ডুয়েল (Friend Code)" : "Online Duel (Friend Code)") + '</button>' +
      '<p class="duel-msg" id="duelMenuMsg"></p>' +
    '</div>'
  );
  const lb = $("#duelLocalBtn"), ob = $("#duelOnlineBtn");
  if (lb) lb.addEventListener("click", function () { Sound.sfx("click"); duelLocal(); });
  if (ob) ob.addEventListener("click", function () {
    Sound.sfx("click");
    if (!Cloud.enabled) {
      const msg = $("#duelMenuMsg");
      if (msg) msg.textContent = bn
        ? "☁️ অনলাইন মোড চালু করতে Firebase সেটআপ লাগবে — README-CLOUD-SETUP.txt ফাইলে বাংলা গাইড আছে!"
        : "☁️ Online mode needs Firebase setup — see README-CLOUD-SETUP.txt for the guide!";
      toast(bn ? "☁️ আগে Firebase সেটআপ করো (গাইড: README-CLOUD-SETUP.txt)" : "☁️ Set up Firebase first (guide: README-CLOUD-SETUP.txt)", "error");
      return;
    }
    duelOnlineMenu();
  });
}

function duelLocal() {
  const bn = lang === "bn";
  stageHTML(
    '<p class="game-desc">' + (bn ? "দুই প্লেয়ারের নাম দাও — প্রত্যেককে " + DUEL_GOAL + "টা শব্দ টাইপ করতে হবে!" : "Enter both names — each player must type " + DUEL_GOAL + " words!") + '</p>' +
    '<div class="duel-setup">' +
      '<input type="text" class="duel-name-input" id="duelP1Name" maxlength="12" placeholder="Player 1" value="Player 1" />' +
      '<span class="duel-vs">VS</span>' +
      '<input type="text" class="duel-name-input" id="duelP2Name" maxlength="12" placeholder="Player 2" value="Player 2" />' +
    '</div>' +
    '<button class="btn btn-primary" id="duelStartBtn">⚔️ ' + (bn ? "ডুয়েল শুরু" : "Start Duel") + '</button>'
  );
  const startBtn = $("#duelStartBtn");
  if (!startBtn) return;
  startBtn.addEventListener("click", function () {
    const n1 = ($("#duelP1Name").value || "Player 1").trim().slice(0, 12) || "Player 1";
    const n2 = ($("#duelP2Name").value || "Player 2").trim().slice(0, 12) || "Player 2";
    duelLocalRun(n1, n2);
  });
}

function duelLocalRun(name1, name2) {
  const bn = lang === "bn";
  const names = [name1, name2];
  let counts = [0, 0], turn = 0, over = false, current = "";

  stageHTML(
    '<div class="duel-arena" id="duelArena">' +
      '<div class="duel-lane"><span class="duel-lane-label">🏍️ ' + names[0] + '</span><div class="duel-lane-fill active" id="duelFill0"></div><span class="duel-bike" id="duelBike0" style="left:2%">🏍️</span><span class="duel-lane-count" id="duelCount0">0/' + DUEL_GOAL + '</span></div>' +
      '<div class="duel-lane"><span class="duel-lane-label">🏍️ ' + names[1] + '</span><div class="duel-lane-fill" id="duelFill1"></div><span class="duel-bike" id="duelBike1" style="left:2%">🏍️</span><span class="duel-lane-count" id="duelCount1">0/' + DUEL_GOAL + '</span></div>' +
    '</div>' +
    '<div class="duel-turn" id="duelTurn"></div>' +
    '<div class="race-word" id="duelWord"></div>' +
    '<input type="text" class="typing-input" id="duelInput" placeholder="type + Enter..." autocomplete="off" autocapitalize="off" spellcheck="false" />' +
    '<button class="btn btn-primary" id="duelSubmit" style="margin-top:8px">⏎ ' + (bn ? "জমা দাও" : "Submit") + '</button>' +
    '<p class="duel-msg">' + (bn ? "ভুল শব্দ জমা দিলে বর্তন প্রতিপক্ষের হাতে চলে যাবে!" : "Wrong word = your turn passes to the opponent!") + '</p>'
  );
  const input = $("#duelInput"), wordEl = $("#duelWord"), turnEl = $("#duelTurn");
  if (!input || !wordEl) return;

  function paint() {
    for (let p = 0; p < 2; p++) {
      const pct = 2 + (counts[p] / DUEL_GOAL) * 92;
      const bike = $("#duelBike" + p), fill = $("#duelFill" + p), cnt = $("#duelCount" + p);
      if (bike) bike.style.left = pct + "%";
      if (fill) { fill.style.width = (counts[p] / DUEL_GOAL) * 100 + "%"; fill.classList.toggle("active", p === turn); }
      if (cnt) cnt.textContent = counts[p] + "/" + DUEL_GOAL;
    }
    if (turnEl) turnEl.textContent = "👉 " + names[turn] + (bn ? " — তোমার চাল!" : "'s turn!");
  }
  function nextWord() {
    current = duelWordFor(counts[turn]);
    wordEl.textContent = current;
    input.value = "";
    input.focus();
  }
  function switchTurn() {
    turn = 1 - turn;
    nextWord();
    paint();
  }
  function end(winner) {
    if (over) return;
    over = true;
    input.disabled = true;
    Sound.sfx("win");
    const score = counts[winner] * 10 + 200;
    const xp = Math.max(15, Math.round(score / 4));
    resultScreen("🏆 " + names[winner] + (bn ? " জিতেছে!" : " WINS!"), "<b>" + names[0] + " " + counts[0] + "</b> — <b>" + counts[1] + " " + names[1] + "</b>", xp, gameDuel);
    awardXP("duel", score, xp);
  }
  function submit() {
    if (over) return;
    if (input.value.trim().toLowerCase() === current) {
      counts[turn]++;
      Sound.sfx("point");
      paint();
      if (counts[turn] >= DUEL_GOAL) { end(turn); return; }
      nextWord();
    } else {
      Sound.sfx("lose");
      toast((bn ? "ভুল! " : "Wrong! ") + names[turn] + (bn ? " → বর্তন বদল" : " → turn passes"), "error");
      switchTurn();
    }
  }
  input.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); submit(); } });
  const sub = $("#duelSubmit");
  if (sub) sub.addEventListener("click", submit);
  paint();
  nextWord();
}

function duelOnlineMenu() {
  const bn = lang === "bn";
  stageHTML(
    '<p class="game-desc">' + (bn ? "ঘর বানাও আর কোড বন্ধুকে দাও, অথবা বন্ধুর কোড দিয়ে ঢুকে পড়ো!" : "Create a room and share the code, or join a friend's code!") + '</p>' +
    '<div class="duel-menu">' +
      '<button class="btn btn-primary" id="duelCreateBtn">🏗️ ' + (bn ? "ঘর বানাও (Create)" : "Create Room") + '</button>' +
      '<input type="text" class="typing-input" id="duelJoinCode" placeholder="CODE" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false" />' +
      '<button class="btn btn-primary" id="duelJoinBtn">🚪 ' + (bn ? "কোড দিয়ে ঢোকো" : "Join with Code") + '</button>' +
      '<p class="duel-msg" id="duelOnlineMsg"></p>' +
    '</div>'
  );
  const cBtn = $("#duelCreateBtn"), jBtn = $("#duelJoinBtn");
  if (cBtn) cBtn.addEventListener("click", function () { Sound.sfx("click"); duelOnlineCreate(); });
  if (jBtn) jBtn.addEventListener("click", function () {
    const code = ($("#duelJoinCode").value || "").trim().toUpperCase();
    if (!/^[A-Z0-9]{4}$/.test(code)) {
      toast(bn ? "৪ অক্ষরের কোড দাও (যেমন: K7X2)" : "Enter the 4-character code (e.g. K7X2)", "error");
      return;
    }
    Sound.sfx("click");
    duelOnlineJoin(code);
  });
}

function duelOnlineCreate() {
  const bn = lang === "bn";
  const user = currentUser();
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 4; i++) code += chars[Math.floor(Math.random() * chars.length)];
  const words = duelShuffleWords();
  const name = user ? user.username : "Player 1";
  const msg = $("#duelOnlineMsg");
  if (msg) msg.textContent = bn ? "ঘর বানানো হচ্ছে..." : "Creating room...";

  Cloud.createDuel(code, words, name, function (err) {
    if (err) { toast("☁️ " + err, "error"); gameDuel(); return; }
    stageHTML(
      '<p class="game-desc">' + (bn ? "এই কোডটা বন্ধুকে দাও — সে ঢুকলেই রেস শুরু!" : "Share this code with your friend — the race starts when they join!") + '</p>' +
      '<div class="duel-room-code" id="duelCodeBig">' + code + '</div>' +
      '<div class="duel-msg">⏳ ' + (bn ? "বন্ধুর অপেক্ষায়..." : "Waiting for your friend...") + '</div>' +
      '<button class="btn btn-ghost" id="duelCancelBtn">✖ ' + (bn ? "বাতিল" : "Cancel") + '</button>'
    );
    const cancel = $("#duelCancelBtn");
    if (cancel) cancel.addEventListener("click", function () { Cloud.leaveDuel(); gameDuel(); });
    duelOnlineWatch(code, "p1", name, words);
  });
}

function duelOnlineJoin(code) {
  const bn = lang === "bn";
  const user = currentUser();
  const name = user ? user.username : "Player 2";
  const msg = $("#duelOnlineMsg");
  if (msg) msg.textContent = bn ? "ঘরে ঢোকার চেষ্টা চলছে..." : "Joining room...";
  Cloud.joinDuel(code, name, function (err, words) {
    if (err) { toast("☁️ " + err, "error"); gameDuel(); return; }
    duelOnlineWatch(code, "p2", name, words || duelShuffleWords());
  });
}

function duelOnlineWatch(code, mySlot, myName, words) {
  const bn = lang === "bn";
  let over = false, started = false, current = "", wordIdx = 0;
  const me = { name: myName, i: 0 }, opp = { name: "...", i: 0 };
  const oppSlot = mySlot === "p1" ? "p2" : "p1";

  function arena(opName) {
    stageHTML(
      '<p class="game-desc">' + (bn ? "শব্দ টাইপ করো — প্রথম " + DUEL_GOAL + "টা শেষ করাই জয়!" : "Type the words — first to " + DUEL_GOAL + " wins!") + '</p>' +
      '<div class="duel-room-code">' + code + '</div>' +
      '<div class="duel-arena">' +
        '<div class="duel-lane"><span class="duel-lane-label">🏍️ ' + myName + ' (' + (bn ? "তুমি" : "you") + ')</span><div class="duel-lane-fill active" id="duelFillMe"></div><span class="duel-bike" id="duelBikeMe" style="left:2%">🏍️</span><span class="duel-lane-count" id="duelCountMe">0/' + DUEL_GOAL + '</span></div>' +
        '<div class="duel-lane"><span class="duel-lane-label">🏍️ ' + opName + '</span><div class="duel-lane-fill" id="duelFillOp"></div><span class="duel-bike" id="duelBikeOp" style="left:2%">🏍️</span><span class="duel-lane-count" id="duelCountOp">0/' + DUEL_GOAL + '</span></div>' +
      '</div>' +
      '<div class="race-word" id="duelWord"></div>' +
      '<input type="text" class="typing-input" id="duelInput" placeholder="type here..." autocomplete="off" autocapitalize="off" spellcheck="false" />'
    );
  }

  function paint() {
    const bm = $("#duelBikeMe"), bo = $("#duelBikeOp");
    const fm = $("#duelFillMe"), fo = $("#duelFillOp");
    const cm = $("#duelCountMe"), co = $("#duelCountOp");
    const mp = 2 + (me.i / DUEL_GOAL) * 92, op = 2 + (opp.i / DUEL_GOAL) * 92;
    if (bm) bm.style.left = mp + "%";
    if (bo) bo.style.left = op + "%";
    if (fm) fm.style.width = (me.i / DUEL_GOAL) * 100 + "%";
    if (fo) fo.style.width = (opp.i / DUEL_GOAL) * 100 + "%";
    if (cm) cm.textContent = me.i + "/" + DUEL_GOAL;
    if (co) co.textContent = opp.i + "/" + DUEL_GOAL;
  }
  function end(won) {
    if (over) return;
    over = true;
    const inp = $("#duelInput");
    if (inp) inp.disabled = true;
    Sound.sfx(won ? "win" : "lose");
    const score = me.i * 10 + (won ? 200 : 50);
    const xp = won ? 150 : 30;
    resultScreen(won ? "🏆 " + (bn ? "তুমি জিতেছ!" : "VICTORY!") : "😵 " + (bn ? "হেরে গেছ!" : "DEFEAT!"), (bn ? "টাইপ করেছ " : "Typed <b>") + "<b>" + me.i + "</b>" + (bn ? "টা শব্দ" : "</b> words"), xp, duelOnlineMenu);
    awardXP("duel", score, xp);
  }

  Cloud.watchDuel(code, function (state) {
    if (!state || over) return;
    const opData = state[oppSlot] || {};
    if (opData.name) { opp.name = opData.name; opp.i = opData.i || 0; }
    const myData = state[mySlot] || {};
    if (typeof myData.i === "number" && myData.i > me.i) me.i = myData.i;

    if (state.status === "racing" && !started) {
      started = true;
      arena(opp.name || "Rival");
      const input = $("#duelInput"), wordEl = $("#duelWord");
      if (!input || !wordEl) return;
      function nextWord() {
        current = words[wordIdx % words.length];
        wordEl.textContent = current;
        input.value = "";
        input.focus();
      }
      input.addEventListener("input", function () {
        if (over) return;
        if (input.value.trim().toLowerCase() === current) {
          me.i++;
          wordIdx++;
          Sound.sfx("point");
          Cloud.setDuelProgress(code, mySlot, me.i);
          paint();
          if (me.i >= DUEL_GOAL) { Cloud.setDuelWinner(code, mySlot); end(true); return; }
          nextWord();
        }
      });
      nextWord();
    }
    if (started) paint();
    if (state.status === "done" && state.winner) end(state.winner === mySlot);
    if (state.status === "waiting" && mySlot === "p2" && !started) {
      const msgEl = $("#duelOnlineMsg");
      if (msgEl) msgEl.textContent = bn ? "ঘরে ঢোকা হয়েছে — হোস্টের শুরু করার অপেক্ষায়..." : "Joined — waiting for host to start...";
    }
  });
}

/* ---------- Game 14: 3D Survival ---------- */
let survival3dHandler = null;
function gameSurvival3d() {
  if (survival3dHandler) {
    window.removeEventListener("message", survival3dHandler);
    survival3dHandler = null;
  }
  survival3dHandler = function (e) {
    const d = e.data || {};
    if (d.type === "survival3d-escape") {
      const overlay = $("#gameModal");
      if (overlay) overlay.classList.add("hidden");
      stopCurrentGame();
    } else if (d.type === "survival3d-gameover") {
      const xp = Math.max(10, Math.round((d.score || 0) / 2));
      awardXP("survival3d", d.score || 0, xp);
    }
  };
  window.addEventListener("message", survival3dHandler);
  stageHTML(
    '<p class="game-desc">WASD — চলাফেরা | Mouse — লক্ষ্য | Click — গুলি | Esc — বের হও</p>' +
    '<iframe class="survival-frame" src="3d-survival.html?v=6" title="3D Survival"></iframe>'
  );
  const frame = document.querySelector("#gameStage iframe");
  if (frame) frame.focus();
}

/* ---------- Game 13: Pixel Car Racer ---------- */
let carKeyHandler = null;
function gameCar() {
  const bn = lang === "bn";
  if (carKeyHandler) {
    const idx = gameKeyHandlers.indexOf(carKeyHandler);
    if (idx !== -1) gameKeyHandlers.splice(idx, 1);
    document.removeEventListener("keydown", carKeyHandler);
  }
  const stage = stageHTML(
    '<p class="game-desc">' + (bn ? "RPM \u0997\u09cd\u09b0\u09c0\u09a8 \u099c\u09cb\u09a8\u09c7 (\u09ed\u09e6%) SHIFT \u099a\u09be\u09aa\u09cb \u2014 \u09aa\u09be\u09b0\u09ab\u09c7\u0995\u09cd\u09df \u09b6\u09bf\u09ab\u09cd\u099f = \u09ac\u09c1\u09b8\u09cd\u099f! \u09ea\u09e6\u09e6 \u09ae\u09bf\u099f\u09be\u09b0 \u09a1\u09cd\u09b0\u09cd\u09af\u09be\u0997 \u09b0\u09c7\u09b8!" : "Shift when RPM is in the GREEN zone \u2014 perfect shift = boost! 400m drag race, beat the rival car!") + '</p>' +
    '<div class="game-hud"><span>' + (bn ? "\u0997\u09bf\u09df\u09be\u09b0" : "Gear") + ': <b id="carGear">1</b></span><span>' + (bn ? "\u0997\u09a4\u09bf" : "Speed") + ': <b id="carSpeed">0</b> km/h</span><span>' + (bn ? "\u09a6\u09c2\u09b0\u09a4\u09cd\u09ac" : "Dist") + ': <b id="carDist">0</b>/400m</span></div>' +
    '<div class="rpm-track"><div class="rpm-zone"></div><div class="rpm-fill" id="carRpm"></div></div>' +
    '<canvas id="carCanvas" class="car-canvas" width="640" height="230"></canvas>' +
    '<button class="btn btn-primary btn-block" id="carShift">\u2699\ufe0f ' + (bn ? "\u09b6\u09bf\u09ab\u09cd\u099f (Space)" : "SHIFT (Space)") + '</button>'
  );
  if (!stage) return;
  const canvas = $("#carCanvas");
  if (!canvas || !canvas.getContext) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const FINISH = 400, PX_M = 2.3, W = canvas.width, H = canvas.height;
  const SPEEDS = [70, 110, 150, 190, 230, 280];
  const ACCEL = [58, 50, 44, 39, 35, 31];
  const GEARS = SPEEDS.length;

  let gear = 0, rpm = 0, dist = 0, rivalGear = 0, rivalRpm = 0, rivalDist = 0;
  let boost = 0, bog = 0, rivalBoost = 0;
  let perfects = 0, elapsed = 0, countdown = 3000, over = false;
  let aiTarget = 80, msg = null, phase = 0;

  const input = $("#carShift");
  if (input) input.addEventListener("click", doShift);
  carKeyHandler = function (e) {
    if (e.code === "Space" || e.key === " " || e.key === "Enter") { e.preventDefault(); doShift(); }
  };
  addKeyHandler(carKeyHandler);
  canvas.addEventListener("click", doShift);
  canvas.addEventListener("touchstart", function (e) { e.preventDefault(); doShift(); }, { passive: false });

  function doShift() {
    if (over || countdown > 0) return;
    if (rpm >= 92) {
      if (gear >= GEARS - 1) { boost = Math.max(boost, 0.7); setMsg("NITRO!", "#4ade80"); }
      else { gear++; rivalCheck(); rpm = 55; setMsg("GOOD SHIFT", "#ff4d6d"); }
      Sound.sfx("point");
    } else if (rpm >= 70) {
      if (gear >= GEARS - 1) { boost = Math.max(boost, 1.0); setMsg("PERFECT NITRO!", "#4ade80"); }
      else { gear++; rpm = 45 + Math.random() * 5; boost = 0.9; perfects++; setMsg("PERFECT SHIFT!", "#4ade80"); }
      Sound.sfx("point");
    } else {
      rpm = 35; bog = 0.8;
      setMsg("BOG! TOO EARLY", "#f43f5e");
      Sound.sfx("lose");
    }
  }
  function rivalCheck() { /* placeholder to keep hook naming clear */ }
  function setMsg(text, color) { msg = { text: text, color: color, t: 0.9 }; }

  function step(dt) {
    const accelMult = (boost > 0 ? 1.8 : 1) * (bog > 0 ? 0.45 : 1) * (rpm >= 100 ? 0.35 : 1);
    rpm += ACCEL[gear] * dt * accelMult;
    if (rpm > 100) rpm = 100;
    let speed = SPEEDS[gear] * (rpm / 100) * (boost > 0 ? 1.1 : 1);
    dist += (speed / 3.6) * dt;

    if (rivalRpm >= aiTarget) {
      if (rivalGear < GEARS - 1) {
        rivalGear++;
        rivalRpm = Math.random() < 0.15 ? 30 : 50 + Math.random() * 8;
        if (rivalRpm >= 45 && rivalRpm <= 55) rivalBoost = 0.5;
        aiTarget = 76 + Math.random() * 14;
      }
    }
    const rMult = (rivalBoost > 0 ? 1.5 : 1) * (rivalRpm >= 100 ? 0.5 : 1);
    rivalRpm += ACCEL[rivalGear] * dt * 0.95 * rMult;
    if (rivalRpm > 100) rivalRpm = 100;
    const rSpeed = SPEEDS[rivalGear] * (rivalRpm / 100);
    rivalDist += (rSpeed / 3.6) * dt;

    if (boost > 0) boost -= dt;
    if (bog > 0) bog -= dt;
    if (rivalBoost > 0) rivalBoost -= dt;
    if (msg) { msg.t -= dt; if (msg.t <= 0) msg = null; }
    phase = Math.floor(Math.max(dist, rivalDist) * 0.6);
  }

  function pix(x, y, w, h, col) { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); }
  function drawCar(cx, cy, body, dark, boostOn) {
    const P = 3;
    pix(cx - 1 * P, cy + 2 * P, 2 * P, 1 * P, dark);
    pix(cx, cy + 4 * P, 16 * P, 3 * P, body);
    pix(cx + 2 * P, cy + 2 * P, 10 * P, 2 * P, body);
    pix(cx + 4 * P, cy, 7 * P, 2 * P, body);
    pix(cx + 5 * P, cy + 0.6 * P, 5 * P, 1.2 * P, "#bfe3ff");
    pix(cx + 2 * P, cy + 4.6 * P, 12 * P, 1 * P, dark);
    pix(cx + 15 * P, cy + 4 * P, 1 * P, 2 * P, "#ffe066");
    const wo = phase % 2 ? P : 0;
    pix(cx + 2 * P, cy + 7 * P, 4 * P, 4 * P, "#0a0912");
    pix(cx + 10 * P, cy + 7 * P, 4 * P, 4 * P, "#0a0912");
    pix(cx + 3 * P + wo, cy + 8 * P, 2 * P, 2 * P, "#4b4569");
    pix(cx + 11 * P + wo, cy + 8 * P, 2 * P, 2 * P, "#4b4569");
    if (boostOn) {
      pix(cx - 3 * P, cy + 5 * P, 2 * P, 2 * P, "#fb923c");
      pix(cx - 5 * P, cy + 5.5 * P, 2 * P, 1 * P, "#fde047");
    }
  }

  function draw() {
    ctx.fillStyle = "#0d0b18";
    ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 26; i++) {
      const sx = (i * 97 + 31) % W, sy = (i * 53) % 70;
      pix(sx, sy, 2, 2, "rgba(255,77,109,0.35)");
    }
    const camX = Math.max(dist, rivalDist) - 95;
    const toX = function (m) { return 42 + (m - camX) * PX_M; };

    pix(0, 40, W, 78, "#12101f");
    pix(0, 118, W, 78, "#0f0d1a");
    pix(0, 118, W, 3, "#2a2145");
    pix(0, 196, W, 3, "#2a2145");
    const off = (camX * PX_M) % 44;
    for (let x = -off; x < W; x += 44) pix(x, 117, 22, 3, "rgba(47,107,255,0.4)");

    for (let m = Math.ceil(camX / 50) * 50; m <= FINISH; m += 50) {
      const x = toX(m);
      if (x < -10 || x > W + 10) continue;
      pix(x, 40, 2, 156, "rgba(141,153,196,0.35)");
      ctx.fillStyle = "rgba(141,153,196,0.7)";
      ctx.font = "10px monospace";
      ctx.fillText(m + "m", x + 3, 52);
    }
    if (FINISH >= camX - 10) {
      const fx = toX(FINISH);
      if (fx < W + 16) {
        for (let ry = 40; ry < 196; ry += 8) {
          for (let rx = 0; rx < 8; rx += 4) {
            pix(fx + rx, ry, 4, 4, ((ry / 8) + (rx / 4)) % 2 === 0 ? "#ece9f7" : "#1a1530");
          }
        }
      }
    }

    drawCar(toX(dist), 58, "#2f6bff", "#1e40af", boost > 0);
    drawCar(toX(rivalDist), 140, "#f43f5e", "#9f1239", rivalBoost > 0);

    ctx.font = "bold 11px monospace";
    ctx.fillStyle = "#ff4d6d";
    ctx.fillText("YOU", 6, 54);
    ctx.fillStyle = "#f43f5e";
    ctx.fillText("RIVAL", 6, 152);

    if (msg) {
      ctx.font = "bold 16px monospace";
      ctx.fillStyle = msg.color;
      ctx.globalAlpha = Math.min(1, msg.t * 2);
      ctx.fillText(msg.text, 150, 36);
      ctx.globalAlpha = 1;
    }
    if (countdown > 0) {
      const n = Math.ceil(countdown / 1000);
      ctx.font = "bold 54px monospace";
      ctx.fillStyle = n <= 1 ? "#4ade80" : "#ff4d6d";
      ctx.globalAlpha = 0.85;
      ctx.fillText(n > 0 ? String(n) : "GO!", W / 2 - 30, H / 2 + 14);
      ctx.globalAlpha = 1;
    }
  }

  function paintHUD() {
    const g = $("#carGear"), s = $("#carSpeed"), d = $("#carDist"), f = $("#carRpm");
    if (g) g.textContent = gear + 1;
    if (s) s.textContent = Math.round(SPEEDS[gear] * (rpm / 100));
    if (d) d.textContent = Math.min(FINISH, Math.floor(dist));
    if (f) {
      f.style.width = rpm + "%";
      f.style.background = rpm >= 92 ? "#f43f5e" : rpm >= 70 ? "#4ade80" : "linear-gradient(90deg,#a855f7,#c084fc)";
    }
  }

  function end() {
    if (over) return;
    over = true;
    if (mainIv) clearInterval(mainIv);
    const won = dist >= rivalDist;
    Sound.sfx(won ? "win" : "lose");
    const score = (won ? 500 : 150) + perfects * 25;
    const xp = Math.max(20, Math.round(score / 3));
    resultScreen(
      won ? "\ud83c\udfc6 YOU WIN!" : "\ud83d\udca5 RIVAL WINS",
      (bn ? "\u09b8\u09ae\u09df: " : "Time: ") + (elapsed / 1000).toFixed(2) + "s \u2014 " + (bn ? "\u09aa\u09be\u09b0\u09ab\u09c7\u0995\u09cd\u09df \u09b6\u09bf\u09ab\u09cd\u099f: " : "Perfect shifts: ") + perfects,
      xp, gameCar
    );
    awardXP("car", score, xp);
  }

  let mainIv = setInterval(function () {
    if (over) return;
    if (countdown > 0) {
      countdown -= 30;
      if (countdown <= 0) { countdown = 0; Sound.sfx("open"); }
      draw(); paintHUD();
      return;
    }
    elapsed += 30;
    step(0.03);
    paintHUD();
    draw();
    if (dist >= FINISH || rivalDist >= FINISH) end();
  }, 30);
  addTimer(mainIv);
  draw();
  paintHUD();
}

/* ---------------- Rename / avatar (logged-in) ---------------- */
function setupProfileActions() {
  const avatarBtn = $("#avatarBtn");
  if (avatarBtn) {
    avatarBtn.addEventListener("click", function () {
      const user = currentUser();
      if (!user) return;
      renderAvatarPicker("#profileAvatarPicker", user.avatar, function (a) {
        updateUser({ avatar: a });
        updateAuthUI();
        renderProfile();
        renderLeaderboard();
        renderGames();
        $("#avatarModal").classList.add("hidden");
        toast("Avatar updated! " + a, "success");
      });
      openModal("#avatarModal");
    });
  }

  const renameBtn = $("#renameBtn");
  if (renameBtn) {
    renameBtn.addEventListener("click", function () {
      const user = currentUser();
      if (!user) return;
      const name = prompt("Enter a new username (letters, numbers, underscores):", user.username);
      if (name == null) return;
      const clean = name.trim();
      if (clean === user.username) return;
      if (clean.length < 3 || !/^[a-zA-Z0-9_]+$/.test(clean)) { toast("Invalid username (min 3 chars, letters/numbers/_).", "error"); return; }
      const users = getUsers();
      if (users[clean]) { toast("That username is already taken!", "error"); return; }
      users[clean] = Object.assign({}, users[user.username], { username: clean });
      delete users[user.username];
      saveUsers(users);
      LS.set(KEYS.SESSION, clean);
      Cloud.remove(user.username);
      Cloud.save(getUsers()[clean]);
      updateAuthUI();
      renderProfile();
      renderLeaderboard();
      renderGames();
      toast("Username changed to " + clean + " ✅", "success");
    });
  }
}

/* ---------------- Contact form ---------------- */
function setupContact() {
  const form = $("#contactForm");
  if (!form) return;
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    const name = $("#contactName").value.trim();
    const email = $("#contactEmail").value.trim();
    const msg = $("#contactMessage").value.trim();
    if (!name || !email || !msg) { toast("Please fill in name, email and message.", "error"); Sound.sfx("lose"); return; }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { toast("That email doesn't look right.", "error"); Sound.sfx("lose"); return; }
    const messages = LS.get("lmao_messages", []);
    messages.push({ name: name, email: email, subject: $("#contactSubject").value, msg: msg, at: new Date().toISOString() });
    LS.set("lmao_messages", messages);
    form.reset();
    Sound.sfx("win");
    toast("Message sent! We'll reply soon. 🚀", "success");
  });
}

/* ---------------- Copy protection ---------------- */
function setupCopyProtection() {
  function warn() { toast("🔒 Copying is disabled on LMAO GAMING!", "error"); Sound.sfx("lose"); }

  document.addEventListener("contextmenu", function (e) {
    if (e.target.closest && e.target.closest("#userChip")) return;
    e.preventDefault();
    warn();
  });

  document.addEventListener("copy", function (e) {
    e.preventDefault();
    warn();
  });

  document.addEventListener("cut", function (e) {
    if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
    e.preventDefault();
    warn();
  });

  document.addEventListener("selectstart", function (e) {
    if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
    e.preventDefault();
  });

  document.addEventListener("dragstart", function (e) {
    if (e.target.tagName === "IMG") { e.preventDefault(); warn(); }
  });

  document.addEventListener("keydown", function (e) {
    const key = (e.key || "").toLowerCase();
    if (e.key === "F12") { e.preventDefault(); warn(); return; }
    if ((e.ctrlKey || e.metaKey) && !e.shiftKey && (key === "u" || key === "s")) { e.preventDefault(); warn(); return; }
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && (key === "i" || key === "j" || key === "c")) { e.preventDefault(); warn(); return; }
    if ((e.ctrlKey || e.metaKey) && key === "p") { e.preventDefault(); warn(); }
  });
}

/* ---------------- Cloud (Firebase-ready, falls back to local) ---------------- */
const Cloud = {
  enabled: false,
  db: null,
  remoteUsers: {},
  saveTimer: null,
  duelRef: null,
  duelCreatedBy: false,
  duelWaiting: false,

  detect() {
    const cfg = window.LMAO_FIREBASE_CONFIG;
    if (!cfg || !cfg.apiKey || !cfg.databaseURL) return false;
    if (String(cfg.apiKey).indexOf("PASTE") !== -1) return false;
    return true;
  },

  init() {
    this.renderStatus();
    if (!this.detect()) return;
    const self = this;
    const load = function (src, ok) {
      const s = document.createElement("script");
      s.src = src;
      s.onload = ok;
      s.onerror = function () { self.renderStatus(); };
      document.head.appendChild(s);
    };
    load("https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js", function () {
      load("https://www.gstatic.com/firebasejs/10.12.2/firebase-auth-compat.js", function () {
        load("https://www.gstatic.com/firebasejs/10.12.2/firebase-database-compat.js", function () {
          self.boot();
        });
      });
    });
  },

  boot() {
    const self = this;
    try {
      if (!firebase.apps || !firebase.apps.length) firebase.initializeApp(window.LMAO_FIREBASE_CONFIG);
      this.db = firebase.database();
      if (firebase.auth) {
        firebase.auth().signInAnonymously().catch(function () {});
      }
      this.enabled = true;
      this.db.ref("users").on("value", function (snap) {
        self.remoteUsers = snap.val() || {};
        self.syncPull();
        renderLeaderboard();
      }, function () {});
      this.renderStatus();
      this.save(currentUser());
    } catch (e) {
      this.enabled = false;
      this.renderStatus();
    }
  },

  syncPull() {
    const me = currentUser();
    if (!me) return;
    const remote = this.remoteUsers[me.username];
    if (!remote || typeof remote.xp !== "number") return;
    if ((remote.xp || 0) <= (me.xp || 0)) return;
    const mergedBest = Object.assign({}, me.best || {}, remote.best || {});
    Object.keys(mergedBest).forEach(function (k) {
      const lb = (me.best || {})[k] || 0, rb = (remote.best || {})[k] || 0;
      mergedBest[k] = Math.max(lb, rb);
    });
    updateUser({
      xp: remote.xp,
      best: mergedBest,
      gamesPlayed: Math.max(me.gamesPlayed || 0, remote.gamesPlayed || 0),
      streak: Math.max(me.streak || 0, remote.streak || 0)
    });
    renderProfile();
    renderGames();
  },

  save(user) {
    if (!this.enabled || !this.db || !user) return;
    const self = this;
    if (this.saveTimer) clearTimeout(this.saveTimer);
    this.saveTimer = setTimeout(function () {
      if (!self.db || !self.enabled) return;
      try {
        self.db.ref("users/" + user.username).set({
          username: user.username,
          avatar: user.avatar || "🎮",
          xp: user.xp || 0,
          best: user.best || {},
          gamesPlayed: user.gamesPlayed || 0,
          streak: user.streak || 0,
          at: Date.now()
        });
      } catch (e) { /* offline — local save already done */ }
    }, 800);
  },

  remove(username) {
    if (!this.enabled || !this.db || !username) return;
    try { this.db.ref("users/" + username).remove(); } catch (e) { /* ignore */ }
  },

  renderStatus() {
    const el = $("#cloudStatus");
    if (!el) return;
    const bn = lang === "bn";
    if (this.enabled) {
      el.textContent = "☁️ " + (bn ? "ক্লাউড কানেক্টেড" : "Cloud connected");
      el.classList.add("connected");
    } else {
      el.textContent = "☁️ " + (bn ? "লোকাল মোড (Firebase সেটআপ করলে ক্লাউড সেভ চালু হবে)" : "Local mode (add Firebase to enable cloud save)");
      el.classList.remove("connected");
    }
  },

  createDuel(code, words, name, cb) {
    if (!this.enabled || !this.db) { cb("Cloud not connected"); return; }
    const self = this;
    try {
      this.duelRef = this.db.ref("duels/" + code);
      this.duelCreatedBy = true;
      this.duelWaiting = true;
      this.duelRef.onDisconnect().remove();
      this.duelRef.set({
        words: words,
        status: "waiting",
        winner: null,
        p1: { name: name, i: 0 },
        p2: null
      }).then(function () { cb(null); }).catch(function () { cb("Could not create room"); });
    } catch (e) { cb("Cloud error"); }
  },

  joinDuel(code, name, cb) {
    if (!this.enabled || !this.db) { cb("Cloud not connected"); return; }
    const self = this;
    const ref = this.db.ref("duels/" + code);
    ref.transaction(function (room) {
      if (!room) return room;
      if (!room.p2) room.p2 = { name: name, i: 0 };
      return room;
    }, function (err, committed, snap) {
      if (err || !committed || !snap.exists()) { cb(err ? "Cloud error" : "Room not found"); return; }
      const room = snap.val() || {};
      if (room.status !== "waiting") { cb("Race already started"); return; }
      self.duelRef = ref;
      self.duelCreatedBy = false;
      self.duelWaiting = false;
      try { ref.child("status").set("racing"); } catch (e) { /* ignore */ }
      cb(null, room.words || duelShuffleWords());
    });
  },

  watchDuel(code, onUpdate) {
    if (!this.duelRef) return;
    const self = this;
    this.duelRef.on("value", function (snap) {
      onUpdate(snap.val());
    }, function () {});
  },

  setDuelProgress(code, slot, i) {
    if (!this.duelRef) return;
    try { this.duelRef.child(slot + "/i").set(i); } catch (e) { /* ignore */ }
  },

  setDuelWinner(code, slot) {
    if (!this.duelRef) return;
    try {
      this.duelRef.update({ status: "done", winner: slot });
    } catch (e) { /* ignore */ }
  },

  leaveDuel() {
    if (!this.duelRef) return;
    try {
      if (this.duelCreatedBy && this.duelWaiting) this.duelRef.remove();
      this.duelRef.off();
    } catch (e) { /* ignore */ }
    this.duelRef = null;
    this.duelCreatedBy = false;
    this.duelWaiting = false;
  }
};

/* ---------------- Init ---------------- */
function init() {
  Sound.enabled = LS.get("lmao_sound", true);

  setupNav();
  setupProfileActions();
  setupContact();
  setupCopyProtection();

  const themeBtn = $("#themeToggle");
  const themeMQ = window.matchMedia ? window.matchMedia("(prefers-color-scheme: light)") : null;
  let themeLongPressed = false;
  function themeSaved() {
    const v = LS.get("lmao_theme", "");
    return v === "light" || v === "dark" ? v : null;
  }
  function effectiveTheme() {
    const saved = themeSaved();
    if (saved) return saved;
    return themeMQ && themeMQ.matches ? "light" : "dark";
  }
  function applyTheme() {
    const theme = effectiveTheme();
    document.body.classList.toggle("light", theme === "light");
    if (themeBtn) {
      themeBtn.textContent = theme === "light" ? "☀️" : "🌙";
      themeBtn.title = themeSaved() ? "Theme: " + theme : "Theme: Auto (follows your device) — hold to re-enable";
    }
  }
  function clearSavedTheme() {
    try { localStorage.removeItem("lmao_theme"); } catch (e) {}
  }
  if (themeBtn) {
    applyTheme();
    let pressTimer = null;
    themeBtn.addEventListener("click", function () {
      if (themeLongPressed) { themeLongPressed = false; return; }
      const next = effectiveTheme() === "light" ? "dark" : "light";
      LS.set("lmao_theme", next);
      applyTheme();
      Sound.sfx("click");
      toast(next === "light" ? "☀️ Light mode ON" : "🌙 Dark mode ON");
    });
    const startPress = function () {
      pressTimer = setTimeout(function () {
        themeLongPressed = true;
        clearSavedTheme();
        applyTheme();
        toast("⚙️ Auto theme ON — follows your device");
      }, 650);
    };
    const cancelPress = function () { if (pressTimer) { clearTimeout(pressTimer); pressTimer = null; } };
    themeBtn.addEventListener("pointerdown", startPress);
    themeBtn.addEventListener("pointerup", cancelPress);
    themeBtn.addEventListener("pointerleave", cancelPress);
  }
  if (themeMQ) {
    const themeMQHandler = function () { if (!themeSaved()) applyTheme(); };
    if (themeMQ.addEventListener) themeMQ.addEventListener("change", themeMQHandler);
    else if (themeMQ.addListener) themeMQ.addListener(themeMQHandler);
  }

  const langBtn = $("#langToggle");
  if (langBtn) {
    langBtn.addEventListener("click", function () {
      setLang(lang === "en" ? "bn" : "en");
    });
  }
  applyLang();

  const weeklyBtn = $("#weeklyClaimBtn");
  if (weeklyBtn) weeklyBtn.addEventListener("click", claimWeekly);

  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) {
    navigator.serviceWorker.register("sw.js").then(function (reg) {
      reg.update().catch(function () {});
    }).catch(function () {});
  }
  let installEvent = null;
  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault();
    installEvent = e;
    const ib = $("#installBtn");
    if (ib) ib.classList.remove("hidden");
  });
  const installBtn = $("#installBtn");
  if (installBtn) {
    installBtn.addEventListener("click", function () {
      if (installEvent) { installEvent.prompt(); installEvent = null; }
      else toast("📱 Open browser menu → 'Add to Home Screen' to install!");
    });
  }

  const soundBtn = $("#soundToggle");
  function syncSoundBtn() {
    if (!soundBtn) return;
    soundBtn.textContent = Sound.enabled ? "🔊" : "🔇";
    soundBtn.classList.toggle("muted-sound", !Sound.enabled);
  }
  if (soundBtn) {
    syncSoundBtn();
    soundBtn.addEventListener("click", function () {
      const on = Sound.toggle();
      syncSoundBtn();
      if (on) { Sound.startBgm(); toast("Sound ON 🔊"); }
      else toast("Sound OFF 🔇");
    });
  }

  const filterBox = $("#filterChips");
  if (filterBox) {
    filterBox.addEventListener("click", function (e) {
      const chip = e.target.closest(".chip");
      if (!chip) return;
      $$(".chip").forEach(function (c) { c.classList.remove("active"); });
      chip.classList.add("active");
      activeFilter = chip.dataset.filter;
      Sound.sfx("click");
      renderGames();
    });
  }
  const search = $("#gameSearch");
  if (search) search.addEventListener("input", renderGames);

  const heroPlay = $("#heroPlay");
  if (heroPlay) heroPlay.addEventListener("click", function () {
    const g = $("#games");
    if (g) g.scrollIntoView({ behavior: "smooth" });
  });

  const btnLogin = $("#btnLogin"), btnSignup = $("#btnSignup"), promptLogin = $("#promptLoginBtn");
  if (btnLogin) btnLogin.addEventListener("click", function () { switchAuthTab("login"); openModal("#authModal"); });
  if (btnSignup) btnSignup.addEventListener("click", function () { switchAuthTab("signup"); openModal("#authModal"); });
  if (promptLogin) promptLogin.addEventListener("click", function () { switchAuthTab("signup"); openModal("#authModal"); });

  const chip = $("#userChip");
  if (chip) {
    chip.addEventListener("click", function () {
      const p = $("#profile");
      if (p) p.scrollIntoView({ behavior: "smooth" });
    });
    chip.addEventListener("contextmenu", function (e) {
      e.preventDefault();
      if (confirm("Log out of LMAO GAMING?")) logout();
    });
  }

  const tabL = $("#tabLogin"), tabS = $("#tabSignup");
  if (tabL) tabL.addEventListener("click", function () { switchAuthTab("login"); });
  if (tabS) tabS.addEventListener("click", function () { switchAuthTab("signup"); });

  const loginForm = $("#loginForm");
  if (loginForm) loginForm.addEventListener("submit", handleLogin);
  const signupForm = $("#signupForm");
  if (signupForm) {
    signupForm.addEventListener("submit", handleSignup);
    renderAvatarPicker("#signupAvatarPicker", signupAvatar, function (a) { signupAvatar = a; });
  }

  $$(".modal-overlay").forEach(function (overlay) {
    overlay.addEventListener("click", function (e) {
      if (e.target === overlay) {
        overlay.classList.add("hidden");
        if (overlay.id === "gameModal") stopCurrentGame();
      }
    });
  });
  $$("[data-close-modal]").forEach(function (btn) {
    btn.addEventListener("click", function () { closeModal(btn); });
  });

  const claimBtn = $("#claimBtn");
  if (claimBtn) claimBtn.addEventListener("click", claimDaily);

  renderGames();
  renderLeaderboard();
  renderProfile();
  updateAuthUI();
  applyLang();
  setInterval(tickRewardTimer, 30000);
  Cloud.init();
  Cloud.renderStatus();

  document.addEventListener("click", function (e) {
    const sfxEl = e.target.closest("[data-sfx]");
    if (sfxEl) Sound.sfx("click");
  }, true);

  document.addEventListener("click", function startBgmOnce() {
    Sound.ensureCtx();
    if (Sound.enabled) Sound.startBgm();
    document.removeEventListener("click", startBgmOnce);
  });
}

document.addEventListener("DOMContentLoaded", init);
