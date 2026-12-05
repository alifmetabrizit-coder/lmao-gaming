"use strict";

/* ================= Spotify Camp Nou ================= */
/* All logic for the Spotify Camp Nou song player.      */

var $ = function (sel) { return document.querySelector(sel); };
var $$ = function (sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); };

var LS = {
  get: function (k, d) {
    try {
      var v = localStorage.getItem(k);
      return v === null ? d : v;
    } catch (e) { return d; }
  },
  set: function (k, v) {
    try { localStorage.setItem(k, v); } catch (e) {}
  }
};

/* ---------------- i18n ---------------- */

var I18N = {
  en: {
    backGames: "Spotify Camp Nou",
    tMusic: "\uD83C\uDFB5 Spotify Camp Nou",
    heroSub: "Upload your own songs and listen with a neon player \u2014 or paste a YouTube link. Everything stays on your device.",
    tabMySongs: "My Songs",
    tabYouTube: "YouTube",
    pickFirst: "Pick a song to start \uD83C\uDFA7",
    uploadText: "Tap to add songs (MP3, WAV, OGG, M4A...)",
    uploadHint: "Songs stay on your device \u2014 nothing is uploaded anywhere.",
    playlist: "\uD83C\uDFBC Playlist",
    emptyPlaylist: "No songs yet \u2014 add some above! \uD83D\uDC46",
    ytTitle: "\uD83D\uDCFA Play from YouTube",
    ytDesc: "Paste any YouTube song link \u2014 it plays right here, full credits go to the original uploader.",
    ytPlayBtn: "Play",
    ytEmpty: "Paste a link above and press Play \uD83C\uDFB6",
    footerText: "Made with \uD83D\uDC9C for music lovers.",
    backGames2: "\uD83C\uDFAE Back to Spotify Camp Nou",
    nowPlaying: "Now playing",
    yourDevice: "Your device",
    toastAdded: "song(s) added",
    toastRemoved: "Song removed",
    toastBadYT: "That is not a valid YouTube link",
    toastYTOK: "YouTube song loaded!",
    tapPlay: "Tap \u25B6\uFE0F Play to listen",
    confirmDel: "Remove this song from the list?"
  },
  bn: {
    backGames: "Spotify Camp Nou",
    tMusic: "\uD83C\uDFB5 Spotify Camp Nou",
    heroSub: "\u09A8\u09BF\u099C\u09C7\u09B0 \u0997\u09BE\u09A8 \u0985\u09AA\u09B2\u09CB\u09A1 \u0995\u09B0\u09C7 \u09A8\u09BF\u0993\u09A8 \u09AA\u09CD\u09B2\u09C7\u09DF\u09BE\u09B0\u09C7 \u09B6\u09C1\u09A8\u09C1\u09A8 \u2014 \u0985\u09A5\u09AC\u09BE YouTube \u09B2\u09BF\u0999\u09CD\u0995 \u09A6\u09BF\u09A8\u0964 \u09B8\u09AC \u0986\u09AA\u09A8\u09BE\u09B0 \u09A1\u09BF\u09AD\u09BE\u0987\u09B8\u09C7\u0987 \u09A5\u09BE\u0995\u09AC\u09C7\u0964",
    tabMySongs: "\u0986\u09AE\u09BE\u09B0 \u0997\u09BE\u09A8",
    tabYouTube: "YouTube",
    pickFirst: "\u0997\u09BE\u09A8 \u09B8\u09C7\u09B2\u09C7\u0995\u09CD\u099F \u0995\u09B0\u09C1\u09A8 \uD83C\uDFA7",
    uploadText: "\u0997\u09BE\u09A8 \u09AF\u09CB\u0997 \u0995\u09B0\u09A4\u09C7 \u099F\u09CD\u09AF\u09BE\u09AA \u0995\u09B0\u09C1\u09A8 (MP3, WAV, OGG, M4A...)",
    uploadHint: "\u0997\u09BE\u09A8 \u0986\u09AA\u09A8\u09BE\u09B0 \u09A1\u09BF\u09AD\u09BE\u0987\u09B8\u09C7\u0987 \u09A5\u09BE\u0995\u09AC\u09C7 \u2014 \u0995\u09CB\u09A5\u09BE\u0993 \u0985\u09AA\u09B2\u09CB\u09A1 \u09B9\u09AC\u09C7 \u09A8\u09BE\u0964",
    playlist: "\uD83C\uDFBC \u09AA\u09CD\u09B2\u09C7\u0987\u09B2\u09BF\u09B8\u09CD\u099F",
    emptyPlaylist: "\u098F\u0996\u09A8\u09CB \u0995\u09CB\u09A8 \u0997\u09BE\u09A8 \u09A8\u09C7\u0987 \u2014 \u0989\u09AA\u09B0\u09C7 \u09AF\u09CB\u0997 \u0995\u09B0\u09C1\u09A8! \uD83D\uDC46",
    ytTitle: "\uD83D\uDCFA YouTube \u09A5\u09C7\u0995\u09C7 \u09B6\u09C1\u09A8\u09C1\u09A8",
    ytDesc: "YouTube \u0997\u09BE\u09A8\u09C7\u09B0 \u09B2\u09BF\u0999\u09CD\u0995 \u09AA\u09C7\u09B8\u09CD\u099F \u0995\u09B0\u09C1\u09A8 \u2014 \u098F\u0996\u09BE\u09A8\u09C7\u0987 \u09AC\u09BE\u099C\u09AC\u09C7, \u09B8\u09AE\u09CD\u09AA\u09C2\u09B0\u09CD\u09A3 \u0995\u09C3\u09A4\u09BF\u099C\u09CD\u099E\u09A4\u09BE \u09AE\u09C2\u09B2 \u0986\u09AA\u09B2\u09CB\u09A1\u09BE\u09B0\u09C7\u09B0\u0964",
    ytPlayBtn: "\u09AA\u09CD\u09B2\u09C7",
    ytEmpty: "\u0989\u09AA\u09B0\u09C7 \u09B2\u09BF\u0999\u09CD\u0995 \u09A6\u09BF\u09DF\u09C7 Play \u099A\u09BE\u09AA\u09C1\u09A8 \uD83C\uDFB6",
    footerText: "\u09AE\u09BE\u09DF\u09C1\u099C\u09BF\u0995 \u09AD\u09B2\u09CB\u09AC\u09BE\u09B8\u09C0\u09A6\u09C7\u09B0 \u099C\u09A8\u09CD\u09AF \uD83D\uDC9C \u09A6\u09BF\u09DF\u09C7 \u09AC\u09BE\u09A8\u09BE\u09A8\u09CB\u0964",
    backGames2: "\uD83C\uDFAE Spotify Camp Nou \u098F \u09AB\u09BF\u09B0\u09C1\u09A8",
    nowPlaying: "\u098F\u0996\u09A8 \u09AC\u09BE\u099C\u099B\u09C7",
    yourDevice: "\u0986\u09AA\u09A8\u09BE\u09B0 \u09A1\u09BF\u09AD\u09BE\u0987\u09B8",
    toastAdded: "\u099F\u09BF \u0997\u09BE\u09A8 \u09AF\u09CB\u0997 \u09B9\u09DF\u09C7\u099B\u09C7",
    toastRemoved: "\u0997\u09BE\u09A8 \u09AC\u09BE\u09A6 \u0995\u09B0\u09BE \u09B9\u09DF\u09C7\u099B\u09C7",
    toastBadYT: "\u098F\u099F\u09BE \u09B8\u09A0\u09BF\u0995 YouTube \u09B2\u09BF\u0999\u09CD\u0995 \u09A8\u09BE",
    toastYTOK: "YouTube \u0997\u09BE\u09A8 \u09B2\u09CB\u09A1 \u09B9\u09DF\u09C7\u099B\u09C7!",
    tapPlay: "\u09B6\u09C1\u09A8\u09A4\u09C7 \u25B6\uFE0F Play \u099A\u09BE\u09AA\u09C1\u09A8",
    confirmDel: "\u098F\u0987 \u0997\u09BE\u09A8 \u09B2\u09BF\u09B8\u09CD\u099F \u09A5\u09C7\u0995\u09C7 \u09AC\u09BE\u09A6 \u0995\u09B0\u09AC\u09C7?"
  }
};

