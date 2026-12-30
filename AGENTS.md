# File intake demo

A demo page where a client's operations user loads medical, pharmacy and
enrollment files and follows their status. Phase 1 is screens only, with
made-up data.

## How to work
- Build only the story you were given. Do not start the next one.
- Show your plan and wait for approval before changing files.
- If the story is unclear or conflicts with these rules, stop and ask.
- Work on a new branch and open one pull request per story.
- Run `npm run check` before you say a story is done, and report the result.
- Never delete, skip or weaken a test to make it pass.
- Before building or changing a screen, read `docs/DESIGN.md` and the
  mockup it names. Take colors from the shared theme, never typed into
  a screen.
- Build screens from the components in `components/ui`. If one is missing,
  add it with the shadcn command. Never hand-build a button, table, menu,
  tab or input.
- If you notice a problem outside the story, list it at the end of your
  report. Do not fix it.

## Never
- Use real member or patient data. All data is made up.
- Add AI, a database, logins or outside services in Phase 1.
- Add a package the story does not name without asking first.
- Put passwords or keys in the code.

## Commands
- Start: `npm run dev`
- All checks: `npm run check`
