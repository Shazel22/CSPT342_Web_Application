# AI LOG

Name: Skye Hazel

## My AI setup

- Tool and where it runs (editor, terminal): Claude Code
- Version or model, if shown: Opus 5.5


## Prompt log (at least 6)

| # | Where I used it (file or part) | My prompt | What the AI returned (short summary) |
|---|---|---|---|---|
| # | Where I used it (file or part) | My prompt | What the AI returned (short summary) |
|---|---|---|---|
| 1 | Project planning (how Lab 3 maps to Assignment 2) | In my app, I want a user to be able to do the following;<br>• Set up a username and password<br>• Set their learning goals (they should have the ability to create, update, and delete)<br>• Take a preliminary quiz related to their learning goals to establish a baseline score (using free API)<br>• See a dashboard to track progress<br><br>What structure is already in place from Lab 3 that will allow me to modify the code for my app purposes, and what will I need to create net new for Assignment 2? | The AI explained that the Lab 3 grocery code can be reused for goals and that the API calls, attempt tables, and scoring are new work. It suggested leaving login for later and gave a build order. |
| 2 | `app.js`, `database.js`, `views/index.hbs`, `views/edit.hbs`, `styles.css` (TODO comments) | In the same way that the professor left "To-Do" comments in the files for Lab 3. I want you to leave comments in all of the areas where I will need to remove the grocery app language and change it to my application language. I also want you to add comments as placeholders to ensure that I have the right formatting and code structure/hierarchy where I will need to add net new code to meet Assignment 2 requirements. Only add comments, do not write any code. | The AI added TODO comments to all five code files without changing any code. It also flagged problems such as the stylesheet not loading and the `extended: false` setting that didn't match the README. |
| 3 | Planning the quiz feature (`app.js` routes, `views/index.hbs` button) | I want to use the Open Trivia as my external API.  I want it to serve as a preliminary quiz for users to get a baseline of where they stand to help them solidify their learning goals.  How do I work this into the app in a way that makes sense but does not veer far from the requirements?  It should be a simple API call.  Do not overlap with the requirements for Assignment 3.  For example,  I'd like to add a button to this same page for users to take the quiz.  This will be temporary placement for the button until Assignment 3. | The AI said Open Trivia DB fits because it is free and needs no key. It proposed three routes (`GET /quiz`, `POST /quiz`, `GET /api/quiz`) and a quiz button on the home page. |
| 4 | `app.js`, `views/quiz.hbs`, `views/quiz-result.hbs`, `views/index.hbs`, `README.md` | To implement the external API call, break this down into simple steps of what will need to change in the existing files, what new files need to be added, and what order to make the changes in. | The AI gave nine ordered steps covering two new view files and edits to three existing files. Each step could be tested and committed on its own. |
| 5 | `app.js` (API helper function) | give me an example function for a call to an external API with no key | The AI showed an example function that fetches a word definition from a free API with no key. It included a status check and error handling. |
| 6 | `app.js` (`GET /quiz` route) and `views/quiz.hbs` | How do I structure the GET route for the external API call to show the data results? Provide an example for the formatting? | The AI explained that the route should fetch, reshape, render, and display the data. It gave an example route and a Handlebars template that loops over the results. |
| 7 | `views/quiz.hbs` | provide sample code that meets this criteria and formatting [pasted Step 4 instructions for `views/quiz.hbs`] | The AI gave a sample form in a different topic, using nested loops, fieldsets, and radio buttons. I used it as a pattern to write my own `quiz.hbs`. |
| 8 | `app.js` (`POST /quiz` route) and `views/quiz-result.hbs` | Provide detailed steps for how to create the route to get the show the user their results. [pasted Step 8: Add POST /quiz instructions] | The AI walked through writing the route that counts correct answers and renders the score. It also gave test cases and fixes for common errors. |
| 9 | `views/quiz-result.hbs` | I want the user to be able to see their score on a new page.  They should have the option to retake the quiz or go back to setting a learning goal.  How can I do with with the fewest lines of code?  Show an example. | The AI said only the template needs to change. It suggested two links, one to retake the quiz and one back to the goals page. | 