var lang = LS.get("lmaomusic_lang", "en");

function t(key) {
  var d = I18N[lang] || I18N.en;
  return d[key] !== undefined ? d[key] : (I18N.en[key] !== undefined ? I18N.en[key] : key);
}

function applyLang() {
  $$("[data-i18n]").forEach(function (el) {
    var k = el.getAttribute("data-i18n");
    if (I18N[lang] && I18N[lang][k] !== undefined) el.textContent = I18N[lang][k];
  });
  var btn = $("#langToggle");
  if (btn) btn.textContent = lang === "en" ? "\u09AC\u09BE\u0982" : "EN";
  document.documentElement.lang = lang === "bn" ? "bn" : "en";
}

function setLang(l) {
  lang = l;
  LS.set("lmaomusic_lang", l);
  applyLang();
  if (cur >= 0 && tracks[cur]) {
    $("#nowArtist").textContent = "\uD83D\uDCF1 " + t("yourDevice");
  }
}

/* ---------------- toast ---------------- */

function toast(msg, type) {
  var box = $("#toastContainer");
  if (!box) return;
  var el = document.createElement("div");
  el.className = "toast " + (type || "success");
  el.textContent = msg;
  box.appendChild(el);
  setTimeout(function () {
    el.classList.add("out");
    setTimeout(function () { el.remove(); }, 300);
  }, 2600);
}

