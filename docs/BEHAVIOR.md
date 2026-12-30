# Page behavior

This says what every part of the page does in Phase 1. Looks are in `docs/DESIGN.md`, and the files are in `docs/DATA.md`. Numbers in brackets are the pictures in `docs/mockups`.

## Basics

- **Addresses:** File History is `/`. An open file is `/?file=med_nov_v3.csv`. Load files is `/load`.
- **Clock:** the demo is always at December 14, 2026, 4:10 PM. Never use the computer’s clock. Count days late and days left by calendar date.
- **Saving:** anything the user adds is saved in the browser and is still there after a refresh.
- **One data layer:** screens read and save only through `lib/data`. Phase 2 replaces what is behind it without changing the screens.
- **Who did it:** each reason and comment records the person’s name, the time, and whether a person or an agent wrote it. In Phase 1, it is always a person.

## Results and review stages

| Result | When |
| --- | --- |
| Overdue | An expected file hasn’t arrived by its due time |
| Checking | The steps are still running |
| Loaded | Both checks passed |
| Failed | At least one check failed |
| Not processed | The file is an exact copy of an earlier one |

The line under a result says more. For a failed file, use the first rule that fits:

| Line under “Failed” | When |
| --- | --- |
| Resolved by v5 | A later version was loaded. Name that version. |
| Replaced by v3 | A later version arrived but wasn’t loaded. Name the next version. |
| In review, Dana Lee | It is the latest version and someone has taken it |
| Needs review | It is the latest version and nobody has taken it |

Under “Loaded”, show the number of records. Under “Overdue”, show the days late. Under “Not processed” and “Checking”, show nothing.

A duplicate is not a version. It never replaces or resolves anything.

## File History (1)

**Month’s summary.** It covers November and never changes with the filters. A type is ready when a version has been loaded. Each box uses the latest version of that type:

| Result | First line | Second line |
| --- | --- | --- |
| Overdue | Expected Dec 7, 5:00 PM | Nothing received, 7 days late |
| Failed | Version 3 stopped at the layout check | In review with Dana Lee, or Needs review |
| Loaded | 18,204 records | Loaded Dec 7, first version; later ones say “version 5” |

**List.** Overdue files come first, then the newest. If two arrived at the same time, the one added last comes first. Columns can’t be re-sorted in Phase 1. Clicking anywhere on a row opens the file.

**Tabs.** All, Failed, Overdue, Loaded and Not processed. A file that is still checking appears only under All. Each number counts the files that match the search and filters.

**Search and filters.** They work together.

- Search looks in file names and comments, and ignores capital letters.
- Type: All, Medical, Pharmacy, Enrollment.
- Month: All, November, October.
- Review: Any, Needs review, In review, Resolved. Files that say “Replaced by” appear only under Any.

**Nothing matches (9).** Show “No files match” and a “Clear filters” button, which also clears the search and returns to the All tab.

**Something went wrong (10).** Show the message and “Try again”. The address `/?demo=error` shows this screen on purpose, and “Try again” returns to `/`.

## Left menu

- Files is the only item that can be clicked.
- The number beside Reviews counts files that need review or are in review. The number beside Schedule counts overdue files. At zero, show no number.
- Recent lists the last two files opened, newest first. It starts with `med_nov_v3.csv` and `rx_nov.csv`. An overdue file isn’t added, because there is no file yet.
- Clicking the user’s name opens a menu (12) to switch between Dana Lee and Sam Ortiz, or reset the demo.
- “Reset demo” asks first: “Reset the demo? This removes the files, owners, reasons and comments you added.” The buttons are “Cancel” and “Reset demo”.

## File details (2, 4, 5, 6, 7)

Details open beside the list, which gets narrower and shows only the name, what it is and the result. The summary, tabs and filters are hidden until the panel closes. The close button and the Escape key close it.

| Section | Failed (2, 7) | Loaded (6) | Not processed (5) | Overdue (4) |
| --- | --- | --- | --- | --- |
| Progress tracker | Yes | Yes | Yes | Yes, all waiting |
| Errors | Yes | “No errors” and the record count | “Same as version 2”, with a link | No |
| First 20 rows button | Yes | Yes | No | No |
| Review | Yes | No | Comments only, to read | No |
| Versions | Yes | Yes | Yes | No |
| What the file needs | No | No | No | Yes |

**Late files.** If version 1 arrived after the due time, the line under the file name ends with the days late, such as “7 days late”. Later versions are never marked late.

**Errors.** The heading counts every error. A file check error is one sentence above the table, such as “The file is cut off in the last row.” The table shows the key columns for that file type, plus every column with an error, in schema order. “11 of 12 columns match” counts the expected columns with no error.

**First 20 rows (8).** Opens in a dialog with every column. A column with an error is red. It scrolls sideways inside the dialog.

**Review.**

- A file nobody has taken shows only “Take this file” and “Load new version” (7).
- “Take this file” makes the current user the owner. Then the owner, reason and comments appear (2), with “In review for less than 1 hour”.
- The owner can be changed to the other person. The owner and reason are saved as soon as they are chosen.
- The reasons are: Cut off or incomplete, Column renamed, Column added or missing, Wrong type or format, Wrong file or month, Sent by mistake, and Other.
- “Other” needs a comment. Until one is added, show “Add a comment to explain”.
- An empty comment can’t be added. Comments can’t be edited or deleted.
- A reason or comment never changes the result.
- For a file that is resolved or replaced, the owner, reason and comments can be read but not changed, and “Load new version” is hidden.

**Versions.** Newest first, with each duplicate indented above the version it copies. The line for the open file starts with “This file.”, and a resolved one ends with “Resolved by version 5.” Clicking a version opens it.

## Load files (3, 11)

- “Load files” opens with nothing chosen for the file type and November chosen for the month. From an overdue file, or from “Load new version”, that file’s type and month are already chosen.
- The line under each file type shows its result for the chosen month: “Version 3 failed”, “Loaded” or “7 days late”.
- Once a type is chosen, the right side shows its due date and the columns it needs. After the due date, add “This file will be marked late.” if nothing has arrived for that month, or “This will be the next version.” if something has. Before that, it says “Choose a file type to see what it needs.”
- Files can’t be added until a type is chosen.
- Files can be dropped or picked with “Choose files”, one or more at a time.
- The five steps run one second apart, so an audience can follow. The status is “Checking” until the end.
- Leaving the page doesn’t stop the steps. After a refresh, show the final result straight away.
- A failed file ends with “1 error. See what’s wrong”, which opens its details.

Phase 1 doesn’t read the files. It knows the sample files by name, and their results are in `docs/DATA.md`. A file that can’t be added shows one of these messages:

| Problem | Message |
| --- | --- |
| Not CSV or TXT | Not added. Only CSV and TXT files can be loaded. |
| Not a sample file | Not added. This demo only works with its own sample files. |
| The type or month chosen doesn’t fit | Not added. This is a sample file for Medical, November. |
| Already in File History | Not added. This file is already in File History. |
| `med_nov_v4.csv` after `med_nov_v5.csv` | Not added. A later version is already loaded. Reset the demo to use this file. |

## Downloads

Each button saves a CSV file straight away.

| Button | File | What is in it |
| --- | --- | --- |
| Export | `file-history.csv` | The rows showing now, with the same columns as the list |
| Download errors | `med_nov_v3_errors.csv` | One row per error: column, expected, found, problem |
| Download schema | `enrollment_schema.csv` | One row per column: name and rule |

## Not in Phase 1

Real checks, reading file contents, SFTP, a database, logins, pop-up alerts, the pages behind the dimmed menu items, and choosing which loaded version to use.
