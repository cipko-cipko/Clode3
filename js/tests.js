// Multiple-choice quiz. Every correct answer awards XP through the shared
// progress engine; a passing score (80%+) unlocks a certificate, a confetti
// burst and the "Відмінник" badge. Best score is kept by the progress engine.

(function () {
  var QUESTIONS = [
    {
      q: "Як перекласти 'Good morning' українською?",
      options: ["Добрий вечір", "Доброго ранку", "До побачення", "Дякую"],
      correct: 1
    },
    {
      q: "Оберіть правильну форму дієслова to be: 'She ___ a teacher.'",
      options: ["am", "are", "is", "be"],
      correct: 2
    },
    {
      q: "Яке число відповідає слову 'seventeen'?",
      options: ["7", "17", "70", "13"],
      correct: 1
    },
    {
      q: "Як англійською буде 'сестра'?",
      options: ["brother", "mother", "sister", "daughter"],
      correct: 2
    },
    {
      q: "Оберіть правильний варіант: 'They ___ from Ukraine.'",
      options: ["is", "am", "be", "are"],
      correct: 3
    },
    {
      q: "Який колір позначає слово 'blue'?",
      options: ["червоний", "синій", "жовтий", "зелений"],
      correct: 1
    },
    {
      q: "Виберіть правильну форму Present Simple: 'He ___ football every Sunday.'",
      options: ["play", "plays", "playing", "played"],
      correct: 1
    },
    {
      q: "Як перекласти 'Nice to meet you'?",
      options: ["До зустрічі", "Приємно познайомитись", "На добраніч", "Будь ласка"],
      correct: 1
    },
    {
      q: "Яке слово означає 'книга'?",
      options: ["house", "book", "water", "school"],
      correct: 1
    },
    {
      q: "Оберіть правильний варіант: 'I ___ a student.'",
      options: ["is", "am", "are", "be"],
      correct: 1
    }
  ];

  var box = document.getElementById("quizBox");
  if (!box) return;

  var current = 0;
  var score = 0;
  var answered = false;

  function renderQuestion() {
    answered = false;
    var item = QUESTIONS[current];
    var html = "";
    html += '<div class="quiz-meta"><span>Запитання ' + (current + 1) + " з " + QUESTIONS.length + '</span><span>Рахунок: ' + score + "</span></div>";
    html += '<p class="quiz-question">' + item.q + "</p>";
    html += '<p class="quiz-feedback" id="quizFeedback"></p>';
    html += '<ul class="quiz-options" id="quizOptions">';
    item.options.forEach(function (opt, i) {
      html += '<li><button type="button" data-index="' + i + '">' + opt + "</button></li>";
    });
    html += "</ul>";
    box.innerHTML = html;

    var buttons = box.querySelectorAll(".quiz-options button");
    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (answered) return;
        answered = true;
        var chosen = parseInt(btn.getAttribute("data-index"), 10);
        var feedback = document.getElementById("quizFeedback");

        buttons.forEach(function (b) { b.disabled = true; });

        if (chosen === item.correct) {
          btn.classList.add("correct");
          score++;
          feedback.textContent = "Правильно.";
          feedback.className = "quiz-feedback correct-text";
          if (window.ENGLISHSTART) window.ENGLISHSTART.addXp(8);
        } else {
          btn.classList.add("wrong");
          buttons[item.correct].classList.add("correct");
          feedback.textContent = "Неправильно — правильна відповідь виділена.";
          feedback.className = "quiz-feedback wrong-text";
        }

        setTimeout(function () {
          current++;
          if (current < QUESTIONS.length) {
            renderQuestion();
          } else {
            renderResult();
          }
        }, 1100);
      });
    });
  }

  function renderResult() {
    var percent = Math.round((score / QUESTIONS.length) * 100);
    var passed = percent >= 80;
    var best = window.ENGLISHSTART ? window.ENGLISHSTART.recordQuizScore(score, QUESTIONS.length) : score;
    if (window.ENGLISHSTART) window.ENGLISHSTART.touchStreak();

    var html = '<div class="quiz-result">';
    html += '<p class="quiz-result-label">Результат тесту</p>';
    html += '<p class="quiz-score">' + score + " / " + QUESTIONS.length + "</p>";
    html += "<p>" + percent + "% правильних відповідей.</p>";

    if (passed) {
      html += '<div class="certificate"><span class="certificate-label">Сертифікат</span><strong>Базовий рівень англійської — A1</strong><p>Тест складено успішно.</p></div>';
    } else {
      html += '<p class="notice">Поки що результат нижче 80%. Повторіть розділ «Уроки» і спробуйте ще раз.</p>';
    }

    html += '<p class="stat-line" style="margin-top:14px;">Найкращий результат у цьому браузері: ' + best + " / " + QUESTIONS.length + "</p>";
    html += '<p style="margin-top:18px;"><button type="button" class="btn btn-ink" id="restartBtn">Пройти тест ще раз</button></p>';
    html += "</div>";

    box.innerHTML = html;
    document.getElementById("restartBtn").addEventListener("click", function () {
      current = 0;
      score = 0;
      renderQuestion();
    });

    if (passed && window.ENGLISHSTART) {
      window.ENGLISHSTART.confetti(box);
    }
  }

  renderQuestion();
})();