/* ---------------- state ---------------- */

var tracks = [];
var cur = -1;
var shuffle = LS.get("lmaomusic_shuffle", "0") === "1";
var repeatMode = LS.get("lmaomusic_repeat", "0"); /* 0 off, 1 all, 2 one */
var audio = null;
var vizTimer = null;
var audioCtx = null;
var analyser = null;
var srcNodeMade = false;
var freqData = null;

var EMOJIS = ["\uD83C\uDFB5", "\uD83C\uDFB6", "\uD83C\uDFB9", "\uD83C\uDFBB", "\uD83C\uDFB7", "\uD83E\uDD41"];

function ensureAudio() {
  if (!audio) {
    audio = new Audio();
    audio.volume = Number(LS.get("lmaomusic_vol", "0.8"));
    audio.addEventListener("timeupdate", onTimeUpdate);
    audio.addEventListener("loadedmetadata", onLoadedMeta);
    audio.addEventListener("ended", onEnded);
    audio.addEventListener("play", setPlayBtn);
    audio.addEventListener("pause", setPlayBtn);
  }
  return audio;
}

function fmtTime(s) {
  if (!isFinite(s) || s < 0) s = 0;
  var m = Math.floor(s / 60);
  var sec = Math.floor(s % 60);
  return m + ":" + (sec < 10 ? "0" : "") + sec;
}

/* ---------------- upload ---------------- */

