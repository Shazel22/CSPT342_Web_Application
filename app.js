// Name: [SKYE HAZEL]
// Course: CPST342 - Assignment 2 - Think First App
// TODONE (A2 - Rename): Update the course line above to "CPST342 - Assignment 2"
// and add the application name (Think First).
// TODONE (A2 - Rename): package.json cannot hold comments, so remember to update
// it by hand: "name" (grocery_app -> e.g. think_first) and "description"
// (Express + SQLite grocery list app -> a Think First description).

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
// TODONE (A2 - Fix, Deliverable 3 - Static files): The `assets` folder does not exist
// yet. styles.css is currently in the project root, so /css/styles.css returns 404.
// Create assets/css/ and move styles.css into it. Add an assets/images/ folder
// for any images (logo, icons) your pages use.
app.use(express.static(path.join(__dirname, 'assets')));

// View engine setup
// (Deliverable 3 - View templating middleware: already met by the two lines below.)
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'hbs');

// Parse application/json
// (Deliverable 3 - Request-body parsing: already met by this and the next app.use.)
app.use(express.json());

// Parse application/x-www-form-urlencoded (HTML form submissions)
// TODONE (A2 - Check, Deliverable 3): The README asks for { extended: true }.
// This line uses { extended: false }. Match the README to be safe on grading.
app.use(express.urlencoded({ extended: true }));

/* ------------------------- Helpers ------------------------- */

// TODONE (A2 - Rename): This validator is written for grocery items. Rename it to
// match your main record (e.g. validateGoal) and replace the fields:
//   item_name   -> your record's title field   (e.g. goal_name)
//   item_count  -> your record's number field   (e.g. target_score, or remove)
//   description -> keep, or rename (e.g. goal_description)
// Update every error message below so it says "Goal" (or your record) instead of
// "Grocery item" / "Quantity". Return an object named for your record, not `item`.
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

// TODO (A2 - New, Helper): If you add other forms (goals survey, quiz answers,
// reading summary, word lookup), add one validator function per form here,
// following the same pattern as the function above:
//   1. Read the fields from req.body (or req.query for GET forms)
//   2. Trim strings / convert numbers
//   3. Push a readable message into `errors` for each problem
//   4. Return { errors, <cleaned data> }

// Validate a record ID coming from a form or URL.
// (Generic helper: no grocery wording, keep as-is.)
function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

// TODONE (A2 - New, Step 2 - External API helper): Call the Open Trivia DB API.
// Both quiz routes below use this function, so the API call is written only once.
// Structure:
//   - a comment saying what the function does
//   - async function fetchQuizQuestions() { ... }   (no parameters needed)
// Steps inside the function:
//   1. await fetch('https://opentdb.com/api.php?amount=5&type=multiple&encode=url3986')
//        amount=5         -> 5 questions
//        type=multiple    -> multiple choice (1 correct + 3 incorrect answers)
//        encode=url3986   -> text comes back URL-encoded instead of HTML-encoded,
//                            so you can decode it with decodeURIComponent() later
//   2. If response.ok is false, throw new Error('...') with a short message.
//   3. const data = await response.json();
//   4. If data.response_code is not 0, throw new Error('...').
//        0 = success, 5 = too many requests (limit is 1 request every 5 seconds)
//   5. return data;
// Shape of `data` returned by the API:
//   { response_code: 0,
//     results: [ { category, difficulty, question,
//                  correct_answer, incorrect_answers: [ '...', '...', '...' ] }, ... ] }
// Because this function throws on failure, the try/catch in each route will
// send the error to next(err) automatically.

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

// TODONE (A2 - Rename): Rename `rows` to something descriptive (e.g. `goals`) and,
// if your home page becomes a different view (e.g. dashboard.hbs), change
// 'index' here. Update getAllItems to your renamed database function.
// Render the home page with the current list (plus an optional error message).
async function renderIndex(res, { status = 200, errors = [], form = {} } = {}) {
  const goal_rows = await dbOperations.getAllGoals();
  res.status(status).render('index', { rows: goal_rows, errors, form });
}

/* -------------------------- Routes -------------------------- */
// Express 4 does not catch errors thrown inside async functions, so each
// async route wraps its work in try/catch and passes errors to next().

