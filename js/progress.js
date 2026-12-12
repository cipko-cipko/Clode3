// Shared gamification engine, loaded on every page before the page's own
// script. Tracks XP, a daily streak, known words and badges in a single
// localStorage record, renders the small progress strip in the header
// (and the stats panel on the homepage, if present), and exposes a couple
// of shared effects (badge toast, confetti burst) that other scripts call.
//
// Everything here is namespaced under window.ENGLISHSTART so page scripts
// never touch localStorage directly.

(function () {
  var STORAGE_KEY = "englishstart_progress_v2";

  var LEVELS = [
    { threshold: 0, name: "Новачок" },
    { threshold: 100, name: "Учень" },
    { threshold: 250, name: "Знавець" },
    { threshold: 500, name: "Магістр слова" }
  ];

  var BADGES = {
    first_step: { title: "Перший крок", text: "Ви отримали перші бали досвіду." },
    word_collector: { title: "Колекціонер слів", text: "Вивчено 10 слів у тренажері." },
    excellent: { title: "Відмінник", text: "Тест складено на 80% і вище." },
    streak3: { title: "Вогник", text: "Три дні навчання поспіль." },
    first_letter: { title: "Перший лист", text: "Ви залишили свій перший відгук." }
  };

  function dateKey(d) {
    return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();
  }

  function defaultState() {
    return {
      xp: 0,
      streak: { count: 0, lastDate: null },
      knownWords: {},
      quizBest: 0,
      matchBest: null,
      badges: {}
    };
  }

  function getState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      var parsed = JSON.parse(raw);
      var merged = defaultState();
      for (var key in parsed) {
        if (Object.prototype.hasOwnProperty.call(parsed, key)) merged[key] = parsed[key];
      }
      return merged;
    } catch (e) {
      return defaultState();
    }
  }

  function saveState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      /* storage unavailable — progress just won't persist */
    }
  }

  function levelInfo(xp) {
    var current = LEVELS[0];
    var next = null;
    for (var i = 0; i < LEVELS.length; i++) {
      if (xp >= LEVELS[i].threshold) current = LEVELS[i];
      else { next = LEVELS[i]; break; }
    }
    return { name: current.name, next: next };
  }

  function addXp(amount) {
    var state = getState();
    var wasZero = state.xp === 0;
    state.xp += amount;
    saveState(state);
    if (wasZero && amount > 0) unlockBadge("first_step");
    renderHeaderStrip();
    renderHomeStats();
    return state.xp;
  }

  function touchStreak() {
    var state = getState();
    var today = dateKey(new Date());
    if (state.streak.lastDate !== today) {
      var y = new Date();
      y.setDate(y.getDate() - 1);
      var yesterday = dateKey(y);
      state.streak.count = (state.streak.lastDate === yesterday) ? state.streak.count + 1 : 1;
      state.streak.lastDate = today;
      saveState(state);
      if (state.streak.count >= 3) unlockBadge("streak3");
    }
    renderHeaderStrip();
    renderHomeStats();
    return state.streak.count;
  }

  function markWordKnown(wordId) {
    var state = getState();
    if (state.knownWords[wordId]) return false;
    state.knownWords[wordId] = true;
    saveState(state);
    var count = Object.keys(state.knownWords).length;
    if (count >= 10) unlockBadge("word_collector");
    renderHomeStats();
    return true;
  }

  function resetKnownWords() {
    var state = getState();
    state.knownWords = {};
    saveState(state);
    renderHomeStats();
  }

  function recordQuizScore(score, total) {
    var state = getState();
    var percent = total > 0 ? Math.round((score / total) * 100) : 0;
    if (score > state.quizBest) {
      state.quizBest = score;
      saveState(state);
    }
    if (percent >= 80) unlockBadge("excellent");
    return state.quizBest;
  }

  function recordMatchResult(moves, seconds) {
    var state = getState();
    var isBest = !state.matchBest || seconds < state.matchBest.seconds;
    if (isBest) {
      state.matchBest = { moves: moves, seconds: seconds };
      saveState(state);
    }
    return state.matchBest;
  }

  function unlockBadge(id) {
    var state = getState();
    if (state.badges[id]) return;
    state.badges[id] = true;
    saveState(state);
    var meta = BADGES[id];
    if (meta) showBadgeToast(meta);
  }

  function showBadgeToast(meta) {
    var toast = document.createElement("div");
    toast.className = "badge-toast";
    toast.setAttribute("role", "status");
    toast.innerHTML =
      '<span class="badge-toast-mark" aria-hidden="true">&#10022;</span>' +
      '<span><strong>' + meta.title + "</strong><br>" + meta.text + "</span>";
    document.body.appendChild(toast);
    requestAnimationFrame(function () {
      toast.classList.add("is-visible");
    });
    setTimeout(function () {
      toast.classList.remove("is-visible");
      setTimeout(function () { toast.remove(); }, 400);
    }, 4200);
  }

  function animateNumber(el, to, duration) {
    if (!el) return;
    duration = duration || 650;
    var startTime = null;
    function step(ts) {
      if (!startTime) startTime = ts;
      var progress = Math.min((ts - startTime) / duration, 1);
      el.textContent = Math.floor(progress * to);
      if (progress < 1) requestAnimationFrame(step);
      else el.textContent = to;
    }
    requestAnimationFrame(step);
  }

  function renderHeaderStrip() {
    var el = document.getElementById("progressStrip");
    if (!el) return;
    var state = getState();
    var lvl = levelInfo(state.xp);
    el.innerHTML =
      '<span class="strip-item strip-streak"><span class="strip-flame" aria-hidden="true">&#9679;</span> ' + state.streak.count + "</span>" +
      '<span class="strip-sep">/</span>' +
      '<span class="strip-item">' + state.xp + " XP</span>" +
      '<span class="strip-sep">/</span>' +
      '<span class="strip-item strip-level">' + lvl.name + "</span>";
  }

  function renderHomeStats() {
    var xpEl = document.getElementById("heroXp");
    if (!xpEl) return;
    var state = getState();
    var lvl = levelInfo(state.xp);
    animateNumber(xpEl, state.xp);
    animateNumber(document.getElementById("heroStreak"), state.streak.count);
    animateNumber(document.getElementById("heroKnown"), Object.keys(state.knownWords).length);
    var levelEl = document.getElementById("heroLevel");
    if (levelEl) levelEl.textContent = lvl.name;
  }

  function confetti(container, count) {
    if (!container) return;
    count = count || 70;
    var holder = document.createElement("div");
    holder.className = "confetti-burst";
    var colors = ["#b3122b", "#b68a2e", "#1e6b45", "#1c1a16"];
    for (var i = 0; i < count; i++) {
      var piece = document.createElement("span");
      piece.className = "confetti-piece";
      piece.style.left = Math.random() * 100 + "%";
      piece.style.background = colors[i % colors.length];
      piece.style.animationDelay = Math.random() * 0.35 + "s";
      piece.style.animationDuration = 1.5 + Math.random() * 0.9 + "s";
      piece.style.setProperty("--rot", Math.floor(Math.random() * 360) + "deg");
      holder.appendChild(piece);
    }
    container.appendChild(holder);
    setTimeout(function () { holder.remove(); }, 2700);
  }

  window.ENGLISHSTART = {
    getState: getState,
    addXp: addXp,
    touchStreak: touchStreak,
    markWordKnown: markWordKnown,
    resetKnownWords: resetKnownWords,
    recordQuizScore: recordQuizScore,
    recordMatchResult: recordMatchResult,
    unlockBadge: unlockBadge,
    levelInfo: levelInfo,
    renderHeaderStrip: renderHeaderStrip,
    renderHomeStats: renderHomeStats,
    confetti: confetti
  };

  document.addEventListener("DOMContentLoaded", function () {
    touchStreak();
    renderHeaderStrip();
    renderHomeStats();
  });
})();