function addFiles(fileList) {
  var files = [];
  for (var i = 0; i < fileList.length; i++) {
    var f = fileList[i];
    if (f.type && f.type.indexOf("audio") === 0) files.push(f);
    else if (/\.(mp3|wav|ogg|m4a|flac|aac|opus)$/i.test(f.name || "")) files.push(f);
  }
  if (!files.length) {
    toast(lang === "bn" ? "\u0995\u09CB\u09A8 \u0985\u09CD\u09AF\u09BE\u0989\u09A1\u09BF\u09DF\u09CB \u09AB\u09BE\u0987\u09B2 \u09AA\u09BE\u0993\u09DF\u09BE \u09AF\u09BE\u09DF\u09A8\u09BF" : "No audio files found", "error");
    return;
  }
  files.forEach(function (f) {
    var url;
    try { url = URL.createObjectURL(f); } catch (e) { return; }
    var track = {
      name: (f.name || "song").replace(/\.[^.]+$/, ""),
      url: url,
      size: f.size,
      duration: 0
    };
    tracks.push(track);
    probeDuration(track);
  });
  toast(files.length + " " + t("toastAdded"));
  renderPlaylist();
}

function probeDuration(track) {
  var probe = document.createElement("audio");
  probe.preload = "metadata";
  probe.src = track.url;
  probe.addEventListener("loadedmetadata", function () {
    track.duration = probe.duration;
    renderPlaylist();
  });
}

/* ---------------- playlist ---------------- */

function renderPlaylist() {
  var list = $("#songList");
  var empty = $("#emptyMsg");
  if (!list) return;
  list.innerHTML = "";
  if (!tracks.length) {
    if (empty) empty.classList.remove("hidden");
    return;
  }
  if (empty) empty.classList.add("hidden");
  tracks.forEach(function (tr, i) {
    var li = document.createElement("li");
    li.className = "song-item" + (i === cur ? " playing" : "");
    li.setAttribute("data-index", String(i));

    var num = document.createElement("span");
    num.className = "song-num";
    num.textContent = i === cur ? "\u25B6" : String(i + 1);

    var cover = document.createElement("span");
    cover.className = "song-cover";
    cover.textContent = EMOJIS[i % EMOJIS.length];

    var info = document.createElement("div");
    info.className = "song-info";
    var nm = document.createElement("span");
    nm.className = "song-name";
    nm.textContent = tr.name;
    var sub = document.createElement("span");
    sub.className = "song-sub";
    sub.textContent = tr.duration ? fmtTime(tr.duration) : fmtBytes(tr.size);
    info.appendChild(nm);
    info.appendChild(sub);

    var dur = document.createElement("span");
    dur.className = "song-dur";
    dur.textContent = tr.duration ? fmtTime(tr.duration) : "";

    var del = document.createElement("button");
    del.className = "song-del";
    del.setAttribute("title", "Remove");
    del.setAttribute("aria-label", "Remove");
    del.textContent = "\u2715";

    li.appendChild(num);
    li.appendChild(cover);
    li.appendChild(info);
    li.appendChild(dur);
    li.appendChild(del);

    li.addEventListener("click", function (e) {
      if (e.target === del) return;
      playIndex(i);
    });
    del.addEventListener("click", function (e) {
      e.stopPropagation();
      removeTrack(i);
    });

    list.appendChild(li);
  });
}

function fmtBytes(b) {
  if (!b) return "";
  if (b > 1048576) return (b / 1048576).toFixed(1) + " MB";
  if (b > 1024) return Math.round(b / 1024) + " KB";
  return b + " B";
}

function removeTrack(i) {
  if (tracks[i] && tracks[i].url) {
    try { URL.revokeObjectURL(tracks[i].url); } catch (e) {}
  }
  var wasCurrent = i === cur;
  tracks.splice(i, 1);
  if (wasCurrent) {
    stopPlayback();
    cur = -1;
    setNowUI(null);
  } else if (i < cur) {
    cur--;
  }
  renderPlaylist();
  toast(t("toastRemoved"));
}

/* ---------------- playback ---------------- */

function playIndex(i) {
  if (!tracks.length) return;
  if (i < 0) i = tracks.length - 1;
  if (i >= tracks.length) i = 0;
  cur = i;
  var tr = tracks[cur];
  var a = ensureAudio();
  a.src = tr.url;
  var p = a.play();
  if (p && typeof p.catch === "function") p.catch(function () {});
  setNowUI(tr);
  renderPlaylist();
}

