// Name: [SKYE HAZEL]
// Course: CPST342 - Assignment 2 - Think First App

const path = require('path');
const express = require('express');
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

// Parse application/json
// (Deliverable 3 - Request-body parsing: already met by this and the next app.use.)
app.use(express.json());

// Parse application/x-www-form-urlencoded (HTML form submissions)
app.use(express.urlencoded({ extended: true }));

/* ------------------------- Helpers ------------------------- */

// Validate grocery form input on the server. Never trust the browser alone:
// HTML `required`/`min` attributes can be bypassed.
function validateGoal({ goal_name, goal_priority, goal_description }) {
  const name = typeof goal_name === 'string' ? goal_name.trim() : '';
  const priority = Number(goal_priority);
  const desc = typeof goal_description === 'string' ? goal_description.trim() : '';
  const errors = [];

  if (!name) errors.push('Goal name is required.');
  if (name.length > 100) errors.push('Goal name must be 100 characters or fewer.');
  if (!Number.isInteger(priority) || priority < 1) errors.push('Priority must be a whole number of at least 1.');
  if (desc.length > 100) errors.push('Description must be 100 characters or fewer.');

  return { errors, goal: { goal_name: name, goal_priority: priority, goal_description: desc } };
}

// Validate a record ID coming from a form or URL.
// (Generic helper: no grocery wording, keep as-is.)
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

// Render the home page with the current list (plus an optional error message).
async function renderIndex(res, { status = 200, errors = [], form = {} } = {}) {
  const goal_rows = await dbOperations.getAllGoals();
  res.status(status).render('index', { rows: goal_rows, errors, form });
}

/* -------------------------- Routes -------------------------- */
// Express 4 does not catch errors thrown inside async functions, so each
// async route wraps its work in try/catch and passes errors to next().

// Route to home - display all goals
app.get('/', async (req, res, next) => {
  try {
    await renderIndex(res);
  } catch (err) {
    next(err);
  }
});

// Route to create a learning goal
app.post('/create_goal', async (req, res, next) => {
  try {
    const { errors, goal } = validateGoal(req.body);
    if (errors.length) {
      return await renderIndex(res, { status: 400, errors, form: req.body });
    }

    await dbOperations.createGoal(goal.goal_name, goal.goal_priority, goal.goal_description);

    // Post/Redirect/Get: redirect after a successful POST so refreshing the
    // page does not submit the form a second time.
    res.redirect('/');
  } catch (err) {
    next(err);
  }
});

// Route that allows me to delete a learning goal
app.post('/delete_goal', async (req, res, next) => {
  try {
    const goalID = parseId(req.body.deleterecord);
    if (!goalID) {
      return await renderIndex(res, { status: 400, errors: ['Invalid goal selected.'] });
    }

    await dbOperations.deleteGoal(goalID);
    res.redirect('/');
  } catch (err) {
    next(err);
  }
});

// Route that allows me to update a learning goal
app.post('/update_goal', async (req, res, next) => {
  try {
    // Code reused from create_goal route to validate input and update the goal
    const { errors, goal } = validateGoal(req.body);
    if (errors.length) {
      return await renderIndex(res, { status: 400, errors, form: req.body });
    }
    // Code modified from delete_goal route to get goalID and update database
    const goalID = parseId(req.body.updaterecord);
    if (!goalID) {
      return await renderIndex(res, { status: 400, errors: ['Invalid goal selected.'] });
    }

    await dbOperations.updateGoal(goalID, goal.goal_name, goal.goal_priority, goal.goal_description);
    res.redirect('/');
  } catch (err) {
    next(err);
  }
});


// Route that displays the edit page for one learning goal
app.get('/edit_goal/:id', async (req, res, next) => {
  try {
    const goalID = parseId(req.params.id);
    if (!goalID) {
      return await renderIndex(res, { status: 400, errors: ['Invalid goal selected.'] });
    }

    const goal = await dbOperations.getGoalById(goalID);
    if (!goal) {
      return await renderIndex(res, { status: 404, errors: ['That goal no longer exists.'] });
    }

    res.render('edit', { goal });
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
    const data = await fetchQuizQuestions();

    const questions = data.results.map((q, i) => {
      const correct = decodeURIComponent(q.correct_answer);
      const incorrect = q.incorrect_answers.map((a) => decodeURIComponent(a));
      return {
        index: i,                        
        number: i + 1,                   
        question: decodeURIComponent(q.question),
        correct,
        answers: ([correct, ...incorrect].sort()),
      };
    });

    res.render('quiz', { questions });
  } catch (err) {
    next(err);
  }
});

// Route that accepts the submitted quiz answers (POST) and shows the score.
app.post('/quiz', async (req, res, next) => {
  try {
    const total = 5;
    let score = 0;

    for (let i = 0; i < total; i++) {
      if (req.body['answer_' + i] === req.body['correct_' + i]) {
        score++;
      }
    }

    res.render('quiz-result', { score, total });
  } catch (err) {
    next(err);
  }
});

/* ----------------- Think First page routes (optional) ----------------- */
// TODOpt (A2 - New, Optional): Routes for your other planned pages. These are not
// required for Assignment 2 if you already have 5+ routes, but each one you add
// counts toward the route minimum. Follow the same pattern for each:
//   comment -> app.get / app.post -> try { validate -> dbOperations call -> render or redirect } catch -> next(err)
//   - GET  /survey     render views/survey.hbs (Goals Survey form)
//   - POST /survey     save survey answers, then res.redirect('/')
//   - GET  /reading    render views/reading.hbs (passage + summary form)
//   - POST /reading    save the user's summary, then res.redirect(...)
//   - GET  /dashboard  render views/dashboard.hbs with progress data from the database
// Login, the authentication can wait for Assignment 3 / extra credit.


/* ---------------------- Error handling ---------------------- */
// (Generic: no grocery wording. Keep these two handlers LAST, after every route.)

// 404 - no route matched
app.use((req, res) => {
  res.status(404).send('404 - Page not found');
});

// 500 - something went wrong (must have 4 arguments for Express to treat it
// as an error handler). Log details on the server; don't leak them to users.
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).send('500 - Something went wrong. Check the server console.');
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
