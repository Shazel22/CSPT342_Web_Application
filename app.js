// Name: [SKYE HAZEL]
// Course: CPST342 - Assignment 3 - Think First App

const path = require('path');
const express = require('express');
const hbs = require('hbs');
const dbOperations = require('./database.js');
// NOTE (A2 - External API): Open Trivia DB needs NO API key, so no .env file or
// "dotenv" package is required. Node 18+ has a built-in fetch(), so no extra
// require is needed here to call the API.

const app = express();
const port = process.env.PORT || 3000; // allow the port to be configured

/**
 * Serve static files (images, CSS, client-side JavaScript) from the
 * `assets` folder. Example: assets/css/styles.css -> /css/styles.css
 */
app.use(express.static(path.join(__dirname, 'assets')));

// View engine setup
// (Deliverable 3 - View templating middleware: already met by the two lines below.)
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'hbs');

// Shared page pieces (head, header/nav, form fields, error summary) live in
// views/partials and are used in a view with {{> name}}.
hbs.registerPartials(path.join(__dirname, 'views', 'partials'));

// Parse application/json
// (Deliverable 3 - Request-body parsing: already met by this and the next app.use.)
app.use(express.json());

// Parse application/x-www-form-urlencoded (HTML form submissions)
app.use(express.urlencoded({ extended: true }));

/* ------------------------- Helpers ------------------------- */

// Priority is stored as 1/2/3 in goal_priority and shown as High/Medium/Low.
const PRIORITY_LABELS = { 1: 'High', 2: 'Medium', 3: 'Low' };

// Options for the Priority <select>, with the current value pre-selected.
function priorityOptions(selected) {
  return [1, 2, 3].map((value) => ({
    value,
    label: PRIORITY_LABELS[value],
    selected: Number(selected) === value,
  }));
}

// Success messages shown after add/update/delete (Nielsen #1 Visibility of system status).
// Only these fixed messages can be shown, so the URL can't inject other text.
const STATUS_MESSAGES = {
  added: 'Your learning goal was added.',
  updated: 'Your learning goal was updated.',
  deleted: 'Your learning goal was deleted.',
};

// Validate learning goal form input on the server. Never trust the browser alone:
// HTML `required`/`maxlength` attributes can be bypassed.
// Returns an error message per field (fieldErrors) so each one can be shown next to
// its input, plus a list (errors) for the summary at the top of the form.
function validateGoal({ goal_name, goal_priority, goal_description }) {
  const name = typeof goal_name === 'string' ? goal_name.trim() : '';
  const priority = Number(goal_priority);
  const desc = typeof goal_description === 'string' ? goal_description.trim() : '';
  const fieldErrors = {};

  if (!name) fieldErrors.goal_name = 'Enter a goal name.';
  else if (name.length > 100) fieldErrors.goal_name = 'Goal name must be 100 characters or fewer.';
  if (!PRIORITY_LABELS[priority]) fieldErrors.goal_priority = 'Choose a priority: High, Medium, or Low.';
  if (desc.length > 100) fieldErrors.goal_description = 'Description must be 100 characters or fewer.';

  const errors = Object.entries(fieldErrors).map(([field, message]) => ({ field, message }));
  return { errors, fieldErrors, goal: { goal_name: name, goal_priority: priority, goal_description: desc } };
}

// Validate a record ID coming from a form or URL.
function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

