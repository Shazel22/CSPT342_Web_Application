// Think First - small page enhancements.
// Every page still works without JavaScript; these only add confirmations and focus help.
document.addEventListener('DOMContentLoaded', function () {
  // 1. Move focus to a status or error message so keyboard, screen reader and
  //    zoomed-in users notice it right away (Nielsen #1 and #9).
  var focusTarget = document.querySelector('[data-focus-on-load]');
  if (focusTarget) {
    focusTarget.focus();
  }

  // 2. Confirm before deleting a learning goal (Nielsen #5 Error prevention).
  var deleteForms = document.querySelectorAll('.delete-goal-form');
  deleteForms.forEach(function (form) {
    form.addEventListener('submit', function (event) {
      var name = form.getAttribute('data-goal-name');
      var ok = window.confirm('Delete the goal "' + name + '"? This can\'t be undone.');
      if (!ok) {
        event.preventDefault();
      }
    });
  });

  // 3. Warn before submitting the quiz with unanswered questions (Nielsen #5).
  var quizForm = document.querySelector('[data-quiz-form]');
  if (quizForm) {
    quizForm.addEventListener('submit', function (event) {
      var unanswered = 0;
      quizForm.querySelectorAll('fieldset').forEach(function (question) {
        if (!question.querySelector('input[type="radio"]:checked')) {
          unanswered++;
        }
      });

      if (unanswered > 0) {
        var noun = unanswered === 1 ? 'question' : 'questions';
        var ok = window.confirm('You left ' + unanswered + ' ' + noun +
          ' unanswered. Unanswered questions are marked incorrect. Submit anyway?');
        if (!ok) {
          event.preventDefault();
        }
      }
    });
  }
});