function stopPlayback() {
  if (audio) {
    try { audio.pause(); } catch (e) {}
    audio.currentTime = 0;
  }
  setPlayBtn();
  renderPlaylist();
}

function setNowUI(tr) {
  var title = $("#nowTitle");
  var artist = $("#nowArtist");
  var art = $("#art");
  if (!tr) {
    if (title) title.textContent = t("pickFirst");
    if (artist) artist.textContent = "\u2014";
    if (art) art.classList.remove("playing");
    var seek = $("#seek");
    if (seek) seek.value = "0";
    var tcur = $("#tCur"); if (tcur) tcur.textContent = "0:00";
    var tdur = $("#tDur"); if (tdur) tdur.textContent = "0:00";
    return;
  }
  if (title) title.textContent = "\uD83C\uDFB5 " + tr.name;
  if (artist) artist.textContent = "\uD83D\uDCF1 " + t("yourDevice");
  if (art) art.classList.add("playing");
}

function setPlayBtn() {
  var btn = $("#btnPlay");
  if (!btn || !audio) return;
  btn.textContent = audio.paused ? "\u25B6\uFE0F" : "\u23F8";
  var art = $("#art");
  if (art) art.classList.toggle("playing", !audio.paused);
  updateVizRunning();
}

function togglePlay() {
  if (!tracks.length) {
    var inp = $("#fileInput");
    if (inp) inp.click();
    return;
  }
  var a = ensureAudio();
  if (cur < 0) { playIndex(0); return; }
  if (a.paused) {
    var p = a.play();
    if (p && typeof p.catch === "function") p.catch(function () {});
  } else {
    a.pause();
  }
}

function nextIndex() {
  if (!tracks.length) return -1;
  if (shuffle && tracks.length > 1) {
    var n = cur;
    while (n === cur) n = Math.floor(Math.random() * tracks.length);
    return n;
  }
  return (cur + 1) % tracks.length;
}

function nextSong() {
  if (!tracks.length) return;
  playIndex(nextIndex());
}

function prevSong() {
  if (!tracks.length) return;
  var a = ensureAudio();
  if (a.currentTime > 3) { a.currentTime = 0; return; }
  playIndex(cur <= 0 ? tracks.length - 1 : cur - 1);
}

function onTimeUpdate() {
  if (!audio) return;
  var seek = $("#seek");
  var tcur = $("#tCur");
  var d = audio.duration;
  if (seek && isFinite(d) && d > 0) {
    seek.value = String((audio.currentTime / d) * 100);
  }
  if (tcur) tcur.textContent = fmtTime(audio.currentTime);
}

function onLoadedMeta() {
  if (!audio) return;
  var tdur = $("#tDur");
  if (tdur) tdur.textContent = fmtTime(audio.duration);
  if (cur >= 0 && tracks[cur]) {
    tracks[cur].duration = audio.duration;
  }
}

function onEnded() {
  if (repeatMode === 2) {
    if (audio) { audio.currentTime = 0; audio.play(); }
    return;
  }
  if (repeatMode === 0 && cur === tracks.length - 1 && !shuffle) {
    stopPlayback();
    return;
  }
  nextSong();
}

/* ---------------- controls ---------------- */

function setShuffle(on) {
  shuffle = on;
  LS.set("lmaomusic_shuffle", on ? "1" : "0");
  var b = $("#btnShuffle");
  if (b) b.classList.toggle("on", on);
}

function cycleRepeat() {
  repeatMode = (repeatMode + 1) % 3;
  LS.set("lmaomusic_repeat", String(repeatMode));
  var b = $("#btnRepeat");
  if (b) {
    b.classList.toggle("on", repeatMode !== 0);
    b.textContent = repeatMode === 2 ? "\uD83D\uDD01" : repeatMode === 1 ? "\uD83D\uDD01\u208A" : "\uD83D\uDD01";
    b.setAttribute("title", "Repeat: " + ["off", "all", "one"][repeatMode]);
  }
}