// TODO (A2 - Plan, Deliverable 3 - Routes): Assignment 2 needs AT LEAST 5 routes:
//   - At least 3 routes ACCEPT data, using BOTH GET and POST across them
//       (POST = form body in req.body, GET = URL data in req.params / req.query)
//       - At least 1 of these calls an external REST API (Open Trivia DB)
//   - At least 3 routes RENDER data back to the user
//       - At least 1 returns JSON from the external REST API (res.json)
// Existing routes below (after renaming) already give you 5:
//   1. GET  /                -> renders list        (renders data)
//   2. POST /create_item     -> Create              (accepts data, POST)
//   3. POST /delete_item     -> Delete              (accepts data, POST)
//   4. POST /update_item     -> Update              (accepts data, POST)
//   5. GET  /edit_item/:id   -> renders edit form   (accepts data via GET + renders data)
// Still MISSING: the external API route(s). See the placeholder after the edit route.
// Keep a comment above every route that says what it does and which requirement it meets.

// TODONE (A2 - Rename): Change "grocery items" in the comment below to your
// records (e.g. "display all of the user's learning goals").
// Route to home - display all goals
app.get('/', async (req, res, next) => {
  try {
    await renderIndex(res);
  } catch (err) {
    next(err);
  }
});

// TODONE (A2 - Rename): Rename the path '/create_item' (e.g. '/create_goal'), the
// comment below, validateItem, `item`, item.item_name / item.item_count /
// item.description, and dbOperations.createItem to your new names.
// The form's action="" in views/index.hbs must match the new path exactly.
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

// TODONE (A2 - Rename): Rename the path '/delete_item' (e.g. '/delete_goal'), the
// comment below, `itemID`, `deleterecord` (must match the button name in
// index.hbs), the error message "Invalid item selected.", and
// dbOperations.deleteItem.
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

// TODONE (A2 - Rename): Rename the path '/update_item' (e.g. '/update_goal'), the
// comments below, validateItem, `item`, `itemID`, `updaterecord` (must match the
// button name in edit.hbs), "Invalid item selected.", and dbOperations.updateItem.
// You can also replace the Lab 3 TODO line with an Assignment 2 description.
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


// TODONE (A2 - Rename): Rename the path '/edit_item/:id' (e.g. '/edit_goal/:id'),
// the comment below, `itemID`, `item`, dbOperations.getItemById, and the error
// messages "Invalid item selected." / "That item no longer exists.".
// The Update link's href in index.hbs must match the new path.
// If you rename the variable passed to the view ({ item }), also rename every
// {{item.something}} in views/edit.hbs.
// TODONE (A2 - Format): The indentation inside this try block is uneven. Re-indent
// the lines so they line up with the other routes (Shift+Alt+F in VS Code).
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

// TODO (A2 - New, Step 3 - Deliverable 3: route that returns external REST API
// JSON to the interface):
// Route: GET /api/quiz
// Build this one FIRST. It is the simplest and proves the API call works.
// Structure (same shape as the routes above):
//   - comment above the route saying what it does and which requirement it meets
//   - app.get('/api/quiz', async (req, res, next) => { try { ... } catch (err) { next(err); } });
// Steps inside the try block:
//   1. const data = await fetchQuizQuestions();
//   2. res.json(data);
// Test: npm start, then open http://localhost:3000/api/quiz. You should see JSON.

// Route that returns the external REST API's JSON to the interface.
app.get('/api/quiz', async (req, res, next) => {
  try {
    const data = await fetchQuizQuestions();
    res.json(data);
  } catch (err) {
    next(err);
  }
});

// TODO (A2 - New, Step 5 - Deliverable 3: route that calls an external REST API
// and renders its data on a page):
// Route: GET /quiz   (the "Take the Preliminary Quiz" button on index.hbs links here)
// Structure: same as GET /api/quiz above, but render a view instead of sending JSON.
// Steps inside the try block:
//   1. const data = await fetchQuizQuestions();
//   2. Turn data.results into the shape the view needs, using .map(). For each question:
//        - question: decodeURIComponent(q.question)
//        - correct:  decodeURIComponent(q.correct_answer)
//        - answers:  put correct_answer and the 3 incorrect_answers into ONE array,
//                    decode each with decodeURIComponent(), then shuffle the array
//                    (otherwise the correct answer is always in the same position)
//   3. res.render('quiz', { questions });
//        (views/quiz.hbs is a new file. Loop over questions with {{#each questions}}
//         and use {{@index}} to number the answer_ / correct_ input names.)
// Test: open http://localhost:3000/quiz. You should see 5 readable questions.
// If you see "500" after refreshing quickly, wait 5 seconds (API rate limit).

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
        answers: ([correct, ...incorrect]),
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

// TODONE (A2 - Rename): Change "Grocery app" in the log message below to "Think First".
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