// Fetch 5 multiple-choice questions from Open Trivia DB.
async function fetchQuizQuestions() {
  const url = 'https://opentdb.com/api.php?amount=5&difficulty=medium&type=multiple&encode=url3986';
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Open Trivia DB returned HTTP ${response.status}`);
  }
  const data = await response.json();
  if (data.response_code !== 0) {
    throw new Error(`Open Trivia DB returned response_code ${data.response_code}`);
  }
  return data;
}

// Render the Learning Goals page with the current list, plus optional
// errors (from a failed form submission) or a success message.
async function renderGoals(res, { status = 200, errors = [], fieldErrors = {}, form = {}, message = null } = {}) {
  const goals = (await dbOperations.getAllGoals()).map((goal) => ({
    ...goal,
    priority_label: PRIORITY_LABELS[goal.goal_priority] || 'Not set',
  }));
  res.status(status).render('goals', {
    goals,
    errors,
    fieldErrors,
    form,
    message,
    priorityOptions: priorityOptions(form.goal_priority),
    nav: { goals: true },
  });
}

// Quiz attempt dates are stored by SQLite in UTC ("2026-12-10 21:04:00").
// Show the date only, e.g. "Dec 10, 2026".
function formatQuizDate(takenAt) {
  return new Date(takenAt.replace(' ', 'T') + 'Z').toLocaleDateString('en-US', {
    timeZone: 'UTC', year: 'numeric', month: 'short', day: 'numeric',
  });
}

// Friendly 404 page (also used by the error handler at the bottom of this file).
function renderNotFound(res, message = "We couldn't find the page you were looking for. Check the address, or use the links below.") {
  res.status(404).render('error', {
    pageTitle: 'Think First - Page Not Found',
    heading: 'Page not found',
    message,
    nav: {},
  });
}

/* -------------------------- Routes -------------------------- */
// Express 4 does not catch errors thrown inside async functions, so each
// async route wraps its work in try/catch and passes errors to next().

// Route to home - dashboard with links to the quiz, the latest quiz result,
// and a summary of the user's goals
app.get('/', async (req, res, next) => {
  try {
    const goals = await dbOperations.getAllGoals(); // sorted by priority, so goals[0] is the top priority
    const attempts = await dbOperations.getAllQuizAttempts(); // newest first
    const stats = await dbOperations.getCategoryStats(); // best first
    const goalCount = goals.length;
    res.render('dashboard', {
      goalCount,
      goalCountText: goalCount === 1 ? '1 learning goal' : `${goalCount} learning goals`,
      topGoal: goalCount ? goals[0].goal_name : null,
      lastAttempt: attempts[0] || null,
      bestCategory: stats[0] || null,
      nav: { home: true },
    });
  } catch (err) {
    next(err);
  }
});

// Route to display all learning goals (and a success message after add/update/delete)
app.get('/goals', async (req, res, next) => {
  try {
    await renderGoals(res, { message: STATUS_MESSAGES[req.query.msg] || null });
  } catch (err) {
    next(err);
  }
});

// Route to create a learning goal
app.post('/create_goal', async (req, res, next) => {
  try {
    const { errors, fieldErrors, goal } = validateGoal(req.body);
    if (errors.length) {
      return await renderGoals(res, { status: 400, errors, fieldErrors, form: req.body });
    }

    await dbOperations.createGoal(goal.goal_name, goal.goal_priority, goal.goal_description);

    // Post/Redirect/Get: redirect after a successful POST so refreshing the
    // page does not submit the form a second time.
    res.redirect('/goals?msg=added');
  } catch (err) {
    next(err);
  }
});

// Route that allows me to delete a learning goal
// (the browser asks the user to confirm first - see assets/js/site.js)
app.post('/delete_goal', async (req, res, next) => {
  try {
    const goalID = parseId(req.body.deleterecord);
    const result = goalID ? await dbOperations.deleteGoal(goalID) : null;
    if (!result || result.changes === 0) {
      return await renderGoals(res, {
        status: 404,
        errors: [{ message: 'That goal could not be found. It may already have been deleted.' }],
      });
    }

    res.redirect('/goals?msg=deleted');
  } catch (err) {
    next(err);
  }
});

// Route that allows me to update a learning goal
app.post('/update_goal', async (req, res, next) => {
  try {
    const goalID = parseId(req.body.updaterecord);
    if (!goalID) {
      return await renderGoals(res, { status: 400, errors: [{ message: 'That goal could not be found.' }] });
    }

    // If the input is invalid, show the EDIT page again with the user's values,
    // so they can't accidentally create a duplicate from the Add form (Nielsen #5).
    const { errors, fieldErrors, goal } = validateGoal(req.body);
    if (errors.length) {
      return res.status(400).render('edit', {
        goal: { ...req.body, goalID },
        errors,
        fieldErrors,
        priorityOptions: priorityOptions(req.body.goal_priority),
        nav: { goals: true },
      });
    }

    const result = await dbOperations.updateGoal(goalID, goal.goal_name, goal.goal_priority, goal.goal_description);
    if (result.changes === 0) {
      return await renderGoals(res, {
        status: 404,
        errors: [{ message: 'That goal could not be found. It may have been deleted.' }],
      });
    }

    res.redirect('/goals?msg=updated');
  } catch (err) {
    next(err);
  }
});

// Route that displays the edit page for one learning goal
app.get('/edit_goal/:id', async (req, res, next) => {
  try {
    const goalID = parseId(req.params.id);
    const goal = goalID ? await dbOperations.getGoalById(goalID) : null;
    if (!goal) {
      return await renderGoals(res, {
        status: 404,
        errors: [{ message: 'That goal could not be found. It may have been deleted.' }],
      });
    }

    res.render('edit', {
      goal,
      errors: [],
      fieldErrors: {},
      priorityOptions: priorityOptions(goal.goal_priority),
      nav: { goals: true },
    });
  } catch (err) {
    next(err);
  }
});


/* ------------------- External REST API routes ------------------- */
// Keep every route in this section ABOVE the "Error handling" section. Express
// checks routes top to bottom, so a route placed after the 404 handler never runs.

// Route that returns the external REST API's JSON to the interface.
app.get('/api/quiz', async (req, res, next) => {
  try {
    const data = await fetchQuizQuestions();
    res.json(data);
  } catch (err) {
    next(err);
  }
});

// Route that calls the external REST API and renders the questions on a page.
app.get('/quiz', async (req, res, next) => {
  try {
    let data;
    try {
      data = await fetchQuizQuestions();
    } catch (apiErr) {
      // The API is down or its rate limit (1 request every 5 seconds) was hit.
      // Show a friendly message with a Try again button instead of a 500 page (Nielsen #9).
      console.error(apiErr);
      return res.status(503).render('quiz', { loadError: true, nav: { quiz: true } });
    }

    const questions = data.results.map((q, i) => {
      const correct = decodeURIComponent(q.correct_answer);
      const incorrect = q.incorrect_answers.map((a) => decodeURIComponent(a));
      return {
        index: i,
        number: i + 1,
        question: decodeURIComponent(q.question),
        category: decodeURIComponent(q.category),
        correct,
        answers: [correct, ...incorrect].sort(),
      };
    });

    res.render('quiz', { questions, nav: { quiz: true } });
  } catch (err) {
    next(err);
  }
});

// Route that accepts the submitted quiz answers (POST), saves the attempt,
// then redirects to its results page. Redirecting (Post/Redirect/Get) means
// refreshing the results page can't save the same attempt twice.
app.post('/quiz', async (req, res, next) => {
  try {
    const answers = [];
    for (let i = 0; req.body['question_' + i] !== undefined; i++) {
      const yourAnswer = req.body['answer_' + i] || null;
      const correct = String(req.body['correct_' + i] || '');
      answers.push({
        number: i + 1,
        question: String(req.body['question_' + i]),
        category: String(req.body['category_' + i] || 'Unknown'),
        yourAnswer,
        correct,
        isCorrect: yourAnswer !== null && yourAnswer === correct,
      });
    }

    // Nothing was submitted (e.g. the page was opened directly) - start the quiz instead.
    if (!answers.length) {
      return res.redirect('/quiz');
    }

    const score = answers.filter((a) => a.isCorrect).length;
    const attemptID = await dbOperations.createQuizAttempt(score, answers.length, answers);
    res.redirect(`/quiz/results/${attemptID}`);
  } catch (err) {
    next(err);
  }
});

// Route that shows one saved quiz attempt: the score plus a
// question-by-question review (Nielsen #6).
app.get('/quiz/results/:id', async (req, res, next) => {
  try {
    const attemptID = parseId(req.params.id);
    const attempt = attemptID ? await dbOperations.getQuizAttempt(attemptID) : null;
    if (!attempt) {
      return renderNotFound(res, "We couldn't find that quiz attempt. See all of your scores on My Progress.");
    }

    const results = (await dbOperations.getQuizAnswers(attemptID)).map((a) => ({
      number: a.question_number,
      question: a.question,
      category: a.category,
      yourAnswer: a.your_answer || 'No answer',
      correct: a.correct_answer,
      isCorrect: a.is_correct === 1,
    }));

    res.render('quiz-result', {
      score: attempt.score,
      total: attempt.total,
      takenOn: formatQuizDate(attempt.taken_at),
      results,
      nav: { quiz: true },
    });
  } catch (err) {
    next(err);
  }
});

// Route that shows every past quiz score and the categories ranked from
// strongest to weakest.
app.get('/progress', async (req, res, next) => {
  try {
    const attempts = (await dbOperations.getAllQuizAttempts()).map((a, i, list) => ({
      ...a,
      attemptNumber: list.length - i, // oldest attempt is #1
      takenOn: formatQuizDate(a.taken_at),
      takenOnISO: a.taken_at.slice(0, 10),
      percent: Math.round((100 * a.score) / a.total),
    }));
    const stats = (await dbOperations.getCategoryStats()).map((s, i) => ({ ...s, rank: i + 1 }));

    const strongest = stats[0] || null;
    const weakest = stats.length > 1 ? stats[stats.length - 1] : null;

    res.render('progress', {
      attempts,
      stats,
      strongest,
      // Only point out a weak area if it's actually lower than the strongest one.
      needsWork: weakest && weakest.percent < strongest.percent ? weakest : null,
      nav: { progress: true },
    });
  } catch (err) {
    next(err);
  }
});


/* ---------------------- Error handling ---------------------- */
// Keep these two handlers LAST, after every route.
// Both show a friendly page with links back into the app (Nielsen #9).

// 404 - no route matched
app.use((req, res) => {
  renderNotFound(res);
});

// 500 - something went wrong (must have 4 arguments for Express to treat it
// as an error handler). Log details on the server; don't leak them to users.
app.use((err, req, res, next) => {
  console.error(err);
  if (res.headersSent) {
    return next(err);
  }
  res.status(500).render('error', {
    pageTitle: 'Think First - Something Went Wrong',
    heading: 'Something went wrong',
    message: 'Sorry, something went wrong on our end. Please try again in a moment.',
    nav: {},
  }, (renderErr, html) => {
    // If the error page itself fails, fall back to plain text.
    res.send(renderErr ? 'Something went wrong. Please try again later.' : html);
  });
});

/* ----------------------- Start server ----------------------- */

const server = app.listen(port, () => {
  console.log(`Think First app listening at http://localhost:${port}`);
});

// Shut down gracefully (Ctrl+C) so the database file is closed properly.
process.on('SIGINT', () => {
  server.close(async () => {
    await dbOperations.close();
    console.log('Server stopped and database closed.');
    process.exit(0);
  });
});