/* ---------------- visualizer ---------------- */

function ensureViz() {
  if (srcNodeMade) return;
  srcNodeMade = true;
  try {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    audioCtx = new AC();
    var src = audioCtx.createMediaElementSource(audio);
    analyser = audioCtx.createAnalyser();
    analyser.fftSize = 64;
    freqData = new Uint8Array(analyser.frequencyBinCount);
    src.connect(analyser);
    analyser.connect(audioCtx.destination);
  } catch (e) {
    audioCtx = null;
    analyser = null;
  }
}

function drawViz() {
  var cv = $("#viz");
  if (!cv) return;
  var ctx = cv.getContext("2d");
  if (!ctx) return;
  var w = cv.width, h = cv.height;
  ctx.clearRect(0, 0, w, h);
  var bars = 24;
  var bw = w / bars;
  for (var i = 0; i < bars; i++) {
    var v = 0;
    if (analyser && freqData) {
      var idx = Math.floor(i * freqData.length / bars);
      v = freqData[idx] / 255;
    }
    if (!v) v = 0.04;
    var bh = Math.max(2, v * (h - 4));
    var x = i * bw + 1;
    var y = h - bh;
    ctx.fillStyle = "rgba(139,92,246," + (0.35 + v * 0.65) + ")";
    ctx.fillRect(x, y, bw - 2, bh);
    ctx.fillStyle = "rgba(216,180,254,0.9)";
    ctx.fillRect(x, y, bw - 2, 2);
  }
}

function updateVizRunning() {
  var playing = audio && !audio.paused;
  if (playing) {
    ensureViz();
    if (audioCtx && audioCtx.state === "suspended" && typeof audioCtx.resume === "function") {
      audioCtx.resume().catch(function () {});
    }
    if (!vizTimer) vizTimer = setInterval(function () {
      if (analyser && freqData) analyser.getByteFrequencyData(freqData);
      drawViz();
    }, 60);
  } else if (vizTimer) {
    clearInterval(vizTimer);
    vizTimer = null;
  }
}

/* ---------------- YouTube ---------------- */

function parseYouTubeId(url) {
  var m;
  m = String(url).match(/[?&]v=([A-Za-z0-9_-]{11})/);
  if (m) return m[1];
  m = String(url).match(/youtu\.be\/([A-Za-z0-9_-]{11})/);
  if (m) return m[1];
  m = String(url).match(/youtube\.com\/shorts\/([A-Za-z0-9_-]{11})/);
  if (m) return m[1];
  m = String(url).match(/youtube\.com\/embed\/([A-Za-z0-9_-]{11})/);
  if (m) return m[1];
  return null;
}

var ytHistory = [];

function playYouTube() {
  var input = $("#ytUrl");
  var frame = $("#ytFrame");
  var empty = $("#ytEmpty");
  var list = $("#ytList");
  if (!input || !frame) return;
  var id = parseYouTubeId(input.value);
  if (!id) {
    toast(t("toastBadYT"), "error");
    return;
  }
  frame.src = "https://www.youtube.com/embed/" + id + "?autoplay=1";
  if (empty) empty.classList.add("hidden");
  if (ytHistory.indexOf(id) === -1) {
    ytHistory.push(id);
    if (list) {
      var li = document.createElement("li");
      li.className = "song-item";
      var cover = document.createElement("span");
      cover.className = "song-cover";
      cover.textContent = "\uD83D\uDCFA";
      var info = document.createElement("div");
      info.className = "song-info";
      var nm = document.createElement("span");
      nm.className = "song-name";
      nm.textContent = "youtu.be/" + id;
      info.appendChild(nm);
      li.appendChild(cover);
      li.appendChild(info);
      li.addEventListener("click", function () {
        input.value = "https://www.youtube.com/watch?v=" + id;
        playYouTube();
      });
      list.appendChild(li);
    }
  }
  toast(t("toastYTOK"));
}

