const path = require('path');
const sqlite3 = require('sqlite3').verbose(); // npm install sqlite3

/**
 * Data-access layer.
 *
 * Best practice: this file ONLY talks to the database. It never touches the
 * Express `req`/`res` objects. Each function returns a Promise so the route
 * handlers in app.js can `await` the result and decide how to respond.
 *
 * The sqlite3 package gives a handful of methods for executing queries:
 *   run: create/alter tables, insert, update or delete rows
 *   get: select a single row
 *   all: select multiple rows
 */

// Resolve the path relative to this file so the app works no matter which
// directory `npm start` is run from.
const DB_PATH = process.env.DB_PATH || path.join(__dirname, 'thinkfirstdb.db');

// OPEN_CREATE lets a fresh clone (or a deleted .db file) start without errors.
const db = new sqlite3.Database(
  DB_PATH,
  sqlite3.OPEN_READWRITE | sqlite3.OPEN_CREATE,
  (err) => {
    if (err) {
      console.error('Cannot open database:', err.message);
      throw err;
    }
    console.log(`Connected to the SQLite database at ${DB_PATH}`);
  }
);

db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS learning_goals (
    goalID     INTEGER PRIMARY KEY AUTOINCREMENT,
    goal_name  TEXT    NOT NULL,
    goal_priority INTEGER,
    goal_description TEXT
  )`);

  // One row per quiz taken.
  db.run(`CREATE TABLE IF NOT EXISTS quiz_attempts (
    attemptID INTEGER PRIMARY KEY AUTOINCREMENT,
    taken_at  TEXT    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    score     INTEGER NOT NULL,
    total     INTEGER NOT NULL
  )`);

  // One row per question in an attempt.
  db.run(`CREATE TABLE IF NOT EXISTS quiz_answers (
    answerID        INTEGER PRIMARY KEY AUTOINCREMENT,
    attemptID       INTEGER NOT NULL REFERENCES quiz_attempts(attemptID),
    question_number INTEGER NOT NULL,
    question        TEXT    NOT NULL,
    category        TEXT    NOT NULL,
    your_answer     TEXT,
    correct_answer  TEXT    NOT NULL,
    is_correct      INTEGER NOT NULL
  )`);
});

/* ---------- Small Promise wrappers around the callback API ---------- */
// (Generic helpers: no grocery wording, keep as-is.)

// Resolves with { lastID, changes } for INSERT / UPDATE / DELETE statements.
const run = (sql, params = []) =>
  new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) return reject(err);
      resolve({ lastID: this.lastID, changes: this.changes });
    });
  });

const all = (sql, params = []) =>
  new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => (err ? reject(err) : resolve(rows)));
  });

const get = (sql, params = []) =>
  new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => (err ? reject(err) : resolve(row)));
  });

/* --------------------------- Queries --------------------------- */
// Always use parameterized queries (the `?` placeholders) — never build SQL
// by concatenating user input. This prevents SQL injection.

// [RETRIEVE] Display all learning goals, highest priority first (1 = High, 2 = Medium, 3 = Low)
const getAllGoals = () =>
  all('SELECT goalID, goal_name, goal_priority, goal_description FROM learning_goals ORDER BY goal_priority, goalID');

// [RETRIEVE] Get a single learning goal by its ID (useful for an "edit" page)
const getGoalById = (goalID) =>
  get('SELECT goalID, goal_name, goal_priority, goal_description FROM learning_goals WHERE goalID = ?', [goalID]);

// [CREATE] Create a learning goal
const createGoal = (goal_name, goal_priority, goal_description) =>
  run('INSERT INTO learning_goals (goal_name, goal_priority, goal_description) VALUES (?, ?, ?)', [goal_name, goal_priority, goal_description]);

// [DELETE] Delete a learning goal
const deleteGoal = (goalID) =>
  run('DELETE FROM learning_goals WHERE goalID = ?', [goalID]);

// [UPDATE] Update a learning goal
const updateGoal = (goalID, goal_name, goal_priority, goal_description) =>
  run('UPDATE learning_goals SET goal_name = ?, goal_priority = ?, goal_description = ? WHERE goalID = ?', [goal_name, goal_priority, goal_description, goalID]);

// [CREATE] Save a quiz attempt and its answers. Runs in a transaction so an
// attempt is never saved without its answers. Resolves with the new attemptID.
const createQuizAttempt = async (score, total, answers) => {
  await run('BEGIN TRANSACTION');
  try {
    const { lastID: attemptID } = await run(
      'INSERT INTO quiz_attempts (score, total) VALUES (?, ?)', [score, total]);
    for (const a of answers) {
      await run(
        `INSERT INTO quiz_answers
           (attemptID, question_number, question, category, your_answer, correct_answer, is_correct)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [attemptID, a.number, a.question, a.category, a.yourAnswer, a.correct, a.isCorrect ? 1 : 0]);
    }
    await run('COMMIT');
    return attemptID;
  } catch (err) {
    await run('ROLLBACK');
    throw err;
  }
};

// [RETRIEVE] Get one quiz attempt by its ID
const getQuizAttempt = (attemptID) =>
  get('SELECT attemptID, taken_at, score, total FROM quiz_attempts WHERE attemptID = ?', [attemptID]);

// [RETRIEVE] Get the answers for one quiz attempt, in question order
const getQuizAnswers = (attemptID) =>
  all(`SELECT question_number, question, category, your_answer, correct_answer, is_correct
       FROM quiz_answers WHERE attemptID = ? ORDER BY question_number`, [attemptID]);

// [RETRIEVE] Get all quiz attempts, newest first
const getAllQuizAttempts = () =>
  all('SELECT attemptID, taken_at, score, total FROM quiz_attempts ORDER BY taken_at DESC, attemptID DESC');

// [RETRIEVE] Results per category, best first: highest % correct, then most questions answered
const getCategoryStats = () =>
  all(`SELECT category,
              SUM(is_correct) AS correct,
              COUNT(*)        AS answered,
              ROUND(100.0 * SUM(is_correct) / COUNT(*)) AS percent
       FROM quiz_answers
       GROUP BY category
       ORDER BY 1.0 * SUM(is_correct) / COUNT(*) DESC, COUNT(*) DESC, category`);

// Close the connection cleanly when the server shuts down.
const close = () =>
  new Promise((resolve, reject) => db.close((err) => (err ? reject(err) : resolve())));

module.exports = {
  getAllGoals, getGoalById, createGoal, deleteGoal, updateGoal,
  createQuizAttempt, getQuizAttempt, getQuizAnswers, getAllQuizAttempts, getCategoryStats,
  close,
};