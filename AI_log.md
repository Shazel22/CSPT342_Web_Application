# AI LOG

Name: Skye Hazel

## My AI setup

- Tool and where it runs (editor, terminal): Claude Code
- Version or model, if shown: Opus 5.5


## Prompt log - Assignment 2

| # | Where I used it (file or part) | My prompt | What the AI returned (short summary) |
|---|---|---|---|
| 1 | Project planning (how Lab 3 maps to Assignment 2) | In my app, I want a user to be able to do the following: Set up a username and password, Set their learning goals (they should have the ability to create, update, and delete), Take a preliminary quiz related to their learning goals to establish a baseline score (using free API), See a dashboard to track progress.  What structure is already in place from Lab 3 that will allow me to modify the code for my app purposes, and what will I need to create net new for Assignment 2? | The AI explained that the Lab 3 grocery code can be reused for goals and that the API calls, attempt tables, and scoring are new work. It suggested leaving login for later and gave a build order. |
| 2 | `app.js`, `database.js`, `views/index.hbs`, `views/edit.hbs`, `styles.css` (TODO comments) | In the same way that the professor left "To-Do" comments in the files for Lab 3. I want you to leave comments in all of the areas where I will need to remove the grocery app language and change it to my application language. I also want you to add comments as placeholders to ensure that I have the right formatting and code structure/hierarchy where I will need to add net new code to meet Assignment 2 requirements. Only add comments, do not write any code. | The AI added TODO comments to all five code files without changing any code. It also flagged problems such as the stylesheet not loading and the `extended: false` setting that didn't match the README. |
| 3 | Planning the quiz feature (`app.js` routes, `views/index.hbs` button) | I want to use the Open Trivia as my external API.  I want it to serve as a preliminary quiz for users to get a baseline of where they stand to help them solidify their learning goals.  How do I work this into the app in a way that makes sense but does not veer far from the requirements?  It should be a simple API call.  Do not overlap with the requirements for Assignment 3.  For example,  I'd like to add a button to this same page for users to take the quiz.  This will be temporary placement for the button until Assignment 3. | The AI said Open Trivia DB fits because it is free and needs no key. It proposed three routes (`GET /quiz`, `POST /quiz`, `GET /api/quiz`) and a quiz button on the home page. |
| 4 | `app.js`, `views/quiz.hbs`, `views/quiz-result.hbs`, `views/index.hbs`, `README.md` | To implement the external API call, break this down into simple steps of what will need to change in the existing files, what new files need to be added, and what order to make the changes in. | The AI gave nine ordered steps covering two new view files and edits to three existing files. Each step could be tested and committed on its own. |
| 5 | `app.js` (API helper function) | give me an example function for a call to an external API with no key | The AI showed an example function that fetches a word definition from a free API with no key. It included a status check and error handling. |
| 6 | `app.js` (`GET /quiz` route) and `views/quiz.hbs` | How do I structure the GET route for the external API call to show the data results? Provide an example for the formatting? | The AI explained that the route should fetch, reshape, render, and display the data. It gave an example route and a Handlebars template that loops over the results. |
| 7 | `views/quiz.hbs` | provide sample code that meets this criteria and formatting [pasted Step 4 instructions for `views/quiz.hbs`] | The AI gave a sample form in a different topic, using nested loops, fieldsets, and radio buttons. I used it as a pattern to write my own `quiz.hbs`. |
| 8 | `app.js` (`POST /quiz` route) and `views/quiz-result.hbs` | Provide detailed steps for how to create the route to get the show the user their results. [pasted Step 8: Add POST /quiz instructions] | The AI walked through writing the route that counts correct answers and renders the score. It also gave test cases and fixes for common errors. |
| 9 | `views/quiz-result.hbs` | I want the user to be able to see their score on a new page.  They should have the option to retake the quiz or go back to setting a learning goal.  How can I do with with the fewest lines of code?  Show an example. | The AI said only the template needs to change. It suggested two links, one to retake the quiz and one back to the goals page. | 