/* ---------------- tabs ---------------- */

function showTab(which) {
  var tabSongs = $("#tabSongs");
  var tabYT = $("#tabYouTube");
  var panelSongs = $("#panelSongs");
  var panelYT = $("#panelYT");
  if (!tabSongs || !tabYT || !panelSongs || !panelYT) return;
  if (which === "yt") {
    tabYT.classList.add("active");
    tabSongs.classList.remove("active");
    panelYT.classList.remove("hidden");
    panelSongs.classList.add("hidden");
  } else {
    tabSongs.classList.add("active");
    tabYT.classList.remove("active");
    panelSongs.classList.remove("hidden");
    panelYT.classList.add("hidden");
  }
}

/* ---------------- init ---------------- */

function initMusic() {
  applyLang();

  setShuffle(shuffle);
  repeatMode = Number(LS.get("lmaomusic_repeat", "0"));
  var rb = $("#btnRepeat");
  if (rb && repeatMode === 1) { rb.classList.add("on"); rb.textContent = "\uD83D\uDD01\u208A"; }
  if (rb && repeatMode === 2) { rb.classList.add("on"); rb.textContent = "\uD83D\uDD01"; }

  var vol = $("#vol");
  if (vol) {
    vol.value = String(Math.round(Number(LS.get("lmaomusic_vol", "0.8")) * 100));
    vol.addEventListener("input", function () {
      ensureAudio();
      audio.volume = Number(vol.value) / 100;
      LS.set("lmaomusic_vol", String(audio.volume));
    });
  }

  var seek = $("#seek");
  if (seek) {
    seek.addEventListener("input", function () {
      if (!audio || !isFinite(audio.duration) || audio.duration <= 0) return;
      audio.currentTime = (Number(seek.value) / 100) * audio.duration;
    });
  }

  var fi = $("#fileInput");
  if (fi) {
    fi.addEventListener("change", function () {
      if (fi.files && fi.files.length) addFiles(fi.files);
      fi.value = "";
    });
  }

  var uz = $("#uploadZone");
  if (uz) {
    ["dragover", "dragenter"].forEach(function (ev) {
      uz.addEventListener(ev, function (e) {
        e.preventDefault();
        uz.classList.add("drag");
      });
    });
    ["dragleave", "drop"].forEach(function (ev) {
      uz.addEventListener(ev, function (e) {
        e.preventDefault();
        uz.classList.remove("drag");
      });
    });
    uz.addEventListener("drop", function (e) {
      if (e.dataTransfer && e.dataTransfer.files) addFiles(e.dataTransfer.files);
    });
  }

  var bp = $("#btnPlay");
  if (bp) bp.addEventListener("click", togglePlay);
  var bn = $("#btnNext");
  if (bn) bn.addEventListener("click", nextSong);
  var bpr = $("#btnPrev");
  if (bpr) bpr.addEventListener("click", prevSong);
  var bs = $("#btnShuffle");
  if (bs) bs.addEventListener("click", function () { setShuffle(!shuffle); });
  var br = $("#btnRepeat");
  if (br) br.addEventListener("click", cycleRepeat);

  var lt = $("#langToggle");
  if (lt) lt.addEventListener("click", function () {
    setLang(lang === "en" ? "bn" : "en");
  });

  var ts = $("#tabSongs");
  if (ts) ts.addEventListener("click", function () { showTab("songs"); });
  var ty = $("#tabYouTube");
  if (ty) ty.addEventListener("click", function () { showTab("yt"); });

  var yp = $("#ytPlay");
  if (yp) yp.addEventListener("click", playYouTube);
  var yu = $("#ytUrl");
  if (yu) yu.addEventListener("keydown", function (e) {
    if (e.key === "Enter") playYouTube();
  });

  drawViz();
  renderPlaylist();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initMusic);
} else {
  initMusic();
}
