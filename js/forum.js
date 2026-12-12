// Simple local "feedback board". Because this is a static site with no
// server, comments are stored in the visitor's own browser (localStorage)
// and are only ever shown back to that same browser — not to other visitors.
// This is fine for demonstrating interactivity in a student project, but it
// is NOT a real multi-user forum.

(function () {
  var STORAGE_KEY = "englishstart_comments_v1";
  var form = document.getElementById("feedbackForm");
  var nameInput = document.getElementById("nameInput");
  var messageInput = document.getElementById("messageInput");
  var list = document.getElementById("commentList");

  function escapeHtml(str) {
    var div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }

  function loadComments() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  }

  function saveComments(comments) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(comments));
    } catch (e) {
      /* ignore if storage is unavailable */
    }
  }

  function formatDate(iso) {
    var d = new Date(iso);
    return d.toLocaleString("uk-UA", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
  }

  function render() {
    var comments = loadComments();
    if (comments.length === 0) {
      list.innerHTML = '<p class="comment-empty">Поки що немає відгуків у цьому браузері. Будьте першим!</p>';
      return;
    }
    var html = "";
    comments.slice().reverse().forEach(function (c) {
      var initial = c.name.trim().charAt(0).toUpperCase() || "?";
      html += '<div class="comment">';
      html += '<span class="comment-initial" aria-hidden="true">' + escapeHtml(initial) + '</span>';
      html += '<div>';
      html += '<div class="comment-meta"><strong>' + escapeHtml(c.name) + '</strong><span>' + formatDate(c.date) + '</span></div>';
      html += '<p>' + escapeHtml(c.message) + '</p>';
      html += '</div>';
      html += '</div>';
    });
    list.innerHTML = html;
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var name = nameInput.value.trim();
    var message = messageInput.value.trim();
    if (!name || !message) return;

    var comments = loadComments();
    comments.push({ name: name, message: message, date: new Date().toISOString() });
    saveComments(comments);

    if (window.ENGLISHSTART) {
      window.ENGLISHSTART.addXp(5);
      window.ENGLISHSTART.touchStreak();
      window.ENGLISHSTART.unlockBadge("first_letter");
    }

    messageInput.value = "";
    render();
  });

  render();
})();