## Prompt log - Assignment 3
| # | Where I used it (file or part) | My prompt | What the AI returned (short summary) |
|---|---|---|---|
| 10 | `app.js`, `views/` (dashboard, goals, quiz, error pages), `assets/`, README (Deliverable 7) | Here is a table (see AUDIT.md) identifying application issues, the associated Nielsen heuristics, and a planned fixed.  Make the following changes and identify to me if there are any issues with the planned fixes.  Ask questions if needed.  | The AI made ten usability changes based on my Deliverable 7 table, including a shared navigation header, a friendlier quiz error message, success messages, a delete confirmation, priority options, and a dashboard home page. It also added accessibility fixes such as better color contrast, visible focus outlines, and labeled form errors. |
| 11 | `assets/css/styles.css`, `views/dashboard.hbs`, `views/goals.hbs`, `views/quiz.hbs` (CSS classes only) | I want to refresh the visual design of my Express + Handlebars app ("Think First") so it looks different from the Lab 3 starter. This is a STYLING task only. Do not change behavior. Scope
- Change only visual styling: colors, typography, spacing, borders, shadows, button and card appearance, and layout polish.
- Prefer editing `assets/css/styles.css`. Template edits are allowed only to add or adjust CSS classes or purely decorative markup.
- Do NOT change routes, database code, form field names, input ids, `name` attributes, `for`/`id` pairs, `aria-*` attributes, hidden accessible text, landmark elements, heading order, or the JavaScript behavior in `assets/js/site.js`.
- Do NOT add new dependencies, frameworks, build tools, or external font/CDN links beyond what already exists. Use system fonts or what's already loaded.
Accessibility rules that must still pass after your changes (WCAG 2.2 AA)
1. Text contrast: at least 4.5:1 for normal text and 3:1 for large text. Check every new color pair, including text on buttons, cards, alerts, links, and placeholder or hint text.
2. Non-text contrast: at least 3:1 for input borders, focus indicators, and button boundaries.
3. Keep a clearly visible focus indicator (solid, at least 3px, high contrast against its background) on every link, button, and form control. Never use `outline: none` without an equal or better replacement.
4. Meaning must never depend on color alone. Keep the text and icons that mark Correct/Incorrect, errors, and success.
5. Keep touch and click targets at least 24x24 CSS pixels, with sensible spacing between them.
6. The layout must work at 320px width and at 200% zoom with no horizontal scrolling and no clipped or overlapping content. Text must resize with browser zoom (use rem or em, not fixed px, for font sizes).
7. Respect `prefers-reduced-motion`. If you add any transition or animation, keep it subtle and disable it for users who prefer reduced motion.
8. Keep the skip link, the header and nav with the current page marked, the status messages, and the error summary and per-field errors fully working and clearly visible.
9. Keep line length and spacing readable (line-height at least 1.5 for body text).
Usability and heuristics that must not regress
Keep every one of these working and visually clear:
- A shared header and navigation on every page (user control and freedom)
- Friendly quiz-load error page with "Try again" and "Back to Home" (error recovery)
- Success messages after adding, updating, and deleting a goal (visibility of system status)
- Delete confirmation (error prevention)
- High/Medium/Low priority control and priority sorting (match with the real world)
- Quiz results showing each question as Correct/Incorrect with the category (recognition rather than recall)
- Dashboard cards and a quiz link placed sensibly (aesthetic and minimalist design)
- The "Before you start" quiz notes and the blank-answer warning (help and documentation, error prevention)
- Consistent button styles, labels, and layout across all pages (consistency and standards)

Aim for a clean, minimal look. Do not add decoration that competes with content.

Design direction
Ask me questions to figure this part out. 

How to work
1. First, summarize the current look and propose the palette (with hex values), type scale, and spacing in a short list. Wait for my approval before editing.
2. Then make changes in small steps. After each step, tell me which files changed.
3. After the changes, verify and report:
   - Calculated contrast ratios for every text/background and border/background pair used, flagging anything below the thresholds above.
   - A before/after list of what changed visually.
   - Confirmation that no form field names, ids, routes, or aria attributes were changed (show the git diff summary for templates).
4. Do not commit. I will test it by hand first with a keyboard only, a screen reader, 200% zoom, a narrow window, and an axe or WAVE scan. | The AI gave the app a new warm cream-and-terracotta look by changing the stylesheet and a few class names, without touching routes, the database, or form fields. It reported that every color pair passes WCAG AA, that it underlined links inside paragraphs, and that it couldn't confirm the 320px-wide layout. I had to ask for additional changes because some of the text contrast did not seem to pass for the naked eye even though the AI said it did so I make additional font color and size changes.|
| 12 | `database.js`, `app.js`, `views/progress.hbs`, `views/quiz-result.hbs`, `views/dashboard.hbs`, `views/quiz.hbs`, `views/partials/header.hbs`, `assets/css/styles.css` | I want the user to be able to see all of their previous scores and what categories they've performed best in.   I want them to be able to see this information on the homepage and on a separate page where they can dive deeper into their past results. Ask me questions in order to make these changes.  | The AI added a feature that saves every quiz attempt to the database and a new My Progress page showing all past scores and the categories I do best and worst in. It also updated the dashboard, results page, and navigation, and reported that its own automated tests mostly passed. |