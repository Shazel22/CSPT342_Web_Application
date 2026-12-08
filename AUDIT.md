# Heuristics Audit

| # | Application Issue | Nielsen Heuristic | Planned Fix | Identified By |
|---|---|---|---|---|
| 1 | No shared header or navigation between pages | #3 User control and freedom | Add shared header and navigation | Self-identified |
| 2 | When a user tries to refresh the quiz page after submission, they get a server error with no link back to the application. | #9 Help users recognize, diagnose, and recover from errors | Add a link back to home | Self-identified |
| 3 | White text on blue buttons are not passing the 4.5:1 ratio | #4 Consistency and standards | Improve contrast | Self-identified |
| 4 | After adding, or deleting, or updating a goal, the user does not get any indication that the action was successful.  (Especially at a higher zoom ratio) | #1 Visibility of system status | Include status messages | Self-identified |
| 5 | Users have no option to undo learning goal deletion | #5 Error prevention | Give users the option to undo after deleting and confirm before deleting | Self-identified |
| 6 | Learning goal priority has no upper or lower bounds.  Users can set it to any number | #2 Match between system and the real world | Either change priority to a time spent goal or change to a fixed, high/medium/low priority | Self-identified |
| 7 | Users can't see what quiz questions they got right or wrong | #6 Recognition rather than recall | Show users their results and the trivia question category | Self-identified |
| 8 | Quiz button seems out of place | #8 Aesthetic and minimalist design | Create separate homepage dashboard and place the (navigation option) on the homepage and in an appropriate place on the learning goals page | Self-identified |
| 9 | Unclear whether the quiz is timed or if you will have the opportunity to restart. | #10 Help and documentation | Give users more context about the quiz before starting.  Let them know whether or not it is timed and whether they will be able to redo it. | Self-identified |
| 10 | No warning that blank questions will be marked wrong | #5 Error prevention | Give users a warning if they try to submit blank questions | Self-identified |
| 11 | Keyboard focus indicator is a faint glow that's hard to see | #1 Visibility of system status | Add a solid 3px focus outline to links, buttons and form fields | AI-identified |
| 12 | Input borders are too faint to see (1.49:1) | #4 Consistency and standards | Darken input borders to meet 3:1 | AI-identified |
| 13 | Every row's buttons read just "Update" / "Delete" to screen readers | #6 Recognition rather than recall | Add the goal name as hidden text, e.g. "Edit Reading Speed" | AI-identified |
| 14 | Validation errors aren't connected to the fields they describe | #9 Help users recognize, diagnose, and recover from errors | Show each error under its field, link it with `aria-describedby`, and link the summary to each field | AI-identified |
| 15 | Failed edits send the user to the Add form, which could create a duplicate goal | #5 Error prevention | Keep the user on the Edit page with their typed values | AI-identified |
| 16 | Edit page has no `<h1>` and an inconsistent title | #4 Consistency and standards | Add "Edit learning goal" as the `<h1>` and "Think First - …" as the title | AI-identified |
| 17 | Keyboard users must tab through the nav on every page | #7 Flexibility and efficiency of use | Add a "Skip to main content" link | AI-identified |