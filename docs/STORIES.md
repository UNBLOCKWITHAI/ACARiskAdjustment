# Story list

Phase 1 has 20 stories, built one at a time in this order. Each becomes one GitHub issue, written in full and approved just before it is built, so it can use what the earlier ones taught us.

Every story also reads `AGENTS.md` and `docs/DESIGN.md`. “Reads” lists what else it needs: a section of `docs/BEHAVIOR.md`, `docs/DATA.md`, or a picture number from `docs/mockups`.

| # | Story | What you can see when it is done | Reads | Needs |
| --- | --- | --- | --- | --- |
| 1 | Empty project | Done | None | None |
| 2 | Left menu and page layout | The menu beside an empty page | Picture 1 | 1 |
| 3 | Made-up data and one data layer | Nothing on screen; tests prove the starting numbers | DATA; Basics; Results and review stages | 1 |
| 4 | File list | All 10 files, with progress and results | File History; picture 1 | 2, 3 |
| 5 | Month’s summary and menu numbers | “November: 1 of 3 files ready” | File History; Left menu; picture 1 | 4 |
| 6 | Tabs with counts | Failed shows 4 files | File History; picture 1 | 4 |
| 7 | Search and filters | The list narrows, or says nothing matches | File History; pictures 1, 9 | 6 |
| 8 | Open a file | The panel with the file’s name, result and tracker; Recent in the menu | File details; Left menu; picture 2 | 4 |
| 9 | Errors and columns | `member_id` not found, `mbr_id` not expected | File details; DATA errors; picture 2 | 8 |
| 10 | Versions | Three versions and one duplicate | File details; picture 2 | 8 |
| 11 | First 20 rows | The rows, with the problem column in red | File details; picture 8 | 9 |
| 12 | Details for other results | Overdue, duplicate and loaded files each show the right sections | File details; pictures 4, 5, 6 | 9, 10 |
| 13 | User menu and reset | Switch to Sam Ortiz, or reset the demo | Left menu; picture 12 | 3, 2 |
| 14 | Take a file and give a reason | The owner and reason show in the list and stay after a refresh | Review; pictures 2, 7 | 9, 13 |
| 15 | Comments | A new comment shows in the list straight away | Review; picture 2 | 14 |
| 16 | Load files form | The form, and the columns each type needs | Load files; picture 3 | 8 |
| 17 | Run the five steps | A sample file moves through each step to its result | Load files; DATA sample files; pictures 3, 11 | 16 |
| 18 | Update everything after a load | The list, versions, summary and menu numbers all agree | Results and review stages; DATA numbers to expect | 5, 10, 14, 17 |
| 19 | Downloads | Three buttons that save CSV files | Downloads | 7, 9, 16 |
| 20 | Error screen and full demo test | The demo script runs from start to finish as one automatic test | DEMO; picture 10 | All |

## Good points to stop and look

1. **After story 7:** File History is complete.
2. **After story 12:** every file can be opened and understood.
3. **After story 15:** a person can review a failure.
4. **After story 20:** the full demo is ready to show.

## When a story is ready for Codex

- Every file it names is already in the repository.
- Each “Done when” item can be checked by a test or by looking at the page.
- It says what not to build.
- ProdManager has approved it.
