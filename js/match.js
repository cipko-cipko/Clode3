// Matching-pairs exercise: click an English tile, then its Ukrainian
// translation. A correct pair locks in place; a wrong pair flashes and
// resets. Finishing a round awards XP through the shared progress engine
// and celebrates with a confetti burst.

(function () {
  var ALL = window.ENGLISHSTART_WORDS || [];
  var colEn = document.getElementById("matchColEn");
  var colUa = document.getElementById("matchColUa");
  if (!colEn || !colUa) return; // not on this page

  var PAIRS_PER_ROUND = Math.min(8, ALL.length);
  var movesEl = document.getElementById("matchMoves");
  var timerEl = document.getElementById("matchTimer");
  var completeBox = document.getElementById("matchComplete");
  var completeStats = document.getElementById("matchCompleteStats");
  var gridEl = document.getElementById("matchGrid");

  var pairs = [];
  var solved = 0;
  var moves = 0;
  var locked = false;
  var startTime = null;
  var timerId = null;
  var selEn = null, selEnBtn = null;
  var selUa = null, selUaBtn = null;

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

  function formatTime(sec) {
    var m = Math.floor(sec / 60);
    var s = sec % 60;
    return m + ":" + (s < 10 ? "0" : "") + s;
  }

  function stopTimer() {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  function startTimerIfNeeded() {
    if (startTime) return;
    startTime = Date.now();
    timerId = setInterval(function () {
      timerEl.textContent = "Час: " + formatTime(Math.floor((Date.now() - startTime) / 1000));
    }, 1000);
  }

  function renderTiles() {
    var enOrder = shuffle(pairs);
    var uaOrder = shuffle(pairs);
    colEn.innerHTML = "";
    colUa.innerHTML = "";

    enOrder.forEach(function (word) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "match-tile";
      btn.textContent = word.en;
      btn.dataset.id = word.id;
      btn.addEventListener("click", function () { selectTile("en", word.id, btn); });
      colEn.appendChild(btn);
    });

    uaOrder.forEach(function (word) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "match-tile";
      btn.textContent = word.ua;
      btn.dataset.id = word.id;
      btn.addEventListener("click", function () { selectTile("ua", word.id, btn); });
      colUa.appendChild(btn);
    });
  }

  function clearSelection() {
    selEn = null; selEnBtn = null;
    selUa = null; selUaBtn = null;
  }

  function selectTile(side, id, btn) {
    if (locked || btn.disabled) return;
    startTimerIfNeeded();

    if (side === "en") {
      if (selEnBtn) selEnBtn.classList.remove("is-selected");
      selEn = id; selEnBtn = btn;
      btn.classList.add("is-selected");
    } else {
      if (selUaBtn) selUaBtn.classList.remove("is-selected");
      selUa = id; selUaBtn = btn;
      btn.classList.add("is-selected");
    }

    if (selEn === null || selUa === null) return;

    moves++;
    movesEl.textContent = "Ходів: " + moves;
    locked = true;

    var matched = selEn === selUa;
    var enBtn = selEnBtn, uaBtn = selUaBtn;

    if (matched) {
      setTimeout(function () {
        enBtn.classList.remove("is-selected");
        uaBtn.classList.remove("is-selected");
        enBtn.classList.add("is-solved");
        uaBtn.classList.add("is-solved");
        enBtn.disabled = true;
        uaBtn.disabled = true;
        solved++;
        clearSelection();
        locked = false;
        if (solved === pairs.length) finishRound();
      }, 220);
    } else {
      enBtn.classList.add("is-wrong");
      uaBtn.classList.add("is-wrong");
      setTimeout(function () {
        enBtn.classList.remove("is-selected", "is-wrong");
        uaBtn.classList.remove("is-selected", "is-wrong");
        clearSelection();
        locked = false;
      }, 480);
    }
  }

  function finishRound() {
    stopTimer();
    var seconds = Math.floor((Date.now() - startTime) / 1000);
    var perfect = moves === pairs.length;
    var xp = 20 + (perfect ? 10 : 0);

    if (window.ENGLISHSTART) {
      window.ENGLISHSTART.addXp(xp);
      window.ENGLISHSTART.touchStreak();
      window.ENGLISHSTART.recordMatchResult(moves, seconds);
    }

    completeStats.textContent = "Ходів: " + moves + " · Час: " + formatTime(seconds) + " · +" + xp + " XP" + (perfect ? " · Без жодної помилки" : "");
    completeBox.hidden = false;
    gridEl.hidden = true;

    if (window.ENGLISHSTART) {
      window.ENGLISHSTART.confetti(document.querySelector(".match-game"));
    }
  }

  function newRound() {
    pairs = shuffle(ALL).slice(0, PAIRS_PER_ROUND);
    solved = 0;
    moves = 0;
    locked = false;
    startTime = null;
    clearSelection();
    stopTimer();

    movesEl.textContent = "Ходів: 0";
    timerEl.textContent = "Час: 0:00";
    completeBox.hidden = true;
    gridEl.hidden = false;

    renderTiles();
  }

  document.getElementById("matchNewRound").addEventListener("click", newRound);
  document.getElementById("matchPlayAgain").addEventListener("click", newRound);

  newRound();
})();
