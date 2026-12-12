// Flashcard trainer + the tab switcher between "Flashcards" and
// "Matching game". Known-word state, XP and streaks are delegated to the
// shared progress engine (js/progress.js) so both exercises feed the same
// profile.

(function () {
  var WORDS = window.ENGLISHSTART_WORDS || [];
  var order = WORDS.map(function (_, i) { return i; });
  var index = 0;

  var flashcard = document.getElementById("flashcard");
  var wordFront = document.getElementById("wordFront");
  var wordBack = document.getElementById("wordBack");
  var wordExample = document.getElementById("wordExample");
  var statLine = document.getElementById("statLine");
  var progressFill = document.getElementById("progressFill");

  function shuffle(arr) {
    var copy = arr.slice();
    for (var i = copy.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function knownCount() {
    var state = window.ENGLISHSTART ? window.ENGLISHSTART.getState() : { knownWords: {} };
    return Object.keys(state.knownWords || {}).length;
  }

  function render() {
    if (!WORDS.length) return;
    var word = WORDS[order[index]];
    flashcard.classList.remove("is-flipped");
    wordFront.textContent = word.en;
    wordBack.textContent = word.ua;
    wordExample.textContent = word.example;

    var kc = knownCount();
    statLine.textContent = "Вивчено: " + kc + " / " + WORDS.length + " · Картка " + (index + 1) + " з " + WORDS.length;
    progressFill.style.width = Math.round((kc / WORDS.length) * 100) + "%";
  }

  function flip() {
    flashcard.classList.toggle("is-flipped");
  }

  function go(step) {
    index = (index + step + order.length) % order.length;
    render();
  }

  function markKnown() {
    var word = WORDS[order[index]];
    var isNew = window.ENGLISHSTART ? window.ENGLISHSTART.markWordKnown(word.id) : false;
    if (isNew && window.ENGLISHSTART) {
      window.ENGLISHSTART.addXp(4);
      window.ENGLISHSTART.touchStreak();
    }
    render();
    go(1);
  }

  if (flashcard) {
    flashcard.addEventListener("click", flip);
    flashcard.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        flip();
      }
    });

    document.getElementById("nextBtn").addEventListener("click", function () { go(1); });
    document.getElementById("prevBtn").addEventListener("click", function () { go(-1); });
    document.getElementById("knowBtn").addEventListener("click", markKnown);
    document.getElementById("shuffleBtn").addEventListener("click", function () {
      order = shuffle(order);
      index = 0;
      render();
    });
    document.getElementById("resetBtn").addEventListener("click", function () {
      if (confirm("Скинути вивчені слова у цьому браузері?")) {
        if (window.ENGLISHSTART) window.ENGLISHSTART.resetKnownWords();
        render();
      }
    });

    render();
  }

  // --- Tab switcher: Flashcards <-> Matching game ---
  var tabFlash = document.getElementById("tabFlash");
  var tabMatch = document.getElementById("tabMatch");
  var panelFlash = document.getElementById("panelFlash");
  var panelMatch = document.getElementById("panelMatch");

  function activate(which) {
    var isFlash = which === "flash";
    tabFlash.classList.toggle("is-active", isFlash);
    tabMatch.classList.toggle("is-active", !isFlash);
    tabFlash.setAttribute("aria-selected", isFlash ? "true" : "false");
    tabMatch.setAttribute("aria-selected", !isFlash ? "true" : "false");
    panelFlash.hidden = !isFlash;
    panelMatch.hidden = isFlash;
  }

  if (tabFlash && tabMatch) {
    tabFlash.addEventListener("click", function () { activate("flash"); });
    tabMatch.addEventListener("click", function () { activate("match"); });
  }
})();
