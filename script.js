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

/* ---------------- Game catalog ---------------- */
const GAMES = [
  { id: "click", title: "Mini Click Challenge", category: "arcade", emoji: "🖱️", tag: "Classic", hidden: true, desc: "The OG challenge — click the orb as many times as you can in 10 seconds." },
  { id: "reaction", title: "Neon Reaction Test", category: "reflex", emoji: "⚡", tag: "New", desc: "Wait for green... then SMASH. Faster reaction = bigger XP." },
  { id: "memory", title: "Memory Match", category: "puzzle", emoji: "🧠", tag: "New", desc: "Flip cards and find all 8 emoji pairs in the fewest moves." },
  { id: "guess", title: "Number Hack", category: "puzzle", emoji: "🔢", tag: "New", desc: "Crack the secret code between 1 and 100 in 7 tries." },
  { id: "whack", title: "Neon Whack", category: "arcade", emoji: "👾", tag: "New", hidden: true, desc: "Glitchy bugs pop out of the grid — smash them before they vanish!" },
  { id: "snake", title: "Neon Snake", category: "arcade", emoji: "🐍", tag: "New", hidden: true, desc: "The timeless classic — eat glowing orbs, grow long, don't crash! Arrow keys or tap pad on mobile." },
  { id: "race", title: "Typing Bike Race", category: "typing", emoji: "🏍️", tag: "Typing", desc: "Type the words to pedal your bike! Beat the rival rider to the finish line in 30 seconds." },
  { id: "blaster", title: "Type Blaster", category: "typing", emoji: "🚀", tag: "Typing", desc: "Words fall from the sky — type them before they land. 3 lives. How long can you survive?" }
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

function renderAvatarPicker(containerSel, selected, onPick) {
  const box = $(containerSel);
  if (!box) return;
  box.innerHTML = "";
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
    $("#chipAvatar").textContent = user.avatar;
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
  Sound.sfx("coin");
  toast("+" + reward + " XP! Day " + streak + " streak 🔥", "success");
  renderProfile();
  renderLeaderboard();
  renderGames();
}

function tickRewardTimer() {
  const user = currentUser();
  const btn = $("#claimBtn"), timer = $("#rewardTimer");
  if (!btn || !timer) return;
  if (!user) {
    btn.disabled = false;
    btn.textContent = "🎁 Claim (log in first)";
    timer.textContent = "";
    return;
  }
  if (user.lastClaim && dayDiff(user.lastClaim, Date.now()) === 0) {
    btn.disabled = true;
    btn.textContent = "✅ Claimed today";
    const next = new Date(user.lastClaim);
    next.setDate(next.getDate() + 1);
    next.setHours(0, 0, 0, 0);
    const ms = next - Date.now();
    const h = Math.floor(ms / 3600000), m = Math.floor((ms % 3600000) / 60000);
    timer.textContent = "Next reward in " + h + "h " + m + "m";
  } else {
    btn.disabled = false;
    btn.textContent = "🎁 Claim Today's Reward";
    timer.textContent = user.streak ? "Current streak: " + user.streak + " day(s) 🔥" : "Claim to start your streak!";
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

  $("#profileAvatar").textContent = user.avatar;
  $("#profileName").textContent = user.username;
  const joined = new Date(user.joined);
  $("#profileJoined").textContent = "Member since " + joined.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });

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
      else { scoreEl.className = "best-none"; scoreEl.textContent = "Not played yet"; }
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
  if (user) rows.push({ username: user.username, avatar: user.avatar, xp: user.xp || 0, me: true });
  rows.sort(function (a, b) { return b.xp - a.xp; });

  body.innerHTML = "";
  rows.slice(0, 10).forEach(function (r, i) {
    const row = document.createElement("div");
    row.className = "lb-row" + (r.me ? " me" : "") + (i < 3 ? " top" + (i + 1) : "");
    const rank = document.createElement("span");
    rank.className = "lb-rank";
    rank.textContent = ["🥇", "🥈", "🥉"][i] || "#" + (i + 1);
    const player = document.createElement("span");
    player.className = "lb-player";
    const em = document.createElement("span"); em.className = "lb-emoji"; em.textContent = r.avatar;
    const nm = document.createElement("span"); nm.className = "lb-name";
    nm.textContent = r.username + (r.me ? " (you)" : "");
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
    desc.textContent = g.desc;
    const meta = document.createElement("div");
    meta.className = "game-meta";
    const tag = document.createElement("span");
    tag.className = "game-tag";
    tag.textContent = CATEGORIES[g.category];
    meta.appendChild(tag);
    if (best != null) {
      const b = document.createElement("span");
      b.className = "game-best";
      b.textContent = "🏆 Best: " + best.toLocaleString();
      meta.appendChild(b);
    }
    const play = document.createElement("button");
    play.className = "play-btn";
    play.textContent = "▶ Play Now";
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
  toast((isRecord ? "🏆 NEW HIGH SCORE! " : "") + "+" + xp + " XP earned", "success");
  renderProfile();
  renderLeaderboard();
  renderGames();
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
    ctx.fillStyle = "rgba(168, 85, 247, 0.08)";
    for (let gx = 0; gx < COLS; gx++) {
      for (let gy = 0; gy < ROWS; gy++) {
        ctx.fillRect(gx * CELL, gy * CELL, 1, 1);
      }
    }
    ctx.shadowColor = "#34d399";
    ctx.shadowBlur = 12;
    ctx.fillStyle = "#34d399";
    ctx.fillRect(food.x * CELL + 3, food.y * CELL + 3, CELL - 6, CELL - 6);
    ctx.shadowColor = "#a855f7";
    snake.forEach(function (seg, i) {
      ctx.fillStyle = i === 0 ? "#c084fc" : "#a855f7";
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

/* ---------------- Init ---------------- */
function init() {
  Sound.enabled = LS.get("lmao_sound", true);

  setupNav();
  setupProfileActions();
  setupContact();
  setupCopyProtection();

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
  setInterval(tickRewardTimer, 30000);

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
