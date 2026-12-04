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

// TODONE (A2 - Rename, Deliverable 4 - SQLite file): Change 'grocerydb.db' to your
// app's database name (e.g. 'thinkfirst.db'). After you rename it, run the app
// once so the new .db file is created, then commit that .db file. The rubric
// requires the SQLite file to be in the project folder. You can then delete
// grocerydb.db from the project.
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

// TODONE (A2 - Rename): Replace the grocery_item table with your app's main table,
// for example a `goals` table for the Goals Survey / Dashboard pages:
//   grocery_item -> goals
//   itemID       -> goalID      (keep INTEGER PRIMARY KEY AUTOINCREMENT)
//   item_name    -> goal_name   (TEXT NOT NULL)
//   item_count   -> e.g. target_score or progress (INTEGER), or remove it
//   description  -> keep or rename (TEXT)
// Every column name you change here must also change in every query below,
// in the validator and routes in app.js, and in both .hbs views.
// TODO (A2 - New, Optional): Add more CREATE TABLE IF NOT EXISTS statements
// inside this same db.serialize(() => { ... }) block for other data you want to
// save, e.g. a reading_summaries table (summaryID, passage_title, summary_text,
// created_at). One db.run(`CREATE TABLE ...`) per table.
// Make sure the table exists. IF NOT EXISTS keeps any data already present.
db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS learning_goals (
    goalID     INTEGER PRIMARY KEY AUTOINCREMENT,
    goal_name  TEXT    NOT NULL,
    goal_priority INTEGER,
    goal_description TEXT  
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

// TODONE (A2 - Deliverable 4 - Query file): The rubric requires every SQL query to
// be "listed and identified." Label each query's comment with its CRUD letter,
// for example:  // [RETRIEVE] Display all of the user's goals
// You need at least 4 queries covering Create, Retrieve, Update and Delete.
// The 5 below already cover all four; they only need renaming.

// TODONE (A2 - Rename, RETRIEVE): Rename getAllItems (e.g. getAllGoals), the
// comment, the column names, and the table name in the SQL.
// [RETRIEVE] Display all learning goals
const getAllGoals = () =>
  all('SELECT goalID, goal_name, goal_priority, goal_description FROM learning_goals ORDER BY goalID');

// TODONE (A2 - Rename, RETRIEVE): Rename getItemById (e.g. getGoalById), its
// parameter goalID, the comment, the columns, and the table name.
// [RETRIEVE] Get a single learning goal by its ID (useful for an "edit" page)
const getGoalById = (goalID) =>
  get('SELECT goalID, goal_name, goal_priority, goal_description FROM learning_goals WHERE goalID = ?', [goalID]);

// TODONE (A2 - Rename, CREATE): Rename createItem (e.g. createGoal), its
// parameters, the comment, the columns, and the table name.
// [CREATE] Create a learning goal
const createGoal = (goal_name, goal_priority, goal_description) =>
  run('INSERT INTO learning_goals (goal_name, goal_priority, goal_description) VALUES (?, ?, ?)', [goal_name, goal_priority, goal_description]);

// TODONE (A2 - Rename, DELETE): Rename deleteItem (e.g. deleteGoal), itemID,
// the comment, and the table/column names in the SQL.
// [DELETE] Delete a learning goal
const deleteGoal = (goalID) =>
  run('DELETE FROM learning_goals WHERE goalID = ?', [goalID]);

// TODONE (A2 - Rename, UPDATE): Rename updateItem (e.g. updateGoal), its
// parameters, the table/column names, and replace the Lab 3 TODO lines below
// with an Assignment 2 description. Keep the parameter order in the array
// matching the order of the ? placeholders (ID goes last for WHERE).
// [UPDATE] Update a learning goal
const updateGoal = (goalID, goal_name, goal_priority, goal_description) =>
  run('UPDATE learning_goals SET goal_name = ?, goal_priority = ?, goal_description = ? WHERE goalID = ?', [goal_name, goal_priority, goal_description, goalID]);

// TODO (A2 - New, Optional): Queries for any extra tables you added above go
// here, using the same format:
//   // [CRUD LETTER] what the query does
//   const functionName = (params) =>
//     run / get / all ('SQL with ? placeholders', [params in placeholder order]);
// Then add each new function name to module.exports at the bottom.

// Close the connection cleanly when the server shuts down.
const close = () =>
  new Promise((resolve, reject) => db.close((err) => (err ? reject(err) : resolve())));

// TODONE (A2 - Rename): Update every name in this export list to match your renamed
// functions (and add any new ones). The names here must match the
// dbOperations.<name> calls in app.js exactly.
module.exports = { getAllGoals, getGoalById, createGoal, deleteGoal, updateGoal, close };