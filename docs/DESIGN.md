# Design document

Read this before building any screen. The values come from the mockups. If a picture and this document disagree, stop and ask. The story says which parts of a screen to build now.

## Which mockup to use

| Screen | Picture |
| --- | --- |
| File History, and the left menu on every screen | `docs/mockups/1-File-History.png` |
| File details | `docs/mockups/2-File-details.png` |
| Load files | `docs/mockups/3-Load-files.png` |
| Details of an overdue file | `docs/mockups/4-Details-overdue.png` |
| Details of a duplicate | `docs/mockups/5-Details-duplicate.png` |
| Details of a loaded file | `docs/mockups/6-Details-loaded.png` |
| Details of a failed file nobody has taken | `docs/mockups/7-Details-needs-review.png` |
| First 20 rows | `docs/mockups/8-First-20-rows.png` |
| No results | `docs/mockups/9-No-results.png` |
| Something went wrong | `docs/mockups/10-Something-went-wrong.png` |
| Load files, after the steps have run | `docs/mockups/11-Load-results.png` |
| User menu | `docs/mockups/12-User-menu.png` |
| Logo | `docs/mockups/logo.svg` |

The mockups are drawn for a window 1440 pixels wide.

## Colors

Keep these in the shared theme in `app/globals.css`. Screens use the theme names, never the codes.

| Used for | Color |
| --- | --- |
| Page, panel and selected menu item background | `#ffffff` |
| Left menu and file drop area background | `#f6f7f8` |
| Main text and main button | `#101010` |
| Menu items that aren’t selected, comments | `#3d4148` |
| Quieter text, such as labels and dates | `#5b5f66` |
| Lines between rows and sections | `#e6e7ea` |
| Borders of inputs and white buttons | `#cfd2d7` |
| Outline of the selected menu item | `#e0e2e6` |
| Row under the mouse pointer | `#fafafb` |
| Row whose details are open | `#f1f2f4` |
| Link under the mouse pointer | `#b84a00` |
| Orange, for the three uses below | `#ff6900` |

Orange appears only in the logo, the upload icon and the outline around whatever the keyboard has selected. Never use it for a status or a button.

## Statuses

Use this exact wording. A status always shows its word, never color alone.

| Status | Background | Text |
| --- | --- | --- |
| Loaded | `#dcf3e8` | `#0a5c42` |
| Failed | `#fde8e6` | `#a11a10` |
| Overdue | `#fff1c9` | `#6f4a00` |
| Not processed | `#eceef1` | `#474b52` |
| Checking | `#e1ecfd` | `#164fa8` |

The progress tracker always has five steps: Received, Identified, File check, Layout check, Loaded.

| Step | Color |
| --- | --- |
| Done | `#1c8a63` |
| Failed | `#c9271b` |
| Running | `#2467cf` |
| Stopped, because the file isn’t processed | `#8b9099` |
| Waiting or skipped | `#dfe1e5` |

## Text

Use Inter everywhere. Use JetBrains Mono only for column names from a file, at 13 pixels.

| Text | Size / line height | Weight |
| --- | --- | --- |
| Page title | 28 / 36 | Bold |
| File name at the top of File details | 22 / 30 | Bold |
| Section title | 16 / 22 | Bold |
| Title inside File details | 15 / 22 | Bold |
| Normal text | 14 / 20 | Regular |
| Labels, dates and statuses | 13 / 18 | Regular; statuses 600 |

## Sizes and spacing, in pixels

| Part | Size |
| --- | --- |
| Left menu | 216 wide; 20 space above and below, 14 at the sides |
| Menu item | 40 high, 8 rounded corners, 18 icon, 10 between icon and word |
| Main area | 28 space above, 32 at the sides, 40 below; 24 between sections |
| Buttons, inputs and lists of choices | 44 high, 8 rounded corners |
| Boxes, such as the month’s summary | 12 rounded corners, 1 border |
| Table cell | 14 space above and below, 12 at the sides |
| Status label | Fully rounded; 2 space above and below, 9 at the sides |
| Keyboard outline | 3 thick, 2 away from the item |

## Which component to use

| Part | shadcn/ui component |
| --- | --- |
| Left menu | Sidebar |
| Buttons | Button: black for the main action, white with a border for the others |
| File list | Table, with TanStack Table for sorting and filtering |
| All, Failed, Overdue, Loaded, Not processed | Tabs |
| Status label | Badge |
| Search | Input |
| Type, Month, Review, Owner, Reason | Select |
| File type on Load files | Radio Group |
| Comment box | Textarea |
| First 20 rows | Dialog |
| Question before “Reset demo” | Alert Dialog |
| Menu under the user’s name | Dropdown Menu |

Three parts have no matching component, so we build each once in `components` and reuse it: the progress tracker, the file drop area and the File details panel. The panel opens beside the list, which gets narrower and stays usable.

## Rules for every screen

- Write in plain words and sentence case. Don’t invent wording that isn’t in the story or the mockup.
- Everything clickable works with the keyboard and shows the orange outline.
- Light colors only. No dark mode and no phone layout in Phase 1.
- Nothing scrolls sideways at widths of 1280 and 1440, except inside the file list and the first 20 rows.
- All names, files and numbers are made up.
