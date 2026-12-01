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

// TODO (A2 - Rename): Replace the grocery_item table with your app's main table,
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
// Step 6: new column added to the database
db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS grocery_item (
    itemID     INTEGER PRIMARY KEY AUTOINCREMENT,
    item_name  TEXT    NOT NULL,
    item_count INTEGER,
    description TEXT  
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

// TODO (A2 - Deliverable 4 - Query file): The rubric requires every SQL query to
// be "listed and identified." Label each query's comment with its CRUD letter,
// for example:  // [RETRIEVE] Display all of the user's goals
// You need at least 4 queries covering Create, Retrieve, Update and Delete.
// The 5 below already cover all four; they only need renaming.

// TODO (A2 - Rename, RETRIEVE): Rename getAllItems (e.g. getAllGoals), the
// comment, the column names, and the table name in the SQL.
// Display all grocery list items
const getAllItems = () =>
  all('SELECT itemID, item_name, item_count, description FROM grocery_item ORDER BY itemID');

// TODO (A2 - Rename, RETRIEVE): Rename getItemById (e.g. getGoalById), its
// parameter itemID, the comment, the columns, and the table name.
// Get a single grocery list item by its ID (useful for an "edit" page)
const getItemById = (itemID) =>
  get('SELECT itemID, item_name, item_count, description FROM grocery_item WHERE itemID = ?', [itemID]);

// TODO (A2 - Rename, CREATE): Rename createItem (e.g. createGoal), its
// parameters, the comment, the columns, and the table name.
// Create a grocery list item
const createItem = (item_name, item_count, description) =>
  run('INSERT INTO grocery_item (item_name, item_count, description) VALUES (?, ?, ?)', [item_name, item_count, description]);

// TODO (A2 - Rename, DELETE): Rename deleteItem (e.g. deleteGoal), itemID,
// the comment, and the table/column names in the SQL.
// Delete a grocery list item
const deleteItem = (itemID) =>
  run('DELETE FROM grocery_item WHERE itemID = ?', [itemID]);

// TODO (A2 - Rename, UPDATE): Rename updateItem (e.g. updateGoal), its
// parameters, the table/column names, and replace the Lab 3 TODO lines below
// with an Assignment 2 description. Keep the parameter order in the array
// matching the order of the ? placeholders (ID goes last for WHERE).
// TODO (Done) (Lab 3 - Step 3): add an `updateItem(itemID, item_name, item_count)`
// function here and add it to module.exports below.
// Step 6: updated all functions with description 
const updateItem = (itemID, item_name, item_count, description) =>
  run('UPDATE grocery_item SET item_name = ?, item_count = ?, description = ? WHERE itemID = ?', [item_name, item_count, description, itemID]);

// TODO (A2 - New, Optional): Queries for any extra tables you added above go
// here, using the same format:
//   // [CRUD LETTER] what the query does
//   const functionName = (params) =>
//     run / get / all ('SQL with ? placeholders', [params in placeholder order]);
// Then add each new function name to module.exports at the bottom.

// Close the connection cleanly when the server shuts down.
const close = () =>
  new Promise((resolve, reject) => db.close((err) => (err ? reject(err) : resolve())));

// TODO (A2 - Rename): Update every name in this export list to match your renamed
// functions (and add any new ones). The names here must match the
// dbOperations.<name> calls in app.js exactly.
module.exports = { getAllItems, getItemById, createItem, deleteItem, updateItem, close